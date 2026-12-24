import { expect, it } from 'vitest';
import { runsOfCells } from '@sz/sim-core';
import { SHENZHEN, worldToPlan } from '@sz/spatial';
import { riverClearance } from '../src/campaign-river.js';
import { newSession } from '../src/controller.js';
import { deriveLiveCity } from '../src/live-city.js';
import { loadSlice } from '../src/load.js';
import { clearedRoofs, inMarket, inTraced, marketAt, oldHouses } from '../src/old-town.js';
import { currentJoins, roadPieces, sampleLine } from '../src/road-geometry.js';
import { sceneOf } from '../src/scene.js';
import around from '../src/xu-around.json';

const slice = loadSlice();
const scene = sceneOf(newSession(slice, 1), slice, { layer: 'land_use', guide: false, selected: null, plan: null });
const all = oldHouses(scene, slice);

it('stands the whole market in the 3D city and carries houses across its outline', () => {
  const city = deriveLiveCity(scene, slice, [388, 375]);
  // Five more make room for the three watchtowers (landmarks.md).
  expect(city.houses.filter(h => h.market)).toHaveLength(1785 - clearedRoofs(slice).size - 5);
  expect(city.houses.filter(h => !h.market).length).toBeGreaterThan(1500);
  expect(new Set(all.map(h => h.id)).size).toBe(all.length);
  for (const h of all.filter(h => !h.market)) expect(inMarket(h.plan)).toBe(false);
  // No generic village house shares the traced ground.
  for (const p of city.plots) if (p.id.startsWith('site:')) expect(inTraced(worldToPlan(p.centre, SHENZHEN.cell_m))).toBe(false);
});

it('keeps the neighbours clear of the opening roads and the river, and at lead', () => {
  expect(around.status).toBe('lead');
  const near = all.filter(h => !h.market);
  for (const h of near) expect(riverClearance(...h.centre)).toBeGreaterThan(Math.min(h.width, h.depth) / 2);
  const roads = new Set(slice.startNetwork.routes.filter(r => r.kind === 'road').flatMap(r => r.cells));
  for (const piece of roadPieces(currentJoins(roads, SHENZHEN.width), SHENZHEN.width, () => 'street')) {
    for (const [x, y] of piece.lines.flatMap(sampleLine)) {
      if (marketAt((x - .5) * 100, (y - .5) * 100)) continue;
      expect(near.some(h => Math.hypot(h.plan[0] - x, h.plan[1] - y) < .11)).toBe(false);
    }
  }
});

it('clears a house only from ground the player develops, and lifts villages as they grow', () => {
  const s = scene.state, target = all.find(h => h.id.startsWith('town-north-fabric'))!.cell;
  const formed = { ...scene, state: { ...s, servicedLand: runsOfCells([target], s.grid.width) } };
  expect(oldHouses(formed, slice)).toEqual(all.filter(h => h.cell !== target));
  const later = oldHouses({ ...scene, villages: new Map(s.areas.map(a => [a.id, 3])) }, slice);
  expect(later.filter(h => h.market)).toEqual(all.filter(h => h.market));
  const floors = (hs: typeof all) => hs.filter(h => !h.market).reduce((n, h) => n + h.floors, 0);
  expect(floors(later)).toBeGreaterThan(floors(all));
});
