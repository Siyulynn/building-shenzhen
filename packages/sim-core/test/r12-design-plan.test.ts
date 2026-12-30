/**
 * R12's tests (phase1-slice.md §5.9): a map plan may draw the visit's design-map zones on their own cells. The cells
 * are generated from the design grid (designPlan.ts), match the reference layer the UI draws, and are drawn once, never
 * on a road, and only when their turn and gates allow.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  DESIGN_PLAN_ZONES, HISTORICAL_PLAN, Rng, SAVE_VERSION, applyTurnAction, cellsOfRuns, createInitialState, createTickSteps,
  loadGame, openingProtectedCells, parseYM, planZones, post, plannedRoads, playQuarters, policyNamed, roadClasses,
  saveFromJson, saveGame, saveToJson, type GameState, type MapPlan, type PlayerAction, type RoadClass,
} from '../src/index.js';
import { content, params, slice, UNGATED } from './fixtures.js';

const layer = JSON.parse(readFileSync(new URL('../../../data/starts/slice_historical_zones.json', import.meta.url), 'utf8')) as {
  zones: { id: string; use: string; intensity: string; runs: number[][] }[];
  roads: { id: string; class: RoadClass; points: [number, number][] }[];
};
const fresh = (): GameState => createInitialState(slice.init);
const plan = (zones: MapPlan['zones']): MapPlan => ({
  zones, roads: [], crew_share: 0.3, room_ahead_m2: 0, facilities: [], teams: [], reserve: 0,
  utilities: { headroom_jobs: 0, max_sources: 0, import_kw: 0, import_from_turn: 99 },
});
const zoneOf = (id: string) => DESIGN_PLAN_ZONES.find((z) => z.id === id)!;
const created = (acts: PlayerAction[]) => acts.filter((a): a is PlayerAction & { type: 'create_zone' } => a.type === 'create_zone');

describe('R12 design-map zones', () => {
  it('designPlan.ts matches the reference layer, zone for zone', () => {
    expect(DESIGN_PLAN_ZONES.map((z) => [z.id, z.use, z.intensity, z.runs]))
      .toEqual(layer.zones.map((z) => [z.id, z.use, z.intensity, z.runs]));
  });

  it('draws a design zone on its own cells, minus the road cells', () => {
    const s = fresh(), z = zoneOf('luohu-support');
    const own = cellsOfRuns(z.runs, s.grid);
    s.roads = [own[0]!, own[1]!].sort((p, q) => p - q);                      // two built road cells inside the zone
    const roads = plannedRoads(s, UNGATED);
    const [a] = created(planZones(s, UNGATED, plan([{ id: z.id, use: z.use, runs: z.runs }])));
    expect(own.filter((c) => roads.has(c))).toHaveLength(2);
    expect(cellsOfRuns(a!.runs, s.grid)).toEqual(own.filter((c) => !roads.has(c)));
    expect(a!.use).toBe('commercial');
  });

  it('waits for its turn and its gates, and is drawn only once', () => {
    const s = fresh(), z = zoneOf('shangbu-factories');
    const p = plan([{ id: z.id, use: z.use, runs: z.runs, from_turn: 2 }]);
    expect(created(planZones(s, UNGATED, p, true))).toHaveLength(0);           // turn 0 < from_turn
    const later = { ...s, turn: 2 };
    const [a] = created(planZones(later, UNGATED, p, true));
    expect(cellsOfRuns(a!.runs, s.grid)).toHaveLength(70);
    const drawn = { ...later, zones: [{ ...s.zones[0]!, ...{ id: 1, use: 'industrial' as const, runs: a!.runs } }] } as GameState;
    expect(created(planZones(drawn, UNGATED, p, true))).toHaveLength(0);
    // high intensity waits for its unlock under the real gates
    const high = zoneOf('luohu-high');
    expect(created(planZones(fresh(), slice.tick, plan([{ id: high.id, use: high.use, intensity: 'high', runs: high.runs }])))).toHaveLength(0);
  });
});

describe('the 1984 plan draws roads the player can build', () => {
  it('has only straight runs through cell centres, and the road tool accepts every one at its class', () => {
    const s = fresh(), steps = createTickSteps(params, UNGATED);
    post(s, 'grant', 'general', 500_000_000, 'test money');
    let left = layer.roads.map((r) => ({ ...r, path: r.points.map(([x, y]) => [x - .5, y - .5] as [number, number]) }));
    expect(left.length).toBeGreaterThan(0);
    for (const r of left) for (const [i, [x, y]] of r.path.entries()) {
      expect(Number.isInteger(x) && Number.isInteger(y), r.id).toBe(true);
      const before = r.path[i - 1];
      if (before) expect((before[0] === x) !== (before[1] === y), r.id).toBe(true);
    }
    // a road may need another of the plan's roads to connect to, so retry until a pass accepts none
    for (let n = -1; n !== left.length;) {
      n = left.length;
      left = left.filter((r) => {
        try { applyTurnAction(s, { type: 'build_road', path: r.path, class: r.class }, steps); return false; } catch { return true; }
      });
    }
    expect(left.map((r) => r.id)).toEqual([]);
  });
});

describe('R12 the historical plan follows the design map', () => {
  const s = fresh(), w = s.grid.width;
  const cellsOf = (path: readonly (readonly [number, number])[]) => {
    const out: number[] = [];
    path.forEach(([x, y], i) => {
      if (i === 0) { out.push(y * w + x); return; }
      let [px, py] = path[i - 1]!;
      while (px !== x || py !== y) { px += Math.sign(x - px); py += Math.sign(y - py); out.push(py * w + px); }
    });
    return out;
  };
  const playable = (c: number) => s.areas.some((a) => a.access === 'playable' && a.cells.includes(c));
  const designCells = new Set(DESIGN_PLAN_ZONES.flatMap((z) => cellsOfRuns(z.runs, s.grid)));
  const planRoads = new Set(HISTORICAL_PLAN.roads.flatMap(cellsOf));
  const network = plannedRoads(s, slice.tick);

  it('lays every plan road on playable cells off the design zones, protected landmarks and start network', () => {
    const protectedLandmarks = new Set([
      ...openingProtectedCells(slice.tick.landmarks),
      ...(slice.tick.landmarks ?? []).filter((l) => l.use === 'park' || l.use === 'civic').flatMap((l) => l.cells),
    ]);
    for (const r of HISTORICAL_PLAN.roads) for (const c of cellsOf(r)) {
      expect(playable(c), `${c % w},${Math.floor(c / w)}`).toBe(true);
      expect(network.has(c), `${c % w},${Math.floor(c / w)} on the network`).toBe(false);
      expect(designCells.has(c), `${c % w},${Math.floor(c / w)} overlaps design zone`).toBe(false);
      expect(protectedLandmarks.has(c), `${c % w},${Math.floor(c / w)} overlaps protected landmark`).toBe(false);
    }
  });

  it('gives every zone it draws a road beside it', () => {
    const roads = new Set([...planRoads, ...network]);
    for (const z of HISTORICAL_PLAN.zones) {
      if (!('runs' in z) || z.use === 'reserve') continue;
      const cells = cellsOfRuns(z.runs, s.grid).filter((c) => !roads.has(c));
      expect(cells.some((c) => [c - w, c + w, c - 1, c + 1].some((n) => roads.has(n))), z.id).toBe(true);
    }
  });

  it('draws every design zone but the Shuibei candidate', () => {
    expect(HISTORICAL_PLAN.zones.map((z) => ('runs' in z ? z.id : '')).sort())
      .toEqual(DESIGN_PLAN_ZONES.map((z) => z.id).filter((id) => id !== 'shuibei').sort());
  });

  it('sets a dated service target and pace for every design zone, and leaves the retained farm unformed', () => {
    expect(HISTORICAL_PLAN.service_fronts).toBeGreaterThan(1);
    for (const z of HISTORICAL_PLAN.zones) {
      if (!('runs' in z)) continue;
      const design = DESIGN_PLAN_ZONES.find((d) => d.id === z.id)!;
      const cells = cellsOfRuns(z.runs, s.grid).length;
      expect(z.service, z.id).toBeTypeOf('number');
      expect(z.service!, z.id).toBeLessThanOrEqual(cells);       // never more than its own cells
      if (design.ground === 'farm') expect(z.service, z.id).toBe(0);
      else {
        expect(z.service!, z.id).toBeGreaterThan(0);
        expect(z.service_rate, z.id).toBeGreaterThan(0);
        expect(z.service_weight, z.id).toBeGreaterThan(0);
      }
      if (design.ground === 'graded') expect(z.service!, z.id).toBeLessThan(cells);  // earthworks in progress
    }
  });

  it('recreates the 1984 checkpoint through sim-core and round-trips cleanly as a save', () => {
    const steps = createTickSteps(slice.params, slice.tick);        // the shipped game: this is its checkpoint, not a town at rest
    const rng = new Rng(1);
    const rec = playQuarters(createInitialState(slice.init), rng, steps, policyNamed('historical_prologue', slice.params, 1, slice.tick));
    const end = rec.final;
    expect(end.date).toBe(parseYM('1984-01'));
    expect(end.ended?.reason).toBe('visit');
    // the scripted player draws Lizhi Park (24 cells); the Municipal Government Compound (20 cells) is designated and protected
    const park = end.zones.find((z) => z.use === 'park');
    const civic = end.zones.find((z) => z.use === 'civic');
    expect(park).toMatchObject({ use: 'park', cellCount: 24 });
    expect(civic).toMatchObject({ protected: true, cellCount: 20 });
    // Opening Shenzhenxu old-town footprint stays untouched by player zones and structures
    const oldTown = openingProtectedCells(slice.tick.landmarks);
    for (const z of end.zones) {
      for (const c of cellsOfRuns(z.runs, end.grid)) expect(oldTown.has(c)).toBe(false);
    }
    for (const st of end.structures) expect(oldTown.has(st.cell)).toBe(false);
    // Wenjindu crossing approach has been upgraded off narrow track class
    const classes = roadClasses(end, slice.startNetwork);
    const wenjindu = slice.startNetwork.routes.find((r) => r.id === 'site.dongmen_wenjindu_road')!;
    expect(wenjindu.cells.filter((c) => classes.get(c) !== 'track').length).toBeGreaterThanOrEqual(10);
    // Shennan East's avenue meets the town's streets without a sand-track link
    const start = 386 + 377 * w, wide = new Set([start]);
    for (const c of wide) for (const n of [c - 1, c + 1, c - w, c + w]) if ((classes.get(n) ?? 'track') !== 'track') wide.add(n);
    expect(wide.has(389 + 377 * w)).toBe(true);
    expect([391, 392, 393, 394, 395, 396].map((x) => classes.get(x + 375 * w))).toEqual(Array(6).fill('avenue'));
    // The 1984 checkpoint serializes and reloads identically as a save
    const saved = saveGame(end, rng, content);
    expect(saved.header.version).toBe(SAVE_VERSION);
    const json = saveToJson(saved);
    const loaded = loadGame(saveFromJson(json));
    expect(loaded.state).toEqual(end);
  }, 20_000);
});
