/** Where roads meet the market and the villages (city-building.md, R21 and "Village entrances"). */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { SHENZHEN, type Pair } from '@sz/spatial';
import { centrelines } from '../src/campaign-streets.js';
import { deriveLiveCity } from '../src/live-city.js';
import { loadSlice } from '../src/load.js';
import { modernSlice } from '../src/modern-slice.js';
import { entranceCells } from '../src/entrances.js';
import { clearedRoofs, heldRoads, marketRing, marketStreets, oldHouses } from '../src/old-town.js';
import { sampleLine } from '../src/road-geometry.js';
import { sessionFromSave } from '../src/saves.js';
import { sceneOf } from '../src/scene.js';

const slice = loadSlice(), W = SHENZHEN.width;
const load = (f: string) => sessionFromSave(slice, readFileSync(join(__dirname, f), 'utf8')).session;
const old = load('../../../data/saves/shenzhen-1984-01-checkpoint.json'), modern = load('../public/city-2025/game-save.json');
const sceneAt = (s: typeof old, x: number, y: number) => sceneOf(s, slice, { layer: 'areas', guide: false, selected: { x, y }, plan: null });
const cityAt = (s: typeof old, x: number, y: number) => deriveLiveCity(sceneAt(s, x, y), slice, [x, y]);
const gap = (p: Pair, line: readonly Pair[]) => Math.min(...line.map(q => Math.hypot(p[0] - q[0], p[1] - q[1]))) * 100;

it('runs both main streets out to the ends of the roads they stand in for', () => {
  const scene = sceneAt(old, 388, 375), held = heldRoads(scene);
  expect(held.size).toBe(9);
  const roads = new Set([...slice.startNetwork.routes.filter(r => r.kind === 'road').flatMap(r => r.cells), ...scene.roads]);
  const { pieces, links } = centrelines(scene, slice, roads, roads), drawn = pieces.flatMap(p => p.lines).map(sampleLine);
  for (const c of held) expect(links.has(c)).toBe(false);
  for (const street of marketStreets) expect(Math.min(...drawn.map(l => gap(street.at(-1)!, l)))).toBeLessThan(1);
});

it('leaves no market house on a street, or on a road that clips the outline', () => {
  const cleared = clearedRoofs(slice);
  expect(cleared.size).toBeGreaterThan(0);
  expect(cleared.size).toBeLessThan(70);
  const houses = oldHouses(sceneAt(old, 388, 375), slice).filter(h => h.market);
  const roads = new Set(slice.startNetwork.routes.filter(r => r.kind === 'road').flatMap(r => r.cells));
  const scene = sceneAt(old, 388, 375);
  const lines = [...marketStreets.map(s => s.slice(-8)), ...centrelines(scene, slice, roads, roads).pieces.flatMap(p => p.lines).map(sampleLine)];
  const [xs, ys] = [marketRing.map(p => p[0]), marketRing.map(p => p[1])];
  for (const line of lines) for (let i = 1; i < line.length; i++) for (let k = 0; k <= 20; k++) {
    const a = line[i - 1]!, b = line[i]!, x = a[0] + (b[0] - a[0]) * k / 20, y = a[1] + (b[1] - a[1]) * k / 20;
    if (x < Math.min(...xs) || x > Math.max(...xs) || y < Math.min(...ys) || y > Math.max(...ys)) continue;
    expect(houses.filter(h => {
      const dx = (x - h.plan[0]) * 100, dy = (y - h.plan[1]) * 100, c = Math.cos(h.yaw), s = Math.sin(h.yaw);
      return Math.abs(c * dx + s * dy) < h.width / 2 && Math.abs(c * dy - s * dx) < h.depth / 2;
    }).map(h => h.id)).toEqual([]);
  }
});

it('gives the road back its line once the player builds on a street', () => {
  const scene = sceneAt(old, 388, 375), paved = { ...scene, state: { ...scene.state, roads: [...scene.state.roads, 375 * W + 389] } };
  expect([...heldRoads(paved)].every(c => c % W === 387)).toBe(true);
});

it('ends a road beside the market in a forecourt, with an archway only at rebuilt villages', () => {
  const city = cityAt(old, 389, 377), e = city.entrances.find(e => e.cell === 377 * W + 389)!;
  expect(e.gate).toBe(false);
  expect(Math.min(...city.houses.map(h => Math.hypot(h.centre[0] - e.path[1]![0], h.centre[1] - e.path[1]![1])))).toBeLessThan(15);
  const today = modernSlice(slice, JSON.parse(readFileSync(join(__dirname, '../public/city-2025/game-ground.json'), 'utf8')));
  expect(deriveLiveCity(sceneAt(modern, 325, 395), today, [325, 395]).entrances.some(e => e.gate)).toBe(true);
  // The market never gets one, however far the villages round it have grown.
  const scene = sceneAt(old, 389, 377), grown = { ...scene, villages: new Map(old.state.areas.map(a => [a.id, 6])) };
  expect(deriveLiveCity(grown, slice, [389, 377]).entrances.find(e => e.cell === 377 * W + 389)!.gate).toBe(false);
  // No strips across open ground.
  expect(cityAt(old, 388, 383).entrances.some(e => e.cell === 383 * W + 388)).toBe(false);
  // Bare ends stay bare.
  expect(cityAt(modern, 375, 328).entrances.some(e => e.cell === 328 * W + 375)).toBe(false);
}, 20_000);

it('keeps entrances off works and railways, and the same from any view', () => {
  for (const [s, x, y] of [[old, 389, 377], [modern, 375, 378], [modern, 368, 348]] as const) {
    const scene = sceneAt(s, x, y), shut = new Set([...scene.structures.map(b => b.cell),
      ...slice.startNetwork.routes.filter(r => r.kind === 'railway').flatMap(r => r.cells)]);
    const { entrances } = cityAt(s, x, y);
    expect(entranceCells(entrances.map(e => ({ ...e, court: [] })), W).some(c => shut.has(c))).toBe(false);
  }
  const from = (x: number, y: number) => cityAt(old, x, y).entrances.find(e => e.cell === 377 * W + 389);
  expect(from(392, 379)).toEqual(from(389, 377));
}, 20_000);
