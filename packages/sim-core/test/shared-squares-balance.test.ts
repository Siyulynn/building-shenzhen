/**
 * Zones across roads against the same plans kept off the roads (buildings-and-construction §13.4). A shared square
 * costs its net land, so taking roads into a zone should change how the city looks and not what it can afford.
 * The four-seed figures are in docs/design/m6-tuning-log.md.
 */
import { describe, expect, it } from 'vitest';
import {
  AGGRESSIVE_PLAN, CAUTIOUS_PLAN, HISTORICAL_PLAN, Rng, aggressiveAnswers, cautiousAnswers, cellsOfRuns, createInitialState,
  createTickSteps, historicalAnswers, mapPolicy, moneyForProjects, playMeasured, plannedRoads, validateParams, type DecisionPolicy,
  type GameState, type MapPlan, type PlayerAction,
} from '../src/index.js';
import { params as all, slice } from './fixtures.js';

// Without offices and factory estates (§13.3): they fill whatever land there is, so a zone made larger by its road
// squares keeps more trading companies and more factory halls. That is the worth of land, not the price of a shared square, which is what this test is about.
const { offices: _offices, estates: _estates, ...growth } = all.growth!;
const params = validateParams({ ...all, growth });
const steps = createTickSteps(params, slice.tick);
const play = (answers: DecisionPolicy, plan: MapPlan, first: readonly PlayerAction[] = []): GameState =>
  playMeasured(createInitialState(slice.init), new Rng(1), steps, mapPolicy(answers, plan, params, slice.tick, first),
    params, slice.init.scenario.turns).final;
const lastYear = (xs: readonly number[]) => xs.slice(-12).reduce((a, b) => a + b, 0);
/** Road squares that stand in a zone and are formed. */
function sharedFormed(s: GameState): number {
  const roads = plannedRoads(s, slice.tick), formed = new Set(cellsOfRuns(s.servicedLand, s.grid));
  return s.zones.flatMap((z) => cellsOfRuns(z.runs, s.grid)).filter((c) => roads.has(c) && formed.has(c)).length;
}
const within = (a: number, b: number, share: number) => expect(Math.abs(a - b)).toBeLessThanOrEqual(share * Math.abs(b));

describe('zones across roads leave the money where it was', () => {
  it.each<[string, DecisionPolicy, MapPlan, PlayerAction[], number]>([
    ['aggressive', aggressiveAnswers, AGGRESSIVE_PLAN, [{ type: 'set_enforcement', level: 'low' }, { type: 'set_import_quota', level: 'open' }], 10],
    ['historical', historicalAnswers, HISTORICAL_PLAN, [], 15],
  ])('%s', (_name, answers, plan, first, atLeast) => {
    const off = play(answers, plan, first), across = play(answers, { ...plan, zone_roads: true }, first);
    expect(sharedFormed(off)).toBe(0);
    expect(sharedFormed(across)).toBeGreaterThanOrEqual(atLeast);              // the run does use the rule
    within(lastYear(across.history.revenue), lastYear(off.history.revenue), 0.05);
    within(lastYear(across.history.gdp), lastYear(off.history.gdp), 0.05);
    within(across.history.debtOutstanding.at(-1)!, off.history.debtOutstanding.at(-1)!, 0.05);
    within(moneyForProjects(across, params), moneyForProjects(off, params), 0.1);
    expect(across.reviews.held.map((r) => r.pass)).toEqual(off.reviews.held.map((r) => r.pass));
  });

  it('a careful player who zones across the road still reaches the visit', () => {
    const s = play(cautiousAnswers, { ...CAUTIOUS_PLAN, zone_roads: true }, [{ type: 'set_enforcement', level: 'high' }]);
    expect(sharedFormed(s)).toBeGreaterThan(0);
    expect(s.reviews.held).toHaveLength(5);
  });
});
