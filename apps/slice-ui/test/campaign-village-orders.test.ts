import { expect, it } from 'vitest';
import type { WorksOrder } from '@sz/sim-core';
import { villageOrderScene } from '../src/campaign-village-orders.js';
import { newSession } from '../src/controller.js';
import { deriveLiveCity } from '../src/live-city.js';
import { loadSlice } from '../src/load.js';
import { marketRows } from '../src/old-town.js';
import { sceneOf } from '../src/scene.js';

const slice = loadSlice();
const session = newSession(slice, 1);
const { state } = session;
const north = 372 * state.grid.width + 394, south = north + state.grid.width;
const order: WorksOrder = { kind: 'road', stage: 'queued', id: state.nextOrderId, committed: state.date,
  priority: 'normal', paused: false, unitsDone: 0, unitsTotal: 10, spent: 0, budget: 100 };
function scene(changes: Partial<WorksOrder>, roads = state.roads) {
  return sceneOf({ ...session, state: { ...state, roads, worksOrders: [{ ...order, ...changes }] } },
    slice, { layer: 'land_use', guide: false, selected: null, plan: null });
}
const path = [north, south].map(cell => ({ cell, units: 5, bridge: false }));
const visible = (sc: ReturnType<typeof villageOrderScene>) =>
  deriveLiveCity(sc, slice, [394, 372], [north, south]).houses.map(h => h.cell);

it('keeps each village until its own road segment starts and preserves the order and planning sheet', () => {
  const source = scene({ path });
  const projected = villageOrderScene(source, slice);
  expect(projected.building).toHaveLength(0);
  expect(projected.planned).toEqual(expect.arrayContaining([north, south]));
  expect(visible(projected)).toEqual(expect.arrayContaining([north, south]));
  expect(source.building).toHaveLength(2);
  expect(projected.state).toBe(source.state);
  expect(projected.queued).toBe(source.queued);
  const first = villageOrderScene(scene({ path, stage: 'working', unitsDone: 1 }), slice);
  expect(first.building.map(p => p.cell)).toEqual([north]);
  expect(visible(first)).not.toContain(north);
  expect(visible(first)).toContain(south);
  const roads = [...state.roads, north];
  const next = (unitsDone: number) => villageOrderScene(scene({ path, stage: 'working', unitsDone }, roads), slice);
  expect(visible(next(5))).toContain(south);
  expect(visible(next(6))).toHaveLength(0);
});

it('shows an untouched stand-alone site as a plan until the first unit, including paused orders', () => {
  const placement = { kind: 'water_source' as const, cell: north, attach: south, capacity: 1 };
  const source = scene({ kind: 'structure', placement });
  expect(villageOrderScene(source, slice).planned).toContain(north);
  expect(visible(villageOrderScene(source, slice))).toContain(north);
  const started = scene({ kind: 'structure', placement, stage: 'working', unitsDone: 1, paused: true });
  expect(villageOrderScene(started, slice)).toBe(started);
  expect(visible(started)).not.toContain(north);
  const hosted = { ...source, state: { ...source.state }, structures: source.structures.map(s =>
    s.cell === north ? { ...s, hosted: true as const } : s) };
  expect(villageOrderScene(hosted, slice)).toBe(hosted);
});

it('keeps the existing market, non-village, bridge and upgrade drawing rules', () => {
  const sc = scene({ path: [
    { cell: marketRows[0]!.cell, units: 2, bridge: false }, { cell: 0, units: 2, bridge: false },
    { cell: north, units: 3, bridge: true }, { cell: south, units: 3, bridge: false, upgrade: true },
  ] });
  expect(villageOrderScene(sc, slice)).toBe(sc);
});
