/**
 * R22's tests (phase1-slice.md §5.6, §5.8): a failed review costs the next year and can end the run; spare money can
 * upgrade village floor or repay a loan early.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import {
  RECALL_CARD, REVIEW_CARD, Rng, createInitialState, createTickSteps, declineAll, historicalPrologue, isFinished, loadGame, modifierFactor,
  moneyForProjects, parseYM, policyNamed, principalOutstanding, realIllegalShare, saveFromJson, saveGame, saveToJson, secretaryStanding, step, totalOwed,
  upgradableM2, validateParams, type DecisionPolicy, type GameState, type PlayerAction, type SliceParams,
} from '../src/index.js';
import { content, params, slice } from './fixtures.js';
import { checkInvariants, checkLedger } from './invariants.js';

const START = parseYM('1979-01');
const STEPS = createTickSteps(params, slice.tick);
const fresh = () => createInitialState(slice.init);
/** Month by month until `until` or the end, checking the invariants. */
function run(policy: DecisionPolicy, until: number, s = fresh(), rng = new Rng(1), steps = STEPS): GameState {
  while (!isFinished(s) && s.date < until) {
    const r = step(s, policy(s, s.pendingCards), rng, steps);
    if (r.status !== 'advanced') throw new Error(r.status);
    checkInvariants(s, r.state, r.events); checkLedger(s, r.state);
    s = r.state;
  }
  return s;
}
/** One month with extra actions on top of a policy. */
const once = (s: GameState, extra: PlayerAction[]) => run((q, c) => [...declineAll(q, c), ...extra], s.date + 1, s);
const grants = (s: GameState, t: number) => s.fiscal.ledger.filter((e) => e.type === 'grant' && e.date === t).reduce((a, e) => a + e.amount, 0);

describe('R22: a failed review costs the next year', () => {
  let s: GameState;
  beforeAll(() => { s = run(declineAll, parseYM('1981-01')); });
  it('cuts the grant and investor arrivals for the set months, then lifts', () => {
    const y = params.review.fail_year, held = s.reviews.held.at(-1)!;
    expect(held).toMatchObject({ pass: false, lightweight: false });
    expect(modifierFactor(s, 'grant')).toBe(y.grant);
    expect(modifierFactor(s, 'investor_rate')).toBeCloseTo(y.investor_rate, 9);
    const next = once(s, []);
    expect(grants(next, s.date)).toBe(Math.round(grants(s, held.date) * y.grant));
    expect(s.events.modifiers!.filter((m) => m.source === REVIEW_CARD).every((m) => m.until === held.date + y.months)).toBe(true);
    const budget = next.pendingCards.find((c) => c.card === 'event.budget')?.payload?.budget as { recurring: number } | undefined;
    expect(Number.isFinite(budget?.recurring ?? 0)).toBe(true);
  });
  it('the lightweight first review costs nothing', () => {
    const first = run(declineAll, parseYM('1980-01'));
    expect(first.reviews.held).toHaveLength(1);
    expect((first.events.modifiers ?? []).some((m) => m.source === REVIEW_CARD)).toBe(false);
  });
  it('an idle run is recalled in a December review, with the card, and is over', () => {
    const end = run(declineAll, parseYM('1984-02'));
    expect(end.ended?.reason).toBe('recalled');
    expect(end.reviews.held.at(-1)!.date).toBe(end.ended!.date);
    expect(secretaryStanding(end)).toBeLessThanOrEqual(params.review.recall_at);
    expect(end.pendingCards.find((c) => c.card === RECALL_CARD)).toMatchObject({ interrupting: true, options: ['noted'] });
    expect(isFinished(end)).toBe(true);
  });
  it('a run that passes its reviews is never cut or recalled', () => {
    const end = run(policyNamed('historical_prologue', params, 1, slice.tick), parseYM('1984-02'));
    expect(end.reviews.held.every((r) => r.pass)).toBe(true);
    expect(end.ended?.reason).toBe('visit');
  });
  it('refuses a cut that would raise money', () => {
    const bad = (fail_year: SliceParams['review']['fail_year']) => () => validateParams({ ...params, review: { ...params.review, fail_year } });
    expect(bad({ investor_rate: 0.5, grant: 1.2, months: 12 })).toThrow(/fail_year/);
    expect(bad({ investor_rate: 0.5, grant: 0.5, months: 0 })).toThrow(/fail_year/);
  });
});

describe('R22: spare money upgrades village floor', () => {
  const TEMPLATE = 'project.village_upgrade', pp = params.projects[TEMPLATE]!;
  /** A state whose busiest village has `m2` of floor not up to code. */
  function withIllegal(m2: number): { s: GameState; area: number } {
    const s = run(declineAll, START + 3);
    const b = s.blocks.map((x) => ({ x, c: x.cohorts.find((c) => c.archetype === 'village_house' && c.stage === 'completed' && c.m2 > m2) }))
      .find((q) => q.c && s.areas.find((a) => a.id === q.x.area)!.access === 'playable')!;
    b.c!.m2 -= m2; b.x.cohorts.push({ ...b.c!, m2, legality: 'unpermitted_tolerated' });
    s.fiscal.balances.general += 5_000_000;
    return { s, area: b.x.area };
  }
  const commit = (area: number): PlayerAction => ({ type: 'commit_project', template: TEMPLATE, area });
  it('prices the floor, legalises exactly that much when done, and lowers the real illegal share', () => {
    const { s, area } = withIllegal(5000);
    const illegal = upgradableM2(s, area);
    let t = once(s, [commit(area)]);
    const x = t.fiscal.projects.at(-1)!;
    expect(x).toMatchObject({ kind: 'village_upgrade', area, m2: illegal, budget: illegal * pp.budget_per_m2! });
    expect(() => once(t, [commit(area)])).toThrow(/already has a village project/);
    for (let k = 0; k < 24 && t.fiscal.projects.find((q) => q.id === x.id)!.stage !== 'done'; k++) {
      const before = upgradableM2(t, area), share = realIllegalShare(t);
      t = once(t, []);
      if (t.fiscal.projects.find((q) => q.id === x.id)!.stage === 'done') {
        expect(realIllegalShare(t)).toBeLessThan(share);
        expect(upgradableM2(t, area)).toBeLessThanOrEqual(Math.max(0, before - illegal) + 2000);   // villagers keep building
      }
    }
    expect(t.fiscal.projects.find((q) => q.id === x.id)).toMatchObject({ stage: 'done', spent: x.budget });
    const done = t.blocks.find((b) => b.area === area)!.events.filter((e) => e.kind === 'legalise');
    expect(done.reduce((n, e) => n + e.m2, 0)).toBe(illegal);
    expect(t.fiscal.obligations.some((o) => o.createdBy === `project.${x.id}`)).toBe(true);
  });
  it('covers at most m2_max and refuses too little floor', () => {
    const { s, area } = withIllegal(pp.m2_max! + 4000);
    expect(once(s, [commit(area)]).fiscal.projects.at(-1)!.m2).toBe(pp.m2_max);
    const few = withIllegal(pp.m2_min! - 500);
    for (const b of few.s.blocks) if (b.area === few.area) for (const c of b.cohorts) if (c.legality !== 'permitted' && c.m2 !== pp.m2_min! - 500) c.legality = 'permitted';
    expect(() => once(few.s, [commit(few.area)])).toThrow(/too little village floor/);
  });
});

describe('R22: repaying loans early', () => {
  let s: GameState;
  beforeAll(() => { s = run(historicalPrologue, parseYM('1981-03')); s.fiscal.balances.general += 6_000_000; });
  const loanOf = (q: GameState, id: number) => q.fiscal.loans.find((l) => l.id === id)!;
  const pay = (q: GameState, amount: number) => once(q, [{ type: 'repay_loans', amount }]);
  it('takes the money, shrinks the later instalments and keeps their dates', () => {
    const l = s.fiscal.loans[0]!, owed = principalOutstanding(l, s.date), amount = Math.floor(owed / 2);
    expect(s.fiscal.loans.every((x) => x.rate <= l.rate)).toBe(true);               // the dearest, oldest loan is paid first
    const t = pay(s, amount), after = loanOf(t, l.id), plain = once(s, []);
    expect(after.principal).toBe(l.principal);                                      // the draw stays on record
    expect(after.prepaid).toBe(amount);
    expect(principalOutstanding(after, t.date)).toBeCloseTo(principalOutstanding(loanOf(plain, l.id), t.date) / 2, -2);
    expect(after.schedule.map((e) => e.date)).toEqual(l.schedule.map((e) => e.date));
    expect(after.schedule.reduce((n, e) => n + e.principal, 0) + amount).toBe(after.principal);
    const later = (q: typeof after) => q.schedule.filter((e) => e.date > s.date).reduce((n, e) => n + e.interest, 0);
    expect(later(after)).toBeLessThan(later(l));
    expect(t.fiscal.ledger.filter((e) => e.ref === `repay.${l.id}`).reduce((n, e) => n + e.amount, 0)).toBe(-amount);
    expect(moneyForProjects(t, params)).toBeLessThan(moneyForProjects(plain, params));
    const loaded = loadGame(saveFromJson(saveToJson(saveGame(t, new Rng(1), content)))).state;
    expect(loanOf(loaded, l.id)).toEqual(after);
  });
  it('in full, every loan is cleared, dearest first', () => {
    const q = structuredClone(s), l = q.fiscal.loans[0]!;
    q.fiscal.loans.push({ ...structuredClone(l), id: 900, rate: l.rate * 2 });
    const one = pay(q, 1000);
    expect(loanOf(one, 900).prepaid).toBe(1000);
    expect(loanOf(one, l.id).prepaid).toBeUndefined();
    const t = pay(q, totalOwed(q));
    expect(totalOwed(t)).toBe(0);
    expect(t.fiscal.loans.every((x) => x.schedule.every((e) => e.date < s.date))).toBe(true);
  });
  it('refuses more than is owed or than the city has, and a zero amount', () => {
    expect(() => pay(s, totalOwed(s) + 1)).toThrow(/outstanding/);
    expect(() => pay(s, 0)).toThrow(/positive whole/);
    const poor = structuredClone(s); poor.fiscal.balances = { ...poor.fiscal.balances, general: 0, land: 0, debt: 0 };
    expect(() => pay(poor, 1000)).toThrow(/money for projects/);
  });
});
