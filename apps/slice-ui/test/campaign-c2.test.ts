import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as T from 'three';
import { describe, expect, it } from 'vitest';
import { playableAreaOf } from '@sz/sim-core';
import {
  CURTAIN_OPEN_X,
  CURTAIN_OPEN_Y,
  farWallColor,
  linearHexMix,
  resolvePlotArchitecture,
  RIBBON_OPEN_X,
  VARIANTS,
  WALL_GLASS_MIX,
  wallMeanGlassFraction,
} from '../src/campaign-architecture.js';
import { BOX, grouped, massesOf, Standing } from '../src/campaign-distance.js';
import { evening } from '../src/campaign-night.js';
import {
  createWallMaterial,
  WALL_FRAGMENT_COLOR,
  WALL_FRAGMENT_COLOR_LEGACY,
  WallBatch,
  type WallStyleSpec,
} from '../src/campaign-walls.js';
import { deriveLiveCity, type LivePlot } from '../src/live-city.js';
import { loadSlice } from '../src/load.js';
import { sessionFromSave } from '../src/saves.js';
import { sceneOf } from '../src/scene.js';

const slice = loadSlice();
const view = { layer: 'land_use', guide: false, selected: null, plan: null } as const;

const baseSpec: WallStyleSpec = {
  wall: '#c4c7c1',
  glazing: '#3d4f54',
  trim: '#8d9492',
  bayM: 5.4,
  floorM: 3.8,
  winWidthRatio: 0.74,
  winHeightRatio: 0.40,
  bandMode: 'ribbon',
  podiumBandM: 0,
  stairBay: 0,
  seed: 0.42,
  glow: 0.85,
};

describe('C2 analytical linear far-mean consistency', () => {
  it('computes exact glazing coverage across punched, ribbon, curtain and solid walls', () => {
    expect(wallMeanGlassFraction('punched', 0, 0)).toBe(0);
    expect(wallMeanGlassFraction('ribbon', 0.74, 0)).toBe(0);
    expect(wallMeanGlassFraction('punched', 0.54, 0.44)).toBeCloseTo(0.54 * 0.44, 6);
    expect(wallMeanGlassFraction('ribbon', 0.78, 0.42)).toBeCloseTo(RIBBON_OPEN_X * 0.42, 6);
    expect(wallMeanGlassFraction('curtain', 0.76, 0.58)).toBeCloseTo(CURTAIN_OPEN_X * CURTAIN_OPEN_Y, 6);
  });

  it('matches Three.js linear Color.lerp across every catalog variant', () => {
    for (const v of VARIANTS) {
      const frac = wallMeanGlassFraction(v.bandMode, v.winWidthRatio, v.winHeightRatio);
      const weight = Math.min(0.9, frac * WALL_GLASS_MIX);
      const got = farWallColor(v.wall, v.glazing, v.bandMode, v.winWidthRatio, v.winHeightRatio);
      if (weight <= 0) {
        expect(got).toBe(v.wall);
        continue;
      }
      const expected = '#' + new T.Color(v.wall).lerp(new T.Color(v.glazing), weight).getHexString();
      const a = parseInt(got.slice(1), 16), b = parseInt(expected.slice(1), 16);
      for (const shift of [16, 8, 0]) {
        expect(Math.abs(((a >> shift) & 255) - ((b >> shift) & 255))).toBeLessThanOrEqual(1);
      }
    }
    expect(linearHexMix('#ffffff', '#000000', 0)).toBe('#ffffff');
    expect(linearHexMix('#ffffff', '#000000', 1)).toBe('#000000');
  });

  it('carries exact linear far tones into campaign-distance for non-form sheds, courts and towers without altering night eligibility', () => {
    const plot: LivePlot = {
      id: 'zone:1:100:lot:0',
      cell: 100,
      centre: [1000, 1000],
      width: 28,
      depth: 14,
      yaw: 0,
      height: 10,
      roof: 'monitor',
      palette: 0,
      stage: 'settled',
      builtUse: 'industrial',
      sheds: true,
    };
    const shedArch = resolvePlotArchitecture(plot, 7);
    const courtArch = resolvePlotArchitecture({ ...plot, builtUse: 'residential', sheds: undefined, court: true, roof: 'terrace' }, 7);
    const podiumArch = resolvePlotArchitecture({ ...plot, builtUse: 'commercial', sheds: undefined, form: 'podium', roof: 'terrace',
      tower: { width: 18, depth: 18, height: 48 } }, 2);

    // Non-form Shangbu workshop farWall blends its ribbon glazing instead of staying unblended raw plaster.
    expect(shedArch.farWall).not.toBe(shedArch.wall);
    expect(shedArch.farWall).toBe(farWallColor(shedArch.wall, shedArch.glazing, shedArch.bandMode, shedArch.winWidthRatio, shedArch.winHeightRatio));
    // Planned court farWall stays brighter than Shangbu workshop farWall.
    const luma = (hex: string) => {
      const c = new T.Color(hex);
      return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
    };
    expect(luma(courtArch.farWall)).toBeGreaterThan(luma(shedArch.farWall));
    // Construction stages keep unblended solid wall colour.
    const frameArch = resolvePlotArchitecture({ ...plot, stage: 'frame' }, 7);
    expect(frameArch.farWall).toBe(frameArch.wall);

    // Distant masses use the shared linear tower mean for podium + curtain office tower and keep frames unlit.
    const text = readFileSync(join(__dirname, '../../../data/saves/shenzhen-1988-01-checkpoint.json'), 'utf8');
    const sc = sceneOf(sessionFromSave(slice, text).session, slice, view);
    const city = deriveLiveCity(sc, slice, [387, 381]);
    const luohuCell = city.plots.find(p => playableAreaOf(sc.state, p.cell) === 2)!.cell;
    const towerPlot: LivePlot = {
      ...plot,
      id: 'zone:2:tower:0',
      cell: luohuCell,
      builtUse: 'commercial',
      sheds: undefined,
      form: 'podium',
      roof: 'terrace',
      palette: 0,
      tower: { width: 18, depth: 18, height: 48 },
    };
    const arch = resolvePlotArchitecture(towerPlot, 2);
    const expectedTowerWall = farWallColor(
      arch.towerWall,
      arch.towerGlazing,
      'curtain',
      arch.winWidthRatio,
      arch.winHeightRatio,
    );
    const masses = massesOf(sc, slice, { ...city, plots: [towerPlot], houses: [] }).get(luohuCell)!;
    expect(masses).toHaveLength(2);
    expect(masses[0]!.wall).toBe(arch.farWall);
    expect(masses[1]!.wall).toBe(expectedTowerWall);
    expect(masses[0]!.windows).toBe(true);
    expect(masses[1]!.windows).toBe(true);
    expect(podiumArch.farWall).toBe(farWallColor(podiumArch.podiumWall, podiumArch.glazing, podiumArch.bandMode, podiumArch.winWidthRatio, podiumArch.winHeightRatio));
  });
});

describe('C2 anisotropic wall filter and solid end walls', () => {
  it('evaluates all fwidth derivatives unconditionally before any branch in both C2 and legacy shaders', () => {
    for (const src of [WALL_FRAGMENT_COLOR, WALL_FRAGMENT_COLOR_LEGACY]) {
      const firstIf = src.indexOf('if (');
      expect(firstIf).toBeGreaterThan(0);
      const matches = [...src.matchAll(/fwidth\(/g)];
      expect(matches.length).toBeGreaterThanOrEqual(2);
      for (const m of matches) expect(m.index!).toBeLessThan(firstIf);
    }
    expect(WALL_FRAGMENT_COLOR).toContain('fwidth(szStairCoordX)');
    expect(WALL_FRAGMENT_COLOR).toContain('szDiffuseGlass');
    expect(WALL_FRAGMENT_COLOR).toContain('szGlassRole');
    expect(WALL_FRAGMENT_COLOR).toContain('szVisPodium');
    expect(WALL_FRAGMENT_COLOR).toContain('szVisStair');
  });

  it('keeps Evening shader hook intact and supports legacy control comparison switch', () => {
    for (const legacy of [false, true]) {
      const mat = createWallMaterial(true, false, legacy);
      expect(mat.customProgramCacheKey()).toBe(legacy ? 'campaign-walls-legacy-v1' : 'campaign-walls-v1');
      const s = { vertexShader: T.ShaderLib.standard.vertexShader, fragmentShader: T.ShaderLib.standard.fragmentShader };
      mat.onBeforeCompile(s as never, undefined as never);
      evening(s, true);
      expect(s.fragmentShader).toContain('szGlassNow = szGlassRole;');
      expect(s.fragmentShader).toContain('szPaneNow = szCell;');
    }
  });

  it('keeps gables and narrow ends opaque in the existing six horizon triangles, including grouped sheds', () => {
    const text = readFileSync(join(__dirname, '../../../data/saves/shenzhen-1988-01-checkpoint.json'), 'utf8');
    const scene = sceneOf(sessionFromSave(slice, text).session, slice, view);
    const cell = 375 * scene.state.grid.width + 349;
    const city = deriveLiveCity(scene, slice, [0, 0], [cell]);
    const shed: LivePlot = { id: 'shed', cell, centre: [34900, 37500], width: 36, depth: 18, yaw: Math.PI / 2,
      height: 10, roof: 'monitor', stage: 'settled', palette: 0, builtUse: 'industrial', sheds: true };
    const arch = resolvePlotArchitecture(shed, playableAreaOf(scene.state, cell));
    const mass = (plot: LivePlot) => massesOf(scene, slice, { ...city, plots: [plot], houses: [] }).get(cell)![0]!;
    const pitched = mass(shed), flat = mass({ ...shed, roof: 'terrace' });
    expect(flat.solidEnd).toBeUndefined();
    expect(mass({ ...shed, roof: 'terrace', depth: 7 }).solidEnd).toBe(arch.wall);
    const small = { ...flat, w: 5, h: 3, z: pitched.z };
    const together = grouped([small, pitched, small]);
    expect(together).toHaveLength(1);
    for (const m of [pitched, together[0]!]) {
      expect(m.solidEnd).toBe(arch.wall);
      const batch = new Standing(() => 1);
      batch.box(m);
      expect(batch.triangles).toBe(BOX);
      const mesh = new T.Mesh();
      batch.finish(mesh);
      const normal = mesh.geometry.getAttribute('normal'), color = mesh.geometry.getAttribute('color');
      const glow = mesh.geometry.getAttribute('aGlow');
      let ends = 0;
      for (let i = 0; i < normal.count; i++) {
        if (normal.getY(i)) continue;
        const end = Math.abs(normal.getX(i) * Math.cos(m.yaw) + normal.getZ(i) * Math.sin(m.yaw)) > .99;
        if (end) ends++;
        expect(new T.Color().fromBufferAttribute(color, i).getHexString()).toBe((end ? arch.wall : arch.farWall).slice(1));
        expect(glow.getX(i)).toBe(end ? 0 : 1);
      }
      expect(ends).toBe(6);
    }
  });

  it('keeps solid industrial end walls and narrow un-podiumed ends unpierced and unlit', () => {
    const batch = new WallBatch();
    batch.box(0, 0, 0, 28, 8, 12, 0, { ...baseSpec, solidEnds: true });
    const mesh = batch.finish(new T.Group(), true)!;
    const grid = mesh.geometry.getAttribute('aGrid');
    const glow = mesh.geometry.getAttribute('aGlow');
    // Faces 0 (+Z) and 2 (-Z) have vertices 0..3 and 8..11: pierced & lit.
    for (const idx of [0, 1, 2, 3, 8, 9, 10, 11]) {
      expect(grid.getZ(idx)).toBeCloseTo(0.74, 5);
      expect(grid.getW(idx)).toBeCloseTo(0.40, 5);
      expect(glow.getX(idx)).toBeCloseTo(0.85, 5);
    }
    // Faces 1 (+X) and 3 (-X) have vertices 4..7 and 12..15: solid & dark.
    for (const idx of [4, 5, 6, 7, 12, 13, 14, 15]) {
      expect(grid.getZ(idx)).toBe(0);
      expect(grid.getW(idx)).toBe(0);
      expect(glow.getX(idx)).toBe(0);
    }
  });
});
