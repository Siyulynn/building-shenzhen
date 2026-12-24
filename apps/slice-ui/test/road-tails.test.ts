/** Earth lanes from paved dead ends (city-building.md, "Where a road ends"). */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { deriveLiveCity } from '../src/live-city.js';
import { loadSlice } from '../src/load.js';
import { onTail, tailCells } from '../src/road-tails.js';
import { sessionFromSave } from '../src/saves.js';
import { sceneOf } from '../src/scene.js';

const slice = loadSlice();
const old = sessionFromSave(slice, readFileSync(join(__dirname, '../../../data/saves/shenzhen-1984-01-checkpoint.json'), 'utf8')).session;
const modern = sessionFromSave(slice, readFileSync(join(__dirname, '../public/modern/shenzhen-modern-100m-stress.json'), 'utf8')).session;
const at = (s: typeof old, x: number, y: number) => {
  const scene = sceneOf(s, slice, { layer: 'areas', guide: false, selected: { x, y }, plan: null });
  return { scene, city: deriveLiveCity(scene, slice, [x, y]) };
};
const from = (tails: readonly (readonly (readonly [number, number])[])[], x: number, y: number) => tails.filter(t => t[0]![0] === x * 100 && t[0]![1] === y * 100);

it('carries the road by the old market on into its lanes', () => {
  expect(from(at(old, 389, 377).city.tails, 389, 377).length).toBeGreaterThan(0);
});

it('keeps lanes off houses, works and railways, and short', () => {
  for (const [s, x, y] of [[old, 389, 377], [old, 395, 383], [modern, 375, 378], [modern, 368, 348], [modern, 406, 368]] as const) {
    const { scene, city } = at(s, x, y), shut = new Set([...scene.structures.map(b => b.cell), ...s.state.cellWorks.filter(w => w.stage !== 'serviced').map(w => w.cell),
      ...slice.startNetwork.routes.filter(r => r.kind === 'railway').flatMap(r => r.cells)]);
    expect(tailCells(city.tails, s.state.grid.width).some(c => shut.has(c))).toBe(false);
    expect([...city.plots, ...city.houses].filter(b => onTail(city.tails, b.centre[0], b.centre[1], 0)).map(b => b.id)).toEqual([]);
    for (const t of city.tails) expect(Math.hypot(t[0]![0] - t.at(-1)![0], t[0]![1] - t.at(-1)![1])).toBeLessThanOrEqual(320);
  }
}, 20_000);

it('leaves dead ends away from old streets bare', () => {
  expect(from(at(modern, 375, 328).city.tails, 375, 328)).toEqual([]);
});

it('draws the same lane from any view, and changes no rules', () => {
  const before = JSON.stringify(old.state.roads);
  expect(from(at(old, 392, 379).city.tails, 389, 377)).toEqual(from(at(old, 389, 377).city.tails, 389, 377));
  expect(JSON.stringify(old.state.roads)).toBe(before);
});
