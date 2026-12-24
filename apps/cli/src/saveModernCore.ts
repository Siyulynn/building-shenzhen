/**
 * Builds the rasterized 100 m comparison save (`apps/slice-ui/public/modern/shenzhen-modern-100m-stress.json`)
 * from `build/modern-core/core-basin-100m-raster.json`, expressing modern Shenzhen's Core Basin inside our
 * existing 100 m GameState / sz-save v9 schema so the current `campaign-three.ts` engine can be directly
 * compared against the modern vector 3D stress test.
 *
 * Pure read-only stress-test fixture; does not touch Phase 1 gameplay rules or golden runs.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  Rng, addServicedLand, createInitialState, designateZone, isFormable, parseYM, runsOfCells,
  saveGame, saveToJson, setApart, setRoadClass, type Intensity, type LandUse,
} from '@sz/sim-core';
import { modernRoads, type MappedRoad } from './modernRoads.js';
import { loadSlice, ROOT } from './slice.js';

const ROADS_PATH = join(ROOT, 'apps/slice-ui/public/modern/core-basin-modern.json');
const RASTER_PATH = join(ROOT, 'build/modern-core/core-basin-100m-raster.json');
const OUT_PATH = join(ROOT, 'apps/slice-ui/public/modern/shenzhen-modern-100m-stress.json');
const UI_SAVE_FORMAT = 'sz-slice-ui-save';
const UI_SAVE_VERSION = 2;

interface RasterCell {
  c: number; a: number; r: number; b: number; f: number; k: string; mh: number; pk: number; wt: number;
}

export function buildModern100mStressSave(): {
  json: string; roads: number; folded: number; apart: number; zones: number; formedCells: number; sharedCells: number; droppedBldgCellsOnRoad: number;
} {
  const slice = loadSlice();
  const raw = JSON.parse(readFileSync(RASTER_PATH, 'utf8')) as { cells: RasterCell[] };
  const s = createInitialState(slice.init);
  const W = s.grid.width;
  const lc = slice.tick.landcover;
  const startRoadSet = new Set(slice.startNetwork.routes.filter((r) => r.kind === 'road').flatMap((r) => r.cells));
  const startRailSet = new Set(slice.startNetwork.routes.filter((r) => r.kind === 'railway').flatMap((r) => r.cells));

  // Mark as an inspect-only modern stress-test snapshot (no economic turn simulation needed)
  const modernDate = parseYM('2025-01');
  s.date = modernDate;
  s.turn = s.scenario.turns;
  s.ended = { date: modernDate, reason: 'visit' };
  s.pendingCards = [];

  // 1. Roads: project modern arterials (rank 3 -> avenue, rank 2 -> street) onto the 100 m orthogonal grid
  const newRoads = new Set<number>();
  let sharedCells = 0, droppedBldgCellsOnRoad = 0;
  const ranks = new Map(raw.cells.filter((c) => c.r >= 2 || startRoadSet.has(c.c)).map((c) => [c.c, Math.max(2, c.r)]));
  for (const c of startRoadSet) if (!ranks.has(c)) ranks.set(c, 2);
  // which cells a mapped road really connects, with two carriageways folded into one line (b&c §13.5)
  const mapped = JSON.parse(readFileSync(ROADS_PATH, 'utf8')) as { roads: MappedRoad[] };
  const main = modernRoads(mapped.roads, ranks, startRoadSet, W);
  for (const cell of raw.cells) {
    if (cell.r < 2 || !main.cells.has(cell.c)) continue;
    const cls = cell.r >= 3 ? 'avenue' : 'street';
    if (!startRoadSet.has(cell.c)) newRoads.add(cell.c);
    setRoadClass(s, cell.c, cls);
  }
  s.roads = [...newRoads].sort((a, b) => a - b);
  setApart(s, main.apart);
  const allRoads = new Set([...startRoadSet, ...s.roads]);

  // 2. Partition playable cells into parks, civic, and zoned urban blocks. A block may share its cell with a road
  // (buildings-and-construction §13.4); parks and civic sites are designated whole, so they may not
  const parkCellsByArea = new Map<number, number[]>();
  const civicCellsByArea = new Map<number, number[]>();
  const zoneGroups = new Map<string, { area: number; use: LandUse; intensity: Intensity; cells: number[]; floorM2: number }>();

  for (const cell of raw.cells) {
    const onRoad = allRoads.has(cell.c);
    if (startRailSet.has(cell.c) || (lc && !isFormable(lc, cell.c)) || (onRoad && (cell.b === 0 || cell.k === 'g'))) {
      if (onRoad && cell.b > 0) droppedBldgCellsOnRoad++;
      continue;
    }
    if (onRoad) sharedCells++;

    if (cell.pk && cell.b === 0) {
      const list = parkCellsByArea.get(cell.a) ?? [];
      list.push(cell.c);
      parkCellsByArea.set(cell.a, list);
      continue;
    }
    if (cell.b === 0) continue;

    if (cell.k === 'g') {
      const list = civicCellsByArea.get(cell.a) ?? [];
      list.push(cell.c);
      civicCellsByArea.set(cell.a, list);
      continue;
    }

    const use: LandUse =
      cell.k === 's' || cell.k === 'c' ? 'commercial'
        : cell.k === 'i' ? 'industrial'
          : 'residential';
    const intensity: Intensity = cell.mh >= 60 ? 'high' : cell.mh >= 24 ? 'standard' : 'low';
    // one zone for each density band, so the tall buildings stand where the mapped floor space is
    const far = cell.f / 10_000, band = far < 1.5 ? 0 : far < 4 ? 1 : far < 9 ? 2 : 3;
    const key = `${cell.a}:${use}:${intensity}:${band}`;
    let g = zoneGroups.get(key);
    if (!g) {
      g = { area: cell.a, use, intensity, cells: [], floorM2: 0 };
      zoneGroups.set(key, g);
    }
    g.cells.push(cell.c);
    g.floorM2 += cell.f;
  }

  for (const [, cells] of [...parkCellsByArea].sort((a, b) => a[0] - b[0])) {
    designateZone(s, { cells, use: 'park', name: { zh: '现代公园（OSM 栅格化）', en: 'Modern park (OSM raster)' } });
  }
  for (const [, cells] of [...civicCellsByArea].sort((a, b) => a[0] - b[0])) {
    designateZone(s, { cells, use: 'civic', name: { zh: '市政公服（OSM 栅格化）', en: 'Modern civic (OSM raster)' } });
  }

  const formedAll: number[] = [];
  for (const [, g] of [...zoneGroups].sort((a, b) => a[0].localeCompare(b[0]))) {
    const runs = runsOfCells(g.cells, W);
    const id = s.nextZoneId++;
    s.zones.push({
      id,
      use: g.use,
      intensity: g.intensity,
      runs,
      cellCount: g.cells.length,
      area: g.area,
      created: modernDate,
      servicedShare: 1,
      name: {
        kind: 'custom',
        zh: `现代${g.use === 'commercial' ? '商服' : g.use === 'industrial' ? '产业' : '居住'}（${g.intensity}）`,
        en: `Modern ${g.use} (${g.intensity})`,
      },
    });
    formedAll.push(...g.cells);
    // Attach completed floor cohort so `zoneBuiltM2` drives live 3D massing in `live-city.ts`
    const block = s.blocks.find((b) => b.area === g.area);
    if (block) {
      const archetype = g.use === 'commercial' ? 'shop_market' : g.use === 'industrial' ? 'standard_factory' : 'dormitory';
      const floorUse = g.use === 'commercial' ? 'shop' : g.use === 'industrial' ? 'factory' : 'dormitory';
      block.cohorts.push({
        era: 1,
        use: floorUse,
        archetype,
        m2: Math.max(1, Math.round(g.floorM2)),
        stage: 'completed',
        legality: 'permitted',
        zone: id,
        builder: 'private',
      });
    }
  }
  addServicedLand(s, runsOfCells(formedAll, W));

  // Villages the map leaves standing carry dense rental houses. A test assumption, not a measured figure: the map's
  // village heights are filler, so this takes the 5 to 6 storeys of docs/spikes/yumin-street-field-study.md.
  const VILLAGE_FLOORS = 6;
  for (const v of s.villagePlots) {
    const block = s.blocks.find((x) => x.area === v.area);
    const now = (block?.cohorts ?? []).reduce((n, c) => n + (c.archetype === 'village_house' || c.archetype === 'village_rental' ? c.m2 : 0), 0);
    const m2 = Math.round(VILLAGE_FLOORS * v.footprintM2 - now);
    if (block && m2 > 0) {
      block.cohorts.push({ era: 0, use: 'residential_rental', archetype: 'village_rental', m2, stage: 'completed', legality: 'unpermitted_tolerated' });
    }
  }

  const sim = saveToJson(saveGame(s, new Rng(1), slice.content));
  const body = {
    format: UI_SAVE_FORMAT,
    version: UI_SAVE_VERSION,
    seed: 1,
    sim,
    answers: {},
    queue: [],
    guidanceMode: 'low' as const,
  };
  return {
    json: JSON.stringify(body),
    roads: s.roads.length,
    folded: main.folded,
    apart: main.apart.size,
    zones: s.zones.length,
    formedCells: formedAll.length,
    sharedCells,
    droppedBldgCellsOnRoad,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const built = buildModern100mStressSave();
  mkdirSync(dirname(OUT_PATH), { recursive: true });
  writeFileSync(OUT_PATH, built.json + '\n', 'utf8');
  console.log(
    `wrote ${OUT_PATH} (${built.roads} road cells, ${built.folded} folded into a twin, ${built.apart} pairs kept apart, ${built.zones} zones, ${built.formedCells} formed cells, `
    + `${built.sharedCells} of them shared with a road, ${built.droppedBldgCellsOnRoad} building hectares still lost to roads, ${(built.json.length / 1024).toFixed(1)} kB)`,
  );
}
