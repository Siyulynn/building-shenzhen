/** Villages rebuild themselves as their floor grows (city-building.md, R21). */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { newSession } from '../src/controller.js';
import { deriveLiveCity } from '../src/live-city.js';
import { loadSlice } from '../src/load.js';
import { modernSlice } from '../src/modern-slice.js';
import { rebuiltFloors } from '../src/old-town.js';
import { sessionFromSave } from '../src/saves.js';
import { sceneOf } from '../src/scene.js';

const slice = loadSlice(), at: [number, number] = [388, 376];
const scene = (s: ReturnType<typeof newSession>) => sceneOf(s, slice, { layer: 'areas', guide: false, selected: { x: at[0], y: at[1] }, plan: null });
const load = (f: string) => scene(sessionFromSave(slice, readFileSync(join(__dirname, f), 'utf8')).session);
const opening = scene(newSession(slice, 1));
const village = (sc: typeof opening, land = slice) => {
  const city = deriveLiveCity(sc, land, at);
  return { plots: city.plots.filter(p => p.id.startsWith('site:')), houses: city.houses.filter(h => !h.market), market: city.houses.filter(h => h.market) };
};
const withRatio = (r: number) => village({ ...opening, villages: new Map([...opening.villages.keys()].map(k => [k, r])) });

describe('villages rebuild themselves', () => {
  it('leaves every house of the opening standing', () => {
    expect(Math.max(...opening.villages.values())).toBeLessThanOrEqual(1.65);
    const { plots, houses } = village(opening);
    expect(plots.length).toBeGreaterThan(500);
    expect(plots.some(p => p.form)).toBe(false);
    expect(houses.length).toBeGreaterThan(500);
    expect(houses.some(h => h.flat)).toBe(false);
  });

  it('only ever rebuilds taller, on the same plot, and never undoes it', () => {
    for (const turn of [0, .3, .7, .999]) for (const luck of [0, .5, .999]) {
      let last = 0;
      for (let r = 1; r < 9; r += .1) {
        const f = rebuiltFloors(r, turn, luck) ?? 0;
        expect(f).toBeGreaterThanOrEqual(last); last = f;
      }
      expect(last).toBeGreaterThan(5);
    }
    let low = withRatio(1.6);
    for (const r of [2.2, 3, 4, 6]) {
      const high = withRatio(r), after = new Map(high.plots.map(p => [p.id, p])), then = new Map(high.houses.map(h => [h.id, h]));
      for (const p of low.plots) {
        const q = after.get(p.id)!;
        expect([q.centre, q.yaw, q.width, q.depth]).toEqual([p.centre, p.yaw, p.width, p.depth]);
        expect(q.height).toBeGreaterThanOrEqual(p.height);
      }
      for (const h of low.houses) expect(then.get(h.id)!.floors).toBeGreaterThanOrEqual(h.floors);
      expect(high.market).toEqual(low.market);
      low = high;
    }
  });

  it('shows a mix in 1984 and dense rental houses in the modern city', () => {
    const early = village(load('../../../data/saves/shenzhen-1984-01-checkpoint.json')).houses, share = early.filter(h => h.flat).length / early.length;
    expect(share).toBeGreaterThan(.2);
    expect(share).toBeLessThan(.55);
    // Two or three storeys, unless the old house was already taller.
    const was = new Map(village(opening).houses.map(h => [h.id, h.floors]));
    for (const h of early.filter(h => h.flat)) expect(h.floors).toBeLessThanOrEqual(Math.max(3, was.get(h.id)!));
    const late = village(load('../public/city-2025/game-save.json'), modernSlice(slice, JSON.parse(readFileSync(join(__dirname, '../public/city-2025/game-ground.json'), 'utf8')))).plots;
    expect(late.filter(p => p.form === 'rental').length / late.length).toBeGreaterThan(.9);
  });
});
