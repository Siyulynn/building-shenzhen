/** The roads as a graph of crossings and stretches, and the shortest ways over it (traffic-and-logistics.md §4.1). */
import { Heap } from './freight.js';
import { roadJoins, type RoadsApart } from './network.js';
import { ROAD_CLASSES, type RoadClass } from './params.js';

export const KM = 0.1;                                              // 100 m cells
export const sum = (xs: Iterable<number>) => { let n = 0; for (const x of xs) n += x; return n; };
export const gap = (a: number, b: number, w: number) => Math.abs((a % w) - (b % w)) + Math.abs(Math.floor(a / w) - Math.floor(b / w));
/** The cell nearest `to`; the lower cell on a tie. */
export function nearest(cells: Iterable<number>, to: number, w: number): number | undefined {
  let best: number | undefined, d = Infinity;
  for (const c of cells) { const n = gap(c, to, w); if (n < d || (n === d && c < best!)) { d = n; best = c; } }
  return best;
}

/** A stretch between two nodes. Directed link 2i runs a → b along `cells`; 2i + 1 runs back. */
export interface Stretch { a: number; b: number; cells: number[]; class: RoadClass; km: number }
export interface RoadGraph { cells: number[]; at: ReadonlyMap<number, number>; degree: number[]; stretches: Stretch[]; out: number[][] }
export const headOf = (g: RoadGraph, link: number) => (link & 1 ? g.stretches[link >> 1]!.a : g.stretches[link >> 1]!.b);

/** The roads as nodes (crossings, ends, class changes and `stops`) and the stretches between them. */
export function roadGraph(classes: ReadonlyMap<number, RoadClass>, width: number, apart: RoadsApart | undefined, stops: Iterable<number>): RoadGraph {
  const joins = new Map([...classes.keys()].sort((a, b) => a - b).map((c) => [c, roadJoins(classes, c, width, apart).sort((a, b) => a - b)]));
  const nodes = new Set<number>();
  for (const c of stops) if (classes.has(c)) nodes.add(c);
  for (const [c, ns] of joins) if (ns.length !== 2 || ns.some((n) => classes.get(n) !== classes.get(c))) nodes.add(c);
  const seen = new Set<number>();
  const flood = (from: number) => { const q = [from]; seen.add(from); for (const c of q) for (const n of joins.get(c)!) if (!seen.has(n)) { seen.add(n); q.push(n); } };
  for (const c of nodes) if (!seen.has(c)) flood(c);
  for (const c of joins.keys()) if (!seen.has(c)) { nodes.add(c); flood(c); }          // a ring on its own
  const cells = [...nodes].sort((a, b) => a - b), at = new Map(cells.map((c, i) => [c, i]));
  const stretches: Stretch[] = [], out: number[][] = cells.map(() => []);
  for (const [a, start] of cells.entries()) for (const first of joins.get(start)!) {
    const path = [start, first];
    while (!at.has(path.at(-1)!)) path.push(joins.get(path.at(-1)!)!.find((n) => n !== path.at(-2))!);
    const b = at.get(path.at(-1)!)!;
    if (b <= a) continue;                                    // the other end adds it; a loop back to its start goes nowhere
    const k = ROAD_CLASSES[Math.min(...path.map((c) => ROAD_CLASSES.indexOf(classes.get(c)!)))]!;
    out[a]!.push(2 * stretches.length); out[b]!.push(2 * stretches.length + 1);
    stretches.push({ a, b, cells: path, class: k, km: (path.length - 1) * KM });
  }
  return { cells, at, degree: cells.map((c) => joins.get(c)!.length), stretches, out };
}

export interface Tree { dist: Float64Array; via: Int32Array }
/** Shortest paths from a node. Ties keep the first way found, and nodes leave the heap lowest cell first. */
export function shortest(g: RoadGraph, cost: Float64Array, from: number): Tree {
  const dist = new Float64Array(g.cells.length).fill(Infinity), via = new Int32Array(g.cells.length).fill(-1), heap = new Heap();
  dist[from] = 0; heap.push([0, from]);
  while (heap.size) {
    const [d, n] = heap.pop();
    if (-d > dist[n]!) continue;
    for (const l of g.out[n]!) {
      const m = headOf(g, l), t = dist[n]! + cost[l]!;
      if (t < dist[m]!) { dist[m] = t; via[m] = l; heap.push([-t, m]); }
    }
  }
  return { dist, via };
}
export function walkBack(g: RoadGraph, tree: Tree, to: number, visit: (link: number) => void): void {
  for (let n = to; tree.via[n]! >= 0;) { const l = tree.via[n]!; visit(l); n = headOf(g, l ^ 1); }
}
