/**
 * Living standard (needs-and-mood.md §14; population-and-needs.md §4): each group's monthly budget, the level on the
 * 1 to 30 scale its money buys, and the level its people have come to expect. What it changes is in
 * feedback.ts. Money here is in fen, whole numbers, so every month balances exactly.
 */
import { SECTORS, isMigrant, type PopKind } from './enums.js';
import { SPENDING, type LivingParams, type BesidePay, type BuildYear, type FlatSize, type PriceYear, type SliceParams, type SpendingKind } from './params.js';
import { parseYM, type YM } from './ym.js';
import { largestRemainder } from './round.js';
import { m2ByArchetype } from './systems/common.js';
import type { GameState, MonthBudget, PopGroup } from './state.js';
import type { TickContext } from './step.js';

export const FEN = 100;
export const TOP_LEVEL = 30;

/** What a level costs a person a month, in yuan at opening prices, once bills and the money sent home are paid. */
export const costOf = (level: number, L: LivingParams): number => L.scale.first * Math.pow(L.scale.step, level - 1);

/** The level a month's real money per person buys, 1 to 30: each step costs the same share more (spec §4.1). */
export function levelOf(real: number, L: LivingParams): number {
  return Math.min(TOP_LEVEL, 1 + Math.log(Math.max(L.scale.first, real) / L.scale.first) / Math.log(L.scale.step));
}

/**
 * One kind of price now against the opening's: the steady rate, then from the first dated year each year's own rise
 * (content/slice/prices.yaml, chapters.md §4), spread evenly over its twelve months. After the last dated year the
 * steady rate resumes.
 */
export function priceOf(s: GameState, L: LivingParams, kind: SpendingKind): number {
  let price = 1, steady = s.date - s.scenario.start;
  for (const y of L.price_years ?? []) {
    const months = Math.max(0, Math.min(12, s.date - y.from));
    steady -= months;
    price *= Math.pow(y[kind], months / 12);
  }
  return price * Math.pow(1 + L.price_growth_month[kind], steady);
}

/** The level a month's money per person would buy here at the state's prices, with nothing owed (run-comparison.md §2). */
export function levelAtIncome(s: GameState, L: LivingParams, yuan: number): number {
  let level = 1;
  for (let i = 0; i < 40; i++) level = levelOf(yuan / pricesAt(s, L, level), L);   // the basket shifts a little with the level: it settles
  return level;
}

/** The price of what people at a level buy, against the opening's: poorer people feel food prices more (spec §4.2). */
export function pricesAt(s: GameState, L: LivingParams, level: number): number {
  const B = L.baskets, hi = B.findIndex((b) => b.level >= level);
  const b = B[hi < 0 ? B.length - 1 : hi]!, a = B[Math.max(0, hi < 0 ? B.length - 1 : hi - 1)]!;
  const t = b.level > a.level ? Math.max(0, Math.min(1, (level - a.level) / (b.level - a.level))) : 0;
  return SPENDING.reduce((n, k) => n + (a.shares[k] + t * (b.shares[k] - a.shares[k])) * priceOf(s, L, k), 0);
}

const migrantsIn = (s: GameState, area: number) => s.pops.reduce((n, g) => n + (g.area === area && isMigrant(g.kind) ? g.size : 0), 0);
const jobsOf = (g: PopGroup) => SECTORS.reduce((n, k) => n + g.employed[k], 0);

/**
 * What an area's migrants owe for village rooms in a month, in yuan: the floor they fill, at the market rent. People
 * who share a room share its rent; dormitories and worksite sheds come with the job.
 */
export function villageRent(s: GameState, area: number, p: SliceParams): number {
  const m = s.housing.find((x) => x.area === area), b = s.blocks.find((x) => x.area === area);
  if (!m || !b) return 0;
  const perBed = p.housing.m2_per_bed.village_rental, rooms = Math.floor(m2ByArchetype(b, ['completed']).village_rental / perBed);
  const withJob = Math.max(0, m.beds.rental - rooms);
  return m.rent * perBed * Math.min(rooms, Math.max(0, migrantsIn(s, area) - withJob));
}

/**
 * One group's month (spec §4.3), in fen: bills first, then basic food, then money home, then the rest, part of it
 * saved. Savings are only drawn on for what those first three need, or to soften a fall below `usual`.
 */
export function settleMonth(x: { opening: number; income: number; rent: number; food: number; home: number; usual: number },
  L: Pick<LivingParams, 'save_share' | 'buffer_release'>): MonthBudget {
  let left = x.opening + x.income;
  const pay = (due: number) => { const n = Math.min(left, due); left -= n; return n; };
  const rent = pay(x.rent), food = pay(x.food), home = pay(x.home);
  const kept = Math.min(x.opening, left), fresh = left - kept, saved = Math.floor(fresh * L.save_share);
  const short = Math.max(0, x.usual - food - (fresh - saved));
  const other = fresh - saved + Math.min(short, Math.floor(kept * L.buffer_release));
  return { opening: x.opening, income: x.income, rent, food, home, other, closing: left - other,
    unpaid: x.rent - rent, hungry: x.food - food };
}

const isTown = (k: PopKind) => k === 'urban_resident' || k === 'skilled';

/** The month's budgets, levels and expectations. No draws. */
export const judgeLiving = (p: SliceParams) => (ctx: TickContext): void => {
  const L = p.living, s = ctx.state;
  if (!L) return;
  const fen = (yuan: number) => Math.round(yuan * FEN), foodPrice = priceOf(s, L, 'food'), beside = besidePay(s.date, L.beside_pay);
  for (const g of s.pops) if (g.size === 0 || g.kind === 'hk_manager') delete g.living;
  // people who only came this month have not been through the job market yet
  const judged = s.pops.filter((g) => g.size > 0 && g.kind !== 'hk_manager' && g.underSix[0] < g.size);

  const settle = (g: PopGroup, rent: number, dividend: number) => {
    const was = g.living, came = Math.min(g.size, g.underSix[0]);
    // newcomers bring nothing, and whoever left took their share of the savings
    const opening = was ? Math.floor(was.month.closing * Math.min(1, (g.size - came) / was.size)) : 0;
    const pay = fen(jobsOf(g) * g.wage);
    // town families have more than their pay: rations, and in later years whatever else the work unit, pensions and savings bring
    const more = Math.max(fen(g.size * L.in_kind[g.kind] * foodPrice), isTown(g.kind) ? Math.round(pay * (beside - 1)) : 0);
    const month = settleMonth({ opening, rent, income: pay + dividend + more,
      food: fen(g.size * L.food_min * foodPrice), home: Math.floor(pay * L.sent_home[g.kind]),
      usual: was ? fen(g.size * costOf(was.level, L) * pricesAt(s, L, was.level)) : 0 }, L);
    const spare = month.income + Math.max(0, month.opening - month.closing) - month.rent - month.home;
    const buys = (at: number) => levelOf(Math.max(0, spare) / FEN / g.size / pricesAt(s, L, at), L);
    const origin = Math.min(TOP_LEVEL, L.newcomers_expect[g.kind] + L.home_growth_month * (s.date - s.scenario.start));
    if (!was) {
      const level = buys(L.newcomers_expect[g.kind]);
      g.living = { level, expects: isMigrant(g.kind) ? origin : level, size: g.size, month };
      return;
    }
    was.level += L.level_speed * (buys(was.level) - was.level);
    // newcomers compare with home, so they lower what the group expects on average
    was.expects = (was.expects * (g.size - came) + origin * came) / g.size;
    was.size = g.size;
    was.month = month;
  };

  for (const a of s.areas) {
    const here = judged.filter((g) => g.area === a.id), tenants = here.filter((g) => isMigrant(g.kind)), people = migrantsIn(s, a.id);
    if (here.length === 0) continue;
    const owed = people > 0 ? fen(villageRent(s, a.id, p) * (tenants.reduce((n, g) => n + g.size, 0) / people)) : 0;
    largestRemainder(owed, tenants.map((g) => g.size)).forEach((rent, i) => settle(tenants[i]!, rent, 0));
    // the villagers share the rent that was really paid, less upkeep
    const paid = tenants.reduce((n, g) => n + g.living!.month.rent, 0), hosts = here.filter((g) => g.kind === 'villager');
    const shares = largestRemainder(Math.floor(paid * L.landlords_keep), hosts.map((g) => g.size));
    hosts.forEach((g, i) => settle(g, 0, shares[i]!));
    for (const g of here) if (!isMigrant(g.kind) && g.kind !== 'villager') settle(g, 0, 0);

    const n = here.reduce((x, g) => x + g.size, 0), around = here.reduce((x, g) => x + g.size * g.living!.level, 0) / n;
    for (const g of here) {
      const v = g.living!, aim = v.level + L.neighbours * Math.max(0, around - v.level);
      v.expects += (aim > v.expects ? L.expect_up : L.expect_down) * (aim - v.expects);
    }
  }
};

/** The same file's building prices (chapters.md §4), as multiples of the year before. A year without one leaves building's price alone. */
export function compileBuildPrices(raw: unknown): BuildYear[] {
  const years = compilePrices(raw);
  return (raw as Record<string, unknown>[]).flatMap((r, i) => {
    if (r.building === undefined) return [];
    if (typeof r.building !== 'number' || !(r.building > 0 && Number.isFinite(r.building))) throw new Error(`prices[${i}]: building must be above 0`);
    return [{ from: years[i]!.from, building: r.building / 100 }];
  });
}
/** The same file's living space (needs-and-mood.md §4): how many times the first year's floor a new family flat takes a person. */
export function compileFlatSizes(raw: unknown): FlatSize[] {
  const years = compilePrices(raw), out: FlatSize[] = [];
  let first: number | undefined;
  (raw as Record<string, unknown>[]).forEach((r, i) => {
    const m2 = r.living_space;
    if (m2 === undefined) return;
    if (typeof m2 !== 'number' || !(m2 >= (first ?? 0) && m2 > 0 && Number.isFinite(m2))) throw new Error(`prices[${i}]: living_space must be above 0 and not below the first year's`);
    first ??= m2;
    out.push({ from: years[i]!.from, times: m2 / first });
  });
  return out;
}

/** The same file's `beside_pay`: a town family's whole income as a multiple of its pay, in the years that have a figure. */
export function compileBesidePay(raw: unknown): BesidePay[] {
  const years = compilePrices(raw);
  return (raw as Record<string, unknown>[]).flatMap((r, i) => {
    const times = r.beside_pay;
    if (times === undefined) return [];
    if (typeof times !== 'number' || !(times >= 1 && Number.isFinite(times))) throw new Error(`prices[${i}]: beside_pay must be at least 1`);
    return [{ from: years[i]!.from, times }];
  });
}

/** What a yuan of pay stands for in a town family's income this month: 1 before the first figure, even steps between two, the last one after. */
export function besidePay(date: YM, rows: readonly BesidePay[] | undefined): number {
  const past = (rows ?? []).filter((x) => x.from <= date).at(-1), next = (rows ?? []).find((x) => x.from > date);
  if (!past) return 1;
  return next ? past.times + ((next.times - past.times) * (date - past.from)) / (next.from - past.from) : past.times;
}

/** content/slice/prices.yaml, compiled: each year's index (previous year = 100) as a multiple, in date order. */
export function compilePrices(raw: unknown): PriceYear[] {
  if (!Array.isArray(raw)) throw new Error('prices: expected a list');
  const out = raw.map((r: Record<string, unknown>, i) => {
    const index = (k: string): number => {
      const v = r[k];
      if (typeof v !== 'number' || !(v > 0 && Number.isFinite(v))) throw new Error(`prices[${i}]: ${k} must be above 0`);
      return v / 100;
    };
    return { from: parseYM(String(r.from)), food: index('food'), goods: (index('clothing') + index('daily_goods')) / 2, services: index('services') };
  });
  out.forEach((y, i) => { if (i > 0 && y.from < out[i - 1]!.from + 12) throw new Error('prices: the years must be in order and not overlap'); });
  return out;
}
