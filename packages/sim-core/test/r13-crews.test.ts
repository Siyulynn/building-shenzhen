/** R13 B2: per-cell crews (phase1-slice.md §5.6). */
import { describe, expect, it } from 'vitest';
import {
  Rng, applyTurnAction, createTickSteps, firstOption, orderCrewCap, orderReachableCells, post, runMonths, runsOfCells,
  spatialViews, type GameState, type PlayerAction, type WorksOrder,
} from '../src/index.js';
import { initial, params, slice, UNGATED } from './fixtures.js';

const STEPS = createTickSteps(params, UNGATED);
const W = slice.init.areas.grid.width;
const apply = (s: GameState, a: PlayerAction) => applyTurnAction(s, a, STEPS);
const startRoads = new Set(slice.startNetwork.routes.filter((r) => r.kind === 'road').flatMap((r) => r.cells));
const buildable = new Set(UNGATED.buildable!.cells);

function funded(): GameState {
  const s = initial();
  post(s, 'grant', 'general', 5_000_000, 'test.fund');
  return s;
}
/** A zone of `n` buildable area-1 cells, with a road cell above each (so every cell has frontage). */
function block(n: number): { s: GameState; cells: number[]; o: WorksOrder } {
  const s = funded();
  const area = s.areas.find((a) => a.id === 1)!;
  const cells = [...area.cells].filter((c) => buildable.has(c) && !startRoads.has(c)).slice(0, n);
  apply(s, { type: 'create_zone', use: 'industrial', runs: runsOfCells(cells, W) });
  apply(s, { type: 'commit_works', zone: s.zones[0]!.id });
  // the road rows are not built land: they only give the views frontage for this unit test's cap
  const roads = [...new Set(cells.map((c) => (c >= W ? c - W : c + W)))].filter((c) => c >= 0 && c < W * s.grid.height);
  s.roads = [...new Set([...s.roads, ...roads])].sort((a, b) => a - b);
  return { s, cells, o: s.worksOrders.at(-1)! };
}

describe('R13 B2: per-cell service crews', () => {
  it('scales a service order with its reached cells, not one flat order cap', () => {
    const small = block(2), large = block(9);
    const views = (x: typeof small) => spatialViews(x.s, slice.startNetwork);
    expect(orderReachableCells(small.s, small.o, views(small))).toBe(2);
    expect(orderCrewCap(small.s, small.o, params.works!, views(small))).toBe(2 * params.works!.crew_per_cell);
    expect(orderReachableCells(large.s, large.o, views(large))).toBe(9);
    expect(orderCrewCap(large.s, large.o, params.works!, views(large))).toBe(9 * params.works!.crew_per_cell);
    // the month's work is the cap: 180 units, where one flat 40-crew order would do 40
    const end = runMonths(large.s, 1, new Rng(2), firstOption, STEPS);
    expect(end.worksOrders.at(-1)!.unitsDone).toBe(9 * params.works!.crew_per_cell);
  });

  it('keeps a road on one active front and a station on its build months', () => {
    const s = funded();
    const road: WorksOrder = { id: s.nextOrderId++, kind: 'road', priority: 'normal', paused: false, committed: s.date,
      stage: 'queued', unitsTotal: 36, unitsDone: 0, budget: 0, spent: 0, path: [{ cell: 0, units: 36, bridge: false }] };
    s.worksOrders = [road];
    expect(orderCrewCap(s, road, params.works!)).toBe(params.works!.crew_per_front);
    // a station's cap is its own 720 ÷ 24 = 30 a month, below even the front cap
    apply(s, { type: 'place_structure', kind: 'power_station', cell: [356, 345], attach: [356, 346] });
    const station = s.worksOrders.at(-1)!;
    expect(station.placement!.kind).toBe('power_station');
    expect(orderCrewCap(s, station, params.works!)).toBe(params.works!.crew_per_front);
    const end = runMonths(s, 1, new Rng(3), firstOption, STEPS);
    expect(end.worksOrders.find((o) => o.id === station.id)!.unitsDone).toBe(
      Math.ceil(params.works!.structures.power_station.units / params.works!.structures.power_station.build_months));
  });

  it('keeps set_works_crews as a flat cap, clears at the default, and caps up to ten times it', () => {
    const { s, o } = block(9);
    const def = orderCrewCap(s, o, params.works!, spatialViews(s, slice.startNetwork));
    apply(s, { type: 'set_works_crews', order: o.id, crews: 30 });
    expect(o.crew).toBe(30);
    expect(orderCrewCap(s, o, params.works!, spatialViews(s, slice.startNetwork))).toBe(30);
    apply(s, { type: 'set_works_crews', order: o.id, crews: def });
    expect(o.crew).toBeUndefined();                       // the default keeps following the cells
    expect(() => apply(s, { type: 'set_works_crews', order: o.id, crews: def * 20 + 1 })).toThrow(/at most/);
  });
});
