/** Fields give way where the city closes in (city-building.md, "Fields give way"). */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { addServicedLand, landCoverAt } from '@sz/sim-core';
import { newSession } from '../src/controller.js';
import { loadSlice } from '../src/load.js';
import { sessionFromSave } from '../src/saves.js';
import { cityAround, DENSE, zoneDensity } from '../src/town-ground.js';

const slice = loadSlice(), cover = slice.tick.landcover!;
const fields = (s: ReturnType<typeof newSession>['state']) => s.areas.flatMap(a => [...a.cells]).filter(c => landCoverAt(cover, c) === 'lowland_farm');
const load = (f: string) => sessionFromSave(slice, readFileSync(join(__dirname, f), 'utf8')).session.state;

it('leaves the opening map alone', () => {
  const { state } = newSession(slice, 1), around = cityAround(state);
  expect(fields(state).length).toBeGreaterThan(2000);
  expect(state.areas.flatMap(a => [...a.cells]).every(c => around(c) === 0)).toBe(true);
});

it('fades as the squares around a field are built, and never back', () => {
  const { state } = newSession(slice, 1), W = state.grid.width, c = 380 * W + 387;
  const ring = [-2, -1, 0, 1, 2].flatMap(y => [-2, -1, 0, 1, 2].map(x => c + y * W + x)).filter(n => n !== c);
  let last = 0;
  for (let n = 1; n <= 24; n++) {
    const s = structuredClone(state);
    s.servicedLand = [];
    addServicedLand(s, ring.slice(0, n).map(k => [Math.floor(k / W), k % W, k % W]));
    const v = cityAround(s)(c);
    expect(v).toBeGreaterThanOrEqual(last);
    if (n <= 5) expect(v).toBe(0);
    if (n >= 12) expect(v).toBe(1);
    last = v;
  }
});

it('touches a few edge fields in 1984 and most hemmed-in ones in the modern city', () => {
  const gone = (f: string) => { const s = load(f), around = cityAround(s), all = fields(s); return all.filter(c => around(c) >= .5).length / all.length; };
  expect(gone('../../../data/saves/shenzhen-1984-01-checkpoint.json')).toBeLessThan(.1);
  expect(gone('../public/modern/shenzhen-modern-100m-stress.json')).toBeGreaterThan(.2);
});

it('keeps handcarts in 1984 and brings cars to the modern city', () => {
  const densest = (f: string) => Math.max(...zoneDensity(load(f), slice).values());
  expect(densest('../../../data/saves/shenzhen-1984-01-checkpoint.json')).toBeLessThanOrEqual(DENSE);
  expect(densest('../public/modern/shenzhen-modern-100m-stress.json')).toBeGreaterThan(DENSE);
});
