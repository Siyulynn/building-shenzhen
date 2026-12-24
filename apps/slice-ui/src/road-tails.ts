import { apartOf, landCoverAt, type Slice } from '@sz/sim-core';
import { planToWorld, SHENZHEN, type Pair } from '@sz/spatial';
import { riverClearance } from './campaign-river.js';
import type { LiveCity } from './live-city.js';
import type { Scene } from './map.js';
import { marketLanes, marketStreets } from './old-town.js';
import { currentJoins } from './road-geometry.js';

// Scenery only (city-building.md, "Where a road ends"). A lane joins nothing in the rules.

/** Half a lane, and how far from its end a road looks for something to join, in metres. */
const HALF = 2.5, REACH = 200;
const world = (line: readonly Pair[]) => line.map((p): Pair => [...planToWorld(p, SHENZHEN.cell_m)]);
const marketWays = [...marketLanes.map(ring => world([...ring, ring[0]!])), ...marketStreets.map(world)];

const nearest = (p: Pair, a: Pair, b: Pair): Pair => {
  const dx = b[0] - a[0], dz = b[1] - a[1], l = dx * dx + dz * dz;
  const t = l ? Math.min(1, Math.max(0, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / l)) : 0;
  return [a[0] + dx * t, a[1] + dz * t];
};

/** Squares where a paved road stops with only one neighbour. */
export function deadEnds(scene: Scene, slice: Slice, cells: Iterable<number>) {
  const laid = new Set(scene.roads), routes = slice.startNetwork.routes;
  const rail = new Set(routes.filter(r => r.kind === 'railway').flatMap(r => r.cells));
  const roads = new Set([...laid, ...scene.building.map(b => b.cell), ...routes.filter(r => r.kind === 'road').flatMap(r => r.cells)]);
  const candidates = [...cells].filter(c => laid.has(c) && !scene.bridges.has(c) && !rail.has(c)), ends = new Map<number, number>();
  if (candidates.length) {
    const joins = currentJoins(roads, scene.state.grid.width, apartOf(scene.state));
    for (const c of candidates) if (joins.get(c)?.length === 1) ends.set(c, joins.get(c)![0]!);
  }
  return { ends, roads, rail };
}

/** Earth lanes that carry paved roads on from where they stop: to the nearest old lanes, and to a road ahead. Ends with no old lane near stay bare. */
export function roadTails(scene: Scene, slice: Slice, city: LiveCity, villageLanes: readonly (readonly Pair[])[]): Pair[][] {
  const { state } = scene, { width } = state.grid, out: Pair[][] = [];
  // Near the edge of the view the houses and lanes a tail depends on aren't all known, so it waits until they are.
  const seen = new Set(city.cells), inner = city.cells.filter(c => [4, -4, 4 * width, -4 * width].every(d => seen.has(c + d)));
  const { ends, roads, rail } = deadEnds(scene, slice, inner);
  if (!ends.size) return out;
  const cover = slice.tick.landcover;
  const shut = new Set([...scene.structures.map(s => s.cell), ...state.cellWorks.filter(w => w.stage !== 'serviced').map(w => w.cell), ...rail]);
  const all = [...city.plots, ...city.houses];
  let boxes = all;
  // Buildings, water, railways and works all stop a lane.
  const clear = (line: readonly Pair[]) => line.slice(1).every((b, i) => {
    const a = line[i]!, n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3);
    return Array.from({ length: n + 1 }, (_, k): Pair => [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]).every(([x, z]) => {
      const cell = Math.round(z / 100) * width + Math.round(x / 100), kind = cover && landCoverAt(cover, cell);
      if (shut.has(cell) || kind === 'water' || kind === 'pond' || riverClearance(x, z) < HALF) return false;
      return boxes.every(p => {
        const dx = x - p.centre[0], dz = z - p.centre[1], c = Math.cos(p.yaw), s = Math.sin(p.yaw);
        return Math.abs(c * dx + s * dz) > p.width / 2 + HALF || Math.abs(c * dz - s * dx) > p.depth / 2 + HALF;
      });
    });
  });
  for (const [cell, back] of ends) {
    const at: Pair = [cell % width * 100, Math.floor(cell / width) * 100];
    boxes = all.filter(p => Math.abs(p.centre[0] - at[0]) < 460 && Math.abs(p.centre[1] - at[1]) < 460);
    // Unit step onward, away from the road's last square.
    const on: Pair = [Math.sign(cell % width - back % width), Math.sign(Math.floor(cell / width) - Math.floor(back / width))];
    // Straight, or with one of two gentle bends, or squared off: the first that misses the houses.
    const reach = (to: Pair): Pair[] | undefined => {
      const bend = (k: number): Pair => [(at[0] + to[0]) / 2 + (to[1] - at[1]) * k, (at[1] + to[1]) / 2 - (to[0] - at[0]) * k];
      return [[at, to], ...[.08, -.08, .15, -.15, .22, -.22, .3, -.3].map(k => [at, bend(k), to])].find(clear);
    };
    const near = [...marketWays, ...villageLanes].flatMap(way => way.slice(1).map((b, i) => nearest(at, way[i]!, b)))
      .map(p => ({ p, d: Math.hypot(p[0] - at[0], p[1] - at[1]) }))
      .filter(({ p, d }) => d > 8 && d <= REACH && (p[0] - at[0]) * on[0] + (p[1] - at[1]) * on[1] > -.5 * d)
      .sort((a, b) => a.d - b.d);
    if (!near.length) continue;
    // The nearest road ahead, straight on or a little to one side.
    const ahead = [[2, 0], [2, -1], [2, 1], [3, 0], [3, -1], [3, 1]].map(([f, s]) => cell + on[0] * f! - on[1] * s! + (on[1] * f! + on[0] * s!) * width);
    if (!roads.has(cell + on[0] + on[1] * width)) for (const c of ahead) {
      const line = roads.has(c) && !rail.has(c) && reach([c % width * 100, Math.floor(c / width) * 100]);
      if (line) { out.push(line); break; }
    }
    // Up to two, going clearly different ways.
    const ways: Pair[] = [];
    for (const { p, d } of near.slice(0, 24)) {
      const way: Pair = [(p[0] - at[0]) / d, (p[1] - at[1]) / d];
      if (ways.length > 1 || ways.some(w => w[0] * way[0] + w[1] * way[1] > .5)) continue;
      // A little past the lane's edge if there's room, so that the two run together.
      const line = reach([p[0] + way[0] * 12, p[1] + way[1] * 12]) ?? reach(p);
      if (line) { out.push(line); ways.push(way); }
    }
  }
  return out;
}

/** The squares a lane passes through. */
export const tailCells = (tails: readonly (readonly Pair[])[], width: number) => tails.flatMap(line => line.slice(1).flatMap((b, i) => {
  const a = line[i]!, n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 10);
  return Array.from({ length: n + 1 }, (_, k) =>
    Math.round((a[1] + (b[1] - a[1]) * k / n) / 100) * width + Math.round((a[0] + (b[0] - a[0]) * k / n) / 100));
}));

/** Does a point stand on one of the lanes? */
export const onTail = (tails: readonly (readonly Pair[])[], x: number, z: number, radius: number) =>
  tails.some(line => line.slice(1).some((b, i) => { const p = nearest([x, z], line[i]!, b); return Math.hypot(p[0] - x, p[1] - z) < HALF + radius; }));
