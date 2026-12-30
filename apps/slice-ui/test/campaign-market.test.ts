import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { marketFronts } from '../src/campaign-market.js';
import { dongmenStyle } from '../src/dongmen-style.js';
import { newSession } from '../src/controller.js';
import { deriveLiveCity } from '../src/live-city.js';
import { loadSlice } from '../src/load.js';
import { placeDirectory, overlap } from '../src/places.js';
import { sessionFromSave } from '../src/saves.js';
import { sceneOf } from '../src/scene.js';

const slice = loadSlice();
const view = { layer: 'land_use', guide: false, selected: null, plan: null } as const;

it('keeps Dongmen thresholds on surviving shop rows and stable across a board refill', () => {
  const sc = sceneOf(newSession(slice, 1), slice, view);
  const city = deriveLiveCity(sc, slice, [386, 375]);
  const layout = marketFronts(sc, slice, city);
  expect(marketFronts(sc, slice, city)).toBe(layout);
  const moved = marketFronts(sc, slice, deriveLiveCity(sc, slice, [387, 376]));
  expect(layout.shops.size).toBeGreaterThan(50);
  expect([...layout.shops.keys()].some(h => h.arcade)).toBe(true);
  expect([...layout.shops.keys()].some(h => h.streetShop)).toBe(true);
  for (const [h, depth] of layout.shops) {
    expect(h.market && (h.arcade || h.streetShop)).toBe(true);
    expect(moved.shops.get(h)).toBe(depth);
    const style = dongmenStyle(h)!;
    expect(style.family).toBe(h.arcade ? 'main' : 'side');
    expect(dongmenStyle({ ...h })).toEqual(style);
    // The outer edge of the paired upper windows stays inside the cleared strip.
    expect(.35 * 1.12 * style.span).toBeLessThan(.49);
    expect(depth * style.slope).toBeLessThan(.5);
    expect(depth).toBeLessThanOrEqual(1.65);
  }
  const removed = [...layout.shops.keys()][0]!;
  const after = marketFronts(sc, slice, { ...city, houses: city.houses.filter(h => h !== removed) });
  expect(after.shops.has(removed)).toBe(false);
  expect(after.thresholds).toHaveLength(layout.thresholds.length - 1);
});

it('keeps market finishes on surviving shops while neighbouring village houses rebuild', () => {
  const sc = sceneOf(newSession(slice, 1), slice, view);
  const focus: [number, number] = [386, 375];
  const city = deriveLiveCity(sc, slice, focus);
  const grown = { ...sc, villages: new Map([...sc.villages.keys()].map(k => [k, 6])) };
  const next = deriveLiveCity(grown, slice, focus);
  const shops = marketFronts(sc, slice, city);
  const rebuilt = next.houses.filter(h => h.flat);
  expect(rebuilt.length).toBeGreaterThan(city.houses.filter(h => h.flat).length);
  expect(rebuilt.every(h => !dongmenStyle(h))).toBe(true);
  expect(city.houses.filter(h => !h.arcade && !h.streetShop).every(h => !dongmenStyle(h))).toBe(true);
  expect(marketFronts(grown, slice, next)).toEqual(shops);
  const original = new Map([...shops.shops.keys()].map(h => [h.id, dongmenStyle(h)]));
  for (const date of ['1984-01', '1987-10', '1988-01', '1992-01']) {
    const text = readFileSync(join(__dirname, '../../../data/saves/shenzhen-' + date + '-checkpoint.json'), 'utf8');
    const later = sceneOf(sessionFromSave(slice, text).session, slice, view);
    const layout = marketFronts(later, slice, deriveLiveCity(later, slice, focus));
    const survivors = [...layout.shops.keys()].filter(h => original.has(h.id));
    expect(survivors.length).toBeGreaterThan(50);
    for (const h of survivors) expect(dongmenStyle(h)).toEqual(original.get(h.id));
  }
});

it('keeps generic shopfronts outside Guanghua and its WcDonalds forecourt', () => {
  const { session } = sessionFromSave(slice, readFileSync(join(__dirname,
    '../../../data/saves/shenzhen-1992-01-checkpoint.json'), 'utf8'));
  const sc = sceneOf(session, slice, view);
  const directory = placeDirectory(sc.state, slice);
  const plot = directory.byId.get('guanghua-building')!.site!.plot!;
  expect(directory.byId.get('guanghua-mcdonalds')?.host).toBe('guanghua-building');
  const layout = marketFronts(sc, slice, deriveLiveCity(sc, slice, [386, 374]));
  expect(layout.thresholds.length).toBeGreaterThan(0);
  expect(layout.thresholds.some(path => overlap(path, plot))).toBe(false);
});
