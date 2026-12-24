/**
 * Dual Stress Test verification:
 * - Half A: modern OSM Core Basin vector dataset (`apps/slice-ui/public/modern/core-basin-modern.json`)
 *   and headless Three.js scene assembly (`buildModernScene`).
 * - Half B: rasterized 100 m comparison save (`apps/slice-ui/public/modern/shenzhen-modern-100m-stress.json`)
 *   loading cleanly into the existing Phase 1 engine (`sessionFromSave` + `deriveLiveCity`).
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROOT } from '../../cli/src/slice.js';
import { loadSlice } from '../src/load.js';
import { deriveLiveCity } from '../src/live-city.js';
import { renderGameMenu, renderMainMenu } from '../src/menu.js';
import { newSession } from '../src/controller.js';
import { sessionFromSave } from '../src/saves.js';
import { sceneOf } from '../src/scene.js';
import { buildModernScene, type ModernDataset } from '../src/stress/modern-scene.js';

const slice = loadSlice();
const MODERN_DIR = join(ROOT, 'apps', 'slice-ui', 'public', 'modern');

describe('Modern Core-Basin Dual Stress Test', () => {
  it('validates the extracted modern OSM core-basin vector dataset and builds its Three.js rig', () => {
    const raw = readFileSync(join(MODERN_DIR, 'core-basin-modern.json'), 'utf8');
    const data = JSON.parse(raw) as ModernDataset;

    expect(data.buildings.length).toBeGreaterThan(8000);
    expect(data.roads.length).toBeGreaterThan(7000);
    expect(data.audit.buildings.maxHeightM).toBeGreaterThan(400);
    expect(data.audit.roads.nonOrthogonalShare).toBeGreaterThan(0.5);
    expect(data.audit.hectareCollisions.roadAndBuildingSameCell).toBeGreaterThan(500);

    // Build a trimmed headless rig to confirm geometry + shader assembly without WebGL
    const mini: ModernDataset = {
      ...data,
      buildings: data.buildings.slice(0, 60),
      roads: data.roads.slice(0, 120),
      water: data.water.slice(0, 10),
      parks: data.parks.slice(0, 15),
    };
    const rig = buildModernScene(mini, 'real', true);
    expect(rig.root.children.length).toBeGreaterThan(5);
    expect(rig.layers.buildings.visible).toBe(true);
    expect(rig.layers.grid100.visible).toBe(false);
    rig.dispose();
  });

  it('loads the rasterized 100 m comparison save directly into the existing engine and derives 3D plots', () => {
    const text = readFileSync(join(MODERN_DIR, 'shenzhen-modern-100m-stress.json'), 'utf8');
    const { session, contentMatches } = sessionFromSave(slice, text);

    expect(contentMatches).toBe(true);
    expect(session.mode).toBe('over');
    expect(session.state.roads.length).toBeGreaterThan(1000);
    expect(session.state.zones.length).toBeGreaterThan(20);
    const totalCohorts = session.state.blocks.reduce((sum, b) => sum + b.cohorts.length, 0);
    expect(totalCohorts).toBeGreaterThan(30);

    // Derive live 3D plots at KK100/Caiwuwei and Luohu Station
    const scKk = sceneOf(session, slice, { layer: 'areas', guide: false, selected: { x: 378, y: 376 }, plan: null });
    expect(deriveLiveCity(scKk, slice, [378, 376]).plots.length).toBeGreaterThan(40);
    const scLh = sceneOf(session, slice, { layer: 'areas', guide: false, selected: { x: 387, y: 381 }, plan: null });
    expect(deriveLiveCity(scLh, slice, [387, 381]).plots.length).toBeGreaterThan(40);
  });

  it('exposes both Dual Stress Test entries on Main Menu, Load page, and Game Menu in en and zh', () => {
    for (const lang of ['en', 'zh'] as const) {
      const home = renderMainMenu(lang, 'home', []);
      const load = renderMainMenu(lang, 'load', []);
      const game = renderGameMenu(lang, newSession(slice, 1), []);
      for (const html of [home, load, game]) {
        expect(html).toContain('data-act="menuModernVector"');
        expect(html).toContain('data-act="menuModernRaster"');
      }
    }
  });
});
