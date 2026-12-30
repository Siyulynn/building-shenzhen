/**
 * The people and vehicles seen on the roads (docs/design/systems/street-life.md). They are drawn from last month's
 * finished traffic and change nothing in the sim. Pure: which figures there are and where each is at a given second.
 */
import { cellsOfRuns, landCoverAt, LOADS, PERIODS, type LoadKind, type Slice } from '@sz/sim-core';
import { planToWorld, SHENZHEN, type Pair } from '@sz/spatial';
import { PAVEMENT, centrelines } from './campaign-streets.js';
import { heldRoads, heldStreets, inTraced, TRACED_HALF } from './old-town.js';
import { sampleLine, type RoadLine } from './road-geometry.js';
import type { Scene } from './map.js';
import { areaAt } from './views.js';

export const FIGURES = ['walker', 'bike', 'van', 'lorry', 'bus'] as const;
export type FigureKind = (typeof FIGURES)[number];
/** The most figures ever drawn. Above it people and bicycles thin out alike on every road, so the fullest still looks fullest. */
export const MOST_DRAWN = 900;
/** The most worked out for the whole city, before the view picks the ones near it. */
const MOST = 12_000;

/** One way along one run of road or footpath, in world metres, with the distance to each point and the cell it is in. */
export interface Lane {
  points: Pair[];
  at: number[];
  length: number;
  /** Half the pavement (or path), in metres. */
  half: number;
  /** Per-segment half-width in metres (`halves[i]` is for segment `points[i - 1] -> points[i]`, with `halves[0] = halves[1]`). */
  halves?: number[];
  cells: number[];
  /** Per-point bridge flag so walkers stay inside bridge parapets. */
  bridges?: boolean[];
  /** True when following a traced old-town street sitting directly on terrain rather than raised road slab. */
  oldTown?: boolean;
  /** Drawn centre slab and half-widths of connecting arms, in metres. Missing arms are zero. */
  junctions?: { x: number; z: number; half: number; east: number; west: number; north: number; south: number }[];
  /** True when following a neighborhood alley, courtyard, park path, or entrance walkway among buildings. */
  footpath?: boolean;
  /** True for closed pedestrian loops (courtyards, garden rings) that wrap without fading at the seam. */
  loop?: boolean;
}
export interface Figure {
  kind: FigureKind;
  trip: LoadKind;
  lane: number;
  start: number;
  side: number;
  speed: number;
  /** 0 to 1: the lowest are the last to go when figures are thinned. */
  rank: number;
  /** 0 to 1: deterministic visual variation (clothing/paint/hat) independent of rank. */
  tone?: number;
}
export interface StreetLife { lanes: Lane[]; figures: Figure[]; /** Real travellers and vehicles per figure drawn. */ stands: number }

type Noise = (a: number, b: number) => number;
const HOUR = 3600, near = (a: Pair, b: Pair) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** Cumulative lengths along a polyline, in the same units as its points. */
function polylineCum(pts: readonly Pair[]): number[] {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1]! + near(pts[i - 1]!, pts[i]!));
  return cum;
}

/** Closest arc-length position along `pts` to point `q`. */
function projectOnPolyline(pts: readonly Pair[], cum: readonly number[], q: Pair): number {
  let bestDist = Infinity, bestS = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1]!, b = pts[i]!, dx = b[0] - a[0], dy = b[1] - a[1], len2 = dx * dx + dy * dy;
    const t = len2 > 0 ? Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / len2)) : 0;
    const d = Math.hypot(q[0] - (a[0] + dx * t), q[1] - (a[1] + dy * t));
    if (d < bestDist) { bestDist = d; bestS = cum[i - 1]! + t * (cum[i]! - cum[i - 1]!); }
  }
  return bestS;
}

/** Slice `pts` between arc-length positions `[s0, s1]` (requires `s0 < s1`). */
function slicePolyline(pts: readonly Pair[], cum: readonly number[], s0: number, s1: number): Pair[] {
  const total = cum[cum.length - 1] ?? 0;
  const lo = Math.max(0, Math.min(total, s0)), hi = Math.max(lo, Math.min(total, s1));
  if (hi - lo < 1e-6) return [];
  const atS = (s: number): Pair => {
    for (let i = 1; i < pts.length; i++) {
      if (cum[i]! >= s || i === pts.length - 1) {
        const span = cum[i]! - cum[i - 1]! || 1, t = Math.max(0, Math.min(1, (s - cum[i - 1]!) / span));
        const a = pts[i - 1]!, b = pts[i]!;
        return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      }
    }
    return pts[pts.length - 1]!;
  };
  const out: Pair[] = [atS(lo)];
  for (let i = 1; i < pts.length - 1; i++) {
    if (cum[i]! > lo + 1e-6 && cum[i]! < hi - 1e-6) out.push(pts[i]!);
  }
  out.push(atS(hi));
  return out;
}

/**
 * The rush hour all over the city, so that moving the camera never reshuffles it. How many are on a stretch at one moment is how many pass in an hour times how long they take
 * to pass it, so a jammed road is both fuller and slower.
 */
export function streetLife(sc: Scene, slice: Slice, noise: Noise): StreetLife {
  const s = sc.state, T = slice.params.traffic, none = { lanes: [], figures: [], stands: 1 };
  if (!T || !s.traffic) return none;
  const width = s.grid.width, height = s.grid.height, k = PERIODS.indexOf('peak'), hours = T.hours_day.peak * T.days_month;
  const roads = new Set([...slice.startNetwork.routes.filter((r) => r.kind === 'road').flatMap((r) => r.cells), ...sc.roads]);
  const held = heldRoads(sc), traced = heldStreets(held);
  const centreline = centrelines(sc, slice, roads, roads), roadLinks = centreline.links;
  const { links, kind, pieces: rawPieces } = centreline;
  const pieces = new Map(rawPieces.map((p) => [p.cell, p]));
  const tracedCum = traced.map((t) => polylineCum(t.line));
  const middle = (c: number): Pair => [c % width + .5, Math.floor(c / width) + .5];
  const onSide = (p: Pair, cell: number, nb: number): boolean => {
    const cx = cell % width, cy = Math.floor(cell / width), nx = nb % width, ny = Math.floor(nb / width);
    if (nx === cx + 1 && ny === cy) return Math.abs(p[0] - (cx + 1)) < 1e-3 && p[1] >= cy - 1e-3 && p[1] <= cy + 1 + 1e-3;
    if (nx === cx - 1 && ny === cy) return Math.abs(p[0] - cx) < 1e-3 && p[1] >= cy - 1e-3 && p[1] <= cy + 1 + 1e-3;
    if (ny === cy + 1 && nx === cx) return Math.abs(p[1] - (cy + 1)) < 1e-3 && p[0] >= cx - 1e-3 && p[0] <= cx + 1 + 1e-3;
    if (ny === cy - 1 && nx === cx) return Math.abs(p[1] - cy) < 1e-3 && p[0] >= cx - 1e-3 && p[0] <= cx + 1 + 1e-3;
    return false;
  };
  /** Stitch a 2-neighbour cell's road pieces (possibly multiple cubics + closing segment) end-to-end. */
  const chainSegments = (rawLines: readonly RoadLine[]): Pair[] => {
    const segs = rawLines.map(sampleLine).filter((s) => s.length >= 2);
    if (segs.length <= 1) return segs[0] ?? [];
    const touchesOther = (idx: number, pt: Pair) =>
      segs.some((s, j) => j !== idx && (near(s[0]!, pt) < 1e-3 || near(s[s.length - 1]!, pt) < 1e-3));
    let startIdx = 0, reverseStart = false;
    for (let i = 0; i < segs.length; i++) {
      if (!touchesOther(i, segs[i]![0]!)) { startIdx = i; reverseStart = false; break; }
      if (!touchesOther(i, segs[i]![segs[i]!.length - 1]!)) { startIdx = i; reverseStart = true; break; }
    }
    const used = new Array<boolean>(segs.length).fill(false);
    used[startIdx] = true;
    const out: Pair[] = reverseStart ? [...segs[startIdx]!].reverse() : [...segs[startIdx]!];
    for (let step = 1; step < segs.length; step++) {
      const tip = out[out.length - 1]!;
      let matched = false;
      for (let j = 0; j < segs.length; j++) {
        if (used[j]) continue;
        const s = segs[j]!;
        if (near(s[0]!, tip) < 1e-3) { out.push(...s.slice(1)); used[j] = true; matched = true; break; }
        if (near(s[s.length - 1]!, tip) < 1e-3) { out.push(...[...s].reverse().slice(1)); used[j] = true; matched = true; break; }
      }
      if (!matched) break;
    }
    return out;
  };

  // Built-up frontage lookup so pedestrians concentrate along settled streets and zones rather than empty highways.
  const builtFrontage = new Set<number>([
    ...cellsOfRuns(s.servicedLand, s.grid),
    ...s.zones.flatMap((z) => cellsOfRuns(z.runs, s.grid)),
    ...sc.structures.map((st) => st.cell),
  ]);
  const lc = slice.tick.landcover;
  const cellBuilt = (c: number): boolean => {
    if (builtFrontage.has(c) || inTraced(middle(c))) return true;
    if (!lc) return false;
    const cov = landCoverAt(lc, c);
    return cov === 'town' || cov === 'village';
  };
  const frontageWeight = (cells: readonly number[], oldTown: boolean): number => {
    if (oldTown) return 1.25;
    let hits = 0;
    for (const c of cells) {
      const cx = c % width, cy = Math.floor(c / width);
      let nearBuilt = cellBuilt(c);
      if (!nearBuilt) {
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
          const nx = cx + dx, ny = cy + dy;
          if (nx >= 0 && nx < width && ny >= 0 && ny < height && cellBuilt(ny * width + nx)) { nearBuilt = true; break; }
        }
      }
      if (nearBuilt) hits++;
    }
    const share = cells.length ? hits / cells.length : 0;
    return 0.12 + 0.88 * share;
  };

  /** The exact drawn centreline and half-width through a cell, matching road-geometry.ts and campaign-streets.ts. */
  function through(cell: number, from: number | undefined, to: number | undefined): { pts: Pair[]; halves: number[] } {
    const piece = pieces.get(cell), ns = links.get(cell) ?? [];
    const hasFrom = from !== undefined && ns.includes(from);
    const hasTo = to !== undefined && ns.includes(to);
    if (!piece || (!hasFrom && !hasTo)) return { pts: [], halves: [] };
    const cellHalf = (PAVEMENT[kind(cell)] ?? PAVEMENT.street!) / 2;
    const armHalf = (nb: number) => Math.min(cellHalf, (PAVEMENT[kind(nb)] ?? PAVEMENT.street!) / 2);

    if (ns.length === 2) {
      const chain = chainSegments(piece.lines);
      if (chain.length < 2) return { pts: [], halves: [] };
      const first = chain[0]!, last = chain[chain.length - 1]!;
      let oriented: Pair[] | undefined;
      if ((hasFrom && onSide(first, cell, from!)) || (hasTo && onSide(last, cell, to!))) oriented = chain;
      else if ((hasFrom && onSide(last, cell, from!)) || (hasTo && onSide(first, cell, to!))) oriented = [...chain].reverse();
      if (!oriented) return { pts: [], halves: [] };
      let pts: Pair[];
      if (hasFrom && hasTo) pts = oriented;
      else {
        const cum = polylineCum(oriented), total = cum[cum.length - 1] ?? 0, mid = total / 2;
        pts = hasFrom ? slicePolyline(oriented, cum, 0, mid) : slicePolyline(oriented, cum, mid, total);
      }
      return { pts, halves: pts.map(() => cellHalf) };
    }

    const mid = middle(cell), segs = piece.lines.map(sampleLine);
    const findArm = (nb: number, inward: boolean): Pair[] => {
      for (const l of segs) {
        const a = l[0]!, b = l[l.length - 1]!;
        if (near(a, mid) < 1e-3 && onSide(b, cell, nb)) return inward ? [...l].reverse() : l;
        if (near(b, mid) < 1e-3 && onSide(a, cell, nb)) return inward ? l : [...l].reverse();
      }
      return [];
    };
    const inPts = hasFrom ? findArm(from!, true) : [];
    const outPts = hasTo ? findArm(to!, false) : [];
    const pts: Pair[] = [], halves: number[] = [];
    if (inPts.length) {
      const h = armHalf(from!);
      for (const p of inPts) { pts.push(p); halves.push(h); }
    }
    if (outPts.length) {
      const h = armHalf(to!);
      for (let m = 0; m < outPts.length; m++) {
        const p = outPts[m]!;
        if (m === 0 && pts.length && near(pts[pts.length - 1]!, p) < 1e-4) continue;
        pts.push(p); halves.push(h);
      }
    }
    return { pts, halves };
  }

  // how people travel to work stands for how everybody does
  const by = s.traffic.commute.reduce((n, c) => ({ walk: n.walk + c.by.walk, bike: n.bike + c.by.bike, ride: n.ride + c.by.ride }), { walk: 0, bike: 0, ride: 0 });
  const riders = by.bike + by.ride, cycling = riders > 0 ? by.bike / riders : 1;
  const perPerson = cycling * T.pcu.bike + ((1 - cycling) * T.pcu.motor) / T.ride.seats;

  const lanes: Lane[] = [], wanted: { kind: FigureKind; trip: LoadKind; lane: number; n: number; speed: number }[] = [];
  const walkWeightIn = new Map<number, number>(), walks: { lane: number; area: number; weight: number }[] = [];

  for (const r of s.traffic.roads) {
    for (const [d, line] of [r.cells, [...r.cells].reverse()].entries()) {
      const slow = Math.max(1, r.slow[k]![d]!), load = r.pcu[k]![d]!;
      const seen = (c: number) => roads.has(c) && !held.has(c) && pieces.has(c);
      for (let i = 0; i < line.length;) {
        // Through the old town, slice the traced street to only the sub-span that this stretch actually covers,
        // so split stretches at crossings never duplicate or spill past their real endpoints.
        const old = traced.map((t, idx) => { let j = i; while (t.cells.includes(line[j]!)) j++; return { t, idx, j }; }).sort((a, b) => b.j - a.j)[0];
        if (!seen(line[i]!) && !(old && old.j > i + 1)) { i++; continue; }
        let j = i, plan: Pair[] = [];
        const inCell: number[] = [], pointHalves: number[] = [], pointBridges: boolean[] = [];
        const isOldTown = !seen(line[i]!);
        if (isOldTown) {
          j = old!.j - 1;
          const run = line.slice(i, j + 1);
          const way = old!.t.line, cum = tracedCum[old!.idx]!, totalLen = cum[cum.length - 1] ?? 0;
          const i0 = old!.t.cells.indexOf(run[0]!), i1 = old!.t.cells.indexOf(run[run.length - 1]!);
          const back = i0 > i1;
          const lo = Math.min(i0, i1), hi = Math.max(i0, i1);
          const s0 = lo === 0 ? 0 : projectOnPolyline(way, cum, middle(old!.t.cells[lo]!));
          const s1 = hi === old!.t.cells.length - 1 ? totalLen : projectOnPolyline(way, cum, middle(old!.t.cells[hi]!));
          const sliced = slicePolyline(way, cum, s0, s1);
          plan = back ? sliced.reverse() : sliced;
          for (const p of plan) {
            inCell.push(Math.floor(p[1]) * width + Math.floor(p[0]));
            pointHalves.push(TRACED_HALF);
            pointBridges.push(false);
          }
        } else {
          while (j + 1 < line.length && seen(line[j + 1]!) && (links.get(line[j]!)?.includes(line[j + 1]!) ?? false)) j++;
          for (let u = i; u <= j; u++) {
            const c = line[u]!, ns = links.get(c) ?? [];
            const fromCell = u > i ? line[u - 1] : (u > 0 && ns.includes(line[u - 1]!) ? line[u - 1] : undefined);
            const toCell = u < j ? line[u + 1] : (u + 1 < line.length && ns.includes(line[u + 1]!) ? line[u + 1] : undefined);
            const seg = through(c, fromCell, toCell);
            const isBridge = sc.bridges.has(c);
            for (let m = 0; m < seg.pts.length; m++) {
              const p = seg.pts[m]!, h = seg.halves[m]!;
              if (plan.length && near(plan[plan.length - 1]!, p) < 1e-6) continue;
              plan.push(p); inCell.push(c); pointHalves.push(h); pointBridges.push(isBridge);
            }
          }
        }
        const run = line.slice(i, j + 1);
        i = j + 1;
        if (plan.length < 2) continue;
        const points = plan.map((p) => planToWorld(p, SHENZHEN.cell_m)), at = [0];
        for (let u = 1; u < points.length; u++) at.push(at[u - 1]! + near(points[u - 1]!, points[u]!));
        const length = at[at.length - 1]!, km = length / 1000;
        if (length < 20) continue;
        const junctions = isOldTown ? undefined : run
          .filter((c) => (roadLinks.get(c)?.length ?? 0) >= 3)
          .map((c) => {
            const [x, z] = planToWorld(middle(c), SHENZHEN.cell_m);
            const links = roadLinks.get(c)!, spans = centreline.spansOf(c);
            const arm = (delta: number) => (spans[links.indexOf(c + delta)] ?? 0) / 2;
            return { x, z, half: Math.max(...spans) / 2,
              east: arm(1), west: arm(-1), north: arm(-width), south: arm(width) };
          });
        const half = isOldTown ? TRACED_HALF : pointHalves[Math.floor(pointHalves.length / 2)] ?? (PAVEMENT[r.class] ?? PAVEMENT.street!) / 2;
        const hasBridge = pointBridges.some(Boolean);
        const uniformHalf = pointHalves.every((h) => h === half);
        const lane = lanes.push({
          points, at, length, half, cells: inCell,
          ...(!uniformHalf ? { halves: pointHalves } : {}),
          ...(hasBridge ? { bridges: pointBridges } : {}),
          ...(isOldTown ? { oldTown: true } : {}),
          ...(junctions?.length ? { junctions } : {}),
        }) - 1;
        const put = (kind: FigureKind, trip: LoadKind, perHour: number, kmh: number) => {
          if (perHour > 0) wanted.push({ kind, trip, lane, n: (perHour * km) / kmh, speed: (kmh * 1000) / HOUR });
        };
        const motor = T.speed_kmh.motor[r.class] / slow, bike = T.speed_kmh.bike / Math.min(slow, T.speed_kmh.bike / T.speed_kmh.walk);
        LOADS.forEach((trip, q) => {
          const pcu = (load[q] ?? 0) / hours;
          if (trip === 'goods') put('lorry', trip, pcu / T.pcu.truck, motor);
          else if (trip === 'bus') put('bus', trip, pcu / (T.bus?.pcu ?? T.pcu.truck), motor);
          else {
            put('bike', trip, (pcu / perPerson) * cycling, bike);
            put('van', trip, ((pcu / perPerson) * (1 - cycling)) / T.ride.seats, motor);
          }
        });
        const area = areaAt(s, run[Math.floor(run.length / 2)]!);
        if (area) {
          const weight = km * frontageWeight(run, isOldTown);
          walkWeightIn.set(area, (walkWeightIn.get(area) ?? 0) + weight);
          walks.push({ lane, area, weight });
        }
      }
    }
  }
  // People on foot are not counted by road: weight each area's walkers toward built-up frontage and old-town streets.
  const walkKm = (T.local_km + T.bike_from_km) / 2;
  for (const w of walks) {
    const n = s.traffic.commute.find((c) => c.area === w.area)?.by.walk ?? 0, all = walkWeightIn.get(w.area) ?? 0;
    if (n <= 0 || all <= 0) continue;
    const walking = (n * 2 * T.peak_share.work * walkKm) / T.speed_kmh.walk / T.hours_day.peak;
    wanted.push({ kind: 'walker', trip: 'work', lane: w.lane, n: (walking * w.weight) / all, speed: (T.speed_kmh.walk * 1000) / HOUR });
  }

  const total = wanted.reduce((n, w) => n + w.n, 0), stands = Math.max(1, total / MOST), figures: Figure[] = [];
  let owed = .5;                                          // carried along, so thinning loses nobody overall
  wanted.forEach((w, i) => {
    owed += w.n / stands;
    const n = Math.floor(owed), first = figures.length, lane = lanes[w.lane]!;
    owed -= Math.floor(owed);
    for (let u = 0; u < n; u++) {
      const r = noise(i + 11, first + u);
      // Light organic clustering for walkers so they don't line empty roads like evenly spaced bollards.
      let frac = ((u + r) / n);
      if (w.kind === 'walker' && n >= 2) {
        const pair = Math.floor(u / 2), base = noise(i + 37, pair + 13), spread = (r - 0.5) * 0.06;
        frac = (base + spread + 1) % 1;
      }
      figures.push({
        kind: w.kind, trip: w.trip, lane: w.lane, start: frac * lane.length,
        side: noise(first + u, i + 7), speed: w.speed * (.85 + .3 * noise(u + 3, i)),
        rank: noise(first + u + 5, i + 29), tone: noise(first + u + 19, i + 41),
      });
    }
  });
  return { lanes, figures, stands };
}

export interface Pose {
  x: number; z: number; yaw: number; size: number; suppressed: boolean; cell: number;
  oldTown: boolean;
  /** True when the figure walks directly on the terrain (old-town street or neighborhood footpath). */
  groundLevel?: boolean;
  /** True when on a bridge deck. */
  bridge?: boolean;
}

/** Unit right-hand normal of segment `(p -> q)` in XZ world space. */
function segNormal(p: Pair, q: Pair): Pair {
  const dx = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(dx, dz) || 1;
  return [-dz / l, dx / l];
}

/** Smooth right-hand unit normal at vertex `idx` of a lane polyline (averaging adjacent segments). */
function vertexNormal(l: Lane, idx: number, segN: Pair): Pair {
  const n = l.points.length;
  let other: Pair | undefined;
  if (idx > 0 && idx < n - 1) {
    const a = segNormal(l.points[idx - 1]!, l.points[idx]!), b = segNormal(l.points[idx]!, l.points[idx + 1]!);
    const sx = a[0] + b[0], sz = a[1] + b[1], len = Math.hypot(sx, sz);
    return len > 1e-3 ? [sx / len, sz / len] : segN;
  }
  if (l.loop && n >= 3) {
    other = idx === 0 ? segNormal(l.points[n - 2]!, l.points[n - 1]!) : segNormal(l.points[0]!, l.points[1]!);
    const sx = segN[0] + other[0], sz = segN[1] + other[1], len = Math.hypot(sx, sz);
    return len > 1e-3 ? [sx / len, sz / len] : segN;
  }
  return segN;
}

/** Where a figure is after `seconds`. It goes round its own stretch, small at both ends so it never pops in or out. */
export function poseOf(life: StreetLife, f: Figure, seconds: number): Pose {
  const l = life.lanes[f.lane]!, d = ((f.start + f.speed * seconds) % l.length + l.length) % l.length;
  let i = 1;
  while (i < l.at.length - 1 && l.at[i]! < d) i++;
  const a = l.points[i - 1]!, b = l.points[i]!, step = l.at[i]! - l.at[i - 1]! || 1, t = (d - l.at[i - 1]!) / step;
  const segN = segNormal(a, b);
  const n0 = vertexNormal(l, i - 1, segN), n1 = vertexNormal(l, i, segN);
  const rawNx = n0[0] + (n1[0] - n0[0]) * t, rawNz = n0[1] + (n1[1] - n0[1]) * t;
  const nLen = Math.hypot(rawNx, rawNz);
  const nx = nLen > 1e-3 ? rawNx / nLen : segN[0], nz = nLen > 1e-3 ? rawNz / nLen : segN[1];
  // Tangent corresponding to right-normal (nx, nz): tx = nz, tz = -nx.
  const dx = nz, dz = -nx;
  const half = l.halves ? l.halves[i]! : l.half;
  const isFootpath = !!l.footpath;
  const oldTown = !!l.oldTown;
  const bridge = !!(l.bridges?.[i] || l.bridges?.[i - 1]);
  // Traffic keeps right: motors in the driving lane(s), bicycles along the outer carriageway edge,
  // pedestrians on the shoulder/sidewalk (inside parapets on bridges, inside shopfronts in old town).
  let off: number;
  if (isFootpath) {
    off = half * (.12 + .56 * f.side);
  } else if (oldTown) {
    off = f.kind === 'walker'
      ? Math.max(0, half - .85 + .55 * f.side)
      : f.kind === 'bike'
        ? half * (.48 + .16 * f.side)
        : half * (.24 + .08 * f.side);
  } else if (f.kind === 'walker') {
    off = bridge ? Math.max(0, half - .85 + .55 * f.side) : half + .75 + 1.15 * f.side;
  } else if (f.kind === 'bike') {
    off = half * (.72 + .18 * f.side);
  } else if (half >= 12) {
    off = half * (.26 + .24 * f.side);
  } else if (half >= 6) {
    off = half * (.36 + .16 * f.side);
  } else {
    off = half * (.40 + .12 * f.side);
  }
  const x = a[0] + (b[0] - a[0]) * t + nx * off;
  const z = a[1] + (b[1] - a[1]) * t + nz * off;
  // Walkers can be outside the central square while standing directly on a crossing arm.
  // Measure along the approach, leaving half a walker's depth clear at the kerb.
  let suppressed = false, atJunction = false;
  if (f.kind === 'walker' && l.junctions) {
    const horizontal = Math.abs(dx) > Math.abs(dz);
    for (const j of l.junctions) {
      const along = Math.abs(horizontal ? x - j.x : z - j.z);
      const across = horizontal ? z - j.z : x - j.x;
      if (along > j.half + .4 || Math.abs(across) > SHENZHEN.cell_m / 2) continue;
      atJunction = true;
      const arm = horizontal ? (across > 0 ? j.south : j.north) : (across > 0 ? j.east : j.west);
      if (Math.abs(across) <= j.half || (arm > 0 && along <= arm + .4)) {
        suppressed = true;
        break;
      }
    }
  }
  return {
    x,
    z,
    yaw: Math.atan2(dx, dz),
    suppressed,
    size: l.loop || atJunction ? 1 : Math.min(1, d / 2.5, (l.length - d) / 2.5),
    cell: l.cells[i]!,
    oldTown: oldTown || isFootpath,
    groundLevel: oldTown || isFootpath,
    bridge,
  };
}

/** What share of the figures near the camera to draw. Vehicles are few and always drawn, so only people and bicycles thin out. */
export const keepShare = (near: readonly Figure[], most = MOST_DRAWN) => {
  const crowd = near.filter((f) => f.kind === 'walker' || f.kind === 'bike').length, rest = near.length - crowd;
  return crowd ? Math.max(0, Math.min(1, (most - rest) / crowd)) : 1;
};
export const isDrawn = (f: Figure, keep: number) => (f.kind !== 'walker' && f.kind !== 'bike') || f.rank < keep;
