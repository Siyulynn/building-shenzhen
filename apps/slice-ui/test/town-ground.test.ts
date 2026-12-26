/** Fields give way where the city closes in (city-building.md, "Fields give way"). */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { addServicedLand, cellsOfRuns, landCoverAt } from '@sz/sim-core';
import { newSession } from '../src/controller.js';
import { loadSlice } from '../src/load.js';
import { sessionFromSave } from '../src/saves.js';
import { bareField, cityAround, cityDensity, DENSE, fieldsIdle } from '../src/town-ground.js';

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
  expect(gone('../public/city-2025/game-save.json')).toBeGreaterThan(.2);
});

it('keeps handcarts in 1984 and brings cars to the modern city', () => {
  const density = (f: string) => cityDensity(load(f), slice);
  expect(density('../../../data/saves/shenzhen-1984-01-checkpoint.json')).toBeLessThanOrEqual(DENSE);
  expect(density('../public/city-2025/game-save.json')).toBeGreaterThan(DENSE);
});

/** Areas by number: 3 Caiwuwei, 6 Donghu–Liantang. */
const idleShare = (s: ReturnType<typeof newSession>['state'], area?: number) => {
  const idle = fieldsIdle(s, slice), formed = new Set([...cellsOfRuns(s.servicedLand, s.grid), ...s.roads]);
  const left = s.areas.filter(a => !area || a.id === area).flatMap(a => [...a.cells]).filter(c => landCoverAt(cover, c) === 'lowland_farm' && !formed.has(c));
  return left.filter(c => idle(c) >= .5).length / left.length;
};

it('leaves every field planted at the opening, beside the old town too', () => {
  const { state } = newSession(slice, 1), idle = fieldsIdle(state, slice);
  expect(fields(state).every(c => idle(c) === 0)).toBe(true);
});

it('lets fields go one by one as land within 600 m is taken, and never back', () => {
  const { state } = newSession(slice, 1), W = state.grid.width, row = 380, col = 325, c = row * W + col;
  const near = [-1, 0, 1].flatMap(y => [-1, 0, 1].map(x => c + y * W + x)).filter(k => landCoverAt(cover, k) === 'lowland_farm');
  expect(near.length).toBeGreaterThan(5);
  let last = near.map(() => 0), mixed = false;
  for (let n = 0; n <= 4; n++) {
    const s = structuredClone(state);
    s.servicedLand = [];
    if (n) addServicedLand(s, Array.from({ length: n }, (_, i) => [row - 3 - i, col - 6, col + 6]));
    const idle = fieldsIdle(s, slice), now = near.map(idle);
    now.forEach((v, i) => expect(v).toBeGreaterThanOrEqual(last[i]!));
    mixed ||= now.some(v => v > .5) && now.some(v => v < .5);
    last = now;
  }
  expect(mixed).toBe(true);
});

it('idles most fields beside the 1988 core and leaves the far valley planted', () => {
  const s = load('../../../data/saves/shenzhen-1988-01-checkpoint.json');
  expect(idleShare(s, 3)).toBeGreaterThan(.4);
  expect(idleShare(s, 6)).toBeLessThan(.02);
  expect(idleShare(load('../../../data/saves/shenzhen-1984-01-checkpoint.json'))).toBeLessThan(.1);
});

it('leaves about 37 in 100 idle fields bare', () => {
  const all = fields(newSession(slice, 1).state);
  expect(all.filter(bareField).length / all.length).toBeCloseTo(.37, 1);
});
