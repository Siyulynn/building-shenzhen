/**
 * Pedestrians walking among buildings: village alleys, old-town cross-lanes, apartment walkways,
 * residential courtyards, factory yards, village entrances, parks and gardens.
 * Pure visual layer derived from `LiveCity` and `state.traffic`; never mutates sim state.
 */
import { landCoverAt, type LoadKind, type Slice } from '@sz/sim-core';
import { cellCentrePlan, cellFromIndex, planToWorld, SHENZHEN, type Pair } from '@sz/spatial';
import { civicPlaces, facing } from './civic-scenery.js';
import { riverClearance } from './campaign-river.js';
import { landmarkClearance } from './campaign-solids.js';
import { centrelines, PAVEMENT } from './campaign-streets.js';
import { landNow } from './land-now.js';
import { settlementLanes, type LiveCity, type LivePlot } from './live-city.js';
import type { Scene } from './map.js';
import { developedCells, marketLanes, nearLanes, villageClearance } from './old-town.js';
import { fabricLayout } from './pilot/fabric.js';
import { placeDirectory } from './places.js';
import { sampleLine } from './road-geometry.js';
import { spareLand } from './spare-land.js';
import type { Figure, Lane, StreetLife } from './street-life.js';
import { areaAt } from './views.js';

type Noise = (a: number, b: number) => number;
type Obb = { cx: number; cz: number; hw: number; hd: number; c: number; s: number };
type Seg = { a: Pair; b: Pair; half: number };

const CELL_M = SHENZHEN.cell_m;
const HOUR = 3600;
const dist = (a: Pair, b: Pair) => Math.hypot(a[0] - b[0], a[1] - b[1]);

function hash01(seed: number): number {
  let h = seed | 0;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hashPair(a: number, b: number): number {
  return hash01(Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263));
}

function pointInObb(x: number, z: number, box: Obb, margin: number): boolean {
  const dx = x - box.cx, dz = z - box.cz;
  return Math.abs(box.c * dx + box.s * dz) < box.hw + margin && Math.abs(box.c * dz - box.s * dx) < box.hd + margin;
}

function distToSeg(x: number, z: number, a: Pair, b: Pair): number {
  const dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz;
  const t = l2 > 0 ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / l2)) : 0;
  return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t);
}

/** Smooth a 3-point village lane `[a, b, c]` closely following the reserved straight corridor with a tight corner fillet. */
function smoothVillageLane([a, b, c]: readonly [Pair, Pair, Pair]): Pair[] {
  const p1: Pair = [b[0] * .88 + a[0] * .12, b[1] * .88 + a[1] * .12];
  const p2: Pair = [b[0] * .88 + c[0] * .12, b[1] * .88 + c[1] * .12];
  const out: Pair[] = [a];
  for (let i = 0; i <= 4; i++) {
    const t = i / 4, u = 1 - t;
    const q: Pair = [
      u * u * p1[0] + 2 * u * t * b[0] + t * t * p2[0],
      u * u * p1[1] + 2 * u * t * b[1] + t * t * p2[1],
    ];
    if (dist(out[out.length - 1]!, q) > .2) out.push(q);
  }
  if (dist(out[out.length - 1]!, c) > .2) out.push(c);
  return out;
}

/** Extract a medial centerline spine along the longest axis of a narrow traced market lane polygon. */
function polygonSpine(poly: readonly Pair[]): Pair[] {
  if (poly.length < 3) return [];
  let bestI = 0, bestJ = 1, bestD = -1;
  for (let i = 0; i < poly.length; i++) {
    for (let j = i + 1; j < poly.length; j++) {
      const d = dist(poly[i]!, poly[j]!);
      if (d > bestD) { bestD = d; bestI = i; bestJ = j; }
    }
  }
  if (bestD < 14) return [];
  const a = poly[bestI]!, b = poly[bestJ]!;
  const ux = (b[0] - a[0]) / bestD, uz = (b[1] - a[1]) / bestD;
  const nx = -uz, nz = ux;
  const steps = Math.max(4, Math.min(16, Math.round(bestD / 8)));
  const out: Pair[] = [];
  for (let s = 1; s < steps; s++) {
    const along = (s / steps) * bestD;
    const px = a[0] + ux * along, pz = a[1] + uz * along;
    // Intersect perpendicular ray through (px, pz) with polygon edges to find the true corridor midpoint.
    const hits: number[] = [];
    for (let k = 0; k < poly.length; k++) {
      const p = poly[k]!, q = poly[(k + 1) % poly.length]!;
      const pa = (p[0] - a[0]) * ux + (p[1] - a[1]) * uz;
      const qa = (q[0] - a[0]) * ux + (q[1] - a[1]) * uz;
      if ((pa <= along && qa >= along) || (qa <= along && pa >= along)) {
        const span = qa - pa;
        if (Math.abs(span) < 1e-6) continue;
        const t = (along - pa) / span;
        const ix = p[0] + (q[0] - p[0]) * t, iz = p[1] + (q[1] - p[1]) * t;
        hits.push((ix - px) * nx + (iz - pz) * nz);
      }
    }
    if (hits.length >= 2) {
      hits.sort((x, y) => x - y);
      const mid = (hits[0]! + hits[hits.length - 1]!) / 2;
      out.push([px + nx * mid, pz + nz * mid]);
    }
  }
  return out.length >= 2 ? out : [a, b];
}

/** Stitch polylines whose endpoints meet within `tol` metres (e.g. village alleys crossing cell edges). */
function stitchPaths(raw: readonly Pair[][], tol = 0.8, maxLen = 420): Pair[][] {
  const chains = raw.map((pts) => [...pts]).filter((pts) => pts.length >= 2);
  const lengthOf = (pts: readonly Pair[]) => {
    let sum = 0;
    for (let i = 1; i < pts.length; i++) sum += dist(pts[i - 1]!, pts[i]!);
    return sum;
  };
  const used = new Array<boolean>(chains.length).fill(false);
  const out: Pair[][] = [];
  for (let i = 0; i < chains.length; i++) {
    if (used[i]) continue;
    used[i] = true;
    const cur = chains[i]!;
    let curLen = lengthOf(cur);
    let grew = true;
    while (grew && curLen < maxLen) {
      grew = false;
      for (const end of ['tail', 'head'] as const) {
        const tip = end === 'tail' ? cur[cur.length - 1]! : cur[0]!;
        const prev = end === 'tail' ? cur[cur.length - 2]! : cur[1]!;
        const tx = tip[0] - prev[0], tz = tip[1] - prev[1], tl = Math.hypot(tx, tz) || 1;
        let bestIdx = -1, bestRev = false, bestDot = -0.35;
        for (let j = 0; j < chains.length; j++) {
          if (used[j]) continue;
          const cand = chains[j]!;
          for (const rev of [false, true]) {
            const p0 = rev ? cand[cand.length - 1]! : cand[0]!;
            if (dist(tip, p0) > tol) continue;
            const p1 = rev ? cand[cand.length - 2]! : cand[1]!;
            const cx = p1[0] - p0[0], cz = p1[1] - p0[1], cl = Math.hypot(cx, cz) || 1;
            const dot = (tx * cx + tz * cz) / (tl * cl);
            if (dot > bestDot) { bestDot = dot; bestIdx = j; bestRev = rev; }
          }
        }
        if (bestIdx >= 0) {
          used[bestIdx] = true;
          const add = bestRev ? [...chains[bestIdx]!].reverse() : chains[bestIdx]!;
          if (end === 'tail') cur.push(...add.slice(1));
          else cur.unshift(...add.slice(1).reverse());
          curLen += lengthOf(add);
          grew = true;
          break;
        }
      }
    }
    out.push(cur);
  }
  return out;
}

/** Build a dense-enough point sequence along `raw` so obstacle clipping has ~3.5 m resolution. */
function resample(raw: readonly Pair[], step = 3.5): Pair[] {
  if (raw.length < 2) return [];
  const out: Pair[] = [raw[0]!];
  for (let i = 1; i < raw.length; i++) {
    const a = raw[i - 1]!, b = raw[i]!, d = dist(a, b);
    if (d < 1e-4) continue;
    const n = Math.max(1, Math.ceil(d / step));
    for (let k = 1; k <= n; k++) {
      const t = k / n;
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  }
  return out;
}

/** Simplify consecutive near-collinear interior points after clipping so polylines stay light. */
function simplify(pts: readonly Pair[], eps = 0.15): Pair[] {
  if (pts.length <= 2) return [...pts];
  const out: Pair[] = [pts[0]!];
  for (let i = 1; i < pts.length - 1; i++) {
    const a = out[out.length - 1]!, b = pts[i]!, c = pts[i + 1]!;
    const dx = c[0] - a[0], dz = c[1] - a[1], l = Math.hypot(dx, dz);
    if (l < 1e-4) continue;
    const perp = Math.abs((b[0] - a[0]) * dz - (b[1] - a[1]) * dx) / l;
    if (perp > eps) out.push(b);
  }
  out.push(pts[pts.length - 1]!);
  return out;
}

interface PathSpec {
  points: Pair[];
  half: number;
  densityPer100m: number;
  trip: LoadKind;
  speedMul: number;
  loop?: boolean;
  bidirectional?: boolean;
  /** Cells where the drawn lane is gone. The path stops at their edge. */
  gone?: ReadonlySet<number>;
}

/**
 * Derive walkable pedestrian paths among buildings on the live board (`LiveCity`),
 * strictly clipped clear of every building wall, landmark solid, water body, and road carriageway.
 */
export function neighborhoodLife(sc: Scene, slice: Slice, city: LiveCity, noise: Noise): StreetLife {
  const steps = neighborhoodLifeSteps(sc, slice, city, noise);
  let step = steps.next();
  while (!step.done) step = steps.next();
  return step.value;
}

/** The same, a few milliseconds at a time, so a drag that ends on new ground can prepare it between frames. */
export function* neighborhoodLifeSteps(sc: Scene, slice: Slice, city: LiveCity, _noise: Noise): Generator<undefined, StreetLife> {
  const s = sc.state, T = slice.params.traffic, none: StreetLife = { lanes: [], figures: [], stands: 1 };
  if (!T || !s.traffic) return none;
  const { width, height } = s.grid;
  const landcover = landNow(s, slice);
  const halo = city.halo ?? city;
  const visibleCells = new Set(city.cells);
  const worldCell = (x: number, z: number) => {
    const col = Math.floor(x / CELL_M + .5), row = Math.floor(z / CELL_M + .5);
    return col >= 0 && row >= 0 && col < width && row < height ? row * width + col : -1;
  };
  const cellOrigin = (c: number): Pair => planToWorld(cellCentrePlan(...cellFromIndex(c, s.grid)), CELL_M);

  // ---- Obstacle index (buildings, landmarks, major road carriageways, water) ----
  const obbsByCell = new Map<number, Obb[]>();
  const addObb = (cell: number, box: Obb) => {
    let arr = obbsByCell.get(cell);
    if (!arr) { arr = []; obbsByCell.set(cell, arr); }
    arr.push(box);
  };
  for (const p of halo.plots) {
    const c = Math.cos(p.yaw), sn = Math.sin(p.yaw);
    if ((p.court || p.sheds) && !p.form) {
      const l = fabricLayout(p.id);
      const u = p.width * l.x, v = p.depth * l.z;
      addObb(p.cell, {
        cx: p.centre[0] + c * u - sn * v, cz: p.centre[1] + sn * u + c * v,
        hw: (p.width * l.w) / 2, hd: (p.depth * l.d) / 2, c, s: sn,
      });
    } else {
      addObb(p.cell, { cx: p.centre[0], cz: p.centre[1], hw: p.width / 2, hd: p.depth / 2, c, s: sn });
    }
  }
  for (const h of halo.houses) {
    addObb(h.cell, { cx: h.centre[0], cz: h.centre[1], hw: h.width / 2, hd: h.depth / 2, c: Math.cos(h.yaw), s: Math.sin(h.yaw) });
  }
  yield;
  const landmarkBlocked = landmarkClearance(city.landmarks, placeDirectory(s, slice)).blocked;

  const roads = new Set([...slice.startNetwork.routes.filter((r) => r.kind === 'road').flatMap((r) => r.cells), ...sc.roads]);
  const roadSegsByCell = new Map<number, Seg[]>();
  const { pieces } = centrelines(sc, slice, roads, halo.cells);
  yield;
  for (const piece of pieces) {
    const half = (PAVEMENT[piece.kind] ?? PAVEMENT.street!) / 2;
    const arr: Seg[] = [];
    for (const line of piece.lines) {
      const pts = sampleLine(line).map((q) => planToWorld(q, CELL_M));
      for (let i = 1; i < pts.length; i++) arr.push({ a: pts[i - 1]!, b: pts[i]!, half });
    }
    if (arr.length) roadSegsByCell.set(piece.cell, arr);
  }

  const isClear = (x: number, z: number, margin: number): boolean => {
    const cell = worldCell(x, z);
    if (cell < 0) return false;
    if (landcover) {
      const cov = landCoverAt(landcover, cell);
      if (cov === 'water' || cov === 'pond') return false;
    }
    if (riverClearance(x, z) < 4.5) return false;
    if (landmarkBlocked(x, z, margin)) return false;
    const cx = cell % width, cy = Math.floor(cell / width);
    for (let dy = -1; dy <= 1; dy++) {
      const ny = cy + dy;
      if (ny < 0 || ny >= height) continue;
      for (let dx = -1; dx <= 1; dx++) {
        const nx = cx + dx;
        if (nx < 0 || nx >= width) continue;
        const nc = ny * width + nx;
        const boxes = obbsByCell.get(nc);
        if (boxes) for (const b of boxes) if (pointInObb(x, z, b, margin)) return false;
        const segs = roadSegsByCell.get(nc);
        if (segs) for (const seg of segs) if (distToSeg(x, z, seg.a, seg.b) < seg.half + 0.4) return false;
      }
    }
    return true;
  };

  yield;
  // ---- Per-area pedestrian activity scaling from actual sim commute + population ----
  const areaPop = new Map<number, number>();
  for (const pop of s.pops) areaPop.set(pop.area, (areaPop.get(pop.area) ?? 0) + pop.present);
  const areaWalk = new Map<number, number>();
  for (const row of s.traffic.commute) areaWalk.set(row.area, row.by.walk);
  const activityFor = (area: number | undefined): number => {
    if (area === undefined) return 0.5;
    const w = areaWalk.get(area) ?? 0, p = areaPop.get(area) ?? 0;
    if (w <= 0 && p <= 0) return 0.35;
    return Math.max(0.45, Math.min(1.45, 0.45 + 0.45 * Math.log10(1 + (w + p * 0.2) / 250)));
  };

  const specs: PathSpec[] = [];

  // ---- (A) Generic village & town alleys (settlementLanes, stitched across cells) ----
  const villageSiteByCell = new Map<number, string>();
  for (const p of city.plots) {
    if (!p.id.startsWith('site:') || p.stage === 'yard') continue;
    if (!villageSiteByCell.has(p.cell)) villageSiteByCell.set(p.cell, p.id.split(':')[1]!);
  }
  const rawVillageAlleys: Pair[][] = [];
  for (const [cell, site] of villageSiteByCell) {
    const origin = cellOrigin(cell);
    for (const lane of settlementLanes(site, origin)) rawVillageAlleys.push(smoothVillageLane(lane));
  }
  for (const stitched of stitchPaths(rawVillageAlleys, 0.85, 420)) {
    specs.push({ points: stitched, half: 1.15, densityPer100m: 2.4, trip: 'leisure', speedMul: 0.78, bidirectional: true });
  }

  yield;
  // ---- (B) Traced old-town market cross-lanes and nearby traced village alleys ----
  // As the ground draws them: village lanes last until work starts on a cell, market lanes give way to zoning.
  const villageGone = villageClearance(sc), marketGone = developedCells(s);
  const hasTracedNonMarket = city.houses.some((h) => !h.market);
  if (hasTracedNonMarket) {
    for (const lane of nearLanes) {
      const worldPts = lane.points.map((p) => planToWorld(p, CELL_M));
      if (!worldPts.some((p) => visibleCells.has(worldCell(p[0], p[1])))) continue;
      specs.push({
        points: worldPts, gone: villageGone,
        half: Math.max(0.7, Math.min(1.4, lane.half * CELL_M * 0.55)),
        densityPer100m: 2.6,
        trip: 'leisure',
        speedMul: 0.75,
        bidirectional: true,
      });
    }
  }
  if (city.houses.some((h) => h.market)) {
    for (const poly of marketLanes) {
      const worldPoly = poly.map((p) => planToWorld(p, CELL_M));
      if (!worldPoly.some((p) => visibleCells.has(worldCell(p[0], p[1])))) continue;
      const spine = polygonSpine(worldPoly);
      if (spine.length >= 2) {
        specs.push({ points: spine, gone: marketGone, half: 0.9, densityPer100m: 3.4, trip: 'leisure', speedMul: 0.72, bidirectional: true });
      }
    }
  }

  yield;
  // ---- (C) Zoned blocks: courtyards, apartment rows, factory sheds, dense towers, and standard plots ----
  const zonedByCell = new Map<number, LivePlot[]>();
  for (const p of city.plots) {
    if (p.id.startsWith('site:') || p.stage === 'yard' || p.stage === 'frame' || roads.has(p.cell)) continue;
    let arr = zonedByCell.get(p.cell);
    if (!arr) { arr = []; zonedByCell.set(p.cell, arr); }
    arr.push(p);
  }
  for (const [cell, plots] of zonedByCell) {
    const [ox, oz] = cellOrigin(cell);
    const use = plots[0]!.builtUse;
    const trip: LoadKind = use === 'commercial' ? 'leisure' : 'work';
    const isIndustrial = use === 'industrial';

    if (plots.some((p) => p.court)) {
      // Courtyard central ring around the shared green + entrance walks from the 4 sides.
      const r = 7.6;
      const ring: Pair[] = Array.from({ length: 13 }, (_, k) => {
        const a = (k / 12) * Math.PI * 2;
        return [ox + Math.cos(a) * r, oz + Math.sin(a) * r];
      });
      specs.push({ points: ring, half: 1.0, densityPer100m: 3.2, trip: 'leisure', speedMul: 0.72, loop: true });
      specs.push({ points: [[ox - 27, oz], [ox + 27, oz]], half: 1.0, densityPer100m: 2.2, trip, speedMul: 0.82, bidirectional: true });
      specs.push({ points: [[ox, oz - 27], [ox, oz + 27]], half: 1.0, densityPer100m: 2.2, trip, speedMul: 0.82, bidirectional: true });
      continue;
    }

    if (plots.some((p) => p.sheds)) {
      // Industrial shed rows at v = -32, 0, +32: corridors at v = -16, +16 and side loading lane.
      const sideLane = plots[0]!.centre[0] > ox ? ox - 46.5 : ox + 46.5;
      for (const v of [-16, 16]) {
        specs.push({ points: [[ox - 42, oz + v], [ox + 42, oz + v]], half: 1.1, densityPer100m: 1.35, trip: 'work', speedMul: 0.88, bidirectional: true });
      }
      specs.push({ points: [[sideLane, oz - 42], [sideLane, oz + 42]], half: 1.2, densityPer100m: 1.6, trip: 'work', speedMul: 0.9, bidirectional: true });
      continue;
    }

    if (plots.some((p) => p.id.includes(':rows:'))) {
      // Parallel apartment rows: dense (3 rows at -33, 0, 33) or non-dense (4 rows at -36, -12, 12, 36).
      const dense = plots.some((p) => !!p.form);
      const corridors = dense ? [-16.5, 16.5] : [-24, 0, 24];
      for (const v of corridors) {
        specs.push({ points: [[ox - 42, oz + v], [ox + 42, oz + v]], half: 1.2, densityPer100m: 2.6, trip, speedMul: 0.84, bidirectional: true });
      }
      for (const u of [-44, 44]) {
        specs.push({ points: [[ox + u, oz - 38], [ox + u, oz + 38]], half: 1.1, densityPer100m: 1.75, trip, speedMul: 0.86, bidirectional: true });
      }
      continue;
    }

    if (plots.some((p) => p.id.includes(':lot:'))) {
      // Dense 4-lot block / podium towers: cross promenade + outer walkway.
      const dens = isIndustrial ? 1.6 : 2.9;
      specs.push({ points: [[ox - 44, oz], [ox + 44, oz]], half: 1.3, densityPer100m: dens, trip, speedMul: 0.88, bidirectional: true });
      specs.push({ points: [[ox, oz - 44], [ox, oz + 44]], half: 1.3, densityPer100m: dens, trip, speedMul: 0.88, bidirectional: true });
      continue;
    }

    // Standard `group()` block: 4 rotated rows along `angle` leaving lanes at v = -22, 0, +22.
    let sx = 0, sy = 0;
    for (const p of plots) {
      const a = ((p.yaw % Math.PI) + Math.PI) % Math.PI;
      sx += Math.cos(2 * a); sy += Math.sin(2 * a);
    }
    const angle = Math.atan2(sy, sx) / 2;
    const c = Math.cos(angle), sn = Math.sin(angle);
    const localPt = (u: number, v: number): Pair => [ox + c * u - sn * v, oz + sn * u + c * v];
    const dens = isIndustrial ? 1.4 : 2.3;
    for (const v of [-22, 0, 22]) {
      specs.push({
        points: [localPt(-42, v), localPt(42, v)],
        half: 1.1, densityPer100m: dens, trip, speedMul: 0.82, bidirectional: true,
      });
    }
    for (const u of [-44, 44]) {
      specs.push({
        points: [localPt(u, -32), localPt(u, 32)],
        half: 1.0, densityPer100m: dens * 0.75, trip, speedMul: 0.84, bidirectional: true,
      });
    }
  }

  // ---- (D) Village entrances connecting main roads into villages ----
  for (const e of city.entrances) {
    specs.push({ points: [...e.path], half: 1.4, densityPer100m: 3.0, trip: 'work', speedMul: 0.86, bidirectional: true });
  }

  yield;
  // ---- (E) Schoolyards, parks (Lizhi Park paths) and spare-land gardens ----
  for (const st of s.structures) {
    if (st.kind !== 'facility' || st.facility !== 'school' || !visibleCells.has(st.cell)) continue;
    const [ox, oz] = cellOrigin(st.cell);
    const [ax, az] = st.attach === undefined || st.attach === st.cell ? [ox, oz + CELL_M] : cellOrigin(st.attach);
    const front: Pair = Math.abs(ax - ox) > Math.abs(az - oz) ? [Math.sign(ax - ox), 0] : [0, Math.sign(az - oz)];
    const { at } = facing(ox, oz, front);
    const yard: Pair[] = [at(-28, -4), at(16, -4), at(16, 24), at(-28, 24), at(-28, -4)];
    specs.push({ points: yard, half: 1.1, densityPer100m: 2.2, trip: 'school', speedMul: 0.8, loop: true });
  }
  const places = civicPlaces(s, slice, _noise);
  for (const path of places.paths) {
    if (!path.some((p) => visibleCells.has(worldCell(p[0], p[1])))) continue;
    specs.push({ points: [...path], half: 1.3, densityPer100m: 1.5, trip: 'leisure', speedMul: 0.72, bidirectional: true });
  }
  yield;
  const spare = spareLand(sc, slice, city, _noise);
  for (const [cell, kind] of spare) {
    if (kind !== 'garden') continue;
    const [ox, oz] = cellOrigin(cell);
    const ring: Pair[] = Array.from({ length: 17 }, (_, k) => {
      const a = (k / 16) * Math.PI * 2;
      return [ox + Math.cos(a) * 17, oz + Math.sin(a) * 13];
    });
    specs.push({ points: ring, half: 1.0, densityPer100m: 1.4, trip: 'leisure', speedMul: 0.7, loop: true });
  }

  // ---- Clip every candidate against buildings, landmarks, water & highways, then spawn walkers ----
  const lanes: Lane[] = [];
  const figures: Figure[] = [];
  const walkSpeedBase = (T.speed_kmh.walk * 1000) / HOUR;

  const emitLane = (pts: Pair[], spec: PathSpec, dir: number, isLoop: boolean) => {
    const simple = isLoop ? pts : simplify(pts);
    if (simple.length < 2) return;
    const at = [0];
    const cells: number[] = [worldCell(simple[0]![0], simple[0]![1])];
    for (let i = 1; i < simple.length; i++) {
      at.push(at[i - 1]! + dist(simple[i - 1]!, simple[i]!));
      cells.push(worldCell(simple[i]![0], simple[i]![1]));
    }
    const length = at[at.length - 1]!;
    if (length < 14) return;
    if (!cells.some((c) => visibleCells.has(c))) return;
    const midCell = cells[Math.floor(cells.length / 2)]!;
    const act = activityFor(midCell >= 0 ? areaAt(s, midCell) : undefined);

    // Deterministic world-space seed so panning the board never reshuffles walkers inside a neighborhood.
    const anchor = simple[0]!, tail = simple[simple.length - 1]!;
    const seedA = (Math.round(anchor[0] / 3) * 73856093) ^ (Math.round(anchor[1] / 3) * 19349663) ^ (dir * 83492791);
    const seedB = (Math.round(tail[0] / 3) * 2654435761) ^ (Math.round(tail[1] / 3) * 1597334677);

    const expected = (length / 100) * spec.densityPer100m * act * (spec.bidirectional ? 0.55 : 1);
    const count = Math.floor(expected) + (hashPair(seedA, seedB) < (expected % 1) ? 1 : 0);
    if (count <= 0) return;

    const laneIdx = lanes.push({
      points: simple, at, length, half: spec.half, cells, footpath: true,
      ...(isLoop ? { loop: true as const } : {}),
    }) - 1;

    for (let u = 0; u < count; u++) {
      const r0 = hashPair(seedA + u * 17, seedB + 11);
      const r1 = hashPair(seedA + u * 31, seedB + 29);
      const r2 = hashPair(seedA + u * 47, seedB + 53);
      const r3 = hashPair(seedA + u * 61, seedB + 79);
      const r4 = hashPair(seedA + u * 83, seedB + 97);
      // Organic loose pairing for about a third of strolling neighborhood walkers.
      let frac = (u + r0) / count;
      if (count >= 2 && u % 2 === 1 && r0 < 0.45) {
        const partner = hashPair(seedA + (u - 1) * 17, seedB + 11);
        const pFrac = ((u - 1) + partner) / count;
        frac = (pFrac + 0.015 + r1 * 0.035) % 1;
      }
      figures.push({
        kind: 'walker',
        trip: spec.trip,
        lane: laneIdx,
        start: frac * length,
        side: r1,
        speed: walkSpeedBase * spec.speedMul * (0.82 + 0.36 * r2),
        rank: r3,
        tone: r4,
      });
    }
  };

  yield;
  for (const [i, spec] of specs.entries()) {
    if (i % 8 === 7) yield;
    const samples = resample(spec.points, 3.2);
    if (samples.length < 2) continue;
    const margin = Math.max(0.55, Math.min(0.85, spec.half * 0.55));
    const clear = samples.map((p) => !spec.gone?.has(worldCell(p[0], p[1])) && isClear(p[0], p[1], margin));
    if (spec.loop && clear.every(Boolean)) {
      emitLane(samples, spec, 0, true);
      if (spec.bidirectional) emitLane([...samples].reverse(), spec, 1, true);
      continue;
    }
    let start = -1;
    for (let i = 0; i <= samples.length; i++) {
      const ok = i < samples.length && clear[i]!;
      if (ok && start < 0) start = i;
      else if (!ok && start >= 0) {
        if (i - start >= 4) {
          const span = samples.slice(start, i);
          emitLane(span, spec, 0, false);
          if (spec.bidirectional) emitLane([...span].reverse(), spec, 1, false);
        }
        start = -1;
      }
    }
  }

  return { lanes, figures, stands: 1 };
}

/** Combine road traffic `StreetLife` with board-local `neighborhoodLife` into a single `StreetLife` for `Crowd`. */
export function combineStreetLife(roads: StreetLife, local: StreetLife): StreetLife {
  if (!local.figures.length) return roads;
  if (!roads.figures.length) return local;
  const offset = roads.lanes.length;
  return {
    lanes: [...roads.lanes, ...local.lanes],
    figures: [...roads.figures, ...local.figures.map((f) => ({ ...f, lane: f.lane + offset }))],
    stands: roads.stands,
  };
}
