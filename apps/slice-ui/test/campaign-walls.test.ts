import * as T from 'three';
import { describe, expect, it } from 'vitest';
import {
  createWallMaterial,
  WALL_FRAGMENT_COLOR,
  WALL_FRAGMENT_PARS,
  WALL_VERTEX_BODY,
  WALL_VERTEX_PARS,
  WallBatch,
  type WallStyleSpec,
} from '../src/campaign-walls.js';

const sampleSpec: WallStyleSpec = {
  wall: '#e6dfd0',
  glazing: '#395461',
  trim: '#c7beaa',
  bayM: 3.8,
  floorM: 3.4,
  winWidthRatio: 0.72,
  winHeightRatio: 0.52,
  bandMode: 'ribbon',
  podiumBandM: 4.2,
  stairBay: 0,
  seed: 0.37,
};

describe('Part 5 WallBatch and filtered wall shader', () => {
  it('emits 8 upright triangles per shaft with continuous local wall coordinates and outward normals', () => {
    const batch = new WallBatch();
    batch.box(100, 4.5, 200, 20, 12, 10, Math.PI / 4, sampleSpec);
    expect(batch.triangles).toBe(8);

    const group = new T.Group();
    const mesh = batch.finish(group, true);
    expect(mesh).toBeDefined();
    expect(mesh!.castShadow).toBe(true);
    expect(mesh!.receiveShadow).toBe(true);

    const geo = mesh!.geometry;
    expect(geo.getAttribute('position').count).toBe(16);
    expect(geo.getAttribute('aWall').count).toBe(16);
    expect(geo.getAttribute('aGrid').count).toBe(16);
    expect(geo.getAttribute('aStyle').count).toBe(16);
    expect(geo.getAttribute('aGlassCol').count).toBe(16);
    expect(geo.getAttribute('aTrimCol').count).toBe(16);

    // Every normal is unit length and horizontal (ny === 0).
    const normals = geo.getAttribute('normal');
    for (let i = 0; i < normals.count; i++) {
      const nx = normals.getX(i), ny = normals.getY(i), nz = normals.getZ(i);
      expect(ny).toBe(0);
      expect(Math.hypot(nx, nz)).toBeCloseTo(1, 5);
    }

    // Local wall height runs from 0 at footing to full shaft height.
    const wall = geo.getAttribute('aWall');
    const ups: number[] = [];
    for (let i = 0; i < wall.count; i++) ups.push(wall.getY(i));
    expect(Math.min(...ups)).toBe(0);
    expect(Math.max(...ups)).toBe(12);
  });

  it('returns undefined when empty and skips degenerate boxes', () => {
    const batch = new WallBatch();
    batch.box(0, 0, 0, 0, 10, 10, 0, sampleSpec);
    batch.box(0, 0, 0, 10, -2, 10, 0, sampleSpec);
    expect(batch.triangles).toBe(0);
    expect(batch.finish(new T.Group(), true)).toBeUndefined();
  });

  it('keeps fwidth derivatives unconditional before any divergent fragment branch', () => {
    const firstIf = WALL_FRAGMENT_COLOR.indexOf('if (');
    expect(firstIf).toBeGreaterThan(0);
    const fwidthMatches = [...WALL_FRAGMENT_COLOR.matchAll(/fwidth\(/g)];
    expect(fwidthMatches.length).toBeGreaterThanOrEqual(2);
    for (const m of fwidthMatches) {
      expect(m.index!).toBeLessThan(firstIf);
    }
    expect(WALL_VERTEX_PARS).toContain('attribute vec2 aWall');
    expect(WALL_VERTEX_BODY).toContain('vWall = aWall');
    expect(WALL_FRAGMENT_PARS).toContain('varying vec2 vWall');
  });

  it('supports simple fallback material and graceful shader-hook injection failure recovery', () => {
    const simple = createWallMaterial(false);
    expect(simple.vertexColors).toBe(true);
    expect(simple.customProgramCacheKey()).not.toBe('campaign-walls-v1');

    const shaded = createWallMaterial(true);
    expect(shaded.customProgramCacheKey()).toBe('campaign-walls-v1');

    // Valid Three.js anchors get patched cleanly.
    const valid = {
      vertexShader: '#include <common>\nvoid main() {\n#include <begin_vertex>\n}',
      fragmentShader: '#include <common>\nvoid main() {\n#include <color_fragment>\n}',
    };
    shaded.onBeforeCompile(valid as never, {} as never);
    expect(valid.vertexShader).toContain('attribute vec2 aWall');
    expect(valid.fragmentShader).toContain('fwidth(szCell)');

    // Missing anchors leave the shader untouched so Three.js falls back cleanly to vertex colours.
    const broken = { vertexShader: 'void main() {}', fragmentShader: 'void main() {}' };
    shaded.onBeforeCompile(broken as never, {} as never);
    expect(broken.vertexShader).toBe('void main() {}');
    expect(broken.fragmentShader).toBe('void main() {}');
  });
});
