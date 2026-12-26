import { entranceCells } from './entrances.js';
import { cellsOfRuns, parkCells, landCoverAt, type Slice } from '@sz/sim-core';
import type { LiveCity } from './live-city.js';
import type { Scene } from './map.js';
import { riverClearance } from './campaign-river.js';
import { cityAround } from './town-ground.js';
import { landNow } from './land-now.js';

// Scenery only (city-building.md, "Spare land"). It never reaches the sim, land cover, costs or saves.

export type SpareUse = 'garden' | 'court' | 'nursery' | 'yard' | 'green';
/** Built or paved squares around a field, as `cityAround` counts them, before it is drawn as spare land: 9 of 24. */
const CLOSED_IN = 4 / 7;

/** What each leftover square in the drawn window is used for. Squares with houses, roads, works or structures keep theirs. */
export function spareLand(sc: Scene, slice: Slice, city: LiveCity, noise: (x: number, z: number) => number): Map<number, SpareUse> {
  const out = new Map<number, SpareUse>(), { state } = sc, { width } = state.grid, cover = landNow(state, slice);
  if (!cover) return out;
  const zones = new Map(state.zones.flatMap(z => cellsOfRuns(z.runs, state.grid).map(c => [c, z] as const)));
  const formed = new Set(cellsOfRuns(state.servicedLand, state.grid)), around = cityAround(state);
  const taken = new Set([...city.plots.map(p => p.cell), ...city.landmarks.flatMap(l => l.cells), ...city.houses.map(h => h.cell), ...entranceCells(city.entrances, state.grid.width), ...slice.startNetwork.routes.flatMap(r => r.cells),
    ...sc.roads, ...parkCells(state), ...sc.building.map(b => b.cell), ...sc.structures.map(s => s.cell),
    ...state.cellWorks.filter(w => w.stage !== 'serviced' && !w.upgrade).map(w => w.cell)]);
  for (const cell of city.cells) {
    if (taken.has(cell)) continue;
    const zone = zones.get(cell);
    if (zone) {
      // Formed ground still waiting for its buildings holds the materials for them.
      if (formed.has(cell) && (!zone.protected || zone.owner) && zone.use !== 'reserve' && zone.use !== 'park') out.set(cell, 'yard');
      continue;
    }
    const kind = landCoverAt(cover, cell);
    if ((kind !== 'lowland_farm' && kind !== 'upland') || around(cell) < CLOSED_IN - 1e-9) continue;
    if (riverClearance(cell % width * 100, Math.floor(cell / width) * 100) < 60) continue;
    let homes = 0, works = 0, shops = 0;
    for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) {
      const c = cell + y * width + x, use = zones.get(c)?.use, land = landCoverAt(cover, c);
      if (use === 'residential' || (!use && (land === 'village' || land === 'town'))) homes++;
      else if (use === 'industrial') works++;
      else if (use === 'commercial') shops++;
    }
    const pick = noise(cell, 311);
    out.set(cell, works > homes + shops ? (pick < .45 ? 'yard' : pick < .75 ? 'nursery' : 'green')
      : homes + shops ? (pick < .45 ? 'garden' : homes && pick < .7 ? 'court' : 'green')
        : pick < .4 ? 'nursery' : 'green');
  }
  return out;
}
