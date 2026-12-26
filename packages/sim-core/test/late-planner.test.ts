import { expect, it } from 'vitest';
import {
  AGGRESSIVE_PLAN, HISTORICAL_PLAN, applyTurnAction, cellsOfRuns, createTickSteps, landQuote, loadGame, planAt, planLandSale, planWorks,
  railwayCells, saveFromJson, type GameState, type MapPlan, type PlayerAction,
} from '../src/index.js';
import { fullSlice, readRepo } from './fixtures.js';

const { tick, params } = fullSlice;
const steps = createTickSteps(params, tick);
function city() {
  const s = loadGame(saveFromJson(JSON.parse(readRepo('data/saves/shenzhen-1988-01-checkpoint.json')).sim)).state;
  s.fiscal.balances.general = 100_000_000;
  s.fiscal.balances.forex = 5_000_000;
  return s;
}
const sites = (s: GameState, plan: MapPlan) => planWorks(s, tick, params, plan, true)
  .filter((a): a is PlayerAction & { type: 'place_structure' } => a.type === 'place_structure');

it('a new school programme counts pending seats and stops once the target is met', () => {
  const s = city(), { works_share: _budget, ...plan } = planAt(HISTORICAL_PLAN, s.turn);      // seats, not money, set the number here
  // the saved city has its schools by now: close all but the first, and drop those being built
  s.worksOrders = s.worksOrders.filter((o) => o.placement?.facility !== 'school' || o.stage === 'done');
  const first = s.structures.find((x) => x.facility === 'school')!;
  s.structures = s.structures.filter((x) => x.facility !== 'school' || x === first);
  for (const a of s.areas) a.facilities.schoolPlaces = 0;
  const schools = (p: MapPlan) => sites(s, p).filter((a) => a.facility === 'school');
  expect(schools({ ...plan, school_plan: { target: 0, parallel: 3 } })).toHaveLength(0);
  const orders = schools(plan);
  expect(orders.length).toBeGreaterThan(1);
  expect(schools({ ...plan, school_plan: { target: 1, parallel: 1, more: { from_turn: s.turn + 1, parallel: 3 } } })).toHaveLength(1);
  expect(schools({ ...plan, school_plan: { target: 1, parallel: 1, more: { from_turn: s.turn, parallel: 3 } } })).toHaveLength(3);
  for (const a of orders) applyTurnAction(s, a, steps);
  expect(schools(plan)).toHaveLength(0);
});

it('keeps a quarter\'s orders inside its budget, and pays for the bridge outside it', () => {
  const s = city(), { works_share: _budget, crossing, ...plan } = planAt(HISTORICAL_PLAN, s.turn);
  const orders = (p: MapPlan) => planWorks(s, tick, params, p);
  const few = orders({ ...plan, works_share: 0.1 });
  expect(few.length).toBeLessThan(orders(plan).length);
  expect(few.reduce((n, a) => n + (a.type === 'draw_credit' ? a.amount : 0), 0)).toBeLessThanOrEqual(0.1 * s.history.revenue.slice(-12).reduce((n, x) => n + x, 0) / 4);
  s.fiscal.projects = s.fiscal.projects.filter((x) => x.template !== crossing!.template);
  expect(orders({ ...plan, crossing: { ...crossing!, from_turn: s.turn }, works_share: 0.1 }).some((a) => a.type === 'commit_project')).toBe(true);
});

it('puts one lot a quarter up for auction once the plan says so, and only one buyers can pay for', () => {
  const s = city(), plan = planAt(HISTORICAL_PLAN, s.turn);
  const [a, ...rest] = planLandSale(s, tick, params, plan);
  expect(rest).toHaveLength(0);
  if (a?.type !== 'sell_land') throw new Error('nothing offered');
  expect(a.mode).toBe('auction');
  const quote = landQuote(s, a.zone, cellsOfRuns(a.runs, s.grid), { params, network: tick.network!, ...(tick.buildable ? { buildable: tick.buildable } : {}) })!;
  expect(quote.purse).toBeGreaterThanOrEqual(quote.opening);
  expect(quote.fail).toBeLessThanOrEqual(plan.land_sales!.max_fail);
  applyTurnAction(s, a, steps);                                 // the rules take it as a player's order
  expect(planLandSale(s, tick, params, { ...plan, land_sales: { ...plan.land_sales!, from_turn: s.turn + 1 } })).toHaveLength(0);
});

it('a network short of distribution orders substations up to the plan limit and counts queued units', () => {
  const s = city(), plan = planAt(AGGRESSIVE_PLAN, s.turn);
  expect(plan.zones.some((z) => 'area' in z && z.area === 10)).toBe(true);
  s.structures = s.structures.filter((x) => x.kind !== 'power_substation');
  const orders = () => sites(s, plan).filter((a) => a.kind === 'power_substation');
  expect(orders()).toHaveLength(plan.utilities.delivery_fronts!);
  for (const a of orders()) applyTurnAction(s, a, steps);
  for (const o of s.worksOrders) if (o.placement?.kind === 'power_substation' && o.stage === 'queued') {
    o.placement.capacity = 1_000_000;
  }
  expect(orders()).toHaveLength(0);
});


it('scatters public buildings instead of lining them up, and keeps them off the railway', () => {
  const s = city(), w = s.grid.width;
  const rail = railwayCells(tick.network);
  const at = (kind: string) => s.structures.filter((x) => x.facility === kind).map((x) => x.cell);
  expect(s.structures.filter((x) => rail.has(x.cell))).toHaveLength(0);
  const steps = (a: number, b: number) => Math.abs((a % w) - (b % w)) + Math.abs(Math.floor(a / w) - Math.floor(b / w));
  const clinics = at('clinic');
  expect(clinics.length).toBeGreaterThan(8);
  // the record: 14 hospitals for 599,600 people in 1987
  expect(at('hospital').length).toBeGreaterThan(1);
  const near = (c: number) => clinics.filter((o) => o !== c && steps(c, o) <= 3).length;
  expect(clinics.filter((c) => near(c) > 1)).toHaveLength(0);
  const areas = new Set(clinics.map((c) => s.areas.find((a) => a.cells.includes(c))!.id));
  expect(areas.size).toBeGreaterThan(4);
});

it('refuses a building on the track', () => {
  const s = city(), w = s.grid.width, xy = (c: number): [number, number] => [c % w, Math.floor(c / w)];
  const cell = [...railwayCells(tick.network)].find((c) => s.areas.some((a) => a.access === 'playable' && a.cells.includes(c)) && !s.roads.includes(c))!;
  expect(() => applyTurnAction(s, { type: 'place_structure', kind: 'facility', facility: 'clinic', cell: xy(cell), attach: xy(cell + 1) }, steps)).toThrow(/railway/);
});
