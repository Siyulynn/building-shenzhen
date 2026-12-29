import { apartOf, landCoverAt, type Slice } from '@sz/sim-core';
import type { Pair } from '@sz/spatial';
import { riverClearance } from './campaign-river.js';
import type { LiveCity } from './live-city.js';
import type { Scene } from './map.js';
import { currentJoins } from './road-geometry.js';

// Scenery only (city-building.md, "Village entrances"). An entrance joins nothing in the rules.

/** Metres across an entrance's street. */
export const STREET = 6;
/** How far from its end a road looks for a village, and half its square end. */
const REACH = 60, TIP = 11;
/** Average floors around an entrance once a village has mostly been rebuilt. */
const REBUILT = 4;

export interface Entrance {
  /** The road's last square. */
  cell: number;
  /** From the road's end to the houses, in world metres. */
  path: Pair[];
  /** The forecourt's middle and outline. */
  centre: Pair; court: Pair[];
  /** Unit step from the forecourt into the village. */
  along: Pair;
  /** An archway stands at the road. */
  gate: boolean;
}

const nearest = (p: Pair, a: Pair, b: Pair): Pair => {
  const dx = b[0] - a[0], dz = b[1] - a[1], l = dx * dx + dz * dz;
  const t = l ? Math.min(1, Math.max(0, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / l)) : 0;
  return [a[0] + dx * t, a[1] + dz * t];
};

/** Squares where a paved road stops, each with its one neighbour. */
export function deadEnds(scene: Scene, slice: Slice, cells: Iterable<number>): Map<number, number> {
  const laid = new Set(scene.roads), { routes } = slice.startNetwork, ends = new Map<number, number>();
  const rail = new Set(routes.filter(r => r.kind === 'railway').flatMap(r => r.cells));
  const candidates = [...cells].filter(c => laid.has(c) && !scene.bridges.has(c) && !rail.has(c));
  if (!candidates.length) return ends;
  const roads = new Set([...laid, ...scene.building.map(b => b.cell), ...routes.filter(r => r.kind === 'road').flatMap(r => r.cells)]);
  const joins = currentJoins(roads, scene.state.grid.width, apartOf(scene.state));
  for (const c of candidates) if (joins.get(c)?.length === 1) ends.set(c, joins.get(c)![0]!);
  return ends;
}

export function entrances(scene: Scene, slice: Slice, city: LiveCity): Entrance[] {
  const { state } = scene, { width } = state.grid, out: Entrance[] = [];
  // Near the edge of the view the houses an entrance depends on aren't all known, so it waits until they are.
  const seen = new Set(city.cells), inner = city.cells.filter(c => [3, -3, 3 * width, -3 * width].every(d => seen.has(c + d)));
  const ends = deadEnds(scene, slice, inner);
  if (!ends.size) return out;
  const cover = slice.tick.landcover, rail = slice.startNetwork.routes.filter(r => r.kind === 'railway').flatMap(r => r.cells);
  const shut = new Set([...scene.structures.map(s => s.cell), ...state.cellWorks.filter(w => w.workDone > 0 && w.stage !== 'serviced' && !w.upgrade).map(w => w.cell), ...rail]);
  const all = [...city.plots, ...city.houses], old = [...city.plots.filter(p => p.id.startsWith('site:')), ...city.houses];
  for (const [cell, back] of ends) {
    const at: Pair = [cell % width * 100, Math.floor(cell / width) * 100];
    const on: Pair = [Math.sign(cell % width - back % width), Math.sign(Math.floor(cell / width) - Math.floor(back / width))];
    const tip: Pair = [at[0] + on[0] * TIP, at[1] + on[1] * TIP];
    const boxes = all.filter(p => Math.abs(p.centre[0] - at[0]) < 300 && Math.abs(p.centre[1] - at[1]) < 300);
    const open = (x: number, z: number, room: number) => {
      const c = Math.round(z / 100) * width + Math.round(x / 100), kind = cover && landCoverAt(cover, c);
      if (shut.has(c) || kind === 'water' || kind === 'pond' || riverClearance(x, z) < room) return false;
      return boxes.every(p => {
        const dx = x - p.centre[0], dz = z - p.centre[1], k = Math.cos(p.yaw), s = Math.sin(p.yaw);
        return Math.abs(k * dx + s * dz) > p.width / 2 + room || Math.abs(k * dz - s * dx) > p.depth / 2 + room;
      });
    };
    // The nearest wall of each old house, less a doorstep.
    const near = old.map(h => {
      const dx = tip[0] - h.centre[0], dz = tip[1] - h.centre[1], c = Math.cos(h.yaw), s = Math.sin(h.yaw);
      const u = Math.max(-h.width / 2, Math.min(h.width / 2, c * dx + s * dz)), v = Math.max(-h.depth / 2, Math.min(h.depth / 2, c * dz - s * dx));
      const x = h.centre[0] + c * u - s * v, z = h.centre[1] + s * u + c * v, l = Math.hypot(x - tip[0], z - tip[1]), d = l - 3;
      return { market: 'market' in h && h.market, p: [tip[0] + (x - tip[0]) * d / (l || 1), tip[1] + (z - tip[1]) * d / (l || 1)] as Pair, d };
    })
      .filter(({ p, d }) => d > 9 && d <= REACH && (p[0] - tip[0]) * on[0] + (p[1] - tip[1]) * on[1] > -.6 * d)
      .sort((a, b) => a.d - b.d);
    const goal = near.slice(0, 40).find(({ p, d }) => Array.from({ length: Math.ceil(d / 3) + 1 }, (_, i) => i / Math.ceil(d / 3))
      .every(t => open(tip[0] + (p[0] - tip[0]) * t, tip[1] + (p[1] - tip[1]) * t, STREET / 2 - .5)));
    if (!goal) continue;
    const { p, d, market } = goal, along: Pair = [(p[0] - tip[0]) / d, (p[1] - tip[1]) / d];
    // The forecourt runs all the way from the road to their doors.
    const deep = d / 2 + 2, centre: Pair = [p[0] - along[0] * (deep - 2), p[1] - along[1] * (deep - 2)];
    // A rectangle with well-rounded corners, square to the street.
    const court = Array.from({ length: 28 }, (_, i): Pair => {
      const a = i / 28 * Math.PI * 2, r = (v: number) => Math.sign(v) * Math.abs(v) ** .45, u = r(Math.cos(a)) * deep, v = r(Math.sin(a)) * 17;
      return [centre[0] + along[0] * u - along[1] * v, centre[1] + along[1] * u + along[0] * v];
    });
    // Only the village's own houses count, and the market never gets an archway.
    const around = old.filter(b => Math.hypot(b.centre[0] - p[0], b.centre[1] - p[1]) < 80);
    const gate = !market && around.length > 3 && around.reduce((n, b) => n + ('floors' in b ? b.floors : b.height / 3), 0) / around.length >= REBUILT;
    out.push({ cell, path: [tip, p], centre, court, along, gate });
  }
  return out;
}

/** The squares an entrance passes through. */
export const entranceCells = (list: readonly Entrance[], width: number) => list.flatMap(({ path: [a, b], court }) =>
  [...Array.from({ length: 21 }, (_, k): Pair => [a![0] + (b![0] - a![0]) * k / 20, a![1] + (b![1] - a![1]) * k / 20]), ...court]
    .map(([x, z]) => Math.round(z / 100) * width + Math.round(x / 100)));

/** Does a point stand on an entrance's street or forecourt? */
export const onEntrance = (list: readonly Entrance[], x: number, z: number, radius: number) => list.some(e => {
  const p = nearest([x, z], e.path[0]!, e.path[1]!);
  return Math.hypot(p[0] - x, p[1] - z) < STREET / 2 + radius || Math.hypot(e.centre[0] - x, e.centre[1] - z) < 12 + radius;
});
