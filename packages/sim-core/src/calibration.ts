/**
 * Measures, plausibility bands and the exit-criteria checks (phase1-slice.md §5.9, §9). Pure: the caller reads the
 * band files and the claims; a claim's value is resolved here at check time and never copied into content.
 */
import { FLAT_KINDS } from './enums.js';
import { DEFICIT_CARD, type Loan } from './fiscal.js';
import type { SliceParams } from './params.js';
import type { MeasuredPlay } from './play.js';
import type { GameState } from './state.js';
import type { TargetContent } from './systems/reviews.js';
import { formatYM, parseYM, type YM } from './ym.js';

// ---- measures ----

export const MEASURES = [
  'slice.resident_pop', 'slice.resident_pop.nonlocal', 'slice.present_pop.temporary', 'slice.employed',
  'slice.resident_pop.town', 'slice.temporary_over_settled',
  'slice.gdp_nominal.year', 'slice.gdp_nominal.trailing_4q', 'slice.exports_usd.year', 'slice.exports_usd.trailing_4q',
  'city.general.spending_over_revenue.year', 'city.general.spending_over_revenue.trailing_4q',
] as const;
export type Measure = (typeof MEASURES)[number];

const trailing = (xs: readonly number[]) => xs.slice(-12).reduce((a, x) => a + x, 0);
const last = (xs: readonly number[]) => xs[xs.length - 1] ?? 0;

/** A named read of a state (§5.9). Trailing flows sum the last 12 months the history recorded. */
export function measure(s: GameState, name: string, p: SliceParams): number {
  const h = s.history;
  switch (name as Measure) {
    case 'slice.resident_pop': return s.pops.reduce((a, g) => a + g.stayedSixMonths, 0);
    case 'slice.resident_pop.nonlocal':
      return s.pops.reduce((a, g) => a + (g.registration === 'nonlocal' ? g.stayedSixMonths : 0), 0);
    case 'slice.present_pop.temporary': return s.pops.reduce((a, g) => a + (g.registration === 'nonlocal' ? g.present : 0), 0);
    // needs-and-mood §4: townspeople and skilled families, and the temporary people beside everyone settled
    case 'slice.resident_pop.town': return s.pops.reduce((a, g) => a + ((FLAT_KINDS as readonly string[]).includes(g.kind) ? g.stayedSixMonths : 0), 0);
    case 'slice.temporary_over_settled': {
      const settled = s.pops.reduce((a, g) => a + (g.registration === 'local' ? g.stayedSixMonths : 0), 0);
      return settled > 0 ? s.pops.reduce((a, g) => a + (g.registration === 'nonlocal' ? g.present : 0), 0) / settled : 0;
    }
    case 'slice.employed': return Object.values(h.employed).reduce((a, xs) => a + last(xs), 0);
    case 'slice.gdp_nominal.year': case 'slice.gdp_nominal.trailing_4q': return trailing(h.gdp);
    case 'slice.exports_usd.year': case 'slice.exports_usd.trailing_4q': return trailing(h.exports) / p.fiscal.forex.yuan_per_usd;
    case 'city.general.spending_over_revenue.year': case 'city.general.spending_over_revenue.trailing_4q': {
      const rev = trailing(h.revenue);
      return rev > 0 ? (trailing(h.obligationsPaid) + trailing(h.projectSpend)) / rev : 0;
    }
    default: throw new Error(`no measure ${name}`);
  }
}

// ---- band records (content/slice/snapshot_1980q2.yaml, checkpoint_1983q4.yaml) ----

interface Ratio { numerator: string; denominator: string }
export interface BandRecord {
  id: string; measure?: string; applies_as?: string; bound?: string; tolerance?: [number, number];
  ratio?: Ratio; from?: Ratio; to?: Ratio; growth?: { from: string; to: string }; growth_from?: string;
  check?: string; range?: [number, number]; factor?: number; margin?: number; growth_band?: [number, number];
  kind?: string; at_end_of?: string;
}
export interface ClaimInfo { value?: unknown; status: string }
export type Claims = ReadonlyMap<string, ClaimInfo>;

export const DESIGN_CHECKS = ['residents_multiply', 'exports_outgrow_gdp', 'village_outgrows_dormitories', 'deficit_before_visit',
  'readiness_moves_wave', 'stall_after_credit'] as const;
export type DesignCheck = (typeof DESIGN_CHECKS)[number];

export interface BandResult {
  id: string; kind: string; measure?: string;
  /** pass or fail; 'cross_run' when only a set of runs can decide it; 'not_checkable' with a note */
  result: 'pass' | 'fail' | 'cross_run' | 'not_checkable';
  value?: number;                        // the measure, or the multiple for a growth band
  range?: [number, number];              // the band the value must lie in (an upper bound has lo = -Infinity)
  base?: number;                         // a growth band's value at the base checkpoint
  note?: string;
  claims: { id: string; status: string; unverified: boolean }[];
}

const MEASURED_KINDS = ['upper_bound', 'ratio_band', 'between_ratios', 'growth', 'upper_bound_and_growth'];
/** A band record of a measured kind or a design band; facts, notes and checkpoint records are not bands. */
export const isBand = (r: BandRecord) =>
  r.id.startsWith('band.') && ((!!r.measure && MEASURED_KINDS.includes(r.applies_as ?? '')) || r.applies_as === 'design_band');

/** The months from the scenario's start to the end of the quarter a band id names (band.<year>q<n>.…). */
export function bandMonths(id: string, start: YM): number {
  const m = /^band\.(\d{4})q([1-4])\./.exec(id);
  if (!m) throw new Error(`${id}: a band id names its quarter (band.<year>q<n>.…)`);
  return parseYM(`${m[1]}-${String(3 * Number(m[2])).padStart(2, '0')}`) + 1 - start;
}

/** The value of a numeric claim; throws when the claim is missing or has no number. */
export function claimValue(claims: Claims, id: string): number {
  const v = claims.get(id)?.value;
  if (typeof v !== 'number' || !Number.isFinite(v)) throw new Error(`claim ${id} has no numeric value`);
  return v;
}

const claimIds = (r: BandRecord): string[] => {
  const ids = [r.bound, r.growth_from, r.ratio?.numerator, r.ratio?.denominator, r.from?.numerator, r.from?.denominator,
    r.to?.numerator, r.to?.denominator, r.growth?.from, r.growth?.to];
  return [...new Set(ids.filter((x): x is string => !!x))];
};

/** What a check reads: the state after `months` months, if the run got that far, and the run's other facts. */
export interface CheckRun {
  at(months: number): GameState | undefined;
  final: GameState;
  params: SliceParams;
}

const within = (v: number, [lo, hi]: [number, number]) => v >= lo && v <= hi;
const res = (ok: boolean): 'pass' | 'fail' => (ok ? 'pass' : 'fail');

/** Village rental floor and workers' dormitories, completed, in m². */
export function housingFloor(s: GameState): { village: number; dormitory: number } {
  let village = 0, dormitory = 0;
  for (const b of s.blocks) for (const c of b.cohorts) {
    if (c.stage !== 'completed') continue;
    if (c.archetype === 'village_rental') village += c.m2;
    else if (c.archetype === 'dormitory') dormitory += c.m2;
  }
  return { village, dormitory };
}

function designBand(r: BandRecord, run: CheckRun, base: GameState | undefined, end: GameState): Omit<BandResult, 'claims' | 'id' | 'kind'> {
  const p = run.params;
  const check = r.check as DesignCheck;
  if (check === 'stall_after_credit') {
    return { result: 'not_checkable', note: 'tick step 1 has no credit series in the slice, so no credit tightening occurs' };
  }
  if (check === 'readiness_moves_wave') {
    return { result: 'cross_run', ...(end.sez.readiness !== undefined ? { value: end.sez.readiness } : {}),
      note: `readiness at the opening ${end.sez.readiness?.toFixed(3) ?? 'n/a'}, first-wave cards ${end.sez.waveCards ?? 'n/a'}` };
  }
  if (check === 'deficit_before_visit') {
    const h = end.history;
    const m = h.months.findIndex((_, i) => h.revenue[i]! < h.obligationsDue[i]!);
    return { result: res(m >= 0), note: m >= 0 ? `first in ${formatYM(h.months[m]!)}` : 'no month with revenue below obligations due' };
  }
  if (!base) return { result: 'fail', note: 'the run did not reach the base checkpoint' };
  if (check === 'residents_multiply') {
    if (!r.range) throw new Error(`${r.id}: residents_multiply needs a range`);
    const b = measure(base, 'slice.resident_pop', p), v = b > 0 ? measure(end, 'slice.resident_pop', p) / b : 0;
    return { result: res(within(v, r.range)), value: v, range: r.range, base: b };
  }
  if (check === 'exports_outgrow_gdp') {
    if (r.factor === undefined) throw new Error(`${r.id}: exports_outgrow_gdp needs a factor`);
    const share = (s: GameState) => { const g = trailing(s.history.gdp); return g > 0 ? trailing(s.history.exports) / g : 0; };
    const s0 = share(base), s1 = share(end);
    return { result: res(s0 === 0 ? s1 > 0 : s1 >= r.factor * s0), value: s0 > 0 ? s1 / s0 : (s1 > 0 ? Infinity : 0),
      range: [r.factor, Infinity], note: `exports ÷ GDP ${s0.toFixed(4)} → ${s1.toFixed(4)}` };
  }
  if (check === 'village_outgrows_dormitories') {
    const a = housingFloor(base), b = housingFloor(end);
    const dv = b.village - a.village, dd = b.dormitory - a.dormitory;
    return { result: res(dv > dd && dv > 0), value: dv, note: `village rental +${dv} m², dormitories +${dd} m²` };
  }
  throw new Error(`${r.id}: unknown design check ${r.check}`);
}

/**
 * Check bands against a run (§5.9). `base` is the growth bands' base checkpoint (end of the first year); a growth
 * band's `growth_band` is its own, else `growthBand`. A claim below verified is tagged unverified.
 */
export function checkBands(records: readonly BandRecord[], claims: Claims, run: CheckRun,
  opts: { start: YM; baseMonths: number; growthBand?: [number, number] }): BandResult[] {
  const out: BandResult[] = [];
  const base = run.at(opts.baseMonths);
  for (const r of records.filter(isBand)) {
    const tags = claimIds(r).map((id) => {
      const c = claims.get(id);
      if (!c) throw new Error(`${r.id}: no claim ${id}`);
      return { id, status: c.status, unverified: c.status !== 'verified' };
    });
    const kind = r.applies_as!;
    const months = bandMonths(r.id, opts.start);
    const s = run.at(months);
    if (kind === 'design_band') {
      out.push({ id: r.id, kind, ...designBand(r, run, base, s ?? run.final), claims: tags });
      continue;
    }
    if (!s) { out.push({ id: r.id, kind, measure: r.measure!, result: 'fail', note: `the run ended before month ${months}`, claims: tags }); continue; }
    const v = measure(s, r.measure!, run.params);
    const gb = r.growth_band ?? opts.growthBand;
    // a growth band: the value's multiple over the base checkpoint, against the claims' multiple × the growth band
    const growthOf = (from: string, to: string): { ok: boolean; fields: Pick<BandResult, 'value' | 'range' | 'base'> } => {
      if (!gb) throw new Error(`${r.id}: a growth band needs a growth_band`);
      const mult = claimValue(claims, to) / claimValue(claims, from);
      const range: [number, number] = [mult * gb[0], mult * gb[1]];
      if (!base) return { ok: false, fields: { range } };
      const b = measure(base, r.measure!, run.params);
      const value = b > 0 ? v / b : 0;
      return { ok: within(value, range), fields: { value, range, base: b } };
    };
    const row = { id: r.id, kind, measure: r.measure!, claims: tags };
    if (kind === 'upper_bound') {
      const hi = claimValue(claims, r.bound!);
      out.push({ ...row, result: res(v <= hi), value: v, range: [-Infinity, hi] });
    } else if (kind === 'ratio_band' || kind === 'between_ratios') {
      if (!r.tolerance) throw new Error(`${r.id}: ${kind} needs a tolerance`);
      const q = (x: Ratio) => claimValue(claims, x.numerator) / claimValue(claims, x.denominator);
      const [a, b] = kind === 'ratio_band' ? [q(r.ratio!), q(r.ratio!)] : [q(r.from!), q(r.to!)];
      const range: [number, number] = [Math.min(a, b) * r.tolerance[0], Math.max(a, b) * r.tolerance[1]];
      out.push({ ...row, result: res(within(v, range)), value: v, range });
    } else if (kind === 'growth') {
      const g = growthOf(r.growth!.from, r.growth!.to);
      out.push({ ...row, result: res(g.ok), ...g.fields });
    } else {
      const hi = claimValue(claims, r.bound!);
      const g = growthOf(r.growth_from!, r.bound!);
      out.push({ ...row, result: res(v <= hi && g.ok), ...g.fields,
        note: `level ${Math.round(v)} against the bound ${hi}${v <= hi ? '' : ' (above it)'}` });
    }
  }
  return out;
}

// ---- the exit-criteria helpers (§5.9's table) ----

type FiscalStatus = 'pass' | 'fail' | 'incomplete';
export interface TradeoffYear {
  review: number; target: string; date: YM; score: number | null; pass: boolean | null; close: boolean | null;
  deficitCards: number; austerityMonths: number; arrearsCreated: number;
  minMoneyForProjects: number | null; minMonth: YM | null; missingMonths: YM[];
  tight: boolean | null; tradeoff: boolean | null; complete: boolean;
}
export interface TradeoffResult {
  years: TradeoffYear[]; everyYear: boolean; complete: boolean; tradeoffStatus: FiscalStatus;
  passMark: number; margin: number; cheapest: number | null;
}

/** Join on the month, rejecting duplicate observations as well as gaps. */
function fiscalMonths(rec: MeasuredPlay) {
  const h = rec.final.history;
  const money = new Map<YM, number>();
  for (const m of rec.projectMoney) money.set(m.date, money.has(m.date) ? NaN : m.money);
  const months = new Map<YM, { money: number; balance: number; austerity: number }>();
  h.months.forEach((date, i) => {
    months.set(date, { money: months.has(date) ? NaN : money.get(date) ?? NaN,
      balance: h.revenue[i]! - h.obligationsDue[i]!, austerity: h.austerity[i]! });
  });
  return months;
}
const yearDates = (start: YM, year: number) => Array.from({ length: 12 }, (_, i) => start + 12 * year + i);

/** Criterion 2 (§5.9). A known miss survives missing data, but a pass needs both predicates and full coverage. */
export function tradeoffYears(rec: MeasuredPlay, p: SliceParams, margin: number, targets: TargetContent): TradeoffResult {
  const { final, cards } = rec, months = fiscalMonths(rec), passMark = p.review.pass_mark;
  const budgets = Object.values(p.projects).map((x) => x.budget).filter((x): x is number => Number.isFinite(x));
  const cheapest = budgets.length ? Math.min(...budgets) : null;
  const years: TradeoffYear[] = [];
  targets.forEach((target, review) => {
    if (target.lightweight) return;
    const dates = yearDates(final.scenario.start, review), date = dates[11]!;
    const matches = final.reviews.held.filter((r) => r.index === review && r.date === date && !r.lightweight);
    const r = matches.length === 1 ? matches[0] : undefined;
    const close = r && Number.isFinite(r.score) ? !r.pass || r.score < passMark + margin : null;
    const deficitCards = cards.filter((c) => c.card === DEFICIT_CARD && dates.includes(c.raisedAt)).length;
    const arrearsCreated = final.fiscal.obligations.filter((o) => o.kind === 'arrears' && dates.includes(o.from)).length;
    const austerityMonths = dates.filter((t) => (months.get(t)?.austerity ?? 0) > 0).length;
    const missingMonths = dates.filter((t) => !Number.isFinite(months.get(t)?.money) || !Number.isFinite(months.get(t)?.austerity));
    const minMonth = missingMonths.length ? null : dates.reduce((a, b) => months.get(a)!.money <= months.get(b)!.money ? a : b);
    const minMoneyForProjects = minMonth === null ? null : months.get(minMonth)!.money;
    const tight = deficitCards || austerityMonths || arrearsCreated ? true
      : minMoneyForProjects === null || cheapest === null ? null : minMoneyForProjects < cheapest;
    const complete = close !== null && !missingMonths.length && cheapest !== null && Number.isFinite(passMark + margin);
    const tradeoff = close === false || tight === false ? false : complete ? true : null;
    years.push({ review, target: target.id, date, score: r?.score ?? null, pass: r?.pass ?? null, close,
      deficitCards, austerityMonths, arrearsCreated, minMoneyForProjects, minMonth, missingMonths, tight, tradeoff, complete });
  });
  const complete = years.length > 0 && years.every((y) => y.complete);
  const status = years.some((y) => y.tradeoff === false) ? 'fail' : complete ? 'pass' : 'incomplete';
  return { years, everyYear: status === 'pass', complete, tradeoffStatus: status, passMark, margin, cheapest };
}

export interface LoanMonth { date: YM; money: number; moneyWithoutLoan: number; difference: number }
export interface LoanYear {
  year: number; date: YM; graceInterest: number; repayment: number; lineService: number; lineServiceWithoutLoan: number;
  balance: number; balanceWithoutLoan: number; months: LoanMonth[];
  repaymentBalance: number; repaymentBalanceWithoutLoan: number; recurringSqueezed: boolean;
}
export interface LoanResult {
  took: boolean; years: LoanYear[]; missingYears: number[]; complete: boolean; status: FiscalStatus | 'unexercised';
  worst: LoanMonth | null; squeezed: boolean; recurringSqueezed: boolean;
}

/** Scheduled project payments only. An absent origin denotes the original briefing loan. */
function projectService(loans: readonly Loan[], dates: YM[]) {
  let graceInterest = 0, repayment = 0, lineService = 0;
  const repaymentDates = new Set<YM>();
  for (const loan of loans) {
    if (loan.kind !== 'project') continue;
    const first = loan.schedule.find((e) => e.principal > 0)?.date ?? Infinity;
    for (const e of loan.schedule) {
      if (!dates.includes(e.date)) continue;
      if (loan.origin === 'line') lineService += e.principal + e.interest;
      else if (e.date < first) graceInterest += e.interest;
      else if (e.principal + e.interest > 0) {
        repayment += e.principal + e.interest;
        repaymentDates.add(e.date);
      }
    }
  }
  return { graceInterest, repayment, lineService, repaymentDates };
}

/** Criterion 2 (§5.9). Compare only complete paired years. Recurring pressure is not a project-money squeeze. */
export function loanSqueeze(rec: MeasuredPlay, without: MeasuredPlay, targets: TargetContent): LoanResult {
  const a = fiscalMonths(rec), b = fiscalMonths(without);
  const briefing = (l: Loan) => l.kind === 'project' && l.origin !== 'line';
  const took = rec.final.fiscal.projectLoan === 'taken' && rec.final.fiscal.loans.some(briefing);
  const declined = without.final.fiscal.projectLoan === 'declined' && !without.final.fiscal.loans.some(briefing);
  const years: LoanYear[] = [], missingYears: number[] = [];
  const valid = (run: typeof a, date: YM) => Number.isFinite(run.get(date)?.money) && Number.isFinite(run.get(date)?.balance);
  const sum = (run: typeof a, dates: YM[]) => dates.reduce((total, date) => total + run.get(date)!.balance, 0);
  for (let year = 0; year < targets.length; year++) {
    const dates = yearDates(rec.final.scenario.start, year);
    if (!dates.every((date) => valid(a, date) && valid(b, date))) {
      missingYears.push(year);
      continue;
    }
    const { graceInterest, repayment, lineService, repaymentDates } = projectService(rec.final.fiscal.loans, dates);
    const lineServiceWithoutLoan = projectService(without.final.fiscal.loans, dates).lineService;
    const eligible = dates.filter((date) => repaymentDates.has(date));
    const months = eligible.map((date) => {
      const money = a.get(date)!.money, moneyWithoutLoan = b.get(date)!.money;
      return { date, money, moneyWithoutLoan, difference: money - moneyWithoutLoan };
    });
    const repaymentBalance = sum(a, eligible), repaymentBalanceWithoutLoan = sum(b, eligible);
    years.push({ year, date: dates[11]!, graceInterest, repayment, lineService, lineServiceWithoutLoan,
      balance: sum(a, dates), balanceWithoutLoan: sum(b, dates), months, repaymentBalance, repaymentBalanceWithoutLoan,
      recurringSqueezed: repaymentBalance < repaymentBalanceWithoutLoan });
  }
  const worst = years.flatMap((y) => y.months).reduce<LoanMonth | null>((w, m) =>
    !w || m.difference < w.difference ? m : w, null);
  const complete = years.length > 0 && !missingYears.length && declined && worst !== null;
  const status = !took ? 'unexercised' : !complete ? 'incomplete' : res(worst.difference < 0);
  return { took, years, missingYears, complete, status, worst, squeezed: status === 'pass',
    recurringSqueezed: years.some((y) => y.recurringSqueezed) };
}
