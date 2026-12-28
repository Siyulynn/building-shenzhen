import { describe, expect, it, vi } from 'vitest';
import { paintRivers, river } from '../src/campaign-river.js';
import { verges } from '../src/campaign-streets.js';
import { createSurfaceGrid, sampleSurface, SurfaceRole as R, surfaceWriter } from '../src/campaign-surfaces.js';
import { newSession } from '../src/controller.js';
import { loadSlice } from '../src/load.js';
import { sceneOf } from '../src/scene.js';

const even = () => .5;
const none = () => false;
const ctx = {
  save() {}, restore() {}, beginPath() {}, moveTo() {}, lineTo() {}, stroke() {}, fill() {},
} as unknown as CanvasRenderingContext2D;

describe('channel finishes', () => {
  it('preserves a traced channel below decks, its two banks and neighbouring ground across a tile seam', () => {
    const mid = river(even).lines.flat().find(b => b.half >= 18)!;
    const left = Math.floor(mid.x / 4) * 4 - 100, top = Math.floor(mid.z / 4) * 4 - 100;
    const bake = (x: number, w: number, draw: boolean, open = none) => {
      const grid = createSurfaceGrid(x, top, w, 200);
      grid.data.fill(R.Paving);
      paintRivers(draw ? ctx : undefined, x, top, w, 200, even, { open, deck: () => draw }, surfaceWriter(grid));
      return grid;
    };
    const whole = bake(left, 200, true);
    expect(sampleSurface(whole, mid.x, mid.z)).toBe(R.Water);
    expect(new Set(whole.data)).toEqual(new Set([R.Paving, R.Vegetation, R.Earth, R.Water]));
    for (const offset of [0, 100]) {
      const tile = bake(left + offset, 100, false);
      expect(tile.data.every((id, i) => id === whole.data[Math.floor(i / 25) * 50 + offset / 4 + i % 25])).toBe(true);
    }
    // Recorded open water suppresses river painting completely.
    expect(new Set(bake(left, 200, false, () => true).data)).toEqual(new Set([R.Paving]));
  });

  it('keeps fine ditches on built soft verges, suppresses them at distance and off bridges', () => {
    const slice = loadSlice();
    const sc = sceneOf(newSession(slice, 1), slice, { layer: 'land_use', guide: false, selected: null, plan: null });
    const cell = sc.state.grid.width * 50 + 50;
    const roads = [cell - 1, cell, cell + 1];
    const state = { ...sc.state, roads, roadClass: { track: [], street: roads, avenue: [] } };
    const bake = (scale: number, bridge: boolean, draw = false, noise = even) => {
      const grid = createSurfaceGrid(4950, 4950, 100, 100);
      verges(draw ? ctx : undefined, { ...sc, state, roads, bridges: new Set(bridge ? roads : []), building: [] },
        slice, [cell], noise, scale, surfaceWriter(grid));
      return grid;
    };
    const full = bake(.8, false);
    expect(sampleSurface(full, 5000, 5012)).toBe(R.Earth);
    expect(sampleSurface(full, 5000, 5016)).toBe(R.Water);
    expect(sampleSurface(full, 5000, 5020)).toBe(R.Vegetation);
    expect(sampleSurface(bake(.8, false, false, () => .45), 5000, 5016)).toBe(R.Earth);
    expect(sampleSurface(bake(.25, false), 5000, 5016)).toBe(R.Vegetation);
    expect(new Set(bake(.8, true).data)).toEqual(new Set([R.Unknown]));
    vi.stubGlobal('Path2D', class { moveTo() {} lineTo() {} rect() {} });
    try { expect(bake(.8, false, true).data).toEqual(full.data); }
    finally { vi.unstubAllGlobals(); }
  });
});
