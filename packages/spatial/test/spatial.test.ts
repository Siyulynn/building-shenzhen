import {describe, expect, it} from 'vitest';
import {
  SHENZHEN as grid, cellCentrePlan, cellFromIndex, cellIndex, pickPlan, pickWorld,
  planToWorld, utmBoundsToWorld, utmToWorld, worldToPlan, worldToUtm,
} from '@sz/spatial';

describe('row-major cells', () => {
  const small = {width: 3, height: 2};

  it('round-trips indices across a row boundary', () => {
    expect(cellFromIndex(3, small)).toEqual([0, 1]);
    for (let i = 0; i < 6; i++) {
      const [x, y] = cellFromIndex(i, small);
      expect(cellIndex(x, y, small)).toBe(i);
      expect(pickPlan(cellCentrePlan(x, y), small)).toEqual({x, y, index: i});
    }
  });

  it('rejects invalid indices and coordinates rather than wrapping rows', () => {
    for (const i of [-1, 0.5, 6, NaN, Infinity]) {
      expect(() => cellFromIndex(i, small)).toThrow(RangeError);
    }
    for (const [x, y] of [[3, 0], [-1, 1], [0, 2], [0, -1], [0.5, 0], [0, NaN]] as const) {
      expect(() => cellIndex(x, y, small)).toThrow(RangeError);
    }
  });
});

describe('corner-based plan and centre-based world', () => {
  it('assigns shared edges to the east and south', () => {
    const first = {x: 0, y: 0, index: 0};
    expect(pickWorld([-50, -50], grid, 100)).toEqual(first);
    expect(pickWorld([0, 0], grid, 100)).toEqual(first);
    expect(pickWorld([50 - 1e-9, 50 - 1e-9], grid, 100)).toEqual(first);
    expect(pickWorld([50, 50], grid, 100)).toEqual({x: 1, y: 1, index: 932});
    expect(worldToUtm([-50, -50], grid)).toEqual([164400, 2533900]);
  });

  it('includes the last centre and excludes the exact east and south limits', () => {
    const last = {x: 930, y: 685, index: 931 * 686 - 1};
    expect(planToWorld(cellCentrePlan(930, 685), 100)).toEqual([93000, 68500]);
    expect(pickWorld([93000, 68500], grid, 100)).toEqual(last);
    expect(pickWorld([93050 - 1e-9, 68550 - 1e-9], grid, 100)).toEqual(last);
    for (const point of [[-50 - 1e-9, 0], [0, -50 - 1e-9], [93050, 0], [0, 68550]] as const) {
      expect(pickWorld(point, grid, 100)).toBeNull();
    }
    for (const point of [[-1e-12, 0], [0, -1e-12], [931, 0], [0, 686], [932, 0], [0, 687]] as const) {
      expect(pickPlan(point, grid)).toBeNull();
    }
  });

  it('rejects non-finite points on either axis', () => {
    for (const bad of [NaN, Infinity, -Infinity]) {
      for (const point of [[bad, 0], [0, bad]] as const) {
        expect(pickPlan(point, grid)).toBeNull();
        expect(pickWorld(point, grid, 100)).toBeNull();
      }
    }
  });

  it('preserves fractions with a translated origin and different cell size', () => {
    const meta = {origin_top_left: [1000, 5000], cell_m: 20} as const;
    const plan = [1.125, 2.75] as const;
    const world = planToWorld(plan, meta.cell_m);
    expect(world).toEqual([12.5, 45]);
    expect(worldToPlan(world, meta.cell_m)).toEqual(plan);
    expect(worldToUtm(world, meta)).toEqual([1022.5, 4945]);
    expect(utmToWorld([1022.5, 4945], meta)).toEqual(world);
    expect(utmBoundsToWorld([1000, 4940, 1040, 5000], meta)).toEqual([-10, -10, 30, 50]);
    expect(pickWorld(world, grid, meta.cell_m)).toEqual(pickPlan(plan, grid));
  });
});
