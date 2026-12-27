import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { frontageLayout } from '../src/campaign-aprons.js';
import { pavingExclusion } from '../src/campaign-trees.js';
import { corners } from '../src/landmark-sites.js';
import { deriveLiveCity } from '../src/live-city.js';
import { loadSlice } from '../src/load.js';
import { sessionFromSave } from '../src/saves.js';
import { sceneOf } from '../src/scene.js';

it('keeps trees and street poles out of a rotated path across cell boundaries', () => {
  const blocked = pavingExclusion([corners([-20, -2, 20, 2], Math.PI / 4, [100, 100])]);
  expect(blocked(111, 89, 1)).toBe(true);
  expect(blocked(89, 111, 1)).toBe(true);
  expect(blocked(111, 111, 3)).toBe(false);
  expect(blocked(103, 103, 3)).toBe(true);
});

it('reuses the Shangbu layout across zoom changes and recovers it on a fresh board', () => {
  const slice = loadSlice();
  const { session } = sessionFromSave(slice, readFileSync(join(__dirname,
    '../../../data/saves/shenzhen-1987-10-checkpoint.json'), 'utf8'));
  const sc = sceneOf(session, slice, { layer: 'land_use', guide: false, selected: null, plan: null });
  const city = deriveLiveCity(sc, slice, [355, 378]);
  expect(city.cells).toHaveLength(25 ** 2);
  expect(city.halo?.cells).toHaveLength(27 ** 2);
  const atCorner = deriveLiveCity(sc, slice, [0, 0]);
  expect(atCorner.cells).toHaveLength(13 ** 2);
  expect(atCorner.halo?.cells).toHaveLength(14 ** 2);
  const layout = frontageLayout(sc, slice, city);
  expect(frontageLayout(sc, slice, city)).toBe(layout);
  expect([...layout.doors].some(p => p.sheds)).toBe(true);
  expect(layout.shelters.length).toBeGreaterThan(0);
  expect(layout.yardDetails.length).toBeGreaterThan(0);
  // Put the same row of sheds at the last visible cell. The adjoining road
  // belongs to the query halo, and the apron must still reach its shoulder.
  const edge = deriveLiveCity(sc, slice, [355, 367]);
  const edgeLayout = frontageLayout(sc, slice, edge);
  const row = (paths: typeof layout.paving) => paths.filter(shape =>
    shape[0]![0] > 35250 && shape[0]![0] < 35350 && shape[0]![1] > 37850 && shape[0]![1] < 37950);
  expect(row(layout.paving).length).toBeGreaterThan(2);
  expect(row(edgeLayout.paving)).toEqual(row(layout.paving));
  expect(edge.plots.every(p => edge.cells.includes(p.cell))).toBe(true);
  const again = frontageLayout(sc, slice, deriveLiveCity(sc, slice, [355, 378]));
  expect(again.paving).toEqual(layout.paving);
  expect([...again.doors].map(p => p.id)).toEqual([...layout.doors].map(p => p.id));
});
