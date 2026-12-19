import { expect, it } from 'vitest';
import { LAND_COVER_CLASSES } from '@sz/sim-core';
import { cellFromIndex, SHENZHEN, worldToPlan } from '@sz/spatial';
import { newSession } from '../src/controller.js';
import { deriveLiveCity, settlementLanes } from '../src/live-city.js';
import { loadSlice } from '../src/load.js';
import { sceneOf } from '../src/scene.js';

it('joins bending lanes at the same crossing on both sides of every shared edge', () => {
  const ends = (x: number, z: number) => settlementLanes('site.town', [x, z]).flatMap(([a, , c]) => [a, c]);
  const neighbours = ends(100, 0).concat(ends(-100, 0), ends(0, 100), ends(0, -100));
  for (const end of ends(0, 0)) expect(neighbours).toContainEqual(end);
});

it('keeps complete settlement envelopes on their own ground and drops only the flooded cell', () => {
  const slice = loadSlice(), focus = [387, 377] as const;
  const scene = sceneOf(newSession(slice, 1), slice, {
    layer: 'land_use', guide: false, selected: null, plan: null,
  });
  const plots = deriveLiveCity(scene, slice, focus).plots.filter(p => p.id.startsWith('site:'));
  expect(new Set(plots.map(p => p.cell)).size).toBeGreaterThan(1);
  for (const p of plots) {
    const c = Math.cos(p.yaw), s = Math.sin(p.yaw);
    for (const u of [-p.width / 2, p.width / 2]) for (const v of [-p.depth / 2, p.depth / 2]) {
      const corner = worldToPlan([p.centre[0] + c * u - s * v, p.centre[1] + s * u + c * v], SHENZHEN.cell_m);
      expect(corner.map(Math.floor)).toEqual(cellFromIndex(p.cell, scene.state.grid));
    }
  }
  const cell = plots[0]!.cell, cover = slice.tick.landcover!, classOf = cover.classOf.slice();
  classOf[cell] = LAND_COVER_CLASSES.indexOf('pond');
  const wet = { ...slice, tick: { ...slice.tick, landcover: { ...cover, classOf } } };
  expect(deriveLiveCity(scene, wet, focus).plots.filter(p => p.id.startsWith('site:')))
    .toEqual(plots.filter(p => p.cell !== cell));
});
