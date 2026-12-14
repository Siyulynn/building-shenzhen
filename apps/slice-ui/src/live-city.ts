import { cellsOfRuns, developableCells, isFormable, landCoverAt, playableAreaOf, zoneBuiltM2, type Slice } from '@sz/sim-core';
import { cellCentrePlan, cellFromIndex, cellIndex, planToWorld, SHENZHEN } from '@sz/spatial';
import type { Scene } from './map.js';
import type { FabricPlot } from './pilot/fabric.js';
import type { XY } from './tools.js';

export const LIVE_RADIUS = 12;
export interface LivePlot extends FabricPlot { cell: number }
export interface LiveCity { cells: number[]; plots: LivePlot[] }

// Local illustration noise: dropping one candidate never advances another's sequence.
function sample(key: string): number {
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 16777619);
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

type Use = 'industrial' | 'commercial' | 'residential' | 'settlement';

// Two offset lanes per hectare. Each bank has its own start and setbacks; the
// outer margin leaves room to rotate the whole group without crossing a cell.
function group(city: LiveCity, cell: number, xy: XY, key: string, use: Use, signal: number) {
  const [x, y] = planToWorld(cellCentrePlan(...xy), SHENZHEN.cell_m);
  const village = use === 'settlement', factory = use === 'industrial';
  const angle = Math.floor(sample(key + ':axis') * 2) * Math.PI / 2 + (sample(key + ':bend') - .5) * .24;
  const c = Math.cos(angle), s = Math.sin(angle);
  for (let row = 0; row < 4; row++) {
    const bank = `${key}:${row}`, side = row % 2 ? 1 : -1;
    const count = (factory ? 2 : village ? 4 : 3) + Math.floor(sample(bank + ':count') * 2);
    const pitch = 80 / count, offset = (sample(bank + ':offset') - .5) * 6;
    for (let i = 0; i < count; i++) {
      const id = `${bank}:${i}`;
      // Signals are area floor ratios or total zone m², never a per-cell
      // allocation. Stagger starts and durations even along the same bank.
      const phase = sample(id + ':start'), pace = .5 + sample(id + ':pace');
      const start = village ? phase * 1.4 : 1 + phase ** 3 * 40_000 / (1 - phase);
      const progress = (signal - start) / (pace * (village ? .32 : 5_000 + start * .5));
      if (progress < 0) continue;
      const stage = progress < .2 ? 'yard' : progress < .8 ? 'frame' : progress < 3 ? 'settled' : 'extended';
      const width = pitch * (.66 + .24 * sample(id + ':width'));
      const depth = 11 + sample(id + ':depth') * 6;
      const u = (i + .5) * pitch - 40 + offset;
      const v = (row < 2 ? -22 : 22) + side * (10 + sample(id + ':setback') * 2);
      const roof = sample(id + ':roof'), h = sample(id + ':height');
      city.plots.push({
        id, cell, stage, width, depth, centre: [x + c * u - s * v, y + s * u + c * v],
        yaw: angle + (side > 0 ? Math.PI : 0) + (sample(id + ':turn') - .5) * .09,
        roof: factory && roof < .66 ? 'monitor' : roof < .08 ? 'lean' : roof < (village ? .7 : .36) ? 'gable' : 'terrace',
        height: factory ? 6 + Math.floor(6 * h) : 3 * (1 + Math.floor((village ? 4 : use === 'commercial' ? 10 : 7) * h ** 1.6)),
        palette: Math.floor(6 * sample(id + ':paint')),
      });
    }
  }
}

export function deriveLiveCity(scene: Scene, slice: Slice, focus: XY): LiveCity {
  const { state } = scene, { grid } = state, { landcover, buildable } = slice.tick;
  const city: LiveCity = { cells: [], plots: [] };
  for (let y = Math.max(0, focus[1] - LIVE_RADIUS); y <= Math.min(grid.height - 1, focus[1] + LIVE_RADIUS); y++) {
    for (let x = Math.max(0, focus[0] - LIVE_RADIUS); x <= Math.min(grid.width - 1, focus[0] + LIVE_RADIUS); x++) {
      city.cells.push(cellIndex(x, y, grid));
    }
  }
  const free = new Set(city.cells);
  for (const route of slice.startNetwork.routes) for (const cell of route.cells) free.delete(cell);
  for (const cell of scene.roads) free.delete(cell);
  for (const { cell } of scene.building) free.delete(cell);
  for (const { cell } of scene.structures) free.delete(cell);
  for (const w of state.cellWorks) if (w.stage !== 'serviced') free.delete(w.cell);

  const eligible = developableCells(state, { network: slice.startNetwork, buildable });
  for (const z of state.zones) {
    if (z.protected || (z.use !== 'industrial' && z.use !== 'commercial' && z.use !== 'residential')) continue;
    const floor = zoneBuiltM2(state, z.id);
    for (const cell of eligible.get(z.id) ?? []) {
      if (!free.has(cell) || (landcover && !isFormable(landcover, cell))) continue;
      group(city, cell, cellFromIndex(cell, grid), `zone:${z.id}:${cell}`, z.use, floor);
    }
  }

  // Never let the illustrative fringe reclaim formed ground when frontage changes.
  for (const cell of cellsOfRuns(state.servicedLand, grid)) free.delete(cell);
  for (const z of state.zones) if (z.protected) for (const cell of cellsOfRuns(z.runs, grid)) free.delete(cell);
  for (const site of slice.startSites) {
    if (site.layer !== 'settlement') continue;
    const floors = scene.villages.get(site.area) ?? 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const x = site.landCell[0] + dx, y = site.landCell[1] + dy;
      if (x < 0 || y < 0 || x >= grid.width || y >= grid.height) continue;
      const cell = cellIndex(x, y, grid);
      if (!free.has(cell) || playableAreaOf(state, cell) !== site.area) continue;
      if (landcover && !isFormable(landcover, cell) && landCoverAt(landcover, cell) !== 'village') continue;
      const key = `site:${site.id}:${dx}:${dy}`;
      const core = site.kind === 'town' ? 1.8 : 1.3;
      group(city, cell, [x, y], key, 'settlement', core - Math.hypot(dx, dy) * .85 + floors);
      free.delete(cell);
    }
  }
  return city;
}
