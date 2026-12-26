/**
 * The 2025 city (docs/design/systems/city-2025.md): its files read back and build, its landmarks stand on their buildings,
 * its limits hold for the start of the game, and the 100 m comparison city still loads into the engine.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createInitialState } from '@sz/sim-core';
import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { limits2025 } from '../../cli/src/limits2025.js';
import { ROOT } from '../../cli/src/slice.js';
import { contains, readDistrict, readGround, readRoads, readRuns, readShapes, type BaseFile, type CityIndex, type DistrictFile } from '../src/city-2025/data.js';
import { buildLandmarks, LANDMARKS, replaced } from '../src/city-2025/landmarks.js';
import { PLACES, TAGS } from '../src/city-2025/places.js';
import { areaOf, buildDistrict, buildRoads, facade, thin } from '../src/city-2025/scene.js';
import { loadSlice } from '../src/load.js';
import { deriveLiveCity } from '../src/live-city.js';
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

  it('loads the rasterized 100 m comparison save directly into the existing engine and derives 3D plots', () => {
    const text = readFileSync(join(ROOT, 'apps/slice-ui/public/modern', 'shenzhen-modern-100m-stress.json'), 'utf8');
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
});
