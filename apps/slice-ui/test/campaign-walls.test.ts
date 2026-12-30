import * as T from 'three';
import { describe, expect, it, vi } from 'vitest';
import { VectorAmbientIndex } from '../src/campaign-ambient.js';
import { houseModel } from '../src/campaign-houses.js';
import { CampaignLod } from '../src/campaign-lod.js';
import { fabricModel } from '../src/pilot/fabric-three.js';
import {
  createWallMaterial,
  WALL_FRAGMENT_COLOR,
  WALL_FRAGMENT_PARS,
  WALL_VERTEX_BODY,
  WALL_VERTEX_PARS,
  InstanceWalls,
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

  it('matches detailed courtyard bay order on both long faces without changing the ends or light seed', () => {
    const width = 40.3, depth = 10.98, bayM = 2.9;
    for (const stairSide of [-1, 1]) {
      const batch = new WallBatch();
      batch.box(0, 0, 0, width, 15, depth, Math.PI / 2, { ...sampleSpec,
        bandMode: 'punched', bayM, stairBay: 3, stairSide, podiumBandM: 0, seed: .88 });
      const geo = batch.finish(new T.Group(), true)!.geometry;
      const wall = geo.getAttribute('aWall'), style = geo.getAttribute('aStyle'), grid = geo.getAttribute('aGrid');
      for (const i of [0, 8]) {
        const pitch = width / Math.round(width / bayM);
        expect(grid.getX(i)).toBeCloseTo(pitch);
        expect(style.getZ(i)).toBe(3);
        expect(style.getW(i)).toBeCloseTo(.88);
        const forward = (i === 0) === (stairSide === 1);
        expect(wall.getX(i)).toBeCloseTo(forward ? 0 : width);
        expect(wall.getX(i + 1)).toBeCloseTo(forward ? width : 0);
      }
      for (const i of [4, 12]) {
        expect(style.getZ(i)).toBe(0);
        expect(grid.getX(i)).toBeCloseTo(bayM);
        expect(wall.getX(i)).toBe(0);
        expect(wall.getX(i + 1)).toBeCloseTo(depth);
      }
    }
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

describe('directional ambient shade', () => {
  it('keeps receivers across the retained pan margin and skips shadow-only casters', () => {
    const lod = new CampaignLod(new T.OrthographicCamera(-100, 100, 100, -100), 3);
    expect(lod.seesWallBase(144, 0, 0, 5, 11)).toBe(true);
    expect(lod.includes([180, 0], 5)).toBe(true);
    expect(lod.seesWallBase(180, 0, 0, 5, 11)).toBe(false);
  });

  it('keeps the open end of a shaft bright across a narrow alley and skips upper volumes', () => {
    const batch = new WallBatch();
    batch.box(0, 0, 0, 10, 12, 8, 0, sampleSpec, 'p:base');
    batch.box(0, 12, 0, 6, 6, 6, 0, sampleSpec);
    const mesh = batch.finish(new T.Group(), true, true)!;
    batch.shade(mesh, new VectorAmbientIndex([
      { id: 'p:other', centre: [0, 12], yaw: 0, width: 8, depth: 8, ground: 0, top: 12, height: 12 },
    ]));
    const ao = mesh.geometry.getAttribute('aAo');
    expect(ao.getX(0)).toBeLessThan(.8);
    expect(ao.getX(4)).toBe(1);
    expect(ao.getX(16)).toBe(1);
  });

  it('shades only shell instances, preserving axes, source IDs and local height origins', () => {
    const receivers = new InstanceWalls();
    const camera = new T.OrthographicCamera(-100, 100, 100, -100);
    const house = { id: 'h', cell: 0, centre: [0, 0] as const, plan: [0, 0] as const,
      yaw: Math.PI / 2, width: 10, depth: 8, floors: 2, palette: 0, market: false, arcade: false };
    const traced = (scale: number) => houseModel([house], new CampaignLod(camera, scale),
      new Map(), () => undefined, undefined, receivers);
    const near = traced(3), far = traced(1);
    const detailed = fabricModel([{ id: 'd', centre: [50, 50], yaw: 0, width: 14, depth: 16, height: 7,
      stage: 'extended', palette: 0, roof: 'gable' }], () => 10, undefined, undefined, undefined, undefined, receivers);
    const index = new VectorAmbientIndex([]);
    const query = vi.spyOn(index, 'wallOpenness').mockImplementation((_x, _y, _z, nx) => nx > .5 ? .4 : .9);
    receivers.shade(new T.Group().add(near, far, detailed), index);
    expect(query).toHaveBeenCalledTimes(6);
    expect(query.mock.calls.map(c => c[5])).toEqual(['h:h', 'h:h', 'p:d', 'p:d', 'p:d', 'p:d']);
    expect(query.mock.calls[2]![1]).toBeCloseTo(10.24);
    expect(query.mock.calls[4]![1]).toBeCloseTo(10);
    const mesh = (g: T.Group, i = 0) => g.children[i] as T.InstancedMesh;
    const values = (g: T.Group, i = 0) => Array.from(mesh(g, i).geometry.getAttribute('aAo').array);
    expect(values(near)).toEqual([Math.fround(.4), Math.fround(.9)]);
    expect(values(near, 1).every(v => v === 1)).toBe(true);
    expect(values(far)).toEqual([1, 1]);
    expect(values(detailed).filter(v => v < 1)).toEqual([.9, .4, .9, .4].map(Math.fround));
    const mat = (g: T.Group) => mesh(g).material as T.MeshStandardMaterial;
    expect(mat(near)).toBe(mesh(near, 1).material);
    expect(mat(near).customProgramCacheKey()).toBe(mat(detailed).customProgramCacheKey());
    for (const g of [near, detailed]) {
      const shader = { uniforms: {} as Record<string, T.IUniform>, vertexShader: '#include <common>\n#include <begin_vertex>',
        fragmentShader: '#include <common>\n#include <lights_fragment_end>' };
      mat(g).onBeforeCompile(shader as never, {} as never);
      expect(shader.uniforms.szAoOrigin?.value).toBe(g === near ? 0 : .5);
      expect(shader.vertexShader).toContain('aAo.x : aAo.y');
      expect(shader.fragmentShader).toContain('reflectedLight.indirectDiffuse *=');
    }
  });
});
