/**
 * How people's lives push back on the city (needs-and-mood.md §17; population-and-needs.md §5, §6): what they spend
 * makes service jobs, what a newcomer could buy here draws people in, and low mood sends families away and slows the
 * factories. Everything here reads last month's budgets and moods, so no month depends on itself. No draws.
 */
import { FLAT_KINDS, SECTORS, isMigrant, type MigrantKind, type PopKind } from './enums.js';
import { FEN, TOP_LEVEL, costOf, pricesAt, villageRent } from './living.js';
import type { FeedbackParams, SliceParams } from './params.js';
import type { GameState, PopGroup } from './state.js';

/** What a group spent last month on food and everything else, in yuan. Before its first budget, an estimate from its pay. */
export function groupSpending(s: GameState, g: PopGroup, p: SliceParams): number {
  if (g.size === 0) return 0;
  if (g.living) return (g.living.month.food + g.living.month.other) / FEN;
  const L = p.living, pay = SECTORS.reduce((n, k) => n + g.employed[k] * s.labour.wage[k], 0);
  return L ? pay * (1 - L.sent_home[g.kind]) * (1 - L.save_share) : pay;
}

/** Spending above what the opening economy's own pay supports, in yuan a month, and where the spenders live. */
export function newSpending(s: GameState, p: SliceParams): { total: number; byArea: Map<number, number> } {
  const F = p.feedback!.spending, byArea = new Map<number, number>();
  let all = 0;
  for (const g of s.pops) {
    const y = groupSpending(s, g, p);
    byArea.set(g.area, (byArea.get(g.area) ?? 0) + y); all += y;
  }
  const opening = s.labour.baseJobs.reduce((n, j) => n + j.jobs * s.labour.wage[j.sector], 0) * F.opening_share;
  return { total: Math.max(0, all - opening), byArea };
}

/**
 * How much more a newcomer of this kind could buy here than at home, as a share: 0 when life is no better. It takes
 * the pay of the work they come for, less rent and the money they would send home, at today's prices.
 */
export function newcomerGain(s: GameState, p: SliceParams, kind: MigrantKind): number {
  const L = p.living!, tenants = s.pops.reduce((n, g) => n + (isMigrant(g.kind) ? g.size : 0), 0);
  const rent = tenants > 0 ? s.housing.reduce((n, m) => n + villageRent(s, m.area, p), 0) / tenants : 0;
  const home = Math.min(TOP_LEVEL, L.newcomers_expect[kind] + L.home_growth_month * (s.date - s.scenario.start));
  const here = p.labour.participation[kind] * s.labour.wage[p.migration.sector[kind]] * (1 - L.sent_home[kind]) - rent;
  return Math.max(0, here / pricesAt(s, L, home) / costOf(home, L) - 1);
}

/** How strongly a gain draws people: each further bit counts for less (spec §5.2). */
export const newcomerDraw = (gain: number, F: FeedbackParams): number => (F.migration.weight * gain) / (gain + F.migration.half_gain);

/** How unhappy a mood is, 0 to 1: nothing at or above neutral, 1 at none at all. */
export const unhappiness = (mood: number, p: SliceParams): number => {
  const M = p.feedback?.mood;
  return M ? Math.max(0, Math.min(1, (M.neutral - mood) / M.neutral)) : 0;
};

/** needs-and-mood.md §19: the school and clinic scores a family expects, from its living level: the better off, the more. */
export function expectedService(level: number, p: SliceParams): number {
  const E = p.feedback?.services?.expect;
  return E ? E.from + (E.to - E.from) * Math.max(0, Math.min(1, (level - E.from_level) / (E.to_level - E.from_level))) : 0;
}
/** How far a family's schools and clinics fall short of what it expects, 0 to 1. Only families in flats judge by it. */
export function servicesShort(g: Pick<PopGroup, 'kind' | 'needs' | 'living'>, p: SliceParams): number {
  const F = p.feedback?.services;
  if (!F || !g.needs || !g.living || !(FLAT_KINDS as readonly PopKind[]).includes(g.kind)) return 0;
  const want = expectedService(g.living.level, p), gap = (score: number | undefined) => (score === undefined ? 0 : Math.max(0, want - score));
  return F.school * gap(g.needs.school) + (1 - F.school) * gap(g.needs.health);
}
/** How much of what they expect of their schools and clinics the city's families get, 0 to 1; 1 where there are none. */
export function servicesMet(s: GameState, p: SliceParams): number {
  const F = p.feedback?.services;
  if (!F) return 1;
  let n = 0, sum = 0;
  for (const g of s.pops) if (g.needs && g.living && g.size > 0 && (FLAT_KINDS as readonly PopKind[]).includes(g.kind)) {
    const want = expectedService(g.living.level, p), met = (score: number | undefined) => (score === undefined || want <= 0 ? 1 : Math.min(1, score / want));
    n += g.size; sum += g.size * (F.school * met(g.needs.school) + (1 - F.school) * met(g.needs.health));
  }
  return n > 0 ? sum / n : 1;
}
/** The mean over the families in some areas; 0 where there are none. */
export function servicesShortOf(s: GameState, p: SliceParams, areas: readonly number[]): number {
  let n = 0, sum = 0;
  for (const g of s.pops) if (g.needs && areas.includes(g.area) && (FLAT_KINDS as readonly PopKind[]).includes(g.kind)) { n += g.size; sum += g.size * servicesShort(g, p); }
  return n > 0 ? sum / n : 0;
}

/** The mean unhappiness of the people of some kinds in some areas; 0 where there are none. */
export function unhappinessOf(s: GameState, p: SliceParams, kinds: readonly PopKind[], areas: readonly number[]): number {
  let n = 0, sum = 0;
  for (const g of s.pops) if (g.needs && kinds.includes(g.kind) && areas.includes(g.area)) { n += g.size; sum += g.size * unhappiness(g.mood, p); }
  return n > 0 ? sum / n : 0;
}

/** The share of an area's factory output that its workers' low mood costs: unhappy workers quit, and new ones are slower. */
export function factoryLoss(s: GameState, p: SliceParams, area: number): number {
  const M = p.feedback?.mood;
  if (!M) return 0;
  let n = 0, sum = 0;
  for (const h of s.labour.held) {
    if (h.area !== area || h.sector !== 'factory') continue;
    const g = s.pops.find((x) => x.area === h.home && x.kind === h.kind);
    n += h.n; if (g?.needs) sum += h.n * unhappiness(g.mood, p);
  }
  return n > 0 ? (M.output_loss * sum) / n : 0;
}

/** Living level against what people expect, 0 to 1 (spec §6.1): one half when it is just what they expect. */
export const contentment = (g: Pick<PopGroup, 'living'>): number | undefined =>
  g.living && Math.max(0, Math.min(1, 0.5 + 0.12 * (g.living.level - g.living.expects)));
