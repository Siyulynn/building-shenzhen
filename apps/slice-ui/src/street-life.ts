/**
 * The people and vehicles seen on the roads (docs/design/systems/street-life.md). They are drawn from last month's
 * finished traffic and change nothing in the sim. Pure: which figures there are and where each is at a given second.
 */
import { LOADS, PERIODS, type LoadKind, type Slice } from '@sz/sim-core';
import { planToWorld, SHENZHEN, type Pair } from '@sz/spatial';
import { PAVEMENT, centrelines } from './campaign-streets.js';
import { heldRoads, heldStreets, TRACED_HALF } from './old-town.js';
import { sampleLine } from './road-geometry.js';
import type { Scene } from './map.js';
import { areaAt } from './views.js';

export const FIGURES = ['walker', 'bike', 'van', 'lorry', 'bus'] as const;
export type FigureKind = (typeof FIGURES)[number];
/** The most figures ever drawn. Above it people and bicycles thin out alike on every road, so the fullest still looks fullest. */
export const MOST_DRAWN = 600;
/** The most worked out for the whole city, before the view picks the ones near it. */
const MOST = 12_000;

/** One way along one run of road, in world metres, with the distance to each point and the cell it is in. */
export interface Lane { points: Pair[]; at: number[]; length: number; /** Half the pavement, in metres. */ half: number; cells: number[] }
export interface Figure { kind: FigureKind; trip: LoadKind; lane: number; start: number; side: number; speed: number; /** 0 to 1: the lowest are the last to go when figures are thinned. */ rank: number }
export interface StreetLife { lanes: Lane[]; figures: Figure[]; /** Real travellers and vehicles per figure drawn. */ stands: number }

type Noise = (a: number, b: number) => number;
const HOUR = 3600, near = (a: Pair, b: Pair) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/**
 * The rush hour all over the city, so that moving the camera never reshuffles it. How many are on a stretch at one moment is how many pass in an hour times how long they take
 * to pass it, so a jammed road is both fuller and slower.
 */
export function streetLife(sc: Scene, slice: Slice, noise: Noise): StreetLife {
  const s = sc.state, T = slice.params.traffic, none = { lanes: [], figures: [], stands: 1 };
  if (!T || !s.traffic) return none;
  const width = s.grid.width, k = PERIODS.indexOf('peak'), hours = T.hours_day.peak * T.days_month;
  const roads = new Set([...slice.startNetwork.routes.filter((r) => r.kind === 'road').flatMap((r) => r.cells), ...sc.roads]);
  const held = heldRoads(sc), traced = heldStreets(held), pieces = new Map(centrelines(sc, slice, roads, roads).pieces.map((p) => [p.cell, p]));
  const middle = (c: number): Pair => [c % width + .5, Math.floor(c / width) + .5];
  const edge = (a: number, b: number): Pair => { const [p, q] = [middle(a), middle(b)]; return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; };

  /** The drawn line through a cell, from the side it is entered by to the side it is left by. */
  function through(cell: number, from: number | undefined, to: number | undefined): Pair[] {
    const a = from === undefined ? middle(cell) : edge(from, cell), b = to === undefined ? middle(cell) : edge(cell, to);
    const lines = (pieces.get(cell)?.lines ?? []).map(sampleLine);
    const run = (p: Pair, q: Pair) => {
      for (const l of lines) {
        const [x, y] = [l[0]!, l[l.length - 1]!];
        if (near(x, p) < .1 && near(y, q) < .1) return l;
        if (near(y, p) < .1 && near(x, q) < .1) return [...l].reverse();
      }
      return undefined;
    };
    return run(a, b) ?? [...(run(a, middle(cell)) ?? [a]), ...(run(middle(cell), b) ?? [b])];
  }

  // how people travel to work stands for how everybody does
  const by = s.traffic.commute.reduce((n, c) => ({ walk: n.walk + c.by.walk, bike: n.bike + c.by.bike, ride: n.ride + c.by.ride }), { walk: 0, bike: 0, ride: 0 });
  const riders = by.bike + by.ride, cycling = riders > 0 ? by.bike / riders : 1;
  const perPerson = cycling * T.pcu.bike + ((1 - cycling) * T.pcu.motor) / T.ride.seats;

  const lanes: Lane[] = [], wanted: { kind: FigureKind; trip: LoadKind; lane: number; n: number; speed: number }[] = [];
  const kmIn = new Map<number, number>(), walks: { lane: number; area: number; km: number }[] = [];
  for (const r of s.traffic.roads) for (let i = 1; i < r.cells.length; i++) {
    const a = areaAt(s, r.cells[i]!);
    if (a) kmIn.set(a, (kmIn.get(a) ?? 0) + SHENZHEN.cell_m / 1000);
  }
  for (const r of s.traffic.roads) {
    for (const [d, line] of [r.cells, [...r.cells].reverse()].entries()) {
      const slow = Math.max(1, r.slow[k]![d]!), load = r.pcu[k]![d]!;
      const seen = (c: number) => roads.has(c) && !held.has(c);
      for (let i = 0; i < line.length;) {
        // through the old town, people keep to the street that is drawn there
        const old = traced.map((t) => { let j = i; while (t.cells.includes(line[j]!)) j++; return { t, j }; }).sort((a, b) => b.j - a.j)[0];
        if (!seen(line[i]!) && !(old && old.j > i + 1)) { i++; continue; }
        let j = i, plan: Pair[] = [];
        const inCell: number[] = [];
        if (!seen(line[i]!)) {
          j = old!.j - 1;
          const first = middle(line[i]!), way = old!.t.line, back = near(way[0]!, first) > near(way[way.length - 1]!, first);
          plan = back ? [...way].reverse() : [...way];
          for (const p of plan) inCell.push(Math.floor(p[1]) * width + Math.floor(p[0]));
        } else {
          while (j + 1 < line.length && seen(line[j + 1]!)) j++;
          for (let u = i; u <= j; u++) for (const p of through(line[u]!, line[u - 1], line[u + 1])) {
            if (plan.length && near(plan[plan.length - 1]!, p) < 1e-6) continue;
            plan.push(p); inCell.push(line[u]!);
          }
        }
        const run = line.slice(i, j + 1), half = seen(line[i]!) ? (PAVEMENT[r.class] ?? PAVEMENT.street!) / 2 : TRACED_HALF;
        i = j + 1;
        const points = plan.map((p) => planToWorld(p, SHENZHEN.cell_m)), at = [0];
        for (let u = 1; u < points.length; u++) at.push(at[u - 1]! + near(points[u - 1]!, points[u]!));
        const length = at[at.length - 1]!, km = length / 1000;
        if (length < 20) continue;
        const lane = lanes.push({ points, at, length, half, cells: inCell }) - 1;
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
        if (area) walks.push({ lane, area, km });
      }
    }
  }
  // people on foot are not counted by road: spread each area's evenly over its roads, both ways
  const walkKm = (T.local_km + T.bike_from_km) / 2;
  for (const w of walks) {
    const n = s.traffic.commute.find((c) => c.area === w.area)?.by.walk ?? 0, all = kmIn.get(w.area) ?? 0;
    if (n <= 0 || all <= 0) continue;
    const walking = (n * 2 * T.peak_share.work * walkKm) / T.speed_kmh.walk / T.hours_day.peak;
    wanted.push({ kind: 'walker', trip: 'work', lane: w.lane, n: (walking * w.km) / (2 * all), speed: (T.speed_kmh.walk * 1000) / HOUR });
  }

  const total = wanted.reduce((n, w) => n + w.n, 0), stands = Math.max(1, total / MOST), figures: Figure[] = [];
  let owed = .5;                                          // carried along, so thinning loses nobody overall
  wanted.forEach((w, i) => {
    owed += w.n / stands;
    const n = Math.floor(owed), first = figures.length, lane = lanes[w.lane]!;
    owed -= Math.floor(owed);
    for (let u = 0; u < n; u++) {
      const r = noise(i + 11, first + u);
      figures.push({ kind: w.kind, trip: w.trip, lane: w.lane, start: ((u + r) / n) * lane.length, side: noise(first + u, i + 7), speed: w.speed * (.85 + .3 * noise(u + 3, i)), rank: noise(first + u + 5, i + 29) });
    }
  });
  return { lanes, figures, stands };
}

export interface Pose { x: number; z: number; yaw: number; size: number; cell: number }
/** Where a figure is after `seconds`. It goes round its own stretch, small at both ends so it never pops in or out. */
export function poseOf(life: StreetLife, f: Figure, seconds: number): Pose {
  const l = life.lanes[f.lane]!, d = (f.start + f.speed * seconds) % l.length;
  let i = 1;
  while (i < l.at.length - 1 && l.at[i]! < d) i++;
  const a = l.points[i - 1]!, b = l.points[i]!, step = l.at[i]! - l.at[i - 1]! || 1, t = (d - l.at[i - 1]!) / step;
  const dx = (b[0] - a[0]) / step, dz = (b[1] - a[1]) / step, { half } = l;
  // traffic keeps right: motors by the middle, bicycles outside them, people on foot along the edge
  const off = f.kind === 'walker' ? half - .4 + 1.8 * f.side : f.kind === 'bike' ? half * (.55 + .38 * f.side) : half * .32;
  return { x: a[0] + (b[0] - a[0]) * t - dz * off, z: a[1] + (b[1] - a[1]) * t + dx * off, yaw: Math.atan2(dx, dz),
    size: Math.min(1, d / 6, (l.length - d) / 6), cell: l.cells[i]! };
}

/** What share of the figures near the camera to draw. Vehicles are few and always drawn, so only people and bicycles thin out. */
export const keepShare = (near: readonly Figure[], most = MOST_DRAWN) => {
  const crowd = near.filter((f) => f.kind === 'walker' || f.kind === 'bike').length, rest = near.length - crowd;
  return crowd ? Math.max(0, Math.min(1, (most - rest) / crowd)) : 1;
};
export const isDrawn = (f: Figure, keep: number) => (f.kind !== 'walker' && f.kind !== 'bike') || f.rank < keep;
