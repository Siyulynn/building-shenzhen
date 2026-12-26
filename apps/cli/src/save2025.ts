/**
 * The 2025 city in the game's own style (docs/design/systems/city-2025.md §6), Luohu to Shekou: an inspect-only save on the
 * game's 100 m grid, plus the 2025 ground it stands on. Both come from the files the 2025 view draws. It shows what the
 * engine can and cannot say about the real city; no rule, golden run or balance number reads it.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  LAND_COVER_CLASSES, Rng, USE_OF, addServicedLand, createInitialState, designateZone, netLand, pairKey, parseYM, runsOfCells, saveGame,
  saveToJson, setApart, setRoadClass, startStocks, type BuildingArchetype, type Intensity, type LandCoverClass, type LandCoverContent, type LandUse,
} from '@sz/sim-core';
import { readRoads, type BaseFile, type CityIndex, type DistrictFile } from '../../slice-ui/src/city-2025/data.js';
import { readHectares, type Hectare } from '../../slice-ui/src/city-2025/hectares.js';
import { modernRoads, type MappedRoad } from './modernRoads.js';
import { loadSlice, ROOT } from './slice.js';

const CITY = join(ROOT, 'apps/slice-ui/public/city-2025');
export const GAME_SAVE = join(CITY, 'game-save.json'), GAME_GROUND = join(CITY, 'game-ground.json');
const ROADS = ['motorway', 'trunk', 'primary', 'secondary', 'tertiary'];
const read = <T>(name: string) => JSON.parse(readFileSync(join(CITY, `${name}.json`), 'utf8')) as T;
const sum = (n: readonly number[]) => n.reduce((a, b) => a + b, 0);

/** A hectare is built from this much ground under buildings, as in the limits table (§5). */
const BUILT_M2 = 500;
/** Zones are cut where the floor on a hectare changes, so tall blocks stand where the tall buildings are. Floor ÷ land. */
const BANDS = [.6, 1.2, 2, 3, 4, 5.5, 7.5, 10, 14, 20, 30];
/** The engine starts a zone's buildings one by one as its floor grows, so a zone with less than this looks half built. */
const FULL_M2 = 400_000;
const PLANS: { use: LandUse; archetype: BuildingArchetype; zh: string; en: string }[] = [
  { use: 'commercial', archetype: 'office', zh: '商务办公', en: 'offices and shops' },
  { use: 'residential', archetype: 'state_flats', zh: '住宅', en: 'homes' },
  { use: 'industrial', archetype: 'standard_factory', zh: '产业', en: 'industry' },
];
const PLAN_OF = [0, 0, 1, 1, 2, 0];        // tower, office, home, village, works, public building: which plan each kind follows

export function build2025Game() {
  const slice = loadSlice(), index = read<CityIndex>('index'), base = read<BaseFile>('base');
  const s = createInitialState(slice.init), W = s.grid.width;
  const hectares = readHectares(index.grid, base, index.districts.map((d) => read<DistrictFile>(`district-${d.id}`)), W);
  const none: Hectare = { ground: [0, 0, 0, 0, 0, 0], floor: [0, 0, 0, 0, 0, 0], top: 0, names: [], water: 0, wood: 0, lawn: 0 };
  const at = (c: number) => hectares.get(c) ?? none;
  const owner = new Map<number, number>();
  for (const a of s.areas) for (const c of a.cells) owner.set(c, a.id);

  s.date = parseYM('2025-01');
  s.turn = s.scenario.turns;
  s.ended = { date: s.date, reason: 'visit' };
  s.pendingCards = [];
  // every area is open; the ones the 1979 start leaves out get empty books
  const era = slice.params.eras.findIndex((e) => e.id === slice.init.start.era);
  for (const a of s.areas) if (a.access !== 'playable') {
    a.access = 'playable';
    const x = startStocks(a, { area: a.id, pops: {}, base_jobs: { state: 0, farming_fishing: 0, factory: 0, construction: 0, services: 0 },
      housing_m2: { village_house: 0, state_flats: 0, village_rental: 0, dormitory: 0 }, village_footprint_m2: 0,
      utilities: { water_m3_day: 0, power_kw: 0 } }, slice.init.start.rights, era, slice.params);
    s.blocks.push(x.block); s.villagePlots.push(x.villagePlot); s.housing.push(x.housing); s.labour.baseJobs.push(...x.baseJobs);
  }

  // roads: the main ones, a road mapped as two carriageways folded into one line of hectares
  const old = new Set(slice.startNetwork.routes.filter((r) => r.kind === 'road').flatMap((r) => r.cells));
  const rail = new Set(slice.startNetwork.routes.filter((r) => r.kind === 'railway').flatMap((r) => r.cells));
  /** A village or a public building: drawn as itself, not as part of a zone. */
  const own = (c: number) => { const g = at(c).ground, most = g.indexOf(Math.max(...g)); return sum(g) >= BUILT_M2 && (most === 3 || most === 5); };
  const mapped: MappedRoad[] = [], small = new Set<number>(), ranks = new Map<number, number>([...old].map((c) => [c, 2]));
  for (const r of readRoads(base.roads)) {
    if (r.cls > 7 || r.under === 2) continue;
    const minor = r.cls >= ROADS.length;
    if (!minor) mapped.push({ p: r.line, c: ROADS[r.cls]! });
    for (let i = 1; i < r.line.length; i++) {
      const [x0, z0] = r.line[i - 1]!, [x1, z1] = r.line[i]!, n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 10));
      for (let k = 0; k <= n; k++) {
        const c = Math.round((z0 + (z1 - z0) * k / n) / 100) * W + Math.round((x0 + (x1 - x0) * k / n) / 100);
        if (minor) { if (owner.has(c) && !own(c)) small.add(c); }
        else if (owner.has(c)) ranks.set(c, Math.max(ranks.get(c) ?? 0, r.cls < 3 ? 3 : 2));
      }
    }
  }
  const main = modernRoads(mapped, ranks, old, W), roads = main.cells;
  // back streets (never through a village or a public site, which have lanes of their own) only where a built hectare would have no road beside it: the shortest way there along the mapped ones
  const beside = (c: number) => [c - W, c - 1, c + 1, c + W], from = new Map<number, number>();
  const wave = [...roads].sort((a, b) => a - b);
  for (const c of wave) for (const n of beside(c)) if (small.has(n) && !roads.has(n) && !from.has(n) && !rail.has(n)) { from.set(n, c); wave.push(n); }
  let back = 0;
  for (const c of [...owner.keys()].sort((a, b) => a - b)) {
    if (sum(at(c).ground) < BUILT_M2 || own(c) || roads.has(c) || beside(c).some((n) => roads.has(n))) continue;
    let step = beside(c).find((n) => from.has(n)) ?? (from.has(c) ? c : undefined);
    while (step !== undefined && !roads.has(step)) {
      const next = from.get(step)!;
      for (const n of beside(step)) if (roads.has(n) && n !== next) main.apart.add(pairKey(step, n));
      main.apart.delete(pairKey(step, next));
      roads.add(step); back++;
      step = next;
    }
  }
  for (const c of roads) setRoadClass(s, c, (ranks.get(c) ?? 2) >= 3 ? 'avenue' : 'street');
  s.roads = [...roads].filter((c) => !old.has(c)).sort((a, b) => a - b);
  setApart(s, main.apart);

  // the ground, and what each hectare holds
  const land = netLand(s, slice.startNetwork), ground = new Map<number, LandCoverClass>();
  const zones = new Map<string, { area: number; plan: number; band: number; cells: number[]; floor: number; top: number }>();
  const parks = new Map<number, number[]>(), villages = new Map<number, { ground: number; floor: number }>();
  const lost = { onRail: 0, publicOnRoad: 0 };
  const tall = new Map<number, number>();
  let facilities = 0;
  for (const [c, area] of [...owner].sort((a, b) => a[0] - b[0])) {
    const h = at(c), under = sum(h.ground), built = under >= BUILT_M2;
    const free = !roads.has(c) && !rail.has(c), most = h.ground.indexOf(Math.max(...h.ground));
    if (!built) {
      const kind = h.water >= .5 ? 'water' : h.wood >= .5 ? 'hill' : 'upland';
      ground.set(c, kind);
      if (kind === 'upland' && free && h.lawn >= .5) parks.set(area, [...parks.get(area) ?? [], c]);
      continue;
    }
    if (most === 3 && free) {                                    // an urban village stays a village
      const v = villages.get(area) ?? { ground: 0, floor: 0 };
      villages.set(area, { ground: v.ground + under, floor: v.floor + sum(h.floor) });
      ground.set(c, 'village');
      continue;
    }
    ground.set(c, rail.has(c) ? 'transport_yard' : 'lowland_farm');
    if (rail.has(c)) { lost.onRail++; continue; }
    if (most === 5) {
      if (free) {
        const facility = h.names.some((n) => n.includes('医院')) ? 'hospital' : h.names.some((n) => /图书|博物|美术|文化|音乐|剧/.test(n)) ? 'library' : 'school';
        s.structures.push({ id: s.nextStructureId++, kind: 'facility', cell: c, attach: c, capacity: 0, facility, placed: s.date });
        facilities++;
        continue;
      }
      lost.publicOnRoad++;
    }
    const plan = PLAN_OF[most]!, floor = Math.round(sum(h.floor)), room = Math.max(2_500, land(c));
    const band = BANDS.filter((b) => floor / room >= b).length, key = `${area}:${plan}:${band}`;
    const z = zones.get(key) ?? { area, plan, band, cells: [], floor: 0, top: 0 };
    zones.set(key, z);
    z.cells.push(c); tall.set(c, floor); z.floor += floor; z.top += h.top;
  }

  for (const [, cells] of [...parks].sort((a, b) => a[0] - b[0])) designateZone(s, { cells, use: 'park', name: { zh: '2025 年公园绿地', en: 'Parks and lawns, 2025' } });
  // a small zone joins the next denser one of its kind
  for (const [key, z] of [...zones].sort((a, b) => a[1].band - b[1].band)) {
    const next = [...zones.values()].filter((q) => q !== z && q.area === z.area && q.plan === z.plan).sort((a, b) => Math.abs(a.band - z.band) - Math.abs(b.band - z.band) || b.band - a.band)[0];
    if (z.floor >= FULL_M2 || !next) continue;
    next.cells.push(...z.cells); next.floor += z.floor; next.top += z.top;
    zones.delete(key);
  }
  // the engine reaches a hectare through its own zone, so one with no road beside it goes to the zone that leads to one
  const zoneOf = new Map([...zones].flatMap(([key, z]) => z.cells.map((c) => [c, key] as const)));
  const reached = new Set([...zoneOf.keys()].filter((c) => roads.has(c) || beside(c).some((n) => roads.has(n)))), queue = [...reached];
  let moved = 0;
  for (const same of [true, false]) {
    for (const c of same ? queue : queue.slice()) for (const n of beside(c)) {
      const z = zoneOf.get(n);
      if (z === undefined || reached.has(n) || (same && z !== zoneOf.get(c))) continue;
      if (!same) {
        const a = zones.get(z)!, b = zones.get(zoneOf.get(c)!)!, floor = tall.get(n)!;
        a.cells.splice(a.cells.indexOf(n), 1); a.floor -= floor; a.top -= at(n).top;
        b.cells.push(n); b.floor += floor; b.top += at(n).top;
        zoneOf.set(n, zoneOf.get(c)!); moved++;
      }
      reached.add(n); queue.push(n);
    }
  }
  const stranded = [...zoneOf.keys()].filter((c) => !reached.has(c)).length;
  for (const [key, z] of zones) if (z.cells.length) z.cells.sort((a, b) => a - b); else zones.delete(key);
  s.floor = [];
  const formed: number[] = [], block = (area: number) => s.blocks.find((b) => b.area === area)!;
  for (const z of [...zones.values()].sort((a, b) => a.area - b.area || a.plan - b.plan || a.band - b.band)) {
    const p = PLANS[z.plan]!, id = s.nextZoneId++, middle = z.top / z.cells.length;
    const intensity: Intensity = middle >= 60 ? 'high' : middle >= 24 ? 'standard' : 'low', far = (z.floor / sum(z.cells.map((c) => Math.max(2_500, land(c))))).toFixed(1);
    s.zones.push({ id, use: p.use, intensity, runs: runsOfCells(z.cells, W), cellCount: z.cells.length, area: z.area, created: s.date, servicedShare: 1,
      name: { kind: 'custom', zh: `2025 年${p.zh}（容积率约 ${far}）`, en: `2025 ${p.en} (floor area ratio about ${far})` } });
    block(z.area).cohorts.push({ era: 1, use: USE_OF[p.archetype], archetype: p.archetype, m2: z.floor, stage: 'completed', legality: 'permitted', zone: id, builder: 'private' });
    formed.push(...z.cells);
    // the block panel and the floor map read each hectare's own floor
    for (const c of z.cells) s.floor.push({ cell: c, zone: id, use: USE_OF[p.archetype], m2: tall.get(c)!, builder: 'private' });
  }
  addServicedLand(s, runsOfCells(formed, W));
  // the villages' houses are today's, not 1979's
  for (const v of s.villagePlots) {
    const now = villages.get(v.area), b = block(v.area);
    b.cohorts = b.cohorts.filter((c) => c.archetype !== 'village_house' && c.archetype !== 'village_rental');
    v.footprintM2 = Math.round(now?.ground ?? 0);
    if (now) b.cohorts.push({ era: 1, use: USE_OF.village_rental, archetype: 'village_rental', m2: Math.round(now.floor), stage: 'completed', legality: 'unpermitted_tolerated' });
  }

  const areas = slice.init.areas;
  const content: LandCoverContent = {
    format: 1, areas_sha256: areas.areas_sha256, placeholder: true, evidence_status: 'lead', classes: [...LAND_COVER_CLASSES], claims: [],
    grid: { width: W, height: s.grid.height },
    areas: areas.areas.map((a) => {
      const cells = [...s.areas.find((q) => q.id === a.id)!.cells], by = new Map<LandCoverClass, number[]>();
      for (const c of cells) by.set(ground.get(c)!, [...by.get(ground.get(c)!) ?? [], c]);
      return { id: a.id, key: a.key, cell_count: cells.length, counts: Object.fromEntries([...by].map(([k, v]) => [k, v.length])),
        runs: Object.fromEntries([...by].map(([k, v]) => [k, runsOfCells(v, W)])) };
    }),
  };
  const sim = saveToJson(saveGame(s, new Rng(1), slice.content));
  return {
    save: JSON.stringify({ format: 'sz-slice-ui-save', version: 2, seed: 1, sim, answers: {}, queue: [], guidanceMode: 'low' }),
    ground: JSON.stringify(content),
    tally: { roads: roads.size, back, folded: main.folded, apart: main.apart.size, zones: zones.size, formed: formed.length, facilities,
      parks: sum([...parks.values()].map((c) => c.length)), villages: [...ground.values()].filter((k) => k === 'village').length, moved, stranded, ...lost },
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const built = build2025Game();
  writeFileSync(GAME_SAVE, built.save + '\n', 'utf8');
  writeFileSync(GAME_GROUND, built.ground + '\n', 'utf8');
  console.log(built.tally, `${Math.round(built.save.length / 1024)} kB save, ${Math.round(built.ground.length / 1024)} kB ground`);
}
