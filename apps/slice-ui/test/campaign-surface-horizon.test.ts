import { expect, it } from 'vitest';
import { paintDistantRoads, slotOf } from '../src/campaign-horizon.js';
import { createSurfaceGrid, sampleSurface, surfaceWriter, SurfaceRole } from '../src/campaign-surfaces.js';

it('replaces a negative horizon slot including unknown pixels and paints roads over shoulders', () => {
  const slot = slotOf(-1);
  expect(slot).toBe(10);
  expect(slotOf(-11)).toBe(0);
  const slots = new Map([[slot, createSurfaceGrid(-850, -50, 800, 800)]]);
  slots.get(slot)!.data.fill(SurfaceRole.Water);
  const tile = createSurfaceGrid(7950, -50, 800, 800);
  paintDistantRoads(surfaceWriter(tile), [
    { strokes: [[[7976, 0], [8052, 0]]], wide: 6, bridge: true, dirt: true },
    { strokes: [[[8000, -40], [8000, 40]]], wide: 6, bridge: false, dirt: true },
  ]);
  slots.set(slotOf(10), tile);
  const at = (x: number, z: number) => sampleSurface(slots.get(slot)!, x, z);
  expect(at(8004, 0)).toBe(SurfaceRole.Road);
  expect(at(8020, 4)).toBe(SurfaceRole.Paving);
  expect(at(8000, 16)).toBe(SurfaceRole.Earth);
  expect(at(8020, 16)).toBe(SurfaceRole.Unknown);
});
