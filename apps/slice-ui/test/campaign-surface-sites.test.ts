import { expect, it } from 'vitest';
import { noise, replayGround } from '../src/campaign-ground.js';
import { sampleSurface, SurfaceRole } from '../src/campaign-surfaces.js';
import { civicPlaces } from '../src/civic-scenery.js';
import { deriveLiveCity } from '../src/live-city.js';
import { loadSlice, readLater } from '../src/load.js';
import { sessionFromSave } from '../src/saves.js';
import { sceneOf } from '../src/scene.js';

it('replays the rounded Lizhi shoreline, civic paving and the park clip without a canvas', async () => {
  const slice = loadSlice();
  const late = sessionFromSave(slice, await readLater('data/saves/shenzhen-1984-01-checkpoint.json')).session;
  const options = { layer: 'land_use', guide: false, selected: null, plan: null } as const;
  const scene = sceneOf(late, slice, options);
  const city = deriveLiveCity(scene, slice, [371, 376]);
  const grid = replayGround(scene, slice, city);
  const places = civicPlaces(scene.state, slice, noise);
  const pad = places.paving[0]!;
  const shore = Array.from({ length: 16 }, (_, i) => sampleSurface(grid, 37000, 37496 + i * 4));
  expect(shore.some((role, i) => role === SurfaceRole.Earth &&
    shore[i - 1] === SurfaceRole.Vegetation && shore.slice(i + 1, i + 3).includes(SurfaceRole.Water))).toBe(true);
  expect(sampleSurface(grid, pad.x, pad.z)).toBe(SurfaceRole.Paving);
  expect(sampleSurface(grid, 37000, 37580)).toBe(SurfaceRole.Water);

  // The orchard still contains a lake after a road cuts out this hectare.
  const cut = 376 * scene.state.grid.width + 370;
  const state = { ...scene.state, roads: [...scene.state.roads, cut] };
  const revised = sceneOf({ ...late, state }, slice, options);
  const remaining = civicPlaces(state, slice, noise);
  expect(remaining.lake).toBe(true);
  expect(remaining.park.has(cut)).toBe(false);
  const after = replayGround(revised, slice, deriveLiveCity(revised, slice, [371, 376]));
  expect(sampleSurface(after, 37000, 37580)).not.toBe(SurfaceRole.Water);
  expect(sampleSurface(after, 37100, 37580)).toBe(SurfaceRole.Water);
});
