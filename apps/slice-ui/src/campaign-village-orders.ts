import { liveOrder, type GameState, type Slice } from '@sz/sim-core';
import { deriveLiveCity } from './live-city.js';
import type { Scene } from './map.js';
import { marketRows, onMainStreet } from './old-town.js';

const market = new Set(marketRows.map(h => h.cell));
const cache = new WeakMap<GameState, { slice: Slice; cells: ReadonlySet<number> }>();

function withoutSites(sc: Scene, cells: ReadonlySet<number>): Scene {
  return { ...sc,
    building: sc.building.filter(p => p.bridge || !cells.has(p.cell)),
    structures: sc.structures.filter(p => p.built || p.hosted || !cells.has(p.cell)),
  };
}

function unstartedVillageSites(sc: Scene, slice: Slice) {
  const candidates = new Set<number>();
  const built = new Set(sc.roads);
  for (const order of sc.state.worksOrders) {
    if (!liveOrder(order)) continue;
    // As in road cancellation, even a finished segment consumes part of the order's progress.
    let remaining = order.unitsDone;
    for (const p of order.path ?? []) {
      if (remaining <= 0 && !p.upgrade && !p.bridge && !built.has(p.cell)) candidates.add(p.cell);
      remaining -= p.units;
    }
    const placement = order.placement;
    if (placement && !placement.grows && !order.unitsDone &&
        sc.structures.some(p => p.cell === placement.cell && !p.built && !p.hosted)) candidates.add(placement.cell);
  }
  for (const cell of candidates) if (market.has(cell) || onMainStreet(cell)) candidates.delete(cell);
  if (!candidates.size) return candidates;

  // Ask the existing settlement and landmark filters what would still stand here.
  // The explicit cell list keeps this independent of the camera and avoids a full board.
  const city = deriveLiveCity(withoutSites(sc, candidates), slice, [0, 0], [...candidates]);
  const keep = new Set<number>();
  for (const h of city.houses) if (!h.market) keep.add(h.cell);
  for (const p of city.plots) if (p.id.startsWith('site:')) keep.add(p.cell);
  return keep;
}

/** For the 3D city and planning underlay, keep untouched village reservations in planning ink.
 * Keep the simulation, order overlays, hover and draft data unchanged. */
export function villageOrderScene(sc: Scene, slice: Slice): Scene {
  if (!sc.building.length && !sc.structures.some(p => !p.built && !p.hosted)) return sc;
  let memo = cache.get(sc.state);
  if (!memo || memo.slice !== slice) {
    memo = { slice, cells: unstartedVillageSites(sc, slice) };
    cache.set(sc.state, memo);
  }
  if (!memo.cells.size) return sc;
  return { ...withoutSites(sc, memo.cells), planned: [...new Set([...sc.planned, ...memo.cells])] };
}
