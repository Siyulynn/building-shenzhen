/**
 * The climate, the sweep, the annual review and the fall from grace (phase1-slice.md §5.8; leadership §2.6, §3, §4;
 * fiscal §6.8, §6.9). The climate runs in tick step 12 (stability), the fall and the review in step 14 (reviews).
 * Both run only with the events content; the review needs content/slice/targets.yaml too.
 */
import { servicesMet } from '../feedback.js';
import { isForeignOwnership } from '../enums.js';
import { quotaParams, type SliceParams } from '../params.js';
import { liveProject } from '../fiscal.js';
import type { GameState, ReviewRecord } from '../state.js';
import type { TickContext } from '../step.js';
import { FAILURE_CARD, RECALL_CARD } from '../events.js';
import { illegalShare, shedScrutiny, villageM2 } from './common.js';
import { modifierFactor } from '../modifiers.js';

export const REVIEW_INDICATORS = ['exports_usd', 'forex_earned_usd', 'foreign_firm_jobs', 'projects_completed', 'order_check', 'city_mood', 'recurring_coverage', 'services_met'] as const;
export type ReviewIndicator = (typeof REVIEW_INDICATORS)[number];
export const REVIEW_CARD = 'review.annual';

/** One annual review of content/slice/targets.yaml, compiled. The k-th entry is the k-th review: no year is read. */
export interface ReviewTarget {
  id: string; lightweight: boolean;
  indicators: { indicator: ReviewIndicator; weight: number; floor: number; target: number }[];
}
export type TargetContent = readonly ReviewTarget[];

export function compileTargets(raw: unknown): ReviewTarget[] {
  if (!Array.isArray(raw)) throw new Error('targets: expected a list');
  const seen = new Set<string>();
  return raw.map((r: Record<string, any>, i) => {
    if (typeof r?.id !== 'string' || !r.id) throw new Error(`targets[${i}]: id is missing`);
    if (seen.has(r.id)) throw new Error(`targets: duplicate id ${r.id}`);
    seen.add(r.id);
    if (typeof r.lightweight !== 'boolean') throw new Error(`${r.id}: lightweight must be true or false`);
    if (!Array.isArray(r.indicators) || !r.indicators.length) throw new Error(`${r.id}: indicators must be a non-empty list`);
    const indicators = r.indicators.map((x: Record<string, any>) => {
      if (!(REVIEW_INDICATORS as readonly string[]).includes(x?.indicator)) throw new Error(`${r.id}: unknown indicator ${x?.indicator}`);
      if (!(Number.isFinite(x.weight) && x.weight > 0)) throw new Error(`${r.id}: ${x.indicator}'s weight must be > 0`);
      if (!Number.isFinite(x.floor) || !Number.isFinite(x.target) || x.floor === x.target) {
        throw new Error(`${r.id}: ${x.indicator} needs a floor and a different target`);
      }
      return { indicator: x.indicator as ReviewIndicator, weight: x.weight, floor: x.floor, target: x.target };
    });
    return { id: r.id, lightweight: r.lightweight, indicators };
  });
}

const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

/** The real illegal-floor share of the city's completed village floor (the statistics step's series, computed now). */
export function realIllegalShare(s: GameState): number {
  const all = s.blocks.reduce((a, b) => a + villageM2(b, ['completed']), 0);
  return all > 0 ? s.blocks.reduce((a, b) => a + illegalShare(b) * villageM2(b, ['completed']), 0) / all : 0;
}
/** What inspectors see (§5.8): during a sweep, the real share × (1 − visible_cut). */
export const visibleIllegalShare = (s: GameState, p: SliceParams) =>
  realIllegalShare(s) * (sweepActive(s) ? 1 - p.sweep.visible_cut : 1);
/** A sweep's campaign runs from the month it is answered through `until` (§5.8). */
export const sweepActive = (s: GameState) => s.sweep.until !== undefined && s.date <= s.sweep.until;
/** The last month the history has recorded: in step 14 it is this month; between turns, the month before the date. */
const lastRecorded = (s: GameState) => s.history.months[s.history.months.length - 1] ?? s.date;

/** An indicator's value now (§5.8): trailing flows over the last 12 months of history. */
export function indicatorValue(s: GameState, p: SliceParams, k: ReviewIndicator): number {
  const h = s.history;
  if (k === 'exports_usd') return h.exports.slice(-12).reduce((a, x) => a + x, 0) / p.fiscal.forex.yuan_per_usd;
  const end = lastRecorded(s);                                   // the same 12 months as the history's flows
  if (k === 'recurring_coverage') {
    // Arrears are single-month obligations. Count the original bill only, even if it rolled several times.
    const carried = s.fiscal.obligations.reduce((n, o) =>
      o.kind === 'arrears' && o.from > end - 12 && o.from <= end ? n + o.perMonth : n, 0);
    const due = h.obligationsDue.slice(-12).reduce((n, x) => n + x, 0) - carried;
    return due > 0 ? h.revenue.slice(-12).reduce((n, x) => n + x, 0) / due : 1;
  }
  if (k === 'forex_earned_usd') {
    return s.fiscal.ledger.reduce((a, e) => a + (e.type === 'retention' && e.date > end - 12 && e.date <= end ? e.amount : 0), 0);
  }
  if (k === 'foreign_firm_jobs') return s.firms.reduce((a, f) => a + (isForeignOwnership(f.ownership) ? f.posted : 0), 0);
  if (k === 'projects_completed') {
    const inWindow = (d: number | undefined) => d !== undefined && d > end - 12 && d <= end;
    // R13 B4 (§5.8): a finished project or works order counts one. An unfinished one counts the share of its budget
    // paid in the window, so a large servicing order that has already formed cells and a 24-month station in its
    // second year are not scored as nothing. Payment is the work done, and the ledger dates it; the maintenance paid
    // after a completion is an obligation, not a project payment, so it is not counted twice.
    const paid = (ref: string, budget: number) => budget > 0 ? Math.min(1, -s.fiscal.ledger.reduce((a, e) =>
      (e.type === 'project' && e.ref === ref && e.date > end - 12 && e.date <= end ? a + e.amount : a), 0) / budget) : 0;
    let n = 0;
    for (const x of s.fiscal.projects) {
      if (inWindow(x.completed)) n += 1;
      else if (liveProject(x)) n += paid(`project.${x.id}`, x.budget);
    }
    // R4.5: a done works order counts as a project (§5.8)
    for (const o of s.worksOrders) {
      if (o.stage === 'done' && inWindow(o.completed)) n += 1;
      else if (o.stage === 'queued' || o.stage === 'working') {
        n += o.budget > 0 ? paid(`works.${o.id}`, o.budget) : (o.unitsTotal > 0 ? Math.min(1, o.unitsDone / o.unitsTotal) : 0);
      }
    }
    return n;
  }
  if (k === 'city_mood') {
    if (!p.feedback) return 0.5;
    let n = 0, sum = 0;
    for (const g of s.pops) { n += g.present; sum += g.present * g.mood; }
    return n > 0 ? sum / n : 0.5;
  }
  if (k === 'services_met') return servicesMet(s, p);
  return visibleIllegalShare(s, p);
}

/** Σ w × clamp((value − floor) ÷ (target − floor), 0, 1) ÷ Σ w; lower is better when floor > target. */
export function scoreReview(s: GameState, p: SliceParams, t: ReviewTarget): { score: number; items: ReviewRecord['items'] } {
  let num = 0, den = 0;
  const items = t.indicators.map((x) => {
    const value = indicatorValue(s, p, x.indicator);
    const score = clamp((value - x.floor) / (x.target - x.floor), 0, 1);
    num += x.weight * score; den += x.weight;
    return { indicator: x.indicator, value, score };
  });
  return { score: num / den, items };
}

/** Tick step 12 (§5.8): scrutiny's decay and gains, and the failure state at a quarter's end. */
export function climate(p: SliceParams) {
  return (ctx: TickContext): void => {
    const s = ctx.state, C = p.climate;
    let gains = s.policy.permitRegime === 'loose' ? C.gain.loose_permit : 0;
    gains += C.gain.illegal_share * realIllegalShare(s);
    // R11c (§5.14): the province notices the worksite sheds
    gains += shedScrutiny(s, p);
    for (const e of ctx.events) {
      if (e.kind === 'land_for_recurring' && e.detail?.status !== 'sanctioned') gains += C.gain.grey_land_per_100k * (e.detail!.amount as number) / 1e5;
      if (e.kind === 'offer_accepted' && e.detail?.shortcut !== undefined) gains += C.gain.shortcut;
    }
    // R10d (§5.13): an open import quota draws the province's eye while the forex quota is falling this month
    const q = quotaParams(p, s.policy.importQuota);
    if (q.scrutiny_gain > 0) {
      const fx = s.fiscal.ledger.reduce((a, e) => a + (e.date === s.date && e.account === 'forex' ? e.amount : 0), 0);
      if (fx < 0) gains += q.scrutiny_gain;
    }
    gains *= modifierFactor(s, 'scrutiny_gain');                 // R9 (§5.8): before the permit factor
    s.climate.scrutiny = clamp(s.climate.scrutiny * (1 - C.scrutiny_decay) + C.permit_factor[s.policy.permitRegime] * gains, 0, 100);
    if (s.subStep !== 2) return;
    s.climate.overQuarters = s.climate.scrutiny > C.failure_threshold ? s.climate.overQuarters + 1 : 0;
    if (s.climate.overQuarters >= C.failure_quarters && !s.ended) {
      s.ended = { date: s.date, reason: 'failure' };
      const inst = ctx.raise({ card: FAILURE_CARD, options: ['noted'], interrupting: true });
      inst.payload = { scrutiny: s.climate.scrutiny, quarters: s.climate.overQuarters };
      ctx.events.push({ step: 'stability', kind: 'run_ended', detail: { reason: 'failure' } });
    }
  };
}

/** The chance a leader's risk trips this month (leadership §2.6): base × sigmoid(k × (risk − threshold)). */
export const tripChance = (risk: number, p: SliceParams) =>
  p.fall.base / (1 + Math.exp(-p.fall.k * (risk - p.fall.threshold)));

/** R22 (§5.8): the Secretary answers to the province for the city, so the recall reads their standing. */
export const secretaryStanding = (s: GameState) => s.leadership.leaders.find((l) => l.role === 'secretary')?.standing ?? 100;

/** Tick step 14 (§5.8): the fall from grace each month, then the annual review in December with the targets. */
export function reviews(p: SliceParams, targets?: TargetContent) {
  return (ctx: TickContext): void => {
    const s = ctx.state;
    const ev = (kind: string, detail: Record<string, unknown>) => ctx.events.push({ step: 'reviews', kind, detail });
    s.pendingCards = s.pendingCards.filter((c) => c.card !== REVIEW_CARD || c.expires === undefined || s.date < c.expires);

    // the fall from grace: only a leader with discipline risk draws, so a player with no shortcut never trips
    for (const l of [...s.leadership.leaders]) {
      if (!(l.disciplineRisk > 0) || ctx.rng.float() >= tripChance(l.disciplineRisk, p)) continue;
      const entangled = s.leadership.entangled.some((e) => e.leader === l.id);
      const k = s.leadership.bench.findIndex((b) => b.role === l.role);
      let replacedBy = l.id;
      if (k >= 0) {
        const [next] = s.leadership.bench.splice(k, 1);
        s.leadership.leaders[s.leadership.leaders.indexOf(l)] = { ...next!, disciplineRisk: 0 };
        replacedBy = next!.id;
      } else l.disciplineRisk = 0;
      s.falls.push({ date: s.date, leader: l.id, replacedBy, entangled });
      s.fiscal.frozenUntil = s.date + p.fall.freeze_months;
      s.climate.scrutiny = clamp(s.climate.scrutiny + p.fall.scrutiny, 0, 100);
      if (entangled) s.reviews.vetoes.push({ date: s.date, reason: 'leader_corruption' });
      ev('fall', { leader: l.id, replacedBy, entangled });
    }

    if (!targets || s.date % 12 !== 11) return;                 // the review is held in December
    const t = targets[s.reviews.held.length];
    if (!t) return;
    const { score, items } = scoreReview(s, p, t);
    // the unannounced team: it catches a sweep in progress with p = min(1, base_p × (real − visible))
    let caught = false;
    if (sweepActive(s)) {
      const hidden = realIllegalShare(s) - visibleIllegalShare(s, p);
      caught = ctx.rng.float() < Math.min(1, p.sweep.base_p * hidden);
      if (caught) s.reviews.vetoes.push({ date: s.date, reason: 'sweep_caught' });
    }
    const veto = s.reviews.vetoes.find((v) => v.date > s.date - 12)?.reason;
    const pass = t.lightweight || (score >= p.review.pass_mark && veto === undefined);
    if (!t.lightweight) {
      for (const l of s.leadership.leaders) l.standing = clamp(l.standing + (pass ? p.review.standing_pass : -p.review.standing_fail), 0, 100);
      s.climate.scrutiny = clamp(s.climate.scrutiny + (pass ? -p.review.scrutiny_relief : p.review.scrutiny_fail), 0, 100);
      // R22 (§5.8): a failed review costs the next year: fewer investors come and the province trims its grant
      if (!pass) {
        const { months, ...cuts } = p.review.fail_year;
        for (const target of ['investor_rate', 'grant'] as const) {
          (s.events.modifiers ??= []).push({ source: REVIEW_CARD, target, factor: cuts[target], until: s.date + months });
        }
      }
    }
    const rec: ReviewRecord = { index: s.reviews.held.length, date: s.date, lightweight: t.lightweight, score, pass, caught,
      ...(veto !== undefined && !t.lightweight ? { vetoed: veto } : {}), items };
    s.reviews.held.push(rec);
    const inst = ctx.raise({ card: REVIEW_CARD, options: ['noted'], interrupting: false });
    inst.payload = { review: rec, target: t.id };
    inst.expires = s.date + (3 - s.subStep);
    ev('review', { index: rec.index, score, pass, ...(rec.vetoed ? { vetoed: rec.vetoed } : {}) });
    // R22 (§5.8): out of the province's confidence, the leaders are recalled and the run ends
    if (!pass && !s.ended && secretaryStanding(s) <= p.review.recall_at) {
      s.ended = { date: s.date, reason: 'recalled' };
      ctx.raise({ card: RECALL_CARD, options: ['noted'], interrupting: true }).payload = { failed: s.reviews.held.filter((r) => !r.pass).length };
      ev('run_ended', { reason: 'recalled' });
    }
  };
}
