/**
 * R20 (§5.6): the two fiscal timed modifiers. `reserve_months` scales the general reserve floor; `service_budget`
 * pays a fraction of the cuttable lines, with total cuts capped by the deficit rule and only actual cuts counted as
 * austerity. Focused branches, ledger conservation and expiry.
 */
import { expect, it } from 'vitest';
import {
  DEFICIT_CARD, Rng, baselineDue, createTickSteps, dropExpired, modifierFactor, projectFunds, reserveFloor, step,
  validateParams, type GameState, type SliceParams,
} from '../src/index.js';
import { buildable, fiscal, initial, params, precedents } from './fixtures.js';
import { checkLedger } from './invariants.js';

const withFiscal = (f: Partial<SliceParams['fiscal']>): SliceParams =>
  validateParams({ ...params, fiscal: { ...params.fiscal, ...f } });
const stepsFor = (p: SliceParams) => createTickSteps(p, { precedents, buildable, fiscal });
const start = (p: SliceParams): GameState => {
  const s = initial(), b = p.fiscal.start_balances;
  s.fiscal.balances = { general: b.general, land: b.land, debt: b.debt, forex: b.forex_usd };
  return s;
};
/** One plain month from `s0`, checking the ledger balances and stocks. */
function oneMonth(s0: GameState, p: SliceParams, seed = 1) {
  const r = step(s0, [], new Rng(seed), stepsFor(p));
  if (r.status !== 'advanced') throw new Error(r.status);
  checkLedger(s0, r.state);
  return r;
}

// A clean baseline: only the county's 100,000/month obligation is cuttable, and no other general revenue is expected.
const baseFiscal = {
  county_base_obligations_per_month: 100_000,
  admin_per_resident_month: 0, officials: { per_resident: 0, office_month: 0 }, police_per_present_month: 0, sanitation_per_m2_month: 0,
  provincial_base_grant_per_year: 0, county_base_revenue_per_month: 0,
};

it('reserve_months multiplies the existing general floor, and expires', () => {
  const p = withFiscal({ ...baseFiscal, reserve_months: 1, start_balances: { general: 150_000, land: 0, debt: 0, forex_usd: 0 } });
  const s = start(p);
  s.history.obligationsDue = [100_000];
  expect(reserveFloor(s, p)).toBe(100_000);
  expect(projectFunds(s, p).general).toBe(50_000);

  s.events.modifiers = [{ source: 'test', target: 'reserve_months', factor: 2, until: s.date }];
  expect(modifierFactor(s, 'reserve_months')).toBe(2);
  expect(reserveFloor(s, p)).toBe(200_000);
  expect(projectFunds(s, p).general).toBe(0);

  // Live modifiers multiply; an ended one scales nothing.
  s.events.modifiers = [
    { source: 'a', target: 'reserve_months', factor: 2, until: s.date + 1 },
    { source: 'b', target: 'reserve_months', factor: 0.25, until: s.date + 2 },
    { source: 'old', target: 'reserve_months', factor: 9, until: s.date - 1 },
  ];
  expect(modifierFactor(s, 'reserve_months')).toBeCloseTo(0.5);
  expect(reserveFloor(s, p)).toBe(50_000);
  expect(projectFunds(s, p).general).toBe(100_000);

  // Past its until month the factor is 1 and the events step's cleanup drops it.
  const ended = start(p);
  ended.history.obligationsDue = [100_000];
  ended.events.modifiers = [{ source: 'expired', target: 'reserve_months', factor: 2, until: ended.date }];
  expect(reserveFloor(ended, p)).toBe(200_000);
  ended.date += 1;
  expect(modifierFactor(ended, 'reserve_months')).toBe(1);
  expect(reserveFloor(ended, p)).toBe(100_000);
  dropExpired(ended);
  expect(ended.events.modifiers).toBeUndefined();
});

it('service_budget pays only its fraction of cuttable lines, keeps the rest as cash, and conserves the ledger', () => {
  const p = withFiscal({ ...baseFiscal, austerity_max_cut: 0.3,
    start_balances: { general: 500_000, land: 0, debt: 0, forex_usd: 0 } });
  const s0 = start(p), due = baselineDue(s0, p);
  expect(due).toBe(100_000);

  const plain = oneMonth(s0, p);
  expect(plain.state.history.obligationsDue[0]).toBe(due);
  expect(plain.state.history.obligationsPaid[0]).toBe(due);
  expect(plain.state.history.austerity[0]).toBe(0);

  const mod = start(p);
  mod.events.modifiers = [{ source: 'test', target: 'service_budget', factor: 0.8, until: mod.date + 3 }];
  const r = oneMonth(mod, p);
  const cut = due - Math.round(due * 0.8);
  expect(cut).toBe(20_000);
  expect(r.state.history.obligationsDue[0]).toBe(due);         // due is reported in full; the cut is forgiven
  expect(r.state.history.obligationsPaid[0]).toBe(due - cut);
  expect(r.state.history.austerity[0]).toBeCloseTo(cut / due);
  expect(r.events.some((e) => e.kind === 'arrears')).toBe(false);
  // Same starting state and RNG: only the payment changed, so the cut is exactly the extra general balance.
  expect(r.state.fiscal.balances.general - plain.state.fiscal.balances.general).toBe(cut);
  const generalLedger = r.state.fiscal.ledger.filter((e) => e.account === 'general').reduce((a, e) => a + e.amount, 0);
  expect(r.state.fiscal.balances.general).toBe(p.fiscal.start_balances.general + generalLedger);
});

it('caps the service_budget cut at the deficit rule maximum, even without a shortfall', () => {
  const p = withFiscal({ ...baseFiscal, austerity_max_cut: 0.3,
    start_balances: { general: 500_000, land: 0, debt: 0, forex_usd: 0 } });
  const due = baselineDue(start(p), p);
  const run = (factor: number) => {
    const s = start(p);
    s.events.modifiers = [{ source: 'test', target: 'service_budget', factor, until: s.date + 3 }];
    return oneMonth(s, p).state;
  };
  const deep = run(0.2), zero = run(0);
  const maxCut = Math.floor(p.fiscal.austerity_max_cut * due);
  for (const s of [deep, zero]) {
    expect(s.history.obligationsPaid[0]).toBe(due - maxCut);
    expect(s.history.austerity[0]).toBeCloseTo(maxCut / due);
  }
  expect(deep.fiscal.balances.general).toBe(zero.fiscal.balances.general);
});

it('in a deficit month the service trim counts as an actual cut, while arrears are not austerity', () => {
  const p = withFiscal({ ...baseFiscal, austerity_max_cut: 0.3,
    start_balances: { general: 0, land: 0, debt: 0, forex_usd: 0 },
    short_loan: { ...params.fiscal.short_loan, revenue_multiple: 0 } });
  const s0 = start(p), due = baselineDue(s0, p);

  // No card answered yet: the card is raised and the payable remainder goes to arrears. The 80% that is unpaid is
  // not a cut, so austerity is the 20% trimmed, not the 100% left unpaid.
  const mod = start(p);
  mod.events.modifiers = [{ source: 'test', target: 'service_budget', factor: 0.8, until: mod.date + 3 }];
  const r = oneMonth(mod, p);
  expect(r.events.some((e) => e.kind === 'card_raised' && String(e.detail!.instance).startsWith(`${DEFICIT_CARD}@`))).toBe(true);
  const cut = due - Math.round(due * 0.8);
  const arrears = r.events.find((e) => e.kind === 'arrears')!.detail!.amount as number;
  expect(r.state.history.obligationsPaid[0]).toBe(0);
  expect(arrears).toBe(due - cut);
  expect(r.state.history.austerity[0]).toBeCloseTo(cut / due);
  expect(r.state.history.obligationsPaid[0]! + arrears + cut).toBe(due);

  const plain = oneMonth(s0, p);
  expect(plain.state.history.austerity[0]).toBe(0);            // unpaid in full, but no actual cut
  expect(plain.events.find((e) => e.kind === 'arrears')!.detail!.amount).toBe(due);
});

it('does not double-cut: deficit austerity takes only the remaining room under the cap', () => {
  const p = withFiscal({ ...baseFiscal, austerity_max_cut: 0.3,
    start_balances: { general: 0, land: 0, debt: 0, forex_usd: 0 },
    short_loan: { ...params.fiscal.short_loan, revenue_multiple: 0 } });
  const due = baselineDue(start(p), p);
  // The deficit answer is already austerity for this turn, and general has 65,000 against 100,000 due.
  const branch = (factor?: number) => {
    const s = start(p);
    s.fiscal.balances.general = 65_000;
    s.fiscal.deficit = { turn: s.turn, option: 'austerity' };
    if (factor !== undefined) s.events.modifiers = [{ source: 'test', target: 'service_budget', factor, until: s.date + 3 }];
    const r = oneMonth(s, p);
    const arrears = (r.events.find((e) => e.kind === 'arrears')?.detail?.amount as number | undefined) ?? 0;
    return { state: r.state, arrears };
  };
  const plain = branch(), trimmed = branch(0.9), capped = branch(0.5);
  for (const b of [plain, trimmed, capped]) {
    expect(b.state.history.obligationsPaid[0]).toBe(65_000);
    expect(b.arrears).toBe(5_000);
    expect(b.state.history.austerity[0]).toBeCloseTo(p.fiscal.austerity_max_cut);
    expect(b.state.history.obligationsPaid[0]! + b.arrears + Math.floor(p.fiscal.austerity_max_cut * due)).toBe(due);
  }
  // A planned 90% cut is 10,000, leaving 20,000 of cap room; a naive second 30,000 cut would leave no arrears.
  expect(trimmed.state.history.austerity[0]).toBeCloseTo(0.3);
});

it('service_budget stops applying the month after its until month', () => {
  const p = withFiscal({ ...baseFiscal, austerity_max_cut: 0.3,
    start_balances: { general: 500_000, land: 0, debt: 0, forex_usd: 0 } });
  const s = start(p);
  s.events.modifiers = [{ source: 'test', target: 'service_budget', factor: 0.8, until: s.date }];
  const first = oneMonth(s, p).state;
  const due = first.history.obligationsDue[0]!;
  const cut = due - Math.round(due * 0.8);
  expect(first.history.austerity[0]).toBeCloseTo(cut / due);
  expect(first.date).toBe(s.date + 1);
  dropExpired(first);                                           // as the events step does before the next month
  expect(first.events.modifiers).toBeUndefined();
  const second = oneMonth(first, p).state;
  expect(second.history.obligationsDue[1]).toBe(due);
  expect(second.history.obligationsPaid[1]).toBe(due);
  expect(second.history.austerity[1]).toBe(0);
});
