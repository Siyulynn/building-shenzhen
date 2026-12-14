import { expect, it } from 'vitest';
import { landCoverAt } from '@sz/sim-core';
import { cellIndex } from '@sz/spatial';
import { choose, enqueue, newSession, submit, unanswered } from '../src/controller.js';
import { loadSlice } from '../src/load.js';
import { sceneOf } from '../src/scene.js';

const slice = loadSlice();
const ui = { layer: 'land_use', guide: false, selected: null, plan: null } as const;

it('keeps the submitted west road at grade through the village', () => {
  let x = enqueue(newSession(slice), { type: 'build_road', path: [[374, 379], [367, 379]] });
  const village = cellIndex(372, 379, x.state.grid);
  expect(landCoverAt(slice.tick.landcover!, village)).toBe('village');
  for (let i = 0; i < 6 && !x.state.roads.includes(village); i++) {
    for (const card of unanswered(x)) x = choose(x, card.id, card.options[0]!);
    x = submit(x);
    expect(x.error).toBeUndefined();
  }
  const sc = sceneOf(x, slice, ui);
  expect(sc.roads).toContain(village);
  expect(sc.bridges.has(village)).toBe(false);
});

it('still draws a bridge for a completed road over water', () => {
  const x = newSession(slice);
  const cover = slice.tick.landcover!;
  const water = cover.classOf.findIndex((_, cell) => landCoverAt(cover, cell) === 'water');
  expect(water).toBeGreaterThanOrEqual(0);
  x.state.roads = [water];
  expect(sceneOf(x, slice, ui).bridges.has(water)).toBe(true);
});
