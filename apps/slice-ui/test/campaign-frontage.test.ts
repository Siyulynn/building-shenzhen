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
  const layout = frontageLayout(sc, slice, city);
  expect(frontageLayout(sc, slice, city)).toBe(layout);
  expect([...layout.doors].some(p => p.sheds)).toBe(true);
  const again = frontageLayout(sc, slice, deriveLiveCity(sc, slice, [355, 378]));
  expect(again.paving).toEqual(layout.paving);
  expect([...again.doors].map(p => p.id)).toEqual([...layout.doors].map(p => p.id));
});
