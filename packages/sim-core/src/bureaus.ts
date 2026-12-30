/**
 * bureaus.md: the city's bureaus. One the player has switched on orders the everyday public buildings of its own kind
 * by itself, once a quarter, out of the project money above a reserve the player sets. They are ordinary works orders on
 * ordinary cells: the same price, crews, pay and rules as the player's own. The same search answers "build one here".
 */
import { BUREAUS, DEFAULT_BUREAU_RESERVE, type Bureau } from './enums.js';
import type { SliceParams } from './params.js';
import type { GameState, PlayerAction } from './state.js';
import type { TickContent } from './ticks.js';
import { reachAt, type ByArea } from './service-reach.js';
import { buildPrices, moneyForProjects } from './fiscal.js';
import { facilityGain, needOf } from './needs.js';
import { gateAllows, publicSite, shortfall, type Shortfall } from './mapPlan.js';
import { applyWorksAction, pricedWorks, type WorksContent } from './orders.js';
import { SimValidationError } from './validation.js';
import { canGrow, liveOrder } from './works.js';

/** What each bureau may order. Hospitals, parks and culture stay the player's own decisions. */
export const BUREAU_BUILDS = { education: 'school', health: 'clinic', police: 'police_station' } as const satisfies Record<Bureau, string>;
export type BureauFacility = (typeof BUREAU_BUILDS)[Bureau];

/** What a district asks of a service and gets, counting what is on order. For the police, what the basic police leave. */
export interface DistrictCover { area: number; asked: number; served: number; short: number }
function coverOf(gaps: Shortfall, facility: BureauFacility): DistrictCover[] {
  const c = gaps.cover(facility);
  return [...c.demand].map(([area, asked]) => {
    const served = c.served.get(area) ?? 0;
    return { area, asked, served, short: Math.max(0, asked - served) };
  });
}
/** The three everyday services, district by district, in people (pupils for schools). */
export function districtCover(s: GameState, tick: TickContent, p: SliceParams): Record<Bureau, DistrictCover[]> | undefined {
  if (!p.needs || !s.needs || !p.works) return undefined;
  const gaps = shortfall(s, tick, p), visits = p.needs.per_person.health;
  const people = (rows: DistrictCover[], per: number) => rows.map((r) => ({ area: r.area, asked: r.asked / per, served: r.served / per, short: r.short / per }));
  return { education: coverOf(gaps, 'school'), health: people(coverOf(gaps, 'clinic'), visits), police: coverOf(gaps, 'police_station') };
}

const monthlyBills = (s: GameState) => s.history.obligationsDue.at(-1) ?? 0;
/** What the bureaus may order for now: project money above their reserve of last month's bills, and no more than their share of a year's income. */
export function bureauMoney(s: GameState, p: SliceParams, months = s.policy.bureaus?.reserveMonths ?? DEFAULT_BUREAU_RESERVE): number {
  const income = s.history.revenue.slice(-12).reduce((n, x) => n + x, 0);
  const ordered = s.worksOrders.reduce((n, o) => n + (o.bureau && o.stage !== 'cancelled' && o.committed > s.date - 12 ? o.budget : 0), 0);
  return Math.max(0, Math.min(moneyForProjects(s, p) - months * monthlyBills(s), (p.bureaus?.income_share ?? 1) * income - ordered));
}

const at = (s: GameState, c: number): [number, number] => [c % s.grid.width, Math.floor(c / s.grid.width)];
function siteIn(s: GameState, tick: TickContent, p: SliceParams, gaps: Shortfall, facility: BureauFacility, area: number): [number, number] | undefined {
  const cells = new Set(s.areas.find((a) => a.id === area && a.access === 'playable')?.cells ?? []);
  if (!cells.size) return undefined;
  return publicSite(s, tick, p, gaps, facility, cells, new Set())
    ?? (facility === 'school' ? publicSite(s, tick, p, gaps, facility, cells, new Set(), 1) : undefined);   // schools may stand closer where there is no other plot
}
const place = (s: GameState, facility: BureauFacility, site: readonly [number, number]): PlayerAction & { type: 'place_structure' } =>
  ({ type: 'place_structure', kind: 'facility', facility, cell: at(s, site[0]), attach: at(s, site[1]) });

/** Buildings looked at closely when choosing which to enlarge: those most of the people who go without could reach. */
const LOOKED_AT = 3;
const gainAt = (s: GameState, tick: TickContent, p: SliceParams, gaps: Shortfall, facility: BureauFacility, area: number, cell: number) =>
  facilityGain(s, p, facility, area, tick.network, cell, gaps.far(needOf(facility)), gaps.ways, gaps.coming(facility))?.people ?? 0;
/** What one building, or one enlargement, has room for, in people. */
const roomFor = (p: SliceParams, facility: BureauFacility) => p.works!.facilities[facility]!.capacity / (facility === 'clinic' ? p.needs!.per_person.health : 1);
/** The building in a district whose enlargement would take in the most people, if it fills enough of the new room (needs-and-mood §7). */
function growIn(s: GameState, tick: TickContent, p: SliceParams, gaps: Shortfall, facility: BureauFacility, area: number): [number, number] | undefined {
  const R = p.needs!.reach?.[facility], ways = gaps.ways, cells = s.areas.find((a) => a.id === area && a.access === 'playable')?.cells;
  if (!p.works!.facilities[facility]!.grow || !R || !ways || !cells) return undefined;
  const own = new Set(cells), short = gaps.short(facility);
  const near = s.structures.filter((x) => x.facility === facility && own.has(x.cell) && canGrow(s, p.works!, x))
    .map((x) => ({ x, who: short.reduce((n, h) => n + h.n * reachAt(R, ways.km(h.at, x.cell)), 0) }))
    .sort((a, b) => b.who - a.who || a.x.cell - b.x.cell).slice(0, LOOKED_AT)
    .map(({ x }) => ({ x, gain: gainAt(s, tick, p, gaps, facility, area, x.cell) }));
  const best = near.reduce<(typeof near)[number] | undefined>((m, q) => (!m || q.gain > m.gain ? q : m), undefined);
  return best && best.gain >= (p.bureaus?.wanted ?? 0) * roomFor(p, facility) ? [best.x.cell, best.x.attach] : undefined;
}

/** "Build one here": the order that helps a district most, a bigger school or clinic before a new one. Undefined when it has no place for either. */
export function autoSite(s: GameState, tick: TickContent, p: SliceParams, facility: BureauFacility, area: number): (PlayerAction & { type: 'place_structure' }) | undefined {
  if (!p.works || !p.needs || !s.needs) return undefined;
  const gaps = shortfall(s, tick, p), site = growIn(s, tick, p, gaps, facility, area) ?? siteIn(s, tick, p, gaps, facility, area);
  return site && place(s, facility, site);
}

/** The first month of a quarter: the bureau whose service is worst covered orders one building where the most go without, again and again until the money, the need or its limit runs out. */
export function runBureaus(s: GameState, tick: TickContent, p: SliceParams, wc: WorksContent): void {
  const on = s.policy.bureaus?.on ?? [], B = p.bureaus;
  // a building short of staff wants staff, not a second building beside it (public-servants.md §7)
  const usual = (): GameState => ((s.policy.staffing ?? 1) < 1 ? { ...s, policy: { ...s.policy, staffing: 1 } } : s);
  if (!B || !on.length || !p.works || !p.needs || !s.needs) return;
  const W = pricedWorks(p.works, buildPrices(s, p.works));
  const open = new Set<Bureau>(on);
  while (open.size) {
    // the worst covered service goes first each time, so one bureau can't take the money of the others
    const gaps = shortfall(usual(), tick, p);
    const cover = (b: Bureau) => { const rows = coverOf(gaps, BUREAU_BUILDS[b]); return rows.reduce((n, r) => n + r.served, 0) / Math.max(1, rows.reduce((n, r) => n + r.asked, 0)); };
    const worst = BUREAUS.filter((b) => open.has(b)).map((b) => [b, cover(b)] as const).reduce((m, x) => (x[1] < m[1] ? x : m))[0];
    if (!orderOne(worst, gaps)) open.delete(worst);
  }
  function orderOne(b: Bureau, gaps: Shortfall): boolean {
    const facility = BUREAU_BUILDS[b], sp = W.facilities[facility];
    if (!sp || (sp.forex_usd ?? 0) > s.fiscal.balances.forex) return false;
    const money = bureauMoney(s, p);
    if (sp.yuan * Math.min(1, sp.grow?.cost ?? 1) > money) return false;
    if (s.worksOrders.filter((o) => liveOrder(o) && o.placement?.facility === facility).length >= B!.at_once) return false;
    const far = gaps.far(needOf(facility)), u = usual();
    const poor = coverOf(gaps, facility).filter((r) => r.asked > 0 && r.served < B!.cover * r.asked).sort((x, y) => y.short - x.short || x.area - y.area);
    // a full district's people go to the nearest one with a plot, if enough of them would
    const tried = new Set<number>();
    const next = function* (): Generator<number> {
      for (const r of poor) yield r.area;
      for (const r of poor) yield* near(far.get(r.area));
    };
    for (const area of next()) {
      if (tried.has(area)) continue;
      tried.add(area);
      // a school or clinic that stands there gets bigger first
      const grown = growIn(u, tick, p, gaps, facility, area), site = grown ?? siteIn(u, tick, p, gaps, facility, area);
      if (!site || (!grown && (sp.yuan > money || gainAt(u, tick, p, gaps, facility, area, site[0]) < B!.wanted * roomFor(p, facility)))) continue;
      const a = place(s, facility, site);
      if (!gateAllows(s, tick, a)) continue;
      try { applyWorksAction(s, wc, a); } catch (e) { if (e instanceof SimValidationError) continue; throw e; }
      s.worksOrders.at(-1)!.bureau = b;
      return true;
    }
    return false;
  }
}
const near = (km: ByArea | undefined): number[] => [...(km ?? [])].filter(([, d]) => Number.isFinite(d)).sort((a, b) => a[1] - b[1] || a[0] - b[0]).map(([a]) => a);
