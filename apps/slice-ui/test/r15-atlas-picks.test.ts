import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { pickPlan, planToWorld, SHENZHEN, worldToPlan } from '@sz/spatial';
import { pickGroundCell, utm } from '../../snapshot-3d/src/grid.js';
import { toWorld, type RawMap } from '../../snapshot-3d/src/procgen/gis.js';
import { viewportToPlan } from '../src/map.js';

const basin: RawMap = JSON.parse(readFileSync('apps/snapshot-3d/core-basin-gis.json', 'utf8'));

// Registration checks, not surveyed locations. Jiefang is a search-area proxy;
// the west approach is a separate traced road. Preserve each pick's subcell offset.
it.each([
  { id: 'market-town', world: [38832, 37508], u: 388.82, v: 375.58 }, // Shenzhenxu
  { id: 'station', world: [38522, 39204], u: 385.72, v: 392.54 },
  { id: 'luohu-bridge', world: [38560, 39532], u: 386.10, v: 395.82 },
  { id: 'jiefang', world: [38674, 37426], u: 387.24, v: 374.76 },
  { id: 'town-west-approach', world: [37494, 37864], u: 375.44, v: 379.14 },
])('atlas and Canvas pick the same cell at $id', ({ id, world, u, v }) => {
  const { geometry } = Object.values(basin.layers).flat().find(f => f.id === id)!;
  if (geometry.type === 'Polygon') throw new Error(`Unexpected polygon: ${id}`);
  const point = geometry.type === 'Point' ? geometry.coordinates : geometry.coordinates[0]!;
  const [x, z] = toWorld(point);
  expect([x, z]).toEqual(world);
  expect(utm(SHENZHEN, x, z)).toEqual(point);

  const view = { scale: 20, ox: -7400, oy: -7400 };
  const offsetX = (u * view.scale + view.ox) / 2;
  const offsetY = (v * view.scale + view.oy) / 2;
  const pointer = viewportToPlan([offsetX, offsetY], view, 2);
  const plan = worldToPlan([x, z], SHENZHEN.cell_m);
  expect(pointer[0]).toBeCloseTo(plan[0], 10);
  expect(pointer[1]).toBeCloseTo(plan[1], 10);
  const [east, south] = planToWorld(pointer, SHENZHEN.cell_m);
  expect(east).toBeCloseTo(x, 8);
  expect(south).toBeCloseTo(z, 8);
  const cell = pickPlan(pointer, SHENZHEN);
  expect(cell).toMatchObject({ x: Math.floor(u), y: Math.floor(v) });
  expect(pickGroundCell(x, z)).toEqual(cell);
});
