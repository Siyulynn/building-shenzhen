/** Small uses on land the city has closed in on (city-building.md, "Spare land"). */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { cellsOfRuns } from '@sz/sim-core';
import { noise } from '../src/campaign-ground.js';
import { newSession, type Session } from '../src/controller.js';
import { deriveLiveCity } from '../src/live-city.js';
import { loadSlice } from '../src/load.js';
import { sessionFromSave } from '../src/saves.js';
import { sceneOf } from '../src/scene.js';
import { spareLand } from '../src/spare-land.js';

const slice = loadSlice();
const load = (f: string) => sessionFromSave(slice, readFileSync(join(__dirname, f), 'utf8')).session;
const old = load('../../../data/saves/shenzhen-1984-01-checkpoint.json'), modern = load('../public/modern/shenzhen-modern-100m-stress.json');
function at(s: Session, x: number, y: number) {
  const scene = sceneOf(s, slice, { layer: 'areas', guide: false, selected: { x, y }, plan: null });
  const city = deriveLiveCity(scene, slice, [x, y]);
  return { scene, city, spare: spareLand(scene, slice, city, noise) };
}
const windows = [[356, 376], [381, 376], [381, 390], [400, 376]] as const;

it('finds none at the opening', () => {
  for (const [x, y] of windows) expect(at(newSession(slice, 1), x, y).spare.size).toBe(0);
});

it('never takes land that is already in use', () => {
  let found = 0;
  for (const s of [old, modern]) for (const [x, y] of windows) {
    const { scene, city, spare } = at(s, x, y), formed = new Set(cellsOfRuns(s.state.servicedLand, s.state.grid));
    const used = new Set([...city.plots.map(p => p.cell), ...city.houses.map(h => h.cell), ...scene.roads, ...scene.structures.map(q => q.cell),
      ...slice.startNetwork.routes.flatMap(r => r.cells)]);
    const zones = new Map(s.state.zones.flatMap(z => cellsOfRuns(z.runs, s.state.grid).map(c => [c, z] as const)));
    for (const [cell, use] of spare) {
      found++;
      expect(used.has(cell)).toBe(false);
      const zone = zones.get(cell);
      if (zone) expect([use, formed.has(cell), !!zone.protected, zone.use === 'reserve']).toEqual(['yard', true, false, false]);
    }
  }
  expect(found).toBeGreaterThan(100);
});

it('gives the modern city every kind, and keeps a square the same from any view', () => {
  const a = at(modern, 381, 376).spare, b = at(modern, 390, 382).spare;
  expect(new Set(windows.flatMap(([x, y]) => [...at(modern, x, y).spare.values()]))).toEqual(new Set(['garden', 'court', 'nursery', 'yard', 'green']));
  const shared = [...a].filter(([c]) => b.has(c));
  expect(shared.length).toBeGreaterThan(10);
  for (const [c, use] of shared) expect(b.get(c)).toBe(use);
  expect(at(old, 381, 376).spare.size).toBeGreaterThan(0);
});
