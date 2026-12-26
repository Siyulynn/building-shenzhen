import { expect, it } from 'vitest';
import {
  AGGRESSIVE_PLAN, HISTORICAL_PLAN, applyTurnAction, createTickSteps, loadGame, planAt, planWorks,
  saveFromJson, type GameState, type MapPlan, type PlayerAction,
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
  const s = city(), plan = planAt(HISTORICAL_PLAN, s.turn);
  const schools = (p: MapPlan) => sites(s, p).filter((a) => a.facility === 'school');
  expect(schools({ ...plan, school_plan: { target: 0, parallel: 3 } })).toHaveLength(0);
  const orders = schools(plan);
  expect(orders.length).toBeGreaterThan(1);
  for (const a of orders) applyTurnAction(s, a, steps);
  expect(schools(plan)).toHaveLength(0);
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

