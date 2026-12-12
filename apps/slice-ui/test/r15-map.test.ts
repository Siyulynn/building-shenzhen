import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { pickPlan, SHENZHEN } from '@sz/spatial';
import { viewportToPlan } from '../src/map.js';
import { historicalPlan } from '../src/views.js';

it('picks fractional historical road vertices without re-centring after pan, zoom and DPR changes', () => {
  const raw = readFileSync('data/starts/slice_historical_zones.json', 'utf8');
  const road = historicalPlan(raw, SHENZHEN.width)!.roads[0]!;
  expect(road.points.slice(0, 2)).toEqual([[375.44, 379.14], [376.52, 378.46]]);
  for (const [u, v] of road.points) {
    for (const view of [
      { scale: 1, ox: 0, oy: 0, dpr: 1 },
      { scale: 25, ox: -9000, oy: -9100, dpr: 1.25 },
      { scale: 40, ox: -14000, oy: -14500, dpr: 2 },
    ]) {
      const x = (u * view.scale + view.ox) / view.dpr;
      const y = (v * view.scale + view.oy) / view.dpr;
      const plan = viewportToPlan([x, y], view, view.dpr);
      expect(plan[0]).toBeCloseTo(u, 10);
      expect(plan[1]).toBeCloseTo(v, 10);
      expect(pickPlan(plan, SHENZHEN)).toEqual(pickPlan([u, v], SHENZHEN));
    }
  }
});

it('preserves exact cell boundaries and rejects off-map pointers', () => {
  const view = { scale: 4, ox: 16, oy: 24 };
  const at = (x: number, y: number) => pickPlan(viewportToPlan([x, y], view, 2), SHENZHEN);
  expect(at(10, 14)).toEqual({ x: 1, y: 1, index: 932 });
  expect(at(7.99, 12)).toBeNull();
  expect(at(8, 11.99)).toBeNull();
  expect(at(8 + 2 * SHENZHEN.width, 12)).toBeNull();
  expect(at(8, 12 + 2 * SHENZHEN.height)).toBeNull();
  expect(at(NaN, 12)).toBeNull();
});
