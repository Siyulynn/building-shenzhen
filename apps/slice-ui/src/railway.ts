import { parseYM, type GameState, type Slice } from '@sz/sim-core';
import { planToWorld, SHENZHEN, type Pair } from '@sz/spatial';
import content from './railway.json';
import { roadPieces, sampleLine, trackJoins } from './road-geometry.js';

// Scenery only (docs/design/systems/railway.md): how the one track of the rules is drawn as the years pass.
export const railwayContent = content;

/** Beyond this slope a train would stall. It sets how long the banks at each end of the viaduct are. */
export const GRADE = .02;
/** Half the drawn bed, in metres: one track, then two. Houses keep at least 12 m from the centreline. */
export const BED = { single: 6.5, double: 11 } as const;
/** Each track's distance from the centreline once there are two. */
export const TRACK_GAP = 5.2;
/** Where the two tracks close up again: the border bridge carries one. */
const NARROWS = [393, 394.6] as const;
/** How far apart the tracks are at a row, 0 to 1. */
export function spread(row: number, double: boolean): number {
  const t = Math.min(1, Math.max(0, (row - NARROWS[0]) / (NARROWS[1] - NARROWS[0])));
  return double ? 1 - t * t * (3 - 2 * t) : 0;
}
/** How much of the crossing's own road stays clear of piers, either side of its middle, in metres. */
const ROOM = 22;

const smooth = (points: Pair[]): Pair[] => {
  let out = points;
  for (let k = 0; k < 2; k++) out = out.flatMap((p, i): Pair[] => {
    const q = out[i + 1];
    if (!q) return [p];
    const at = (t: number): Pair => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    return i === 0 ? [p, at(.75)] : i === out.length - 2 ? [at(.25), q] : [at(.25), at(.75)];
  });
  return out;
};

export interface RailLine {
  /** Plan points from the north end to the south end. Each row is crossed once, so a row names a place on the line. */
  points: Pair[];
  /** The first and last index of the stretch the rules know, between the two ends drawn as scenery. */
  known: [number, number];
  /** Metres from the north end, at each point. */
  metres: number[];
}
const LINES = new WeakMap<Slice, RailLine>();

/** The whole line as it is drawn: the rules' squares eased like the roads, with an end beyond the map at each side. */
export function railLine(slice: Slice): RailLine {
  const kept = LINES.get(slice);
  if (kept) return kept;
  const pieces = roadPieces(trackJoins(slice.startNetwork.routes), SHENZHEN.width, () => 'railway');
  const known = pieces.flatMap(p => p.lines.flatMap(l => sampleLine(l))).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
  const { north, south } = content.beyond as unknown as { north: Pair[]; south: Pair[] };
  const before = smooth([known[0]!, ...north].reverse()), after = smooth([known.at(-1)!, ...south]);
  const points: Pair[] = [], metres: number[] = [];
  const add = (p: Pair) => {
    const last = points.at(-1), d = last ? Math.hypot(p[0] - last[0], p[1] - last[1]) * SHENZHEN.cell_m : 0;
    if (last && (d < .5 || p[1] <= last[1])) return;
    points.push(p);
    metres.push(last ? metres.at(-1)! + d : 0);
  };
  for (const p of before) add(p);
  const first = points.length - 1;
  for (const p of known) add(p);
  const last = points.length - 1;
  for (const p of after) add(p);
  const line: RailLine = { points, known: [first, last], metres };
  LINES.set(slice, line);
  return line;
}

const find = (n: number, less: (i: number) => boolean) => {
  let lo = 0, hi = n - 1;
  while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (less(mid)) lo = mid; else hi = mid; }
  return lo;
};
export interface Place { at: Pair; along: Pair }
const place = ({ points }: RailLine, i: number, t: number): Place => {
  const a = points[i]!, b = points[i + 1]!, l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return { at: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], along: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] };
};
/** Where the line crosses a map row, in plan squares, and which way it heads there, southward. */
export function atRow(line: RailLine, row: number): Place {
  const i = find(line.points.length, k => line.points[k]![1] <= row), [a, b] = [line.points[i]![1], line.points[i + 1]![1]];
  return place(line, i, Math.min(1, Math.max(0, (row - a) / (b - a))));
}
/** The place some metres from the north end. */
export function atMetre(line: RailLine, m: number): Place {
  const i = find(line.metres.length, k => line.metres[k]! <= m), [a, b] = [line.metres[i]!, line.metres[i + 1]!];
  return place(line, i, Math.min(1, Math.max(0, (m - a) / (b - a))));
}

export interface RailPhase {
  /** Two tracks, up on the viaduct. */
  open: boolean;
  /** 0 before the viaduct's works, 1 when trains use it. */
  works: number;
}
export function railPhase(s: Pick<GameState, 'date'>): RailPhase {
  const from = parseYM(content.viaduct.works), to = parseYM(content.viaduct.opens);
  return { open: s.date >= to, works: Math.min(1, Math.max(0, (s.date - from + 1) / (to - from + 1))) };
}

/** Rows where a road goes over the track, by their middle. */
export function crossings(slice: Slice, roads: ReadonlySet<number>): number[] {
  const W = SHENZHEN.width;
  return slice.startNetwork.routes.filter(r => r.kind === 'railway').flatMap(r => r.cells)
    .filter(c => roads.has(c)).map(c => Math.floor(c / W) + .5).sort((a, b) => a - b);
}

export interface Rise {
  /** Rows carried on piers: the real viaduct, and any later road that meets its banks too low to pass under. */
  spans: [number, number][];
  /** Height of the rails above the ground, in metres, at a row. */
  lift(row: number): number;
}
/**
 * The raised line. The viaduct keeps its real length. A bank leads down from each end; a road over the bank gets a
 * bridge there when the trains can still come down to the next road on the level.
 */
export function rise(rows: readonly number[]): Rise {
  const { rows: [from, to], deck_m: deck } = content.viaduct as unknown as { rows: [number, number]; deck_m: number };
  const run = deck / GRADE / SHENZHEN.cell_m, half = .5;
  let [top, bottom] = [from, to];
  // a road met on a bank moves that end of the deck past it
  for (const r of [...rows].reverse()) if (r < top && r + half > top - run && !rows.some(q => q < r && q > r - half - run)) top = r - half;
  for (const r of rows) if (r > bottom && r - half < bottom + run && r + half + run < content.station.platforms[0]!) bottom = r + half;
  const spans: [number, number][] = [[from, to]];
  if (top < from) spans.unshift([top, Math.min(from, top + 2 * half)]);
  if (bottom > to) spans.push([Math.max(to, bottom - 2 * half), bottom]);
  const level = rows.filter(r => r < top || r > bottom);
  const lift = (row: number) => {
    const off = row < top ? top - row : row > bottom ? row - bottom : 0;
    const high = deck - off * SHENZHEN.cell_m * GRADE;
    // a road left on the level holds the rails down beside it
    return Math.max(0, level.reduce((h, r) => Math.min(h, Math.max(0, Math.abs(row - r) - .12) * SHENZHEN.cell_m * GRADE), high));
  };
  return { spans, lift };
}

/** Rows for the piers of a span, 22 m apart, moved off any road that passes below. */
export function piers([from, to]: [number, number], rows: readonly number[]): number[] {
  const out: number[] = [], n = Math.max(1, Math.round((to - from) * SHENZHEN.cell_m / 22)), clear = ROOM / SHENZHEN.cell_m;
  for (let i = 0; i <= n; i++) {
    const row = from + (to - from) * i / n, road = rows.find(r => Math.abs(r - row) < clear);
    const at = road === undefined ? row : road + (row < road ? -clear : clear);
    if (!out.length || at - out.at(-1)! > .05) out.push(at);
  }
  return out;
}

/** Metres a second, and seconds stopped at the platform or out of sight before the way back. */
export const TRAIN = { speed: 15, stop: 24, away: 14, coaches: 7, coach: 23.5, loco: 20 } as const;
export const TRAIN_LENGTH = TRAIN.loco + TRAIN.coaches * TRAIN.coach;
export interface RunningTrain { /** Metres from the north end to its nose. */ nose: number; /** 1 heads south. */ way: 1 | -1; track: 0 | 1 }

/** Trains on the line after some seconds: one there and back on a single track, one each way on two. */
export function trainsAt(line: RailLine, seconds: number, double: boolean): RunningTrain[] {
  const total = line.metres.at(-1)! + TRAIN_LENGTH;
  const i = find(line.points.length, k => line.points[k]![1] <= content.station.row), platform = line.metres[i]! + TRAIN_LENGTH / 2;
  const run = total / TRAIN.speed + TRAIN.stop, lap = 2 * (run + TRAIN.away);
  /** How far a train has gone `t` seconds after it came into sight, with its stop. */
  const gone = (t: number, stop: number) => {
    const reach = stop / TRAIN.speed;
    return t <= reach ? t * TRAIN.speed : t <= reach + TRAIN.stop ? stop : (t - TRAIN.stop) * TRAIN.speed;
  };
  const stops = { 1: platform, [-1]: total - platform } as Record<1 | -1, number>;
  const train = (t: number, way: 1 | -1): RunningTrain | undefined => {
    if (t < 0 || t > run) return undefined;
    const g = gone(t, stops[way]);
    return { way, track: double && way === -1 ? 1 : 0, nose: way === 1 ? g : line.metres.at(-1)! - g };
  };
  // the clock starts with the southbound train at the platform
  const t = (stops[1] / TRAIN.speed + TRAIN.stop / 2 + seconds) % lap;
  const half = lap / 2, found = double ? [train(t % half, 1), train((t + half * .55) % half, -1)] : [train(t, 1), train(t - half, -1)];
  return found.filter(x => x !== undefined);
}

export const railWorld = (p: Pair): Pair => planToWorld(p, SHENZHEN.cell_m) as Pair;
