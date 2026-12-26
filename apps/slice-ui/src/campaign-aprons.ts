import { isFormable, railwayCells, type Slice } from '@sz/sim-core';
import { planToWorld, SHENZHEN, type Pair } from '@sz/spatial';
import { riverClearance } from './campaign-river.js';
import { centrelines, PAVEMENT } from './campaign-streets.js';
import { onEntrance } from './entrances.js';
import { landNow } from './land-now.js';
import { corners } from './landmark-sites.js';
import type { LiveCity, LivePlot } from './live-city.js';
import type { Scene } from './map.js';
import { fabricLayout } from './pilot/fabric.js';
import { overlap, placeDirectory, touched } from './places.js';
import { sampleLine } from './road-geometry.js';

type Shape = readonly Pair[];
const complete = (p: LivePlot) => (p.stage === 'settled' || p.stage === 'extended')
  && (p.builtUse === 'commercial' || p.builtUse === 'industrial');

/** Grow a paved rectangle out of the front wall. A long drive is justified only
 * when it meets the shoulder. A blocked drive can still have a short yard. */
export function doorstep(p: LivePlot, streets: Shape[], clear: (shape: Pair[]) => boolean): Pair[][] {
  if (!complete(p)) return [];
  // Dense buildings occupy the lot. Ordinary silhouettes and near models
  // share a smaller, offset shell. Keep its side court and annex open.
  const loading = p.builtUse === 'industrial', layout = p.form ? undefined : fabricLayout(p.id);
  const front = p.depth * (layout ? layout.z + layout.d / 2 : .5);
  const axis = p.width * (layout?.x ?? 0);
  const pad = (half: number, length: number) =>
    corners([axis - half, front, axis + half, front + length], -p.yaw, p.centre);
  const half = Math.min(p.width * (layout?.w ?? 1) * .45, loading ? 10 : 8);
  const atRoad = (w: number, depth: number) => {
    const shape = pad(w, depth);
    return streets.some(road => overlap(shape, road));
  };
  // Clip against the actual angled street, including bends and junctions.
  const clip = (w: number, max: number) => {
    let lo = 0, hi = max;
    if (!atRoad(w, max)) return max;
    while (hi - lo > .05) {
      const d = (lo + hi) / 2;
      if (atRoad(w, d)) hi = d;
      else lo = d;
    }
    return lo;
  };
  const out: Pair[][] = [];
  const depth = clip(half, loading ? 10 : 5);
  let paved = 0;
  for (const d of depth > 3 ? [depth, 3] : [depth]) {
    if (d < 2.5) continue;
    const shape = pad(half, d);
    if (clear(shape)) { out.push(shape); paved = d; break; }
  }
  const neck = Math.min(half, loading ? 3.5 : 2), reach = 42;
  const distance = clip(neck, reach);
  if (distance < reach && distance >= 2.5 && distance > paved + .1) {
    const drive = corners([axis - neck, front + paved, axis + neck, front + distance], -p.yaw, p.centre);
    if (clear(drive)) out.push(drive);
  }
  return out;
}

/** World metres only. Neither the approaches nor the yards confer road access. */
export function aprons(scene: Scene, slice: Slice, city: LiveCity): Pair[][] {
  const entries = city.plots.filter(complete);
  if (!entries.length) return [];
  const { state } = scene, { width, height } = state.grid, cover = landNow(state, slice);
  const board = new Set(city.cells);
  const blocked = new Set([...railwayCells(slice.startNetwork), ...scene.bridges,
    ...scene.building.map(b => b.cell), ...scene.structures.map(s => s.cell),
    ...state.cellWorks.filter(w => w.stage !== 'serviced').map(w => w.cell)]);
  const walls = new Map<number, Shape[]>(), streets = new Map<number, Shape[]>();
  const lot = new Map<LivePlot, Shape>();
  function add(index: Map<number, Shape[]>, cell: number, shape: Shape) {
    if (!index.has(cell)) index.set(cell, []);
    index.get(cell)!.push(shape);
  }
  for (const building of [...city.plots, ...city.houses]) {
    const { centre, width: w, depth: d, yaw } = building;
    const shape = corners([-w / 2, -d / 2, w / 2, d / 2], -yaw, centre);
    if ('stage' in building) lot.set(building, shape);
    add(walls, Math.round(centre[1] / 100) * width + Math.round(centre[0] / 100), shape);
  }
  for (const place of placeDirectory(state, slice).places) {
    // Hosted signs have no second footprint. Keep the host's forecourt clear too.
    if (!place.outline.length) continue;
    const shape = place.site?.plot ?? place.outline;
    for (const cell of touched(shape, width, height)) add(walls, cell, shape);
  }
  const roads = new Set([...scene.roads, ...slice.startNetwork.routes.filter(r => r.kind === 'road').flatMap(r => r.cells)]);
  for (const piece of centrelines(scene, slice, roads, city.cells).pieces) {
    // Extend the paint 0.6 m under the shoulder so a two-metre setback
    // remains visible even on the 1.25 m terrain texture.
    const half = (PAVEMENT[piece.kind] ?? PAVEMENT.street!) / 2 + 2.4;
    for (const line of piece.lines) {
      const points = sampleLine(line).map(p => planToWorld(p, SHENZHEN.cell_m));
      for (let i = 1; i < points.length; i++) {
        const a = points[i - 1]!, b = points[i]!, dx = b[0] - a[0], dz = b[1] - a[1];
        add(streets, piece.cell, corners([0, -half, Math.hypot(dx, dz), half], -Math.atan2(dz, dx), a));
      }
    }
  }
  const neighbours = [-width - 1, -width, -width + 1, -1, 0, 1, width - 1, width, width + 1];
  return entries.flatMap(p => {
    const ownLot = lot.get(p);
    // Reject distant walls and roads before the more expensive rotated overlap test.
    const within = (shape: Shape, x: number, z: number, r: number) =>
      !shape.every(v => v[0] < x - r) && !shape.every(v => v[0] > x + r)
      && !shape.every(v => v[1] < z - r) && !shape.every(v => v[1] > z + r);
    const nearby = neighbours.flatMap(n => streets.get(p.cell + n) ?? [])
      .filter(road => within(road, p.centre[0], p.centre[1], p.depth / 2 + 44));
    return doorstep(p, nearby, shape => {
      const [a, , b] = shape, x = (a![0] + b![0]) / 2, z = (a![1] + b![1]) / 2;
      const radius = Math.hypot(x - a![0], z - a![1]);
      const cells = touched(shape, width, height);
      for (const c of cells) {
        if (!board.has(c) || blocked.has(c) || (cover && !isFormable(cover, c))) return false;
        if (neighbours.some(n => walls.get(c + n)?.some(w => w !== ownLot && within(w, x, z, radius) && overlap(shape, w)))) return false;
      }
      // The circumscribed disk keeps both banks and existing village entrances clear.
      return riverClearance(x, z) > radius && !onEntrance(city.entrances, x, z, radius);
    });
  });
}
