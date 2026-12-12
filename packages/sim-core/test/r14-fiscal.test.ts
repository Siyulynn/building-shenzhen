import { expect, it } from 'vitest';
import { loanSchedule, loanSqueeze, tradeoffYears, type Loan, type MeasuredPlay } from '../src/index.js';
import { initial, params } from './fixtures.js';

const targets = [{ id: 'review', lightweight: false, indicators: [] }];
const p = { ...params, projects: { school: { budget: 100, work_months: 1, maint_rate_year: 0 } } };
const margin = 0.05;

function record(length = 12): MeasuredPlay {
  const final = initial(), h = final.history;
  final.fiscal.projectLoan = 'declined';
  h.months = Array.from({ length }, (_, i) => final.scenario.start + i);
  h.revenue = h.months.map(() => 10);
  h.obligationsDue = h.months.map(() => 0);
  h.austerity = h.months.map(() => 0);
  return { final, cards: [], quarterEnds: [], opportunities: [], projectMoney: h.months.map((date) => ({ date, money: 100 })) };
}

it('requires both strict thresholds and dates the earliest tied intra-quarter low', () => {
  const r = record(), start = r.final.scenario.start;
  const review = { index: 0, date: start + 11, lightweight: false, pass: true, score: p.review.pass_mark + margin,
    caught: false, items: [] };
  r.final.reviews.held.push(review);
  const check = () => tradeoffYears(r, p, margin, targets);
  expect(check().years[0]).toMatchObject({ close: false, tight: false, tradeoff: false });
  r.projectMoney[1]!.money = r.projectMoney[4]!.money = 99;
  expect(check().years[0]).toMatchObject({ tight: true, minMonth: start + 1, minMoneyForProjects: 99, tradeoff: false });
  review.score -= 0.01;
  expect(check()).toMatchObject({ everyYear: true, tradeoffStatus: 'pass' });
  r.projectMoney.splice(3, 1);
  expect(check()).toMatchObject({ everyYear: false, tradeoffStatus: 'incomplete', years: [{ missingMonths: [start + 3] }] });
  review.score = p.review.pass_mark + margin;
  expect(check()).toMatchObject({ complete: false, tradeoffStatus: 'fail' });
});

function borrowed(grace = 1, length = 12) {
  const r = record(length), taken = r.final.scenario.start;
  const loan: Loan = { id: 1, kind: 'project', principal: 20, rate: 0.1, taken, schedule: loanSchedule(20, 0.1, taken, grace, 2) };
  r.final.fiscal.projectLoan = 'taken';
  r.final.fiscal.loans.push(loan);
  r.projectMoney[0]!.money = 0; // A larger gap during grace must never win.
  return { r, loan };
}

it('counts legacy briefing repayments separately from grace, construction credit and short loans', () => {
  const { r, loan } = borrowed(), date = loan.taken + 1;
  r.final.fiscal.loans.push({ ...loan, id: 2, origin: 'line' }, { ...loan, id: 3, kind: 'short' });
  r.projectMoney[1]!.money = 97;
  r.final.history.obligationsDue[0] = 2;
  const result = loanSqueeze(r, record(), targets);
  expect(result).toMatchObject({ status: 'pass', squeezed: true, worst: { date, money: 97, moneyWithoutLoan: 100, difference: -3 } });
  expect(result.years[0]).toMatchObject({ graceInterest: 2, repayment: 23, lineService: 25, balance: 118,
    balanceWithoutLoan: 120, repaymentBalance: 20, repaymentBalanceWithoutLoan: 20, months: [{ date }, { date: date + 1 }] });
});

it('cannot substitute a lower recurring balance for lower project money', () => {
  const { r } = borrowed();
  r.final.history.obligationsDue[1] = 1;
  expect(loanSqueeze(r, record(), targets)).toMatchObject({ recurringSqueezed: true, squeezed: false, status: 'fail' });
});

it('distinguishes line-only borrowing from a briefing loan still in grace', () => {
  const { r, loan } = borrowed(12);
  expect(loanSqueeze(r, record(), targets)).toMatchObject({ took: true, status: 'incomplete', squeezed: false, worst: null });
  loan.origin = 'line';
  r.final.fiscal.projectLoan = 'declined';
  expect(loanSqueeze(r, record(), targets)).toMatchObject({ took: false, status: 'unexercised', squeezed: false });
});

it('retains observed repayment gaps but cannot pass a truncated pair', () => {
  const { r } = borrowed(1, 24);
  r.projectMoney[1]!.money = 90;
  expect(loanSqueeze(r, record(23), [...targets, ...targets])).toMatchObject({
    status: 'incomplete', squeezed: false, worst: { difference: -10 }, years: [{ year: 0 }], missingYears: [1],
  });
});
