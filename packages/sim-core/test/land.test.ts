/** A road shares its cell with a zone (buildings-and-construction §13.4). */
import { describe, expect, it } from 'vitest';
import {
  CELL_M2, Rng, loadGame, saveFromJson, saveGame, saveToJson, applyTurnAction, addServicedLand, cellsOfRuns, createTickSteps, developableCells, developableLand, netLand, post,
  refreshServicedShares, roadLandM2, zoneBuiltM2, zoneCapacityM2, zoneRoomM2, type CellRuns, type GameState, type PlayerAction,
} from '../src/index.js';
import { checkInvariants, checkLedger, walk } from './invariants.js';
import { content, initial, params, slice, UNGATED } from './fixtures.js';

const STEPS = createTickSteps(params, UNGATED), NET = slice.startNetwork, G = params.growth!;
const W = slice.init.areas.grid.width, at = (x: number, y: number) => y * W + x;
const apply = (s: GameState, a: PlayerAction) => applyTurnAction(s, a, STEPS);
const FIELD: CellRuns = [[370, 349, 354], [371, 349, 354], [372, 349, 354]];
/** Shangbu farmland with a street down to it and a 6 × 3 industrial zone; `through` lays a built street along its middle row. */
function field(through: boolean, runs = FIELD): GameState {
  const s = initial();
  post(s, 'grant', 'general', 5_000_000, 'test.fund');
  for (let y = 351; y <= 371; y++) s.roads.push(at(355, y));
  if (through) for (let x = 349; x <= 354; x++) s.roads.push(at(x, 371));
  s.roads.sort((a, b) => a - b);
  apply(s, { type: 'create_zone', use: 'industrial', runs });
  return s;
}
const form = (s: GameState) => { addServicedLand(s, FIELD); refreshServicedShares(s, slice.tick.buildable); return s; };
const fill = (s: GameState, m2: number) => s.blocks.find((b) => b.area === s.zones[0]!.area)!.cohorts.push({
  era: 0, use: 'factory', archetype: 'standard_factory', m2, stage: 'completed', legality: 'permitted', zone: s.zones[0]!.id, builder: 'private' });

describe('net land', () => {
  it('road land plus net land is the whole cell, for every class and number of joins', () => {
    for (const [k, w] of Object.entries(NET.roadWidthM!)) for (let n = 0; n <= 4; n++) {
      expect(Number.isInteger(roadLandM2(w, n)), k).toBe(true);
      expect(roadLandM2(w, n)).toBeGreaterThan(0);
      expect(roadLandM2(w, n)).toBeLessThan(CELL_M2);
    }
    const s = field(true), land = netLand(s, NET), roads = new Set(s.roads);
    for (const c of cellsOfRuns(FIELD, s.grid)) {
      const n = [1, -1, W, -W].filter((d) => roads.has(c + d)).length;
      expect(land(c)).toBe(CELL_M2 - (roads.has(c) ? roadLandM2(NET.roadWidthM!.street, n) : 0));
    }
    expect(roadLandM2(22, 2)).toBe(2200);          // a straight street: 22 m × 100 m
    expect(roadLandM2(36, 4)).toBe(2 * 3600 - 36 * 36);   // a crossing: two avenues less their overlap
  });

  it('counts a road order from the day it is committed, and gives the land back when it is cancelled', () => {
    const s = field(false), c = at(352, 371);
    expect(netLand(s, NET)(c)).toBe(CELL_M2);
    apply(s, { type: 'build_road', path: [[354, 371], [349, 371]] });
    expect(netLand(s, NET)(c)).toBe(7800);
    apply(s, { type: 'cancel_works', order: s.worksOrders.at(-1)!.id } as PlayerAction);
    expect(netLand(s, NET)(c)).toBe(CELL_M2);
  });

  it('without widths a road still takes its whole cell', () => {
    const s = field(true), { roadWidthM: _, ...old } = NET;
    expect(netLand(s, old)(at(352, 371))).toBe(0);
    expect(netLand(s, old)(at(352, 370))).toBe(CELL_M2);
  });
});

describe('zones, forming and growth on a shared cell', () => {
  it('forms the road cells with the rest, for work and compensation in proportion to their land', () => {
    const s = field(true);
    apply(s, { type: 'commit_works', zone: s.zones[0]!.id });
    const work = new Map(s.cellWorks.map((w) => [w.cell, w.workTotal]));
    expect(work.size).toBe(18);
    const whole = params.works!.service.units_per_cell * G.land_cover!.lowland_farm.cost;
    expect(work.get(at(352, 370))).toBe(Math.round(whole));
    expect(work.get(at(352, 371))).toBe(Math.round(whole * 0.78));
    const owed = s.fiscal.obligations.find((o) => o.kind === 'compensation')!.perMonth;
    const land = netLand(s, NET), m2 = cellsOfRuns(FIELD, s.grid).reduce((n, c) => n + land(c), 0);
    expect(owed).toBeCloseTo((m2 / CELL_M2) * G.land_cover!.lowland_farm.compensation * params.works!.service.yuan_per_cell, 0);
  });

  it('room and investor capacity are the same sum of net land', () => {
    const s = form(field(true)), z = s.zones[0]!, land = netLand(s, NET);
    const m2 = cellsOfRuns(FIELD, s.grid).reduce((n, c) => n + land(c), 0);
    expect(m2).toBeLessThan(18 * CELL_M2);
    const g = { network: NET, buildable: slice.tick.buildable! };
    expect(developableCells(s, g).get(z.id)).toHaveLength(18);
    expect(developableLand(s, g).get(z.id)).toBe(m2);
    expect(zoneRoomM2(s, z, m2, G)).toBe(m2 * G.far.industrial);
    expect(zoneCapacityM2(s, z, params, slice.tick.buildable)).toBeCloseTo(m2 * params.industry.max_far, 6);
  });
});

describe('a shared cell, month by month', () => {
  it('forms and fills within its net land, keeps the invariants, and continues the same after a save', () => {
    const steps = createTickSteps(params, { ...UNGATED, events: [] }), s0 = field(true), g = { network: NET, buildable: slice.tick.buildable! };
    apply(s0, { type: 'commit_works', zone: s0.zones[0]!.id });
    const months = (s: GameState, n: number, rng: Rng) => walk(s, n, rng, steps, (b, a, e) => {
      checkInvariants(b, a, e); checkLedger(b, a);
      const z = a.zones[0]!, land = developableLand(a, g).get(z.id) ?? 0;
      expect(zoneBuiltM2(a, z.id)).toBeLessThanOrEqual(land * G.far.industrial + 1e-6);
      for (const o of a.worksOrders) { expect(o.unitsDone).toBeLessThanOrEqual(o.unitsTotal); expect(o.spent).toBeLessThanOrEqual(o.budget); }
    });
    const rng = new Rng(1), mid = months(s0, 12, rng);
    const loaded = loadGame(saveFromJson(saveToJson(saveGame(mid, rng, content))));
    const a = months(mid, 24, rng), b = months(loaded.state, 24, loaded.rng);
    expect(saveToJson(saveGame(b, loaded.rng, content))).toBe(saveToJson(saveGame(a, rng, content)));
    const served = new Set(cellsOfRuns(a.servicedLand, a.grid));
    expect(cellsOfRuns(FIELD, a.grid).every((c) => served.has(c))).toBe(true);
    expect(zoneBuiltM2(a, a.zones[0]!.id)).toBeGreaterThan(0);
  });
});

describe('a road through formed land', () => {
  const road = (k?: 'avenue'): PlayerAction => ({ type: 'build_road', path: [[354, 371], [349, 371]], ...(k ? { class: k } : {}) });
  it('is allowed while the buildings still fit, and keeps them all', () => {
    const s = form(field(false));
    fill(s, 100_000);
    apply(s, road());
    expect(zoneBuiltM2(s, s.zones[0]!.id)).toBe(100_000);
    expect(s.worksOrders.at(-1)!.kind).toBe('road');
  });

  it('is refused when they no longer would, changing nothing; a street may fit where an avenue does not', () => {
    const s = form(field(false));
    fill(s, 163_000);                                       // of 180,000 m²; the street leaves about 166,000, the avenue less
    const before = JSON.stringify(s);
    expect(() => apply(s, road('avenue'))).toThrow(/buildings need the land/);
    expect(JSON.stringify(s)).toBe(before);
    apply(s, road());
    fill(s, 3_000);
    expect(() => apply(s, road('avenue'))).toThrow();
  });

  it('checks a shared cell beside the new road, whose own road gains an arm', () => {
    const row: CellRuns = [[371, 349, 354]], s = form(field(true, row)), land = netLand(s, NET);
    fill(s, cellsOfRuns(row, s.grid).reduce((n, c) => n + land(c), 0));
    // the new cell lies outside the zone; the zone loses only the arm toward it
    expect(() => apply(s, { type: 'build_road', path: [[352, 370], [352, 370]] })).toThrow();
    expect(() => apply(s, { type: 'build_road', path: [[352, 370], [352, 369]] })).toThrow(/buildings need the land/);
  });

  it('is refused across land still being formed', () => {
    const s = field(false);
    apply(s, { type: 'commit_works', zone: s.zones[0]!.id });
    expect(() => apply(s, road())).toThrow(/has works/);
  });
});
