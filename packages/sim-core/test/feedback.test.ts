/** needs-and-mood §17: people's spending, prospects and mood change the city. */
import { beforeAll, describe, expect, it } from 'vitest';
import { FEN, Rng, contentment, createInitialState, createTickSteps, factoryLoss, inducedServiceJobs, newcomerGain, newSpending, playQuarters, policyNamed,
  unhappiness, validateParams, workScore, type GameState, type SliceParams } from '../src/index.js';
import { slice } from './fixtures.js';

const P = slice.params, F = P.feedback!;
/** The historical plan; `full` gives every area all the schools, clinics, parks and culture its people want. */
const play = (p: SliceParams, quarters = slice.init.scenario.turns, full = false) => {
  const steps = createTickSteps(p, slice.tick).map((st) => ({ ...st, run: (ctx: Parameters<typeof st.run>[0]) => {
    st.run(ctx);
    if (full && st.name === 'statistics') for (const a of ctx.state.areas) if (a.access === 'playable') {
      const n = ctx.state.pops.reduce((x, g) => x + (g.area === a.id ? g.size : 0), 0);
      Object.assign(a.facilities, { schoolPlaces: n, clinicVisits: n, leisurePlaces: n, culturePlaces: n });
    }
  } }));
  return playQuarters(createInitialState(slice.init), new Rng(1), steps, policyNamed('historical_prologue', p, 1, slice.tick), quarters).quarterEnds;
};
const year = (xs: number[]) => xs.slice(-13, -1).reduce((a, b) => a + b, 0);
const families = (s: GameState) => s.pops.reduce((n, g) => n + (g.kind === 'urban_resident' || g.kind === 'skilled' ? g.size : 0), 0);
const jobs = (s: GameState, p = P) => [...inducedServiceJobs(s, p).values()].reduce((a, b) => a + b, 0);
let mid: GameState, end: GameState;
beforeAll(() => { const q = play(P); mid = q[11]!; end = q.at(-1)!; });

describe('spending makes service jobs', () => {
  it('the opening economy supports only its own shops', () => {
    expect(jobs(createInitialState(slice.init))).toBe(0);
  });
  it('counts what people spent, and only the part that stays here', () => {
    const spent = mid.pops.reduce((n, g) => n + (g.living ? (g.living.month.food + g.living.month.other) / FEN : 0), 0);
    expect(newSpending(mid, P).total).toBeLessThan(spent);
    const more = structuredClone(mid);
    for (const g of more.pops) if (g.living) g.living.month.other += 10 * FEN * g.size;
    expect(jobs(more)).toBeGreaterThan(jobs(mid));
    const half = { ...P, feedback: { ...F, spending: { ...F.spending, local_share: F.spending.local_share / 2 } } };
    expect(jobs(mid, half) / jobs(mid)).toBeCloseTo(0.5, 2);
  });
  it('a service job costs more than its worker brings back, so the rounds die out', () => {
    const perJob = P.growth!.services.spend_per_job_month / P.labour.wage_start.services;
    expect(F.spending.local_share / perJob).toBeLessThan(1);
  });
});

describe('a better life draws newcomers', () => {
  it('higher rents and lower pay make the city less attractive, down to nothing', () => {
    const base = newcomerGain(mid, P, 'migrant_factory');
    expect(base).toBeGreaterThan(0);
    const dear = structuredClone(mid); for (const m of dear.housing) m.rent *= 2;
    expect(newcomerGain(dear, P, 'migrant_factory')).toBeLessThan(base);
    const poor = structuredClone(mid); poor.labour.wage.factory = 20;
    expect(newcomerGain(poor, P, 'migrant_factory')).toBe(0);
  });
});

describe('low mood costs people and output', () => {
  it('nothing happens at or above neutral, and it grows below', () => {
    expect(unhappiness(F.mood.neutral, P)).toBe(0);
    expect(unhappiness(1, P)).toBe(0);
    expect(unhappiness(F.mood.neutral / 2, P)).toBeCloseTo(0.5);
    expect(unhappiness(0, P)).toBe(1);
  });
  it('content workers cost a factory nothing, miserable ones the whole share', () => {
    const area = mid.labour.held.find((h) => h.sector === 'factory')!.area, s = structuredClone(mid);
    for (const g of s.pops) g.mood = 1;
    expect(factoryLoss(s, P, area)).toBe(0);
    for (const g of s.pops) g.mood = 0;
    expect(factoryLoss(s, P, area)).toBeCloseTo(F.mood.output_loss);
  });
  it('work satisfies people by what their pay buys against what they expect', () => {
    const g = structuredClone(mid.pops.find((x) => x.kind === 'migrant_factory' && x.living && x.size > 0)!);
    g.living!.level = g.living!.expects = 8;
    expect(contentment(g)).toBe(0.5);
    const meets = workScore(mid, g, P);
    g.living!.level = 10;
    expect(workScore(mid, g, P)).toBeGreaterThan(meets);
  });
  it('a boom town without services ends smaller and makes less than one with enough', () => {
    const cared = play(P, undefined, true).at(-1)!;
    expect(families(end)).toBeLessThan(0.97 * families(cared));
    expect(year(end.history.gdp)).toBeLessThan(0.98 * year(cared.history.gdp));
    // services do not pay for themselves in cash: neglect may keep a little more of it, but under a twentieth
    // (what better lives add to output is mostly not taxed)
    expect(end.history.reserve.at(-1)! / cared.history.reserve.at(-1)!).toBeLessThan(1.05);
  }, 20_000);
});

describe('the switch', () => {
  it('needs budgets and moods to read', () => {
    const { living: _l, ...none } = P;
    expect(() => validateParams(none as SliceParams)).toThrow('feedback needs');
  });
  it('without it, moods and budgets change nothing', () => {
    const { felt: _t, ...traffic } = P.traffic!, { old_schools: _o, ...needs } = P.needs!,     // the old schools' bills aside
      { feedback: _f, ...off } = { ...P, traffic, needs }, { living: _l, needs: _n, ...bare } = off;
    const a = play(off, 8).at(-1)!, b = play(bare, 8).at(-1)!;
    const { readings: _r, ...told } = a.history;                              // kept only with budgets on, for the History panel
    expect(told).toEqual(b.history);
  });
});
