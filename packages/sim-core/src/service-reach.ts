/**
 * How far people go to a school, a clinic or a hospital (needs-and-mood.md §7): along the roads from where their homes
 * stand, with last month's jams counted as extra kilometres. Derived each time; never saved.
 */
import type { PopKind } from './enums.js';
import { Heap, areaGrid, roadClasses } from './freight.js';
import { apartOf, roadJoins } from './network.js';
import { FACILITY_STOCK, type FacilityType, type ServiceReach, type SliceParams } from './params.js';
import { gap, headOf, KM, roadGraph, shortest, type Tree } from './road-graph.js';
import type { StartNetwork } from './sites.js';
import type { GameState } from './state.js';
import { bikeSlowness, hopSlowness, queueMinutes, type AccessPoint } from './traffic-state.js';
import { middle, places } from './whereabouts.js';

export type ByArea = Map<number, number>;
/** A home or a building further than this from a road, in cells, is off the roads. */
const DOOR_CELLS = 15;

/** How readily people come from this far: 1 within the best distance, then evenly less, and nobody from the farthest on. */
export const reachAt = (R: ServiceReach, km: number): number =>
  (km <= R.best_km ? 1 : km >= R.far_km ? 0 : (R.far_km - km) / (R.far_km - R.best_km));

export interface ServiceWays {
  /** Where people live: each area's old settlement and each zone with homes. */
  homes: { area: number; cell: number }[];
  /** The share of a kind's people in an area at each home, as [index into `homes`, share]. */
  homesOf(area: number, kind: PopKind): [number, number][];
  /** Kilometres of road from a home to a cell, or to an area's old settlement: 0 inside the same area, whose opening services stand among its homes. */
  km(home: number, cell: number): number;
  toOld(home: number, area: number): number;
  areaOf(cell: number): number | undefined;
  /** Every road cell within so many kilometres of a cell's nearest road, and how far it is. */
  around(cell: number, far: number): Map<number, number>;
}

/** The ways to the services, or undefined where no building has a reach. */
export function serviceWays(s: GameState, p: SliceParams, network?: StartNetwork): ServiceWays | undefined {
  if (!p.needs?.reach || !network) return undefined;
  const w = s.grid.width, h = s.grid.height, grid = areaGrid(s), T = p.traffic;
  // the same points the journeys use, worked out here so that the services don't depend on whether traffic is played
  const points: AccessPoint[] = s.areas.flatMap((a) => (a.access === 'playable'
    ? [{ id: a.id, area: a.id, cell: s.blocks.find((b) => b.area === a.id)?.cell ?? a.cells[a.cells.length >> 1]! }] : []));
  const open = new Set(points.map((x) => x.area));
  for (const z of s.zones) if (open.has(z.area)) points.push({ id: points.length, area: z.area, zone: z.id, cell: middle(z, s) });
  const at = places(s, points), homes = points.map((x) => ({ area: x.area!, cell: x.cell }));
  const old = new Map(points.flatMap((x, i) => (x.zone === undefined ? [[x.area!, i] as const] : [])));

  const classes = roadClasses(s, network);
  /** The nearest road to a cell, and how many cells away; a lower cell first. */
  const door = (cell: number): { cell: number; km: number } | undefined => {
    const x = cell % w, y = Math.floor(cell / w);
    for (let r = 0; r <= DOOR_CELLS; r++) for (let dy = -r; dy <= r; dy++) for (const dx of r === Math.abs(dy) ? [0] : [Math.abs(dy) - r, r - Math.abs(dy)]) {
      if (x + dx < 0 || y + dy < 0 || x + dx >= w || y + dy >= h) continue;
      const c = cell + dy * w + dx;
      if (classes.has(c)) return { cell: c, km: r * KM };
    }
    return undefined;
  };
  const doors = homes.map((x) => door(x.cell));
  const g = roadGraph(classes, w, apartOf(s), doors.flatMap((d) => (d ? [d.cell] : [])));
  // schools go in the rush hour and the clinic outside it, but people choose one by the worse of the two
  const felt = T?.felt && s.traffic ? T : undefined, hops = felt ? [0, 1].map((k) => hopSlowness(s.traffic, k)) : [];
  const queue = new Map((felt ? s.traffic!.crossings : []).map((c) => [c.cell, (Math.max(...c.delay.map((d) => queueMinutes(d, felt!))) * felt!.speed_kmh.bike) / 60]));
  const slow = (a: number, b: number) => (felt ? Math.max(...hops.map((hop) => bikeSlowness(hop(a, b), felt))) : 1);
  const cost = Float64Array.from({ length: g.stretches.length * 2 }, (_, l) => {
    const cells = g.stretches[l >> 1]!.cells;
    let km = queue.get(g.cells[headOf(g, l)]!) ?? 0;
    if (!felt) return km + (cells.length - 1) * KM;
    for (let i = 1; i < cells.length; i++) km += KM * (l & 1 ? slow(cells[i]!, cells[i - 1]!) : slow(cells[i - 1]!, cells[i]!));
    return km;
  });
  const on = new Map<number, [number, number]>();                       // a road cell between two crossings: its stretch, and how far along
  g.stretches.forEach((x, i) => { for (let k = 1; k < x.cells.length - 1; k++) on.set(x.cells[k]!, [i, k / (x.cells.length - 1)]); });
  const trees = new Map<number, Tree>(), near = new Map<number, ReturnType<typeof door>>();
  const byRoad = (home: number, cell: number): number => {
    const from = doors[home];
    if (!near.has(cell)) near.set(cell, door(cell));
    const to = near.get(cell);
    if (!from || !to) return Infinity;
    const start = g.at.get(from.cell)!, tree = trees.get(start) ?? (trees.set(start, shortest(g, cost, start)), trees.get(start)!);
    const node = g.at.get(to.cell), mid = on.get(to.cell);
    let d = Infinity;
    if (node !== undefined) d = tree.dist[node]!;
    else if (mid) { const [i, f] = mid, x = g.stretches[i]!; d = Math.min(tree.dist[x.a]! + f * cost[2 * i]!, tree.dist[x.b]! + (1 - f) * cost[2 * i + 1]!); }
    return d + from.km + to.km;
  };
  const saved = new Map((felt ? s.traffic!.saved ?? [] : []).map((x) => [`${x.from}:${x.to}`, (Math.min(...x.minutes) * felt!.speed_kmh.bike) / 60]));
  const km = (home: number, cell: number): number => {
    const from = homes[home]!, d = byRoad(home, cell), to = grid[cell];
    // across the fields inside an area whose roads don't join
    if (d === Infinity) return to === from.area ? gap(from.cell, cell, w) * KM : Infinity;
    return Math.max(d / 5, d - (saved.get(`${from.area}:${to}`) ?? 0));
  };
  const lived = new Map<string, [number, number][]>();
  return {
    homes, km,
    toOld: (home, area) => (homes[home]!.area === area ? 0 : km(home, homes[old.get(area)!]!.cell)),
    homesOf(area, kind) {
      const key = `${area}:${kind}`;
      if (!lived.has(key)) { const m = [...at.homes(area, kind)], all = m.reduce((n, [, x]) => n + x, 0); lived.set(key, m.map(([i, x]) => [i, x / all])); }
      return lived.get(key)!;
    },
    around(cell, far) {
      const out = new Map<number, number>(), from = door(cell), heap = new Heap();
      if (!from) return out;
      out.set(from.cell, from.km); heap.push([-from.km, from.cell]);
      while (heap.size) {
        const [d, c] = heap.pop();
        if (-d > out.get(c)!) continue;
        for (const n of roadJoins(classes, c, w, apartOf(s))) {
          const t = -d + KM * slow(n, c) + (queue.get(c) ?? 0);      // people come towards it
          if (t < far && t < (out.get(n) ?? Infinity)) { out.set(n, t); heap.push([-t, n]); }
        }
      }
      return out;
    },
    areaOf: (cell) => (grid[cell]! >= 0 ? grid[cell] : undefined),
  };
}

/** The services a type of building shares its people with: a clinic and a hospital are both health. */
export const sameService = (a: string, b: string) => FACILITY_STOCK[a as FacilityType] === FACILITY_STOCK[b as FacilityType];
