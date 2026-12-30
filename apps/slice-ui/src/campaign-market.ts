import type { Slice } from '@sz/sim-core';
import { planToWorld, SHENZHEN, type Pair } from '@sz/spatial';
import { corners } from './landmark-sites.js';
import type { LiveCity } from './live-city.js';
import type { Scene } from './map.js';
import { developedCells, marketLanes, marketRows, marketStreets, TRACED_HALF, type OldHouse } from './old-town.js';
import { overlap, placeDirectory, touched } from './places.js';

type Shape = readonly Pair[];
type Layout = { shops: Map<OldHouse, number>; thresholds: Pair[][] };
const world = (p: Pair) => planToWorld(p, SHENZHEN.cell_m);
const shade = (h: OldHouse, reach: number) =>
  corners([-.49 * h.width, h.depth / 2, .49 * h.width, h.depth / 2 + reach], -h.yaw, h.centre);

// Plan against the whole trace so pan and board clipping never change a row.
// Keep both the main carriageway and the narrow cross lanes free of posts.
function trace() {
  const bins = new Map<number, Shape[]>();
  function visit(shape: Shape, fn: (key: number) => void) {
    const xs = shape.map(p => Math.floor(p[0] / 12)), zs = shape.map(p => Math.floor(p[1] / 12));
    for (let x = Math.min(...xs); x <= Math.max(...xs); x++)
      for (let z = Math.min(...zs); z <= Math.max(...zs); z++) fn(x + z * 65536);
  }
  function reserve(shape: Shape) {
    visit(shape, key => {
      if (!bins.has(key)) bins.set(key, []);
      bins.get(key)!.push(shape);
    });
  }
  for (const h of marketRows)
    reserve(corners([-h.width / 2, -h.depth / 2, h.width / 2, h.depth / 2], -h.yaw, h.centre));
  for (const lane of marketLanes) reserve(lane.map(world));
  for (const road of marketStreets) for (let i = 1; i < road.length; i++) {
    const a = world(road[i - 1]!), b = world(road[i]!);
    const x = b[0] - a[0], z = b[1] - a[1];
    reserve(corners([0, -TRACED_HALF, Math.hypot(x, z), TRACED_HALF], -Math.atan2(z, x), a));
  }
  const result = new Map<string, { depth: number; shape: Pair[]; cells: number[] }>();
  for (const h of marketRows) {
    if (!h.arcade && !h.streetShop) continue;
    for (const depth of h.arcade ? [1.65, 1.2, .75] : [1.2, .75]) {
      const shape = shade(h, depth);
      let blocked = false;
      visit(shape, key => { blocked ||= bins.get(key)?.some(w => overlap(shape, w)) ?? false; });
      if (blocked) continue;
      result.set(h.id, { depth, shape, cells: touched(shape, SHENZHEN.width, SHENZHEN.height) });
      reserve(shape);
      break;
    }
  }
  return result;
}

let traced: ReturnType<typeof trace> | undefined;
const cache = new WeakMap<LiveCity, Layout>();
export function marketFronts(sc: Scene, slice: Slice, city: LiveCity): Layout {
  const found = cache.get(city);
  if (found) return found;
  const shops = new Map<OldHouse, number>(), thresholds: Pair[][] = [];
  if (city.houses.some(h => h.market)) {
    traced ??= trace();
    const reserved = new Map<number, Shape[]>();
    for (const p of placeDirectory(sc.state, slice).places) {
      const shape = p.site?.plot ?? p.outline;
      if (!shape.length) continue;
      for (const cell of touched(shape, sc.state.grid.width, sc.state.grid.height))
        reserved.set(cell, [...reserved.get(cell) ?? [], shape]);
    }
    const closed = developedCells(sc.state);
    for (const p of [...sc.building, ...sc.structures, ...sc.state.cellWorks]) closed.add(p.cell);
    for (const h of city.houses) {
      const bay = traced.get(h.id);
      if (!bay || bay.cells.some(c => closed.has(c) || reserved.get(c)?.some(r => overlap(bay.shape, r)))) continue;
      shops.set(h, bay.depth);
      thresholds.push(bay.shape);
    }
  }
  const layout = { shops, thresholds };
  cache.set(city, layout);
  return layout;
}
