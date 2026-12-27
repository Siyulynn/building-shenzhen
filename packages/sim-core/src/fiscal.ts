/**
 * The slice's fiscal state, content, ledger helpers, project and team actions, and views (phase1-slice.md §5.6;
 * fiscal-and-macro §3, §6, §7, §11). The tick steps that use them are systems/finance.ts and systems/construction.ts.
 */
import { buildableNow } from './fill.js';
import { OWNERSHIPS, type Ownership } from './enums.js';
import type { Buildable } from './investors.js';
import { netLand, sumLand } from './land.js';
import { modifierFactor } from './modifiers.js';
import type { ProjectParams, SliceParams, WorksParams } from './params.js';
import { largestRemainder } from './round.js';
import { upgradableM2 } from './systems/common.js';
import type { CellRuns, GameState, LocalizedString, PlayerAction } from './state.js';
import { parseYM, type YM } from './ym.js';
import { cellsOfRuns, runsOfCells } from './zones.js';

import { buyPower } from './power.js';

export const ACCOUNTS = ['general', 'land', 'debt', 'forex'] as const;
export type AccountId = (typeof ACCOUNTS)[number];          // forex is a quota to buy, in USD; never added to yuan
export type TxType = 'tax' | 'grant' | 'land_fee' | 'obligation' | 'project' | 'loan' | 'retention' | 'import'
  | 'customs'                                             // R10c (§5.13)
  | 'land_sale'                                           // zoning-and-redevelopment §3.4
  | 'fare';                                               // traffic-and-logistics §8: bus fares
export interface LedgerEntry { date: YM; type: TxType; account: AccountId; amount: number; ref: string }
export type ObligationKind = 'payroll' | 'service' | 'maintenance' | 'transfer' | 'arrears'
  | 'compensation';                          // R8a (phase1-slice §5.5): one-off land compensation
export interface Obligation {
  id: number; kind: ObligationKind; perMonth: number; index: 'none' | 'wages' | 'prices'; baseWage?: number;   // baseWage: the state wage, or cityPrices, it was set at;
  from: YM; until?: YM; createdBy: string;
}
export interface Loan {
  id: number; kind: 'project' | 'short'; principal: number; rate: number;
  schedule: { date: YM; principal: number; interest: number }[]; taken: YM;
  /** R11a (§5.14): which project source a loan is. Absent on older saves: the briefing loan. */
  origin?: 'briefing' | 'line';
  /** R22 (§5.6): principal repaid early, outside the schedule. Absent = none. */
  prepaid?: number;
}
export const PROJECT_KINDS = ['road', 'water_main', 'power_line', 'site_preparation', 'school', 'village_upgrade', 'village_clearance', 'crossing'] as const;
export type ProjectKind = (typeof PROJECT_KINDS)[number];
/** The projects that act on an area's village floor, priced per m²; an area has one at a time. */
export const VILLAGE_PROJECTS: readonly ProjectKind[] = ['village_upgrade', 'village_clearance'];
export const PRIORITIES = ['high', 'normal', 'low'] as const;
export type Priority = (typeof PRIORITIES)[number];
export interface Project {
  id: number; template: string; kind: ProjectKind;
  area: number; zone?: number; cells?: CellRuns;
  m2?: number;                               // R22 (§5.6): the village floor an upgrade brings up to code, or a clearance pulls down
  people?: number; moved?: number;           // village-choice §3: the tenants a done clearance left without a room, and those found another first
  budget: number; spent: number;
  crew: number; workTotal: number; workDone: number; crewBank: number;
  priority: Priority; contract?: number;
  committed: YM; completed?: YM;
  stage: 'committed' | 'building' | 'stalled' | 'done' | 'cancelled';
  waiting?: 'capacity' | 'finance' | 'mobilization' | 'frozen' | 'rooms';   // frozen: a fall from grace (§5.8); rooms: its tenants have nowhere to go yet
  cofinanced?: true;                         // M5b (§5.8): paid by an investor; budget 0
}
export type TeamMode = 'pool' | 'dedicated';
export interface TeamContract { id: number; team: string; mode: TeamMode; project?: number; crew: number; signed: YM; starts: YM; ends?: YM }
export const DEFICIT_OPTIONS = ['borrow_short', 'use_land_money', 'austerity'] as const;   // the headless default first
export type DeficitOption = (typeof DEFICIT_OPTIONS)[number];
export interface FiscalState {
  regime: string;
  balances: Record<AccountId, number>;
  ledger: LedgerEntry[];
  obligations: Obligation[];
  loans: Loan[];
  projects: Project[];
  contracts: TeamContract[];
  nextId: { obligation: number; loan: number; project: number; contract: number };
  projectLoan: 'not_offered' | 'offered' | 'declined' | 'taken';
  loanWanted: boolean;                       // a commit left money for projects below zero: offer the loan
  deficit?: { turn: number; option?: DeficitOption };
  austerity: number;
  frozenUntil?: YM;                          // M5b (§5.8): city projects get no work until this month, inclusive
}

export const DEFICIT_CARD = 'fiscal.deficit';
export const LOAN_CARD = 'fiscal.project_loan';

// ---- content ----

export interface Regime {
  id: string; name: LocalizedString;
  tax: { value_added_rate: Record<Ownership, number>; local_share: number };
  landFee: { from: YM; perM2Year: number }[];
  landForRecurring: 'sanctioned' | 'grey' | 'forbidden';
  /** R11a (§5.14): the state bank's construction credit, by dated entry; the first entry opens the line. */
  credit: { from: YM; limitRevenueMultiple: number; bankLoanShareMax: number; rateMonth: number; graceMonths: number; termMonths: number }[];
  grantSchedule: { from: YM; factor: number }[];
  /** Optional dated retention share on customs duties; absent falls back to params.trade.customs.local_share. */
  customsLocalShare?: { from: YM; share: number }[];
  officeSanitationFrom?: YM;
  /** Optional dated multiplier on municipal baseline obligations as city service scope expands; absent = 1. */
  baselineScale?: { from: YM; factor: number }[];
  /** Optional dated per-pupil municipal education baseline (yuan/pupil/month at opening prices); absent = 0. */
  schoolPerPupil?: { from: YM; perPupilMonth: number }[];
}
export interface ProjectTemplate { id: string; name: LocalizedString; kind: ProjectKind; target: 'area' | 'zone'; area?: number }   // area: a crossing's only place
/** eventOnly: contracted only by an event (§5.8), never by the player's contract_team. */
export interface TeamTemplate { id: string; name: LocalizedString; modes: TeamMode[]; eventOnly?: true }
/** content/slice/fiscal_regimes.yaml, projects.yaml and teams.yaml, compiled. Content, never state. */
export interface FiscalContent { regimes: Regime[]; projects: ProjectTemplate[]; teams: TeamTemplate[] }

const nameOf = (r: Record<string, any>, id: string): LocalizedString => {
  if (typeof r.name?.zh !== 'string' || typeof r.name?.en !== 'string') throw new Error(`${id}: name needs zh and en`);
  return { zh: r.name.zh, en: r.name.en };
};
const list = (raw: unknown, what: string): Record<string, any>[] => {
  if (!Array.isArray(raw)) throw new Error(`${what}: expected a list`);
  const seen = new Set<string>();
  for (const [i, r] of raw.entries()) {
    if (typeof r?.id !== 'string' || !r.id) throw new Error(`${what}[${i}]: id is missing`);
    if (seen.has(r.id)) throw new Error(`${what}: duplicate id ${r.id}`);
    seen.add(r.id);
  }
  return raw as Record<string, any>[];
};
/** Dated entries, sorted, the first from no later than the start. */
function dated<T>(raw: unknown, id: string, what: string, f: (e: Record<string, any>) => T): (T & { from: YM })[] {
  if (!Array.isArray(raw)) throw new Error(`${id}: ${what} must be a list`);
  const out = raw.map((e: Record<string, any>) => ({ ...f(e), from: parseYM(String(e.from)) }));
  for (let i = 1; i < out.length; i++) if (out[i]!.from <= out[i - 1]!.from) throw new Error(`${id}: ${what} must be in date order`);
  return out;
}

/** Validate the three M4 content files against each other and the params (§5.6). */
export function compileFiscal(raw: { regimes: unknown; projects: unknown; teams: unknown }, p: SliceParams): FiscalContent {
  const regimes = list(raw.regimes, 'fiscal_regimes').map((r): Regime => {
    if (typeof r.tax !== 'object' || r.tax === null) throw new Error(`${r.id}: tax is missing`);
    const rates = r.tax.value_added_rate ?? {};
    for (const o of OWNERSHIPS) if (!(rates[o] >= 0 && rates[o] <= 1)) throw new Error(`${r.id}: tax.value_added_rate.${o} must be in [0, 1]`);
    if (!(r.tax.local_share >= 0 && r.tax.local_share <= 1)) throw new Error(`${r.id}: tax.local_share must be in [0, 1]`);
    if (!['sanctioned', 'grey', 'forbidden'].includes(r.land_for_recurring)) throw new Error(`${r.id}: land_for_recurring is unknown`);
    const grantSchedule = dated(r.grant_schedule, r.id, 'grant_schedule', (e) => {
      if (!(e.factor >= 0)) throw new Error(`${r.id}: a grant factor must be >= 0`);
      return { factor: e.factor as number };
    });
    if (!grantSchedule.length) throw new Error(`${r.id}: grant_schedule is empty`);
    const landFee = dated(r.land_fee, r.id, 'land_fee', (e) => {
      if (!(e.per_m2_year >= 0)) throw new Error(`${r.id}: land_fee per_m2_year must be >= 0`);
      return { perM2Year: e.per_m2_year as number };
    });
    const credit = dated(r.construction_credit, r.id, 'construction_credit', (e) => {
      if (!(e.limit_revenue_multiple >= 0)) throw new Error(`${r.id}: construction_credit limit_revenue_multiple must be >= 0`);
      if (!(e.bank_loan_share_max >= 0 && e.bank_loan_share_max <= 1)) throw new Error(`${r.id}: construction_credit bank_loan_share_max must be in [0, 1]`);
      if (!(e.rate_month >= 0)) throw new Error(`${r.id}: construction_credit rate_month must be >= 0`);
      if (!Number.isInteger(e.grace_months) || e.grace_months < 0) throw new Error(`${r.id}: construction_credit grace_months must be a whole number >= 0`);
      if (!Number.isInteger(e.term_months) || e.term_months < 1) throw new Error(`${r.id}: construction_credit term_months must be a positive whole number`);
      return { limitRevenueMultiple: e.limit_revenue_multiple as number, bankLoanShareMax: e.bank_loan_share_max as number,
        rateMonth: e.rate_month as number, graceMonths: e.grace_months as number, termMonths: e.term_months as number };
    });
    const customsLocalShare = r.customs_local_share !== undefined
      ? dated(r.customs_local_share, r.id, 'customs_local_share', (e) => {
          if (!(e.share >= 0 && e.share <= 1)) throw new Error(`${r.id}: customs_local_share share must be in [0, 1]`);
          return { share: e.share as number };
        })
      : undefined;
    const baselineScale = r.baseline_scale !== undefined
      ? dated(r.baseline_scale, r.id, 'baseline_scale', (e) => {
          if (!(e.factor > 0)) throw new Error(`${r.id}: baseline_scale factor must be > 0`);
          return { factor: e.factor as number };
        })
      : undefined;
    const schoolPerPupil = r.school_per_pupil !== undefined
      ? dated(r.school_per_pupil, r.id, 'school_per_pupil', (e) => {
          if (!(e.per_pupil_month >= 0)) throw new Error(`${r.id}: school_per_pupil per_pupil_month must be >= 0`);
          return { perPupilMonth: e.per_pupil_month as number };
        })
      : undefined;
    return { id: r.id, name: nameOf(r, r.id), tax: { value_added_rate: { ...rates }, local_share: r.tax.local_share },
      landFee, landForRecurring: r.land_for_recurring, credit, grantSchedule,
      ...(customsLocalShare ? { customsLocalShare } : {}),
      ...(r.office_sanitation_from !== undefined ? { officeSanitationFrom: parseYM(String(r.office_sanitation_from)) } : {}),
      ...(baselineScale ? { baselineScale } : {}),
      ...(schoolPerPupil ? { schoolPerPupil } : {}) };
  });
  if (!regimes.some((r) => r.id === p.fiscal.start_regime)) throw new Error(`params: fiscal.start_regime ${p.fiscal.start_regime} is not a regime`);
  const projects = list(raw.projects, 'projects').map((r): ProjectTemplate => {
    if (!(PROJECT_KINDS as readonly string[]).includes(r.kind)) throw new Error(`${r.id}: unknown kind ${r.kind}`);
    const target = r.kind === 'site_preparation' ? 'zone' : 'area';
    if (r.target !== target) throw new Error(`${r.id}: a ${r.kind} project targets a ${target}`);
    const pp = p.projects[r.id];
    if (!pp) throw new Error(`${r.id}: params.projects has no entry for it`);
    if ((r.kind === 'site_preparation') !== (pp.budget_per_cell !== undefined)) {
      throw new Error(`${r.id}: site preparation is priced per cell, every other project by budget`);
    }
    if (VILLAGE_PROJECTS.includes(r.kind) !== (pp.budget_per_m2 !== undefined)) throw new Error(`${r.id}: only a village project is priced per m²`);
    if ((r.kind === 'crossing') !== (pp.gate !== undefined)) throw new Error(`${r.id}: a crossing project, and only that, widens a gateway`);
    if ((r.kind === 'crossing') !== Number.isInteger(r.area)) throw new Error(`${r.id}: a crossing project, and only that, names its area`);
    if ((r.kind === 'village_clearance') !== (pp.no_build_months !== undefined)) throw new Error(`${r.id}: a village clearance, and only that, sets no_build_months`);
    return { id: r.id, name: nameOf(r, r.id), kind: r.kind, target, ...(r.kind === 'crossing' ? { area: r.area } : {}) };
  });
  const teams = list(raw.teams, 'teams').map((r): TeamTemplate => {
    const modes = Array.isArray(r.modes) ? r.modes : [];
    if (!modes.length || modes.some((m: string) => m !== 'pool' && m !== 'dedicated')) throw new Error(`${r.id}: modes must be pool and/or dedicated`);
    if (!p.teams[r.id]) throw new Error(`${r.id}: params.teams has no entry for it`);
    if (r.event_only !== undefined && typeof r.event_only !== 'boolean') throw new Error(`${r.id}: event_only must be true or false`);
    return { id: r.id, name: nameOf(r, r.id), modes: [...modes], ...(r.event_only ? { eventOnly: true as const } : {}) };
  });
  return { regimes, projects, teams };
}

// ---- state ----

export function initialFiscal(p: SliceParams): FiscalState {
  const b = p.fiscal.start_balances;
  return {
    regime: p.fiscal.start_regime,
    balances: { general: b.general, land: b.land, debt: b.debt, forex: b.forex_usd },
    ledger: [], obligations: [], loans: [], projects: [], contracts: [],
    nextId: { obligation: 1, loan: 1, project: 1, contract: 1 },
    projectLoan: 'not_offered', loanWanted: false, austerity: 0,
  };
}

/** A copy step() may change. Ledger entries and loan schedules are never changed after they are written: shared. */
export function cloneFiscal(f: FiscalState): FiscalState {
  return {
    ...f,
    balances: { ...f.balances },
    ledger: [...f.ledger],
    obligations: f.obligations.map((o) => ({ ...o })),
    loans: f.loans.map((l) => ({ ...l })),
    projects: f.projects.map((x) => ({ ...x, ...(x.cells ? { cells: x.cells.map((r) => [...r] as CellRuns[number]) } : {}) })),
    contracts: f.contracts.map((c) => ({ ...c })),
    nextId: { ...f.nextId },
    ...(f.deficit ? { deficit: { ...f.deficit } } : {}),
  };
}

// ---- the ledger ----

/** Write one entry, rounded once to a whole yuan (USD for forex), and move the balance. Zero amounts write nothing. */
export function post(s: GameState, type: TxType, account: AccountId, amount: number, ref: string): number {
  const a = Math.round(amount);
  if (a === 0) return 0;
  s.fiscal.balances[account] += a;
  s.fiscal.ledger.push({ date: s.date, type, account, amount: a, ref });
  return a;
}

export function regimeOf(s: GameState, fc: FiscalContent): Regime {
  const r = fc.regimes.find((x) => x.id === s.fiscal.regime);
  if (!r) throw new Error(`no fiscal regime ${s.fiscal.regime}`);
  return r;
}
/** The value of a dated schedule in month t: the last entry from no later than t (0 before the first). */
export function scheduleAt<T extends { from: YM }>(sched: readonly T[], t: YM, get: (e: T) => number): number {
  let v = 0;
  for (const e of sched) if (e.from <= t) v = get(e);
  return v;
}
export const grantFactor = (r: Regime, t: YM) => scheduleAt(r.grantSchedule, t, (e) => e.factor);
export const landFeeRate = (r: Regime, t: YM) => scheduleAt(r.landFee, t, (e) => e.perM2Year);
export const customsLocalShare = (r: Regime, t: YM, fallback: number) =>
  r.customsLocalShare?.length ? scheduleAt(r.customsLocalShare, t, (e) => e.share) : fallback;
export const baselineScaleAt = (r: Regime | undefined, t: YM) =>
  r?.baselineScale?.length ? scheduleAt(r.baselineScale, t, (e) => e.factor) : 1;
export const schoolPerPupilAt = (r: Regime | undefined, t: YM) =>
  r?.schoolPerPupil?.length ? scheduleAt(r.schoolPerPupil, t, (e) => e.perPupilMonth) : 0;
/** R11a (§5.14): the construction-credit entry in force in month t, or undefined before the line opens. */
export function creditAt(r: Regime, t: YM) {
  let v: Regime['credit'][number] | undefined;
  for (const e of r.credit) if (e.from <= t) v = e;
  return v;
}

export const isLive = (o: Obligation, t: YM) => o.from <= t && (o.until === undefined || t <= o.until);
/**
 * chapters.md §4: what running services and upkeep cost, times the opening's: it follows what a job turns out, as the
 * baselines do, and so pay.
 */
export const cityPrices = (s: GameState): number => s.labour.jobValue ?? 1;
/** chapters.md §4: what building costs, times the opening's: the dated years, each spread evenly over twelve months. */
export function buildPrices(s: GameState, w: WorksParams | undefined): number {
  let k = 1;
  for (const y of w?.build_years ?? []) k *= Math.pow(y.building, Math.max(0, Math.min(12, s.date - y.from)) / 12);
  return k;
}
export const cityFlatCostPerM2 = (s: GameState, p: SliceParams) =>
  p.construction.cost_per_m2.state_flats * buildPrices(s, p.works);

/** public-servants.md §7: the pay the player's staffing sets: every building and park the city ordered, not its buses or the opening schools. */
export const isServicePay = (o: Obligation): boolean => o.kind === 'payroll' && /^(works|project)\./.test(o.createdBy);
export function obligationDue(o: Obligation, s: GameState): number {
  const staff = s.policy.staffing;
  if (staff !== undefined && isServicePay(o)) return Math.round(fullDue(o, s) * staff);
  return fullDue(o, s);
}
/** What a bill comes to with the usual number of staff. */
export function fullDue(o: Obligation, s: GameState): number {
  if (o.index === 'prices' && o.baseWage) return Math.round(o.perMonth * cityPrices(s) / o.baseWage);
  if (o.index === 'wages' && o.baseWage) return Math.round(o.perMonth * s.labour.wage.state / o.baseWage);
  return o.perMonth;
}
export function addObligation(s: GameState, o: Omit<Obligation, 'id'>): Obligation {
  const rec: Obligation = { id: s.fiscal.nextId.obligation++, ...o, perMonth: Math.round(o.perMonth) };
  s.fiscal.obligations.push(rec);
  return rec;
}
export const debtServiceAt = (l: Loan, t: YM) =>
  l.schedule.reduce((a, e) => a + (e.date === t ? e.principal + e.interest : 0), 0);
export const principalOutstanding = (l: Loan, t: YM) =>
  l.principal - (l.prepaid ?? 0) - l.schedule.reduce((a, e) => a + (e.date < t ? e.principal : 0), 0);

/** R22 (§5.6): all principal still owed, over every loan. */
export const totalOwed = (s: GameState): number => s.fiscal.loans.reduce((a, l) => a + principalOutstanding(l, s.date), 0);
/**
 * R22 (§5.6): repay principal early from the money for projects: the dearest loan first, then the oldest. A loan's
 * remaining instalments keep their dates and shrink in proportion, with interest on what is left. No penalty.
 */
export function repayLoans(s: GameState, p: SliceParams, amount: number): void {
  if (!Number.isSafeInteger(amount) || amount <= 0) throw new Error('repay_loans needs a positive whole amount');
  const owed = totalOwed(s);
  if (amount > owed) throw new Error(`repaying ${amount}: only ${owed} is outstanding`);
  if (amount > moneyForProjects(s, p)) throw new Error(`repaying ${amount} needs more than the money for projects`);
  let left = amount;
  for (const l of [...s.fiscal.loans].sort((a, b) => b.rate - a.rate || a.id - b.id)) {
    const n = Math.min(left, principalOutstanding(l, s.date));
    if (n > 0) { prepay(s, p, l, n); left -= n; }
  }
}
function prepay(s: GameState, p: SliceParams, l: Loan, amount: number): void {
  const owed = principalOutstanding(l, s.date), f = projectFunds(s, p);
  let left = amount;
  for (const acc of ['debt', 'land', 'general'] as const) {
    const take = Math.min(left, f[acc]);
    if (take > 0) { post(s, 'loan', acc, -take, `repay.${l.id}`); left -= take; }
  }
  if (left > 0) throw new Error(`loan repayment ${l.id} short by ${left}`);
  l.prepaid = (l.prepaid ?? 0) + amount;
  const next = l.schedule.filter((e) => e.date >= s.date);
  const parts = largestRemainder(owed - amount, next.map((e) => e.principal));
  let open = owed - amount;
  const rest = next.map((e, k) => {
    const row = { date: e.date, principal: parts[k]!, interest: Math.round(open * l.rate) };
    open -= parts[k]!;
    return row;
  });
  // a new array: schedules are shared between state copies
  l.schedule = [...l.schedule.filter((e) => e.date < s.date), ...(owed > amount ? rest : [])];
}

/**
 * A loan's schedule from its first month: interest only for `grace` months, then equal principal over `term` months,
 * with interest on what is outstanding. Whole yuan; the last instalment takes the rounding.
 */
export function loanSchedule(principal: number, rate: number, first: YM, grace: number, term: number): Loan['schedule'] {
  const out: Loan['schedule'] = [];
  let left = principal;
  const each = Math.floor(principal / term);
  for (let k = 0; k < grace + term; k++) {
    const pr = k < grace ? 0 : k === grace + term - 1 ? left : each;
    out.push({ date: first + k, principal: pr, interest: Math.round(left * rate) });
    left -= pr;
  }
  return out;
}

/** R11a (§5.14): take a project loan on the regime's construction line: principal into the debt account, a schedule. */
export function takeConstructionLoan(s: GameState, principal: number,
  terms: { rateMonth: number; graceMonths: number; termMonths: number }, origin: 'briefing' | 'line' = 'line'): Loan {
  const id = s.fiscal.nextId.loan++;
  const l: Loan = { id, kind: 'project', principal, rate: terms.rateMonth, taken: s.date, origin,
    schedule: loanSchedule(principal, terms.rateMonth, s.date + 1, terms.graceMonths, terms.termMonths) };
  s.fiscal.loans.push(l);
  post(s, 'loan', 'debt', principal, `loan.${id}`);
  return l;
}

/** Trailing recurring revenue (the tax and grant lines the revenue series records). */
export const trailingRevenue = (s: GameState) => s.history.revenue.slice(-12).reduce((a, b) => a + b, 0);
/** R11a: what the regime's line still allows: its two ceilings (outstanding project debt, and the bank's share of the
 *  capital construction paid or committed since the line opened) less what is outstanding and already drawn. */
export function constructionCreditRoom(s: GameState, p: SliceParams, fc: FiscalContent): number {
  const c = creditAt(regimeOf(s, fc), s.date);
  if (!c) return 0;
  const owed = s.fiscal.loans.reduce((a, l) => a + (l.kind === 'project' ? principalOutstanding(l, s.date) : 0), 0);
  const ceiling = c.limitRevenueMultiple * trailingRevenue(s) - owed;
  // the flow cap: the bank funds at most bank_loan_share_max of the construction paid or committed since the line
  // opened; the draws already made count against it, so a draw lowers the room at once
  const draws = s.fiscal.loans.reduce((a, l) => a + (l.kind === 'project' && (l.origin ?? 'briefing') === 'line'
    && l.taken >= c.from ? l.principal : 0), 0);
  const programme = constructionFinance(s, c.from, s.date).total + unspentCommitments(s);
  const shareRoom = c.bankLoanShareMax * programme - draws;
  return Math.max(0, Math.floor(Math.min(ceiling, shareRoom)));
}
/** R11a: draw up to `amount` from the line, capped by its room; returns what was drawn (0 with no room). */
export function drawConstructionCredit(s: GameState, p: SliceParams, fc: FiscalContent, amount: number): number {
  const room = constructionCreditRoom(s, p, fc);
  const n = Math.max(0, Math.min(Math.round(amount), room));
  if (n <= 0) return 0;
  takeConstructionLoan(s, n, creditAt(regimeOf(s, fc), s.date)!);
  return n;
}
/** Works paid with land-sale money, inclusive: what the land account paid for once its opening money and fees had run out. */
export function saleWorks(s: GameState, from: YM, to: YM): number {
  const land = s.fiscal.ledger.filter((e) => e.account === 'land');
  let other = s.fiscal.balances.land - land.reduce((n, e) => n + e.amount, 0), paid = 0;
  for (const e of land) {
    if (e.type === 'land_sale') continue;
    if (e.amount >= 0) { other += e.amount; continue; }
    const sale = Math.max(0, -e.amount - Math.max(0, other));
    other -= -e.amount - sale;
    if (e.type === 'project' && e.date >= from && e.date <= to) paid += sale;
  }
  return paid;
}

/** Cash flows and bills due, inclusive. The ledger is chronological. Loan schedules retain the closed months after prepayment. */
export function fiscalFlows(s: GameState, from: YM, to: YM) {
  const projects = { general: 0, land: 0, debt: 0 };
  let shortBorrowing = 0, constructionBorrowing = 0, prepaid = 0;
  const { ledger, loans, obligations } = s.fiscal;
  for (let i = ledger.length - 1; i >= 0; i--) {
    const e = ledger[i]!;
    if (e.date < from) break;
    if (e.date > to || e.account === 'forex') continue;
    if (e.type === 'project') projects[e.account] -= e.amount;
    if (e.type !== 'loan') continue;
    if (e.amount < 0) prepaid -= e.amount;
    else if (e.account === 'debt') constructionBorrowing += e.amount;
    else shortBorrowing += e.amount;
  }
  let principalDue = 0, interestDue = 0, arrearsDue = 0;
  for (const loan of loans) for (const month of loan.schedule) if (month.date >= from && month.date <= to) {
    principalDue += month.principal;
    interestDue += month.interest;
  }
  // Arrears are reissued as one-month bills until paid.
  for (const o of obligations) if (o.kind === 'arrears' && o.from >= from && o.from <= to) arrearsDue += o.perMonth;
  return { projects, projectSpend: projects.general + projects.land + projects.debt,
    shortBorrowing, constructionBorrowing, prepaid, principalDue, interestDue, arrearsDue };
}

/** R11a (§5.14): the bank's share of capital construction is the credit line's own draws against the window's project
 *  payments; the briefing loan is reported apart, since the statistics' bank loans are the line's years, not the beat's.
 *  A draw may land before its work is paid, so the share is capped at 1. */
export function constructionFinance(s: GameState, from: YM, to: YM):
  { line: number; briefing: number; total: number; share: number; briefingShare: number } {
  let total = 0;
  for (const e of s.fiscal.ledger) {
    if (e.type === 'project' && e.account !== 'forex' && e.date >= from && e.date <= to) total += Math.abs(e.amount);
  }
  let line = 0, briefing = 0;
  for (const l of s.fiscal.loans) {
    if (l.kind !== 'project' || l.taken < from || l.taken > to) continue;
    if (l.origin === 'line') line += l.principal; else briefing += l.principal;
  }
  return { line, briefing, total, share: total > 0 ? Math.min(1, line / total) : 0,
    briefingShare: total > 0 ? Math.min(1, briefing / total) : 0 };
}

// ---- money for projects ----

const last = (a: readonly number[]) => (a.length ? a[a.length - 1]! : 0);
/** The baselines due this month (fiscal §6.1, §5.6): the county's own spending, per head and per m² of completed floor. */
export function baselineDue(s: GameState, p: SliceParams, r?: Regime): number {
  const F = p.fiscal;
  const scale = baselineScaleAt(r, s.date);
  const offices = r?.officeSanitationFrom !== undefined && s.date >= r.officeSanitationFrom;
  const perPupil = F.school_per_pupil_month ?? schoolPerPupilAt(r, s.date);
  let resident = 0, present = 0, pupils = 0, floor = 0;
  for (const g of s.pops) {
    resident += g.stayedSixMonths;
    present += g.present;
    if (perPupil > 0 && g.registration === 'local') pupils += g.pupils ?? Math.floor(g.size * (p.households?.pupils[g.kind] ?? 0));
  }
  for (const b of s.blocks) for (const c of b.cohorts) {
    if (c.stage === 'completed' && (offices || c.archetype !== 'office')) floor += c.m2;
  }
  // chapters.md §4: from the dated years on, the city's own staff and supplies cost more as pay does
  return Math.round((F.county_base_obligations_per_month + F.admin_per_resident_month * resident
    + F.police_per_present_month * present + F.sanitation_per_m2_month * floor
    + perPupil * pupils) * cityPrices(s) * scale);
}
/**
 * general is drawn for projects only down to reserve_months × last month's obligations due (§5.6); in the first
 * month, with no month closed yet, × this month's baselines. R20: a live reserve_months modifier multiplies the months.
 */
export const reserveFloor = (s: GameState, p: SliceParams) => {
  const due = s.history.obligationsDue.length ? last(s.history.obligationsDue) : baselineDue(s, p);
  return Math.round(p.fiscal.reserve_months * Math.max(0, modifierFactor(s, 'reserve_months')) * due);
};
export const liveProject = (x: Project) => x.stage !== 'done' && x.stage !== 'cancelled';
/** What a project may draw this month, by account in drawing order. */
export function projectFunds(s: GameState, p: SliceParams): { debt: number; land: number; general: number } {
  const b = s.fiscal.balances;
  return { debt: b.debt, land: b.land, general: Math.max(0, b.general - reserveFloor(s, p)) };
}
export const unspentCommitments = (s: GameState) =>
  s.fiscal.projects.reduce((a, x) => a + (liveProject(x) ? x.budget - x.spent : 0), 0)
  + s.worksOrders.reduce((a, o) => a + (o.stage === 'queued' || o.stage === 'working' ? o.budget - o.spent : 0), 0);   // R2 (b&c §13.2)
export function moneyForProjects(s: GameState, p: SliceParams): number {
  const f = projectFunds(s, p);
  return f.debt + f.land + f.general - unspentCommitments(s);
}
/** Pay `amount` for a project from debt, then land, then general above the floor. The caller checks it fits. */
export function payProject(s: GameState, p: SliceParams, amount: number, ref: string): void {
  let left = amount;
  const f = projectFunds(s, p);
  for (const acc of ['debt', 'land', 'general'] as const) {
    const take = Math.min(left, f[acc]);
    if (take > 0) { post(s, 'project', acc, -take, ref); left -= take; }
  }
  if (left > 0) throw new Error(`project payment ${ref} short by ${left}`);
}

/** Borrowing capacity for the deficit card (§5.6): a multiple of the last 12 months' recurring revenue, less short debt. */
export function borrowingCapacity(s: GameState, p: SliceParams): number {
  const rev = s.history.revenue.slice(-12).reduce((a, b) => a + b, 0);
  const owed = s.fiscal.loans.reduce((a, l) => a + (l.kind === 'short' ? principalOutstanding(l, s.date) : 0), 0);
  return Math.max(0, Math.floor(p.fiscal.short_loan.revenue_multiple * rev - owed));
}

// ---- serviced land (三通一平) ----

const has = (sorted: Uint32Array, v: number) => {
  let lo = 0, hi = sorted.length - 1;
  while (lo <= hi) { const m = (lo + hi) >> 1, x = sorted[m]!; if (x === v) return true; if (x < v) lo = m + 1; else hi = m - 1; }
  return false;
};
/** A zone's buildable cells (every cell without the layer). */
export function buildableCells(s: GameState, runs: CellRuns, buildable?: { cells: Uint32Array }): number[] {
  const cells = cellsOfRuns(runs, s.grid), ground = buildableNow(s, buildable);
  return ground ? cells.filter((c) => has(ground.cells, c)) : cells;
}
/** Each zone's servicedShare = its buildable land in servicedLand ÷ its buildable land (§5.6, tick step 3; b&c §13.4). */
export function refreshServicedShares(s: GameState, buildable?: Buildable): void {
  const served = new Set(cellsOfRuns(s.servicedLand, s.grid));
  const land = buildable?.network ? netLand(s, buildable.network) : () => 1;
  for (const z of s.zones) {
    const cells = buildableCells(s, z.runs, buildable);
    const all = sumLand(cells, land);
    z.servicedShare = all > 0 ? sumLand(cells.filter((c) => served.has(c)), land) / all : 0;
  }
}
export function addServicedLand(s: GameState, runs: CellRuns): void {
  const all = new Set([...cellsOfRuns(s.servicedLand, s.grid), ...cellsOfRuns(runs, s.grid)]);
  s.servicedLand = runsOfCells([...all].sort((a, b) => a - b), s.grid.width);
}

// ---- actions (owned by the finance step, §5.6) ----

const FISCAL_ACTIONS: readonly string[] = ['commit_project', 'set_project_priority', 'cancel_project', 'contract_team', 'buy_power', 'draw_credit', 'repay_loans'];
export const isFiscalAction = (a: PlayerAction) => FISCAL_ACTIONS.includes(a.type);

const projectParams = (p: SliceParams, id: string): ProjectParams => {
  const pp = p.projects[id];
  if (!pp) throw new Error(`params: projects has no ${id}`);
  return pp;
};
const findProject = (s: GameState, id: number) => {
  const x = s.fiscal.projects.find((q) => q.id === id);
  if (!x) throw new Error(`no project ${id}`);
  return x;
};

/** Validate and apply a project or team action; throws on an invalid one, like a zone action. */
export function applyFiscalAction(s: GameState, p: SliceParams, fc: FiscalContent, a: PlayerAction,
  buildable?: { cells: Uint32Array }, fromEvent = false): void {
  const F = s.fiscal;
  if (a.type === 'commit_project') {
    const t = fc.projects.find((x) => x.id === a.template);
    if (!t) throw new Error(`no project template ${a.template}`);
    const pp = projectParams(p, t.id);
    if (a.priority !== undefined && !(PRIORITIES as readonly string[]).includes(a.priority)) throw new Error(`unknown priority ${a.priority}`);
    let area: number, zone: number | undefined, cells: CellRuns | undefined, m2: number | undefined, budget: number, crew: number;
    if (t.target === 'zone') {
      const z = s.zones.find((x) => x.id === a.zone);
      if (!z) throw new Error(`${t.id} needs an existing zone`);
      if (z.use === 'park') throw new Error(`zone ${z.id} is a park: it is laid out, not prepared for building`);
      // neither serviced nor already being serviced by a live site-preparation project
      const served = new Set(cellsOfRuns(s.servicedLand, s.grid));
      for (const x of F.projects) if (x.cells && liveProject(x)) for (const c of cellsOfRuns(x.cells, s.grid)) served.add(c);
      for (const w of s.cellWorks) served.add(w.cell);     // R2 (b&c §13.2): cells with works belong to their orders
      const todo = buildableCells(s, z.runs, buildable).filter((c) => !served.has(c));
      if (!todo.length) throw new Error(`zone ${z.id} has no buildable cells left to service`);
      area = z.area; zone = z.id; cells = runsOfCells(todo, s.grid.width);
      budget = pp.budget_per_cell! * todo.length;
      crew = Math.max(1, Math.ceil(pp.crew_per_cell! * todo.length));
    } else {
      const ar = s.areas.find((x) => x.id === a.area);
      if (!ar || ar.access !== 'playable') throw new Error(`${t.id} needs a playable area`);
      if (t.area !== undefined && t.area !== ar.id) throw new Error(`${t.id} belongs in area ${t.area}`);
      area = ar.id; crew = pp.crew!;
      if (VILLAGE_PROJECTS.includes(t.kind)) {             // R22 (§5.6), village-choice §3: priced by the floor it covers
        if (F.projects.some((x) => VILLAGE_PROJECTS.includes(x.kind) && x.area === area && liveProject(x))) throw new Error(`area ${area} already has a village project under way`);
        m2 = Math.min(pp.m2_max!, upgradableM2(s, area));
        if (m2 < pp.m2_min!) throw new Error(`area ${area} has too little village floor not up to code`);
        budget = pp.budget_per_m2! * m2;
      } else budget = pp.budget!;
      if (t.kind === 'crossing' && F.projects.some((x) => x.template === t.id && x.stage !== 'cancelled')) throw new Error(`${t.id} is built once`);
    }
    const fx = pp.forex_usd ?? 0;
    if (fx > F.balances.forex) throw new Error(`${t.id} needs ${fx} USD of forex quota; ${F.balances.forex} is left`);
    const id = F.nextId.project++;
    if (fx > 0) post(s, 'import', 'forex', -fx, `project.${id}`);
    F.projects.push({ id, template: t.id, kind: t.kind, area, ...(zone !== undefined ? { zone, cells } : {}), ...(m2 !== undefined ? { m2 } : {}),
      budget: Math.round(budget * buildPrices(s, p.works)), spent: 0, crew, workTotal: pp.work_months, workDone: 0, crewBank: 0,
      priority: a.priority ?? 'normal', committed: s.date, stage: 'committed' });
    if (moneyForProjects(s, p) < 0) F.loanWanted = true;
  } else if (a.type === 'set_project_priority') {
    if (!(PRIORITIES as readonly string[]).includes(a.priority)) throw new Error(`unknown priority ${a.priority}`);
    const x = findProject(s, a.project);
    if (!liveProject(x)) throw new Error(`project ${x.id} is ${x.stage}`);
    x.priority = a.priority;
  } else if (a.type === 'cancel_project') {
    const x = findProject(s, a.project);
    if (!liveProject(x)) throw new Error(`project ${x.id} is ${x.stage}`);
    x.stage = 'cancelled';
    delete x.waiting;
    const penalty = Math.round(p.fiscal.cancel_penalty * (x.budget - x.spent));
    if (penalty > 0) addObligation(s, { kind: 'transfer', perMonth: penalty, index: 'none', from: s.date, until: s.date,
      createdBy: `cancel:project.${x.id}` });
    for (const c of F.contracts) if (c.project === x.id && c.ends === undefined) c.ends = s.date;
    if (F.loanWanted && moneyForProjects(s, p) >= 0) F.loanWanted = false;
  } else if (a.type === 'contract_team') {
    const t = fc.teams.find((x) => x.id === a.team);
    if (!t) throw new Error(`no team ${a.team}`);
    if (t.eventOnly && !fromEvent) throw new Error(`${t.id} arrives only with its event`);
    if (!t.modes.includes(a.mode)) throw new Error(`${t.id} does not work in ${a.mode} mode`);
    if (F.contracts.some((c) => c.team === t.id && contractLive(s, c))) throw new Error(`${t.id} already has a live contract`);
    const tp = p.teams[t.id]!;
    const id = F.nextId.contract++;
    const starts = s.date + tp.mobilization_months;
    if (a.mode === 'dedicated') {
      if (a.project === undefined) throw new Error('a dedicated contract names a project');
      const x = findProject(s, a.project);
      if (!liveProject(x)) throw new Error(`project ${x.id} is ${x.stage}`);
      if (x.contract !== undefined) throw new Error(`project ${x.id} already has a contract`);
      x.contract = id;
      F.contracts.push({ id, team: t.id, mode: 'dedicated', project: x.id, crew: tp.crew, signed: s.date, starts });
    } else {
      if (a.project !== undefined) throw new Error('a pool contract names no project');
      const ends = starts + tp.duration_months - 1;
      F.contracts.push({ id, team: t.id, mode: 'pool', crew: tp.crew, signed: s.date, starts, ends });
      if (tp.cost_per_month > 0) addObligation(s, { kind: 'service', perMonth: tp.cost_per_month * cityPrices(s), index: 'none', from: s.date,
        until: ends, createdBy: `contract.${id}` });
    }
  } else if (a.type === 'buy_power') {
    buyPower(s, p, a);                       // R8c (§5.5): the city pool's purchased power
  } else if (a.type === 'draw_credit') {
    // R11a (§5.14): draw on the state bank's construction line, up to the regime's ceiling
    if (!(a.amount > 0) || !Number.isFinite(a.amount)) throw new Error('draw_credit needs a positive amount');
    if (drawConstructionCredit(s, p, fc, a.amount) <= 0) throw new Error(`the construction credit line has no room`);
  } else if (a.type === 'repay_loans') {
    repayLoans(s, p, a.amount);       // R22 (§5.6)
  } else {
    throw new Error(`not a fiscal action: ${a.type}`);
  }
}

/**
 * Commit a co-financed project (§5.8): an area template in a playable area, paid by the investor. Its budget is 0, so
 * the city spends nothing on it, draws no forex and owes no maintenance; it still needs crews from the pool.
 */
export function commitCofinanced(s: GameState, p: SliceParams, fc: FiscalContent, template: string, area: number): Project {
  const t = fc.projects.find((x) => x.id === template);
  if (!t || t.target !== 'area' || VILLAGE_PROJECTS.includes(t.kind) || t.kind === 'crossing') throw new Error(`${template} is not an area project template`);
  const ar = s.areas.find((x) => x.id === area);
  if (!ar || ar.access !== 'playable') throw new Error(`${template} needs a playable area`);
  const pp = projectParams(p, t.id);
  const F = s.fiscal;
  const x: Project = { id: F.nextId.project++, template: t.id, kind: t.kind, area, budget: 0, spent: 0, crew: pp.crew!,
    workTotal: pp.work_months, workDone: 0, crewBank: 0, priority: 'normal', committed: s.date, stage: 'committed',
    cofinanced: true };
  F.projects.push(x);
  return x;
}

/** Withdraw a co-financed project whose investor walked away (§5.8): cancelled, with no penalty, as it cost nothing. */
export function withdrawCofinanced(s: GameState, project: number): boolean {
  const x = s.fiscal.projects.find((q) => q.id === project);
  if (!x || !x.cofinanced || !liveProject(x)) return false;
  x.stage = 'cancelled';
  delete x.waiting;
  for (const c of s.fiscal.contracts) if (c.project === x.id && c.ends === undefined) c.ends = s.date;
  return true;
}

/** A contract is live from signing until it ends (a dedicated one until its project is done or cancelled). */
export function contractLive(s: GameState, c: TeamContract): boolean {
  if (c.ends !== undefined) return s.date <= c.ends;
  const x = s.fiscal.projects.find((q) => q.id === c.project);
  return !!x && liveProject(x);
}

// ---- views (fiscal §7) ----

export interface FiscalViews {
  recurring: { revenue: number; due: number; available: number; perYear: number };
  projects: { funds: number; unspent: number; available: number };
  importAccessUSD: number;
  borrowingCapacity: number;
  obligationsByKind: Record<ObligationKind | 'baseline' | 'debt_service', number>;
  loans: { id: number; kind: Loan['kind']; outstanding: number; schedule: Loan['schedule'] }[];
}

/** The player's views (§5.6, fiscal §7): pure, from the state and last month's series. */
export function fiscalViews(s: GameState, p: SliceParams, fc?: FiscalContent): FiscalViews {
  const revenue = last(s.history.revenue), due = last(s.history.obligationsDue);
  const f = projectFunds(s, p), unspent = unspentCommitments(s);
  const byKind = { baseline: baselineDue(s, p, fc ? regimeOf(s, fc) : undefined), debt_service: s.fiscal.loans.reduce((a, l) => a + debtServiceAt(l, s.date), 0),
    payroll: 0, service: 0, maintenance: 0, transfer: 0, arrears: 0, compensation: 0 };
  for (const o of s.fiscal.obligations) if (isLive(o, s.date)) byKind[o.kind] += obligationDue(o, s);
  return {
    recurring: { revenue, due, available: revenue - due, perYear: 12 * (revenue - due) },
    projects: { funds: f.debt + f.land + f.general, unspent, available: f.debt + f.land + f.general - unspent },
    importAccessUSD: s.fiscal.balances.forex,
    borrowingCapacity: borrowingCapacity(s, p),
    obligationsByKind: byKind,
    loans: s.fiscal.loans.map((l) => ({ id: l.id, kind: l.kind, outstanding: principalOutstanding(l, s.date), schedule: l.schedule })),
  };
}
