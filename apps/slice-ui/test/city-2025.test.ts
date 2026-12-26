/**
 * The 2025 city (docs/design/systems/city-2025.md): its files read back and build, its landmarks stand on their buildings,
 * its limits hold for the start of the game, and the city in the game's own style is built from them.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createInitialState, landCoverAt, zoneBuiltM2, type LandCoverContent } from '@sz/sim-core';
import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { limits2025 } from '../../cli/src/limits2025.js';
import { build2025Game, GAME_GROUND, GAME_SAVE } from '../../cli/src/save2025.js';
import { ROOT } from '../../cli/src/slice.js';
import { contains, readDistrict, readGround, readRoads, readRuns, readShapes, type BaseFile, type CityIndex, type DistrictFile } from '../src/city-2025/data.js';
import { buildLandmarks, LANDMARKS, replaced } from '../src/city-2025/landmarks.js';
import { PLACES, TAGS } from '../src/city-2025/places.js';
import { areaOf, buildDistrict, buildRoads, facade, thin } from '../src/city-2025/scene.js';
import { loadSlice } from '../src/load.js';
import { deriveLiveCity } from '../src/live-city.js';
import { modernSlice } from '../src/modern-slice.js';
import { sessionFromSave } from '../src/saves.js';
import { sceneOf } from '../src/scene.js';

const slice = loadSlice();
const CITY = join(ROOT, 'apps/slice-ui/public/city-2025');
const read = <R>(name: string) => JSON.parse(readFileSync(join(CITY, `${name}.json`), 'utf8')) as R;
const index = read<CityIndex>('index'), base = read<BaseFile>('base'), ground = readGround(index.grid, base.relief);
const districts = new Map(index.districts.map((d) => [d.id, readDistrict(read<DistrictFile>(`district-${d.id}`))]));
const all = [...districts.values()].flat();
const at = (x: number, z: number) => all.filter((b) => contains(b.ring, x, z)).sort((a, b) => b.top - a.top)[0];

describe('the 2025 city', () => {
  it('covers every area of the game, Luohu to Shekou', () => {
    expect(index.districts.map((d) => d.id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    for (const d of index.districts) expect(districts.get(d.id)!.length).toBe(d.shapes);
    expect(index.buildings).toBeGreaterThan(60_000);
    expect(all.every((b) => b.ring.length >= 3 && b.top > b.foot && b.top < 620)).toBe(true);
  });

  it('has the tallest towers where they stand, at their published heights', () => {
    expect(at(32149, 38627)!.top).toBeCloseTo(599.1, 0);
    expect(at(32149, 38627)!.name?.zh).toBe('平安金融中心');
    expect(at(37441, 37723)!.top).toBeCloseTo(441.8, 0);
    expect(Math.max(...all.map((b) => b.top))).toBeCloseTo(599.1, 0);
  });

  it('marks a guessed height as a guess, and never guesses a tower', () => {
    const guessed = all.filter((b) => b.guessed);
    expect(guessed.length).toBeGreaterThan(all.length / 2);
    expect(Math.max(...guessed.map((b) => b.top))).toBeLessThanOrEqual(101);
  });

  it('reads roads, water and ground that stay inside the drawn land', () => {
    const roads = readRoads(base.roads), { grid } = index;
    expect(roads.length).toBeGreaterThan(5_000);
    expect(roads.every((r) => r.line.length >= 2 && r.up.every((u) => u >= 0 && u <= 26))).toBe(true);
    expect(roads.some((r) => r.under === 0 && r.up.some((u) => u > 2))).toBe(true);        // approaches climb
    for (const s of Object.values(base.sheets)) {
      expect(readRuns(s.whole).every((c) => c >= 0 && c < 2 * grid.w * grid.h)).toBe(true);
      expect(readShapes(s.cut).every((rings) => rings.every((r) => r.length >= 3))).toBe(true);
    }
    expect(ground.at(21500, 43500)).toBe(1);                                                 // Shenzhen Bay
    const layers = buildRoads(roads.slice(0, 200), ground);
    expect(layers.ground.geometry.index!.count).toBeGreaterThan(0);
  });

  it('builds a district in blocks and leaves out its small buildings from afar', () => {
    const list = districts.get(2)!, group = buildDistrict(list, ground, facade());
    expect(group.userData.small.length).toBeGreaterThan(0);
    thin(group, new Vector3(38700, 100, 38500));
    expect(group.userData.small.some((m) => m.visible)).toBe(true);
    thin(group, new Vector3(20000, 100, 38500));
    expect(group.userData.small.some((m) => m.visible)).toBe(false);
    expect(areaOf([[0, 0], [10, 0], [10, 10], [0, 10]])).toBe(100);
  });

  it('gives the curved landmarks their own shape and drops only the boxes they replace', () => {
    expect(buildLandmarks(ground, facade()).geometry.index!.count).toBeGreaterThan(1000);
    for (const m of LANDMARKS) expect(at(m.at[0], m.at[1])).toBeDefined();
    const gone = all.filter(replaced);
    expect(gone.length).toBeGreaterThan(5);
    expect(gone.length).toBeLessThan(120);
  });

  it('names every place and tag in both languages, on the map', () => {
    const { x, z, w, h } = index.grid;
    for (const p of [...PLACES, ...TAGS]) {
      expect(p.zh && p.en).toBeTruthy();
      expect(p.at[0] > 100 * x && p.at[0] < 100 * (x + w) && p.at[1] > 100 * z && p.at[1] < 100 * (z + h)).toBe(true);
    }
  });

  it('starts the game far under the 2025 limits', () => {
    const rows = limits2025(createInitialState(slice.init), slice);
    expect(rows.length).toBe(7);
    for (const r of rows) { expect(r.over).toEqual([]); expect(r.builtMax).toBeGreaterThan(100); }
  });

  describe("in the game's own style", () => {
    const text = readFileSync(GAME_SAVE, 'utf8'), { session, contentMatches } = sessionFromSave(slice, text);
    const land = modernSlice(slice, JSON.parse(readFileSync(GAME_GROUND, 'utf8')) as LandCoverContent), { state } = session;

    it('is what the script makes from the 2025 files', () => {
      const made = build2025Game();
      expect(made.ground + '\n').toBe(readFileSync(GAME_GROUND, 'utf8'));
      expect(JSON.parse(JSON.parse(made.save).sim).body).toEqual(JSON.parse(JSON.parse(text).sim).body);
      expect(made.tally.stranded).toBeLessThan(.03 * made.tally.formed);
    }, 30_000);

    it('is a finished city on every area, with each zone\'s floor recorded by hectare', () => {
      expect(contentMatches).toBe(true);
      expect(session.mode).toBe('over');
      for (const a of state.areas) {
        expect(a.access).toBe('playable');
        expect(state.zones.some((z) => z.area === a.id && z.use === 'residential')).toBe(true);
      }
      const floor = new Map<number, number>();
      for (const r of state.floor!) floor.set(r.zone, (floor.get(r.zone) ?? 0) + r.m2);
      for (const z of state.zones) if (!z.protected) expect(floor.get(z.id)).toBe(zoneBuiltM2(state, z.id));
    });

    it('builds on the filled-in coast without touching the campaign\'s land', () => {
      const cells = state.areas.find((a) => a.id === 12)!.cells;
      const filled = [...cells].filter((c) => landCoverAt(slice.tick.landcover!, c) === 'water' && landCoverAt(land.tick.landcover!, c) === 'lowland_farm');
      expect(filled.length).toBeGreaterThan(500);
      expect(loadSlice().tick.landcover!.classOf).toEqual(slice.tick.landcover!.classOf);
    });

    it('draws towers at Futian, Houhai, Shekou and Caiwuwei', () => {
      for (const [x, y] of [[322, 386], [205, 400], [177, 436], [378, 376]] as const) {
        const scene = sceneOf(session, land, { layer: 'areas', guide: false, selected: { x, y }, plan: null });
        const { plots } = deriveLiveCity(scene, land, [x, y]);
        expect(plots.length).toBeGreaterThan(500);
        expect(plots.filter((p) => p.tower).length).toBeGreaterThan(50);
      }
    });
  });
});
