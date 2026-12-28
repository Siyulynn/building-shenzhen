import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { cloneState, landCoverAt } from '@sz/sim-core';
import { riverClearance } from '../src/campaign-river.js';
import { seaOrLake } from '../src/campaign-relief.js';
import { replayGround } from '../src/campaign-ground.js';
import { deriveLiveCity } from '../src/live-city.js';
import { loadSlice } from '../src/load.js';
import { sessionFromSave } from '../src/saves.js';
import { sceneOf } from '../src/scene.js';
import { clipSurfaceWriter, createSurfaceGrid, fillSurface, sampleSurface, surfaceWriter,
  SurfaceRole as R } from '../src/campaign-surfaces.js';

const slice = loadSlice();
const session = sessionFromSave(slice, readFileSync(join(__dirname, '../../../data/saves/shenzhen-1984-01-checkpoint.json'), 'utf8')).session;
const width = session.state.grid.width;
function replay(x: number, z: number, w: number, h: number, filled?: number[]) {
  const state = cloneState(session.state);
  if (filled) state.filled = filled;
  const scene = sceneOf({ ...session, state }, slice, { layer: 'land_use', guide: false, selected: null, plan: null });
  const cells = Array.from({ length: w * h }, (_, i) => (z + Math.floor(i / w)) * width + x + i % w);
  return replayGround(scene, slice, deriveLiveCity(scene, slice, [x, z], cells));
}

describe('legacy surface replay without a canvas', () => {
  it('keeps a fishpond wet inside its bank and a reclamation dry after state replacement', () => {
    const pond = replay(284, 356, 1, 1);
    expect(sampleSurface(pond, 28400, 35600)).toBe(R.Water);
    expect(pond.data.some(id => id !== R.Water)).toBe(true);
    const filled = [329, 330, 331, 332].map(x => 407 * width + x);
    const wet = replay(329, 407, 5, 1), dry = replay(329, 407, 5, 1, filled);
    for (const x of [32900, 33000, 33100, 33200]) {
      expect(sampleSurface(wet, x, 40700)).toBe(R.Water);
      expect(sampleSurface(dry, x, 40700)).toBe(R.Earth);
    }
    expect(replay(329, 407, 5, 1).data).toEqual(wet.data);
  });

  it('keeps tidal mud matte and resolves unrecorded land and sea from relief', () => {
    const cover = slice.tick.landcover!;
    const seen = new Set<string>();
    for (let z = 394; z <= 425 && seen.size < 3; z++) for (let x = 274; x <= 406; x++) {
      const kind = landCoverAt(cover, z * width + x);
      if (kind && kind !== 'tidal_flat') continue;
      const source = kind ?? (seaOrLake(x, z) ? 'sea' : 'land');
      if (seen.has(source)) continue;
      // Traced channels physically replace relief, including unrecorded dry cells.
      if (riverClearance(x * 100, z * 100) < 40) continue;
      const expected = kind ? R.Earth : source === 'sea' ? R.Water : R.Vegetation;
      expect(sampleSurface(replay(x, z, 1, 1), x * 100, z * 100), source).toBe(expected);
      seen.add(source);
    }
    expect(seen.size).toBe(3);
  });

  it('preserves field interiors and banks when a wet farm is baked in two pieces', () => {
    const whole = replay(305, 404, 16, 8);
    const halves = [replay(305, 404, 8, 8), replay(313, 404, 8, 8)];
    expect(whole.data).toContain(R.Flooded);
    expect(whole.data).toContain(R.Earth);
    expect(whole.data).toContain(R.Vegetation);
    expect(whole.data).not.toContain(R.Unknown);
    for (const [n, half] of halves.entries()) {
      expect(half.data.every((id, i) => id === whole.data[Math.floor(i / half.width) * whole.width +
        n * half.width + i % half.width])).toBe(true);
    }
  });

  it('uses the polygon tie rule for rectangular samples that are narrower than two texels', () => {
    const direct = createSurfaceGrid(-50, 150, 16, 20), traced = createSurfaceGrid(-50, 150, 16, 20);
    const a = surfaceWriter(direct), b = surfaceWriter(traced);
    for (const x of [-55, -50, -48, -43, -36]) for (const z of [147, 150, 152, 157, 168]) {
      direct.data.fill(0);
      traced.data.fill(0);
      fillSurface(a, R.Earth, x, z, 5, 5);
      b.polygon(R.Earth, [[x, z], [x + 5, z], [x + 5, z + 5], [x, z + 5]]);
      expect(direct.data).toEqual(traced.data);
    }
  });

  it('intersects masks at world centres for strokes, runs and fills', () => {
    const g = createSurfaceGrid(-50, 150, 12, 8);
    const writer = clipSurfaceWriter(clipSurfaceWriter(surfaceWriter(g), x => x < -40), (_, z) => z > 152);
    fillSurface(writer, R.Water, -60, 140, 40, 40);
    writer.stroke(R.Paving, [[-60, 156], [-32, 156]], 12, 'round');
    writer.run(R.Earth, 1, 1, 3);
    expect([...g.data]).toEqual([0, 0, 0, R.Paving, R.Earth, 0]);
  });
});
