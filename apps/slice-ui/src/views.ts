/**
 * The UI's views (phase1-slice.md §11, §11.1): pure functions from the state and the slice to what the screens show.
 * They call sim-core's own derivations (fiscalViews, previewOffer, indicatorValue, scoreReview, verdict, zoneLabel)
 * and never re-derive them. main.ts only renders what these return.
 */
import {
  isEstate, FEN, FAILURE_CARD, RECALL_CARD, LOAN_CARD, modifierFactor, secretaryStanding, upgradableM2, clearanceTrial, buildableCells, DEFICIT_CARD, REVIEW_CARD, SHORTCUT_CARD, contractLive, fiscalViews, formatYM, indicatorValue,
  gdpNow, liveProject, moneyForProjects, obligationDue, unspentCommitments, previewOffer, runsOfCells, reachedEnd, scoreReview, tripChance, verdict,
  readiness, firstWaveCards, zoneFrontage, openingProtectedCells,
  zoneCellsAllowed, zoneLabel, cellsOfRuns, playableAreaOf, liveOrder, spatialViews, orderCrewCap, orderReachableCells, developableCells, placedSupply,
  prospectiveShare, utilityShare, sizeOffer, orderFactor, inducedServiceJobs, zoneLandM2, zoneRoomM2, largestRemainder, netLand, sumLand, type CellLand,
  VILLAGE_ARCHETYPES, SOURCE_KINDS, isPowerStation, areaTakes, poolFactor, poolShares, powerImportMaxKw, powerPool, importedKw, utilityShares, autoPowerQuote, fillableNow,
  buildPrices, cityPrices, pricedWorks, gatewayOpen, ROAD_CLASSES, allocateFreight, firmDemands, roadClasses, gatewayFor, deliveryShare, lateLoss, firmFreight, freightContent, freightNetwork, trafficByCell, crewPool, modifierLive,
  constructionCreditRoom, creditAt, grantFactor, quotaParams, realIllegalShare, regimeOf, shedScrutiny,
  type CardInstance, type CellRuns, type EventDef, type EventEffect, type CellWork, type GameState, type PlayerAction, type Slice, type SpatialViews,
  type StartSite, type WorksOrder, type Zone, type LandCoverClass, type SettlingCell, groundAt, landCoverAt, worstNeed, type NeedKind, type ValidationCode, type ValidationMeta,
  areaGrid, parkCells, holderOf, hostedCells, previewWorks, applyWorksAction, type RoadClass,
  DEFAULT_BUREAU_RESERVE,
} from '@sz/sim-core';
import { comparisonChip } from './comparison.js';
import { eventVariant, PLAN_IDS, type PlanId } from './chapters.js';
import { worstService } from './services-view.js';
import * as S from './strings.js';
import { place, type L } from './strings.js';
import { groundLabel, landNow } from './land-now.js';

const sum = (xs: readonly number[]) => xs.reduce((a, x) => a + x, 0);
const last = (xs: readonly number[]) => xs[xs.length - 1] ?? 0;
/** Chinese separators for the English ones: a full-width colon, and no space between words. */
const ZH_SEP: Readonly<Record<string, string>> = { ': ': '：', ' ': '' };
const cat = (a: L, b: L, sep = ' ', zhSep = ZH_SEP[sep] ?? sep): L => ({ zh: `${a.zh}${zhSep}${b.zh}`, en: `${a.en}${sep}${b.en}` });
const raw = (t: string): L => ({ zh: t, en: t });
/** A label then a value, as one localized string. */
const lv = (l: L, v: string): L => ({ zh: `${l.zh} ${v}`, en: `${l.en} ${v}` });
const joinL = (xs: readonly L[], sep: string): L => ({ zh: xs.map((x) => x.zh).join(sep), en: xs.map((x) => x.en).join(sep) });
export const yuan = (x: number) => {
  const r = Math.round(x);
  return `${r < 0 ? '−' : ''}¥${Math.abs(r).toLocaleString('en-US')}`;
};
export const num = (x: number) => {
  const r = Math.round(x);
  return (Object.is(r, -0) ? 0 : r).toLocaleString('en-US');
};
export const pct = (x: number) => `${(100 * x).toFixed(1)}%`;

// ---- names ----
// Place names (areas, sites, routes, precedent zones) are marked with place(): they stay bilingual (§11.1).

/** R11.1: short names for the map key and labels; the register keeps the full descriptions. */
export const SHORT_AREA: Readonly<Record<number, L>> = {
  2: { zh: '罗湖口岸', en: 'Luohu crossing' },
  4: { zh: '黄贝岭', en: 'Huangbeiling' },
  8: { zh: '蛇口', en: 'Shekou' },
  9: { zh: '南头', en: 'Nantou' },
  10: { zh: '福田', en: 'Futian' },
  11: { zh: '沙河', en: 'Shahe' },
  12: { zh: '南山', en: 'Nanshan' },
};
/** The plans the map can draw, one per chapter (chapters.md §11). `basis` says what a 1987 or 1992 block rests on. */
export { PLAN_IDS, type PlanId };
export type PlanBasis = 'record' | 'later_map' | 'guess';
/** R11.2: the core-basin January 1984 design map, copied by pipeline/m3d_historical_zones.py. Reference only. */
export interface HistoricalZone {
  id: string; name: L; use: string; intensity: string; stage: string;
  cellCount: number; cells: readonly number[]; label: readonly [number, number]; basis?: PlanBasis;
}
export interface HistoricalRoad { class: string; points: readonly (readonly [number, number])[] }
/**
 * R12: `zones` holds the proposal and works zones, then the reference areas (stage `reference`, use `civic`, `park` or
 * `yard`): Lizhi Park, the municipal compound and the yards, drawn on the plan though they have no game effect.
 */
export interface HistoricalPlan { id: PlanId; date: string; zones: readonly HistoricalZone[]; roads: readonly HistoricalRoad[] }
/** R12: the reference areas' fills on the 1984 plan. */
export const REFERENCE_COLOR: Readonly<Record<string, readonly [number, number, number]>> = {
  park: [96, 150, 84], civic: [128, 132, 158], yard: [120, 112, 104],
};
type PlanRuns = [number, number, number][];
const planCells = (runs: PlanRuns, width: number) =>
  runs.flatMap(([y, x0, x1]) => Array.from({ length: x1 - x0 + 1 }, (_, i) => y * width + x0 + i));
/** The fills of the 1987 and 1992 plans: the live zones' colours where a use is shared, so the two can be compared. */
export const PLAN_USE_COLOR: Readonly<Record<string, string>> = {
  industrial: '#966341', residential: '#d09a35', commercial: '#8f4f7c', village: '#7d6f5c',
  yard: '#5b6470', civic: '#4f77a8', park: '#5f8a3c', reserve: '#c9c39a',
};
/** The December 1987 and January 1992 plans (pipeline/m3e_target_plans.py, docs/research/target-plans-1987-1992.md). */
export function targetPlans(raw: string, width: number): HistoricalPlan[] {
  const data = JSON.parse(raw) as { plans: { id: PlanId; date: string; roads: HistoricalRoad[];
    zones: { id: string; name: L; use: string; stage: string; basis: PlanBasis; cellCount: number; runs: PlanRuns; label: [number, number] }[] }[] };
  return data.plans.map((p) => ({ id: p.id, date: p.date, roads: p.roads, zones: p.zones.map(({ runs, ...z }) => ({
    id: z.id, name: z.name, use: z.use, intensity: 'standard', stage: z.stage, basis: z.basis, cellCount: z.cellCount, label: z.label,
    cells: planCells(runs, width) })) }));
}
/** Parse data/starts/slice_historical_zones.json into cell indices for a grid of `width`. */
export function historicalPlan(raw: string, width: number): HistoricalPlan | null {
  const data = JSON.parse(raw) as { date?: string; zones?: { id: string; name: L; use: string; intensity: string;
    stage: string; cellCount: number; runs: [number, number, number][]; label: [number, number] }[];
    roads?: { class: string; points: [number, number][] }[];
    context?: { id: string; name: L; kind: string; cellCount: number; runs: [number, number, number][]; label: [number, number] }[] };
  if (!data.date || !Array.isArray(data.zones)) return null;
  const cells = (runs: PlanRuns) => planCells(runs, width);
  return { id: 'plan_1984', date: data.date, zones: [...data.zones.map((z) => ({
    id: z.id, name: z.name, use: z.use, intensity: z.intensity, stage: z.stage, cellCount: z.cellCount, label: z.label,
    cells: cells(z.runs),
  })), ...(data.context ?? []).map((c) => ({
    id: c.id, name: c.name, use: c.kind, intensity: 'standard', stage: 'reference', cellCount: c.cellCount, label: c.label,
    cells: cells(c.runs),
  }))], roads: data.roads ?? [] };
}

/** Built and cleared land on the satellite photo of 8 December 1987 (docs/research/ground-1987.md). Reference only. */
export interface GroundPhoto { built: CellRuns; cleared: CellRuns }
export const GROUND_COLOR: Readonly<Record<'built' | 'cleared', RGBA>> = { built: [122, 62, 72, 190], cleared: [226, 170, 74, 190] };
export function groundRgba(g: GroundPhoto, grid: GameState['grid']): Uint8ClampedArray {
  const px = new Uint8ClampedArray(grid.width * grid.height * 4);
  for (const k of ['built', 'cleared'] as const) for (const c of cellsOfRuns(g[k], grid)) px.set(GROUND_COLOR[k], c * 4);
  return px;
}

/** R11.1: the name the player sees; the register keeps the full historical name and its citation. */
export const SITE_NAME: Readonly<Record<string, L>> = {
  'site.sungang_freight': { zh: '笋岗货场', en: 'Sungang freight yard' },
};
export const siteName = (site: StartSite): L => SITE_NAME[site.id] ?? site.name;
export function distinctSiteName(site: StartSite, area: L | undefined): L | undefined {
  const label = place(siteName(site));
  return area?.zh === label.zh && area.en === label.en ? undefined : label;
}
export function areaName(s: GameState, id: number): L {
  if (SHORT_AREA[id]) return place(SHORT_AREA[id]!);
  const name = s.areas.find((a) => a.id === id)?.name;
  return name ? place(name) : cat(S.AREA, raw(` ${id}`), '');
}
/** A zone's zoneLabel: a place when it carries a precedent's name, otherwise chrome (`area · use #id`). */
export function zoneName(s: GameState, slice: Slice, id: number): L {
  const z = s.zones.find((x) => x.id === id);
  if (!z) return cat(S.ZONE, raw(` #${id}`), '');
  const precedents = slice.tick.precedents ?? [];
  const label = zoneLabel(s, z, precedents);
  const n = z.name;
  return n.kind === 'precedent' && precedents.some((p) => p.id === n.precedent) ? place(label) : label;
}
const named = <T extends { id: string; name: L }>(xs: readonly T[] | undefined, id: string) => xs?.find((x) => x.id === id)?.name;

/**
 * R13 A3: a refused action in the player's language. The code names the refusal; when the refusal is about a cell the
 * site is put in front (`Area (x,y): …`), and a land-cover class or a pair of numbers is appended. No raw `cell 123`.
 */
export function formatValidationError(s: GameState, code: ValidationCode, meta?: ValidationMeta, slice?: Slice): L {
  const base = S.VALIDATION_ERROR[code];
  if (code === 'held_by_neighbour' && meta?.neighbour !== undefined && slice) {
    const by = neighbourLabel(slice, meta.neighbour);
    return { zh: `${by.zh}${S.NEIGHBOUR.refused.zh}`, en: `${by.en} ${S.NEIGHBOUR.refused.en}` };
  }
  if (code === 'gate_locked' && meta?.gateNameZh !== undefined && meta.gateNameEn !== undefined
    && meta.openerNameZh !== undefined && meta.openerNameEn !== undefined) {
    return { zh: `${meta.gateNameZh}尚未开放：随${meta.openerNameZh}开放`,
      en: `${meta.gateNameEn} is locked: it opens with ${meta.openerNameEn}` };
  }
  if (meta?.cell !== undefined) {
    const areaId = playableAreaOf(s, meta.cell);
    const x = meta.cell % s.grid.width, y = Math.floor(meta.cell / s.grid.width);
    const loc: L = areaId ? cat(areaName(s, areaId), raw(` (${x},${y})`), '') : raw(`${x},${y}`);
    if (meta.landCover && S.LAND_COVER[meta.landCover]) return cat(loc, cat(base, S.LAND_COVER[meta.landCover]!, ': '), ': ');
    return cat(loc, base, ': ');
  }
  if (code === 'structure_needs_forex' && meta?.need !== undefined && meta?.have !== undefined) {
    return cat(base, raw(`${num(meta.need)} / ${num(meta.have)} USD`), ' · ');
  }
  if (code === 'power_import_cap' && meta?.max !== undefined && meta?.used !== undefined) {
    return cat(base, raw(`${num(meta.used)} / ${num(meta.max)} kW`), ' · ');
  }
  return base;
}

/** A card's title from content (events, investors) or the UI's strings (system cards); undefined if neither names it. */
export function cardTitle(slice: Slice, card: string): L | undefined {
  return named(slice.tick.events, card) ?? named(slice.tick.investors, card) ?? S.SYSTEM_CARDS[card];
}

/** An option's label: the event's own option names first, then the shared options, then sites; undefined if unnamed. */
export function optionLabel(s: GameState, slice: Slice, card: string, option: string): L | undefined {
  const ev = slice.tick.events.find((d) => d.id === card);
  const own = ev?.card?.options.find((o) => o.id === option)?.name;
  if (own) return own;
  if (S.OPTIONS[option]) return S.OPTIONS[option];
  const zone = /^accept:zone:(\d+)$/.exec(option);
  if (zone) return cat(S.ACCEPT_ZONE, zoneName(s, slice, Number(zone[1])));
  const prem = /^accept:premises:(\d+)$/.exec(option);
  if (prem) return cat(S.ACCEPT_PREMISES, areaName(s, Number(prem[1])));
  return undefined;
}

// ---- cards ----

export interface Line { label: L; value: L }
export interface CardView {
  id: string; card: string; title: L; interrupting: boolean; raised?: string; expires?: string;
  ids: readonly string[]; count: number;              // R11.1: identical emergent cards stack into one
  dispatch?: L;                                       // period document eyebrow (tutorials-dialogues-and-events.md §5)
  description?: L;                                    // R7: an event card's content description
  options: { id: string; label: L; badges: L[]; note?: L;   // note: R11.1's site status on an offer
    siteKind?: 'existing' | 'new_factory'; siteArea?: L }[];   // R13 A2: an investor site's kind and district
  lines: Line[];
}

/** R11.2: one figure across an offer's sites, split by site kind when that is what differs. */
function offerFigure(v: ReturnType<typeof previewOffer>, label: L, pick: (site: (typeof v.sites)[number]) => number | undefined,
  fmt: (n: number) => string): Line | undefined {
  const values = v.sites.map(pick);
  if (values.some((x) => x === undefined)) return undefined;
  const unique = [...new Set(values as number[])];
  if (!unique.length) return undefined;
  if (unique.length === 1) return { label, value: raw(fmt(unique[0]!)) };
  const byKind = new Map<string, Set<number>>();
  for (const [i, site] of v.sites.entries()) {
    const kind = site.premises;
    const set = byKind.get(kind) ?? new Set<number>();
    set.add(values[i]!);
    byKind.set(kind, set);
  }
  const order = ['existing', 'new_factory'] as const;
  if (unique.length === 2 && order.every((k) => (byKind.get(k)?.size ?? 0) <= 1)
    && order.some((k) => byKind.get(k)?.size === 1)) {
    const parts = order.filter((k) => byKind.get(k)?.size === 1).map((k) => {
      const n = [...byKind.get(k)!][0]!;
      return joinL([raw(fmt(n)), k === 'existing' ? S.T.inPremises! : S.T.inNewFactory!], ' ');
    });
    return { label, value: joinL(parts, ' · ') };
  }
  const min = Math.min(...unique), max = Math.max(...unique);
  return { label, value: raw(min === max ? fmt(min) : `${fmt(min)}–${fmt(max)}`) };
}

/** R11.2: an offer's project figures, and the one-line status shown under each site's button. */
function offerView(s: GameState, c: CardInstance, slice: Slice): {
  lines: Line[]; notes: Map<string, L>; kinds: Map<string, 'existing' | 'new_factory'>; areas: Map<string, L>;
} {
  const v = previewOffer(s, c, slice.params, slice.tick);
  const lines: Line[] = [
    { label: S.T.offerJobs, value: raw(num(v.jobs)) }, { label: S.T.powerNeed, value: raw(`${num(v.powerKw)} kW`) }];
  const figures: (Line | undefined)[] = [
    offerFigure(v, S.T.bedsNeeded!, (site) => site.bedsNeeded, num),
    offerFigure(v, S.T.perYearOutput!, (site) => site.perYear.output, yuan),
    offerFigure(v, S.T.cash!, (site) => site.fiscal?.cashThisQuarter, yuan),
    offerFigure(v, S.T.retained!, (site) => site.fiscal?.retainedTaxPerYear, yuan),
    offerFigure(v, S.T.newObligations!, (site) => site.fiscal?.newObligationsPerYear, yuan),
  ];
  for (const f of figures) if (f) lines.push(f);
  const notes = new Map<string, L>(), kinds = new Map<string, 'existing' | 'new_factory'>(), areas = new Map<string, L>();
  for (const site of v.sites) {
    const h = s.housing.find((q) => q.area === site.area);
    const bedsFree = h ? Math.max(0, h.beds.local + h.beds.rental - h.occupants.local - h.occupants.rental) : 0;
    // R13 A2: every site's note opens with its district, so two premises options never read alike
    const where = areaName(s, site.area);
    const parts = [where, lv(S.T.opensIn, String(site.opensInMonths)),
      site.powerFreeKw >= v.powerKw ? S.T.powerEnough! : S.T.powerShort!,
      bedsFree >= site.bedsNeeded ? S.T.bedsEnough! : S.T.bedsShort!];
    if (site.premises === 'existing' && site.premisesJobsFree !== undefined) parts.push(lv(S.T.premisesFree, num(site.premisesJobsFree)));
    notes.set(site.option, joinL(parts, ' · '));
    kinds.set(site.option, site.premises);
    areas.set(site.option, where);
  }
  return { lines, notes, kinds, areas };
}

function cardLines(s: GameState, slice: Slice, c: CardInstance): Line[] {
  const p = slice.params;
  const pl = (c.payload ?? {}) as Record<string, any>;
  const out: Line[] = [];
  if (c.card === LOAN_CARD) {
    out.push({ label: S.T.principal, value: raw(yuan(pl.principal)) }, { label: S.T.rate, value: raw(pct(pl.rate_month)) },
      { label: S.T.grace, value: raw(String(pl.grace_months)) }, { label: S.T.term, value: raw(String(pl.term_months)) });
  }
  if (c.card === DEFICIT_CARD) {
    out.push({ label: S.T.shortfall, value: raw(yuan(pl.shortfall)) }, { label: S.T.capacity, value: raw(yuan(pl.capacity)) });
  }
  if (c.card === REVIEW_CARD && pl.review) {
    const r = pl.review as GameState['reviews']['held'][number];
    const verdictL = joinL([r.pass ? S.T.pass : S.T.fail, ...(r.vetoed ? [S.T.vetoed] : [])], ', ');
    out.push({ label: S.T.score, value: { zh: `${r.score.toFixed(2)}（${verdictL.zh}）`, en: `${r.score.toFixed(2)} (${verdictL.en})` } });
    for (const it of r.items) {
      const v = isReviewShare(it.indicator) ? `${num(it.value * 100)}%` : it.indicator === 'projects_completed' ? it.value.toFixed(1) : num(it.value);
      out.push({ label: S.INDICATOR[it.indicator] ?? raw(it.indicator), value: raw(`${v} → ${it.score.toFixed(2)}`) });
    }
  }
  if (c.card === REVIEW_CARD && pl.review && !pl.review.pass && !pl.review.lightweight) {   // R22: what the failure costs
    const y = p.review.fail_year, trust = secretaryStanding(s);
    out.push({ label: S.T.provinceTrust, value: raw(`−${p.review.standing_fail} → ${num(trust)}`) },
      { label: S.MODIFIER_TARGET.investor_rate!, value: raw(`×${y.investor_rate} → ${formatYM(c.raisedAt + y.months)}`) },
      { label: S.MODIFIER_TARGET.grant!, value: raw(`×${y.grant} → ${formatYM(c.raisedAt + y.months)}`) });
    if (trustView(s, slice).last) out.push({ label: S.T.warning, value: S.T.lastWarning });
  }
  if (c.card === RECALL_CARD) out.push({ label: S.T.failedCount, value: raw(num(pl.failed)) });
  if (c.card === FAILURE_CARD) out.push({ label: S.T.scrutiny, value: raw(num(pl.scrutiny)) });
  if (pl.report) {
    const r = pl.report as { bar: number; roads: number; servicedLand: number; waterPower: number; forecastCards: number };
    out.push({ label: S.T.bar, value: raw(pct(r.bar)) }, { label: S.T.readyRoads, value: raw(pct(r.roads)) },
      { label: S.T.readyLand, value: raw(pct(r.servicedLand)) }, { label: S.T.readyWaterPower, value: raw(pct(r.waterPower)) },
      { label: S.T.forecast, value: raw(String(r.forecastCards)) });
  }
  if (pl.verdict) {                                        // chapters.md §2: the record at a chapter's end
    const v = pl.verdict as ReturnType<typeof verdict>;
    out.push({ label: S.T.residentsGrew, value: raw(`×${v.growth.residents.toFixed(1)}`) }, { label: S.T.gdpGrew, value: raw(`×${v.growth.gdp.toFixed(1)}`) },
      { label: S.T.reserve, value: raw(yuan(v.ledger.reserve)) }, { label: S.T.debt, value: raw(yuan(v.ledger.debtOutstanding)) },
      { label: S.T.illegalShare, value: raw(pct(v.illegalShare)) },
      { label: S.T.reviewsPassed, value: raw(`${s.reviews.held.filter((r) => r.pass).length} / ${s.reviews.held.length}`) });
  }
  if (pl.grantFactor !== undefined) {
    out.push({ label: S.T.grantFactor, value: raw(String(pl.grantFactor)) }, { label: S.T.recurring, value: raw(yuan(pl.recurring)) });
    if (pl.warning) out.push({ label: S.T.warning, value: raw(`${formatYM(pl.warning.from)} → ${pl.warning.factor}`) });
  }
  return out;
}

const plus = (l: L, n: number): L => lv(l, `${n >= 0 ? '+' : '−'}${num(Math.abs(n))}`);
const then = (a: L, b: L): L => ({ zh: `${a.zh}${b.zh}`, en: `${a.en}${b.en}` });

/** One effect's badges, read from params as the effect itself reads them (§11.2, R7); [] adds none. */
function effectBadge(d: EventDef, e: EventEffect, option: string, slice: Slice, count = 1, s?: GameState): L[] {
  const p = slice.params, n = (p.events[d.id] ?? {}) as Record<string, number | undefined>;
  const fc = slice.tick.fiscal, B = S.BADGE, px = s ? cityPrices(s) : 1;
  switch (e.kind) {
    case 'cost': return [lv(B.cost!, yuan(Math.round((n.cost ?? 0) * px) * count))];
    case 'scrutiny': return [plus(B.scrutiny!, (n.scrutiny ?? 0) * count)];
    case 'standing': return [plus(B.standing!, (n.standing ?? 0) * count)];
    case 'commit_choice': {
      const t = fc?.projects.find((x) => x.id === option);
      if (!t) return [];                                     // an option that is not a template commits nothing
      const budget = p.projects?.[t.id]?.budget === undefined ? undefined : s ? projectCost(s, slice, t.id).yuan : p.projects[t.id]!.budget;
      return [then(B.commits!, t.name), ...(budget !== undefined ? [lv(B.cost!, yuan(budget))] : [])];
    }
    case 'set_permit': return [then(B.permit!, S.PERMIT[option] ?? raw(option))];
    case 'rush': return [B.rush!];
    case 'sweep': return [lv(B.cost!, yuan(Math.round(p.sweep.cash_cost * px))), lv(B.sweepHides!, num(p.sweep.campaign_months)), B.sweepMood!];
    case 'contract_team': case 'crew_arrival': {          // R9 (§5.6): an arrival reads as the team it adds
      const t = fc?.teams.find((x) => x.id === e.team);
      return [then(B.team!, t?.name ?? raw(e.team))];
    }
    case 'cofinance': {
      // R9 (§11.2): a co-financed structure reads by its kind; the M4 form by its project template
      if (e.structure !== undefined) return [then(B.cofinance!, S.STRUCTURE[e.structure] ?? raw(e.structure))];
      const t = fc?.projects.find((x) => x.id === e.template);
      return [then(B.cofinance!, t?.name ?? raw(e.template!))];
    }
    case 'offer': {
      if (!e.terms) return [B.offer!];
      const terms: L[] = [];
      if (n.tax_holiday_months) terms.push(cat(raw(String(n.tax_holiday_months)), B.months!, ' '));
      if (n.land_fee_factor !== undefined) terms.push(cat(B.landFee!, raw(`×${n.land_fee_factor}`), ' '));
      return [terms.length ? cat(B.offerTerms!, joinL(terms, ' · '), ': ') : B.offerTerms!];
    }
    case 'offer_loan': return [B.loan!];
    case 'sez_open': return [B.sezOpen!];
    case 'set_regime': return [B.regime!];
    case 'unlock': {
      // R9 (§11.2): a key that opens tool gates names them
      const gs = (slice.tick.gates ?? []).filter((g) => g.requires === e.key);
      const opened = gs.length ? [then(B.opens!, { zh: gs.map((g) => g.name.zh).join('、'), en: gs.map((g) => g.name.en).join(', ') })] : [];
      return e.key.startsWith('investors.') ? [B.unlockInvestment!, ...opened] : opened.length ? opened : [B.unlock!];
    }
    case 'first_wave': return [B.firstWave!];
    case 'orders': return [lv(B.orders!, `×${n.factor ?? 1}`)];
    case 'veto': return [B.veto!];
    case 'chapter_end': return [B.chapterEnd!];
    case 'readiness_check': case 'budget_report': return [B.report!];
    case 'modifier': {                                     // R9 (§11.2): "Investor arrivals ×0.75 for 9 months"
      const f = n[e.factor ?? e.target] ?? 1, m = n[e.months ?? 'months'] ?? 0, t = S.MODIFIER_TARGET[e.target] ?? raw(e.target);
      return [{ zh: `${t.zh} ×${f}${B.monthsFor!.zh}${m}${B.months!.zh}`, en: `${t.en} ×${f}${B.monthsFor!.en} ${m} ${B.months!.en}` }];
    }
    case 'modifier_shift': {                               // R9: "‹source›'s effects end 3 months sooner"
      const m = n[e.months ?? 'months'] ?? 0, src = slice.tick.events.find((x) => x.id === e.source)?.name ?? raw(e.source);
      const w = m < 0 ? B.sooner! : B.later!;
      const possessive = src.en.endsWith('s') ? "' effects" : B.effectsOf!.en;
      return [{ zh: `${src.zh}${B.effectsOf!.zh}${w.zh}${Math.abs(m)}${B.months!.zh}`, en: `${src.en}${possessive} ${w.en} ${Math.abs(m)} ${B.months!.en}` }];
    }
    case 'credit_draw': return [lv(B.credit!, yuan(n.credit ?? 0))];
    case 'name_park': return [];                            // the card's own title says it
    case 'set_aside': {                                    // R13 C2: the protected site, named from content
      const lm = slice.tick.landmarks?.find((x) => x.id === e.site);
      return [then(B.setAside!, lm?.name ?? raw(e.site))];
    }
    case 'order_structure': {                              // R13 C2: a city-funded works order, by kind and cost
      const yuanCost = e.structure === 'power_station' || e.structure === 'power_substation' || e.structure === 'gas_turbine'
        ? (s ? cityWorks(s, slice) : p.works)?.structures[e.structure]?.yuan : undefined;
      return [then(B.ordersStructure!, S.STRUCTURE[e.structure] ?? raw(e.structure)),
        ...(yuanCost !== undefined ? [lv(B.cost!, yuan(yuanCost))] : [])];
    }
    case 'open_area': return [then(B.opensArea!, slice.init.areas.areas.find((a) => a.id === e.area)?.name ?? raw(`${e.area}`))];
    // semi-independent-zones.md §3: when it starts and how fast, what the public road costs, and what a city's word is worth
    case 'neighbour_starts': {
      const N = p.neighbours?.[e.neighbour], def = slice.tick.neighbours?.find((x) => x.id === e.neighbour);
      if (!N || !def) return [];
      const wait = N.start_months + (e.public_road ? N.public_road_months : 0);
      const starts: L = { zh: `${S.NEIGHBOUR.startsIn.zh}${wait}${B.months!.zh}`, en: `${S.NEIGHBOUR.startsIn.en} ${wait} ${wait === 1 ? 'month' : B.months!.en}` };
      if (!e.public_road) return [starts];
      return [starts, { zh: `${S.NEIGHBOUR.faster.zh} ×${N.public_road_pace}`, en: `${S.NEIGHBOUR.faster.en} ×${N.public_road_pace}` },
        ...(s ? publicRoadCost(s, slice, def.publicRoad) : [])];
    }
    case 'neighbour_backed': {
      const V = p.neighbours?.[e.neighbour]?.visitors;
      return V ? [{ zh: `${S.NEIGHBOUR.visitors.zh} ×${V.backed}`, en: `${S.NEIGHBOUR.visitors.en} ×${V.backed}` }] : [];
    }
    case 'neighbour_joins': case 'neighbour_opens': return [];  // the card's own words say it
    case 'buy_power': return [lv(B.buyPower!, `${num(n.kw ?? 0)} kW`)];
    default: { const never: never = e; return never; }
  }
}

/** What the public road through a neighbour would cost the city today, as an order badge. */
function publicRoadCost(s: GameState, slice: Slice, road: { path: [number, number][]; class: RoadClass }): L[] {
  const works = cityWorks(s, slice);
  if (!works) return [];
  try {
    const q = previewWorks(s, works, [{ type: 'build_road', path: road.path, class: road.class }], (c, a) => applyWorksAction(c, {
      params: slice.params, works, network: slice.startNetwork, buildable: slice.tick.buildable, landcover: slice.tick.landcover,
    }, a));
    return q.ok ? [lv(S.BADGE.cost!, yuan(q.orders.reduce((n, o) => n + o.budget, 0)))] : [];
  } catch { return []; }
}

/**
 * Each option's effect badges (§11.2, R7): derived from the on_answer effects that apply to it, so a badge cannot
 * disagree with what the option does. Effects applied when the event fired are not the option's. Pure.
 */
export function effectBadges(d: EventDef, slice: Slice, s?: GameState, count = 1): Record<string, L[]> {
  const out: Record<string, L[]> = {};
  for (const o of d.card?.options ?? []) {
    const bs = d.onAnswer.filter((e) => e.option === undefined || e.option === o.id).flatMap((e) => effectBadge(d, e, o.id, slice, count, s));
    out[o.id] = bs.length ? bs : [S.BADGE.noEffect!];
  }
  return out;
}

export function cardView(s: GameState, slice: Slice, c: CardInstance, count = 1, ids: readonly string[] = [c.id]): CardView {
  const ev = slice.tick.events.find((d) => d.id === c.card);
  const badges = ev ? effectBadges(ev, slice, s, count) : {};
  const offer = c.payload?.offer ? offerView(s, c, slice) : undefined;
  // R11.2: a shortcut card names the offer it belongs to; without this the queue shows identical cards.
  const shortcut = c.card === SHORTCUT_CARD ? c.payload?.offer as { archetype?: string; jobs?: number } | undefined : undefined;
  const from = shortcut?.archetype ? named(slice.tick.investors, shortcut.archetype) : undefined;
  const shortcutLine: Line[] = shortcut?.archetype
    ? [{ label: S.T.shortcutFrom, value: joinL([from ?? raw(shortcut.archetype), lv(S.T.offerJobs, num(shortcut.jobs ?? 0))], ' · ') }]
    : [];
  // R11.2: the SEZ priority card says what the first-wave mix actually is, instead of a wall of shared badges.
  const sezNote = (option: string): L | undefined => {
    if (c.card !== 'event.sez_established') return undefined;
    const mix = slice.params.sez?.priorities?.[option];
    if (!mix) return undefined;
    const total = Object.values(mix).reduce((n, w) => n + w, 0);
    if (!total) return undefined;
    const parts = Object.entries(mix).filter(([, w]) => w > 0).map(([id, w]) =>
      cat(named(slice.tick.investors, id) ?? raw(id), raw(`${Math.round(100 * w / total)}%`), ' '));
    return cat(S.T.firstWaveMix, joinL(parts, ' · '), ': ');
  };
  const variant = eventVariant(s, slice, c.card);
  const dispatch: L | undefined = variant?.dispatch
    ?? (c.card === SHORTCUT_CARD ? S.T.dispatchShortcut
      : c.payload?.offer ? S.T.dispatchOffer
      : c.card === LOAN_CARD ? S.T.dispatchLoan
      : c.card === DEFICIT_CARD ? S.T.dispatchDeficit
      : c.card === REVIEW_CARD || c.card === RECALL_CARD || c.card === FAILURE_CARD ? S.T.dispatchReview
      : ev ? S.T.dispatchDirective : undefined);
  const description = variant?.description ?? ev?.description;
  return {
    id: c.id, card: c.card, title: variant?.name ?? cardTitle(slice, c.card) ?? raw(c.card), interrupting: c.interrupting,
    ids, count,
    ...(dispatch ? { dispatch } : {}),
    ...(c.raisedAt !== undefined ? { raised: formatYM(c.raisedAt) } : {}),
    ...(c.expires !== undefined ? { expires: formatYM(c.expires) } : {}),
    ...(description ? { description } : {}),
    options: c.options.map((o) => {
      const note = offer?.notes.get(o) ?? sezNote(o);
      const kind = offer?.kinds.get(o), where = offer?.areas.get(o);
      return { id: o, label: variant?.options?.[o] ?? optionLabel(s, slice, c.card, o) ?? raw(o), badges: badges[o] ?? [],
        ...(note ? { note } : {}), ...(kind ? { siteKind: kind } : {}), ...(where ? { siteArea: where } : {}) };
    }),
    lines: [...(offer?.lines ?? []), ...shortcutLine, ...cardLines(s, slice, c)],
  };
}

/**
 * The stack: interrupting cards first, then the rest in order. Identical emergent cards fired more than
 * once in a quarter stack into one card with a count; one choice answers the group.
 */
export function cardStack(s: GameState, slice: Slice): CardView[] {
  const sorted = [...s.pendingCards].sort((a, b) => Number(b.interrupting) - Number(a.interrupting));
  const groups = new Map<string, CardInstance[]>();
  for (const c of sorted) {
    const ev = slice.tick.events.find((d) => d.id === c.card);
    const groupable = !c.interrupting && ev?.family === 'emergent';
    const key = groupable ? `emergent:${c.card}` : `card:${c.id}`;
    const list = groups.get(key);
    if (list) list.push(c); else groups.set(key, [c]);
  }
  return [...groups.values()].map(([c, ...rest]) => cardView(s, slice, c!, rest.length + 1, [c!.id, ...rest.map((q) => q.id)]));
}

// ---- the briefing ----

/**
 * The quarter's GDP (§11.2): the last three recorded months; before the first month is recorded (Turn 1), the quarter
 * at the current month's rate, 3 × gdpNow, so the first screen shows the starting economy rather than ¥0 (R7).
 */
export const quarterGdp = (s: GameState, slice: Slice) =>
  s.history.gdp.length ? sum(s.history.gdp.slice(-3)) : 3 * gdpNow(s, slice.params);

export interface Indicator { label: L; value: number; delta?: number; money?: boolean }
const presentNonlocal = (s: GameState) => sum(s.pops.map((g) => (g.registration === 'nonlocal' ? g.present : 0)));
const indicators = (s: GameState, slice: Slice): Indicator[] => [
  { label: S.T.residents, value: sum(s.pops.map((g) => g.stayedSixMonths)) },   // the resident measure (§5.9), from the state
  { label: S.T.presentNonlocal, value: presentNonlocal(s) },
  { label: S.T.firmJobs, value: sum(s.firms.map((f) => f.posted)) },
  { label: S.T.gdpQuarter, value: Math.round(quarterGdp(s, slice)), money: true },
  { label: S.T.moneyForProjects, value: Math.round(moneyForProjects(s, slice.params)), money: true },
  { label: S.T.scrutiny, value: Math.round(s.climate.scrutiny) },
];
// ---- R9 (§11.2): locked gates, the news and the live modifiers ----

/** "Opens with ‹opener›" for a gate id that is locked now; undefined when it is open (or ungated). */
export function gateLock(s: GameState, slice: Slice, gate: string): L | undefined {
  const g = (slice.tick.gates ?? []).find((x) => x.gate === gate);
  if (!g || s.events.unlocked.includes(g.requires)) return undefined;
  return { zh: `${S.T.opensWith.zh}${g.opener.name.zh}`, en: `${S.T.opensWith.en}${g.opener.name.en}` };
}

export interface NewsItem { id: string; desk: string; name: L; text?: L; letter: boolean }
/**
 * The news records fired since the previous turn's start (§11.2; on Turn 1 those fired at init,
 * and in a loaded save, which keeps no previous turn, those of the last three months): the opening letters
 * in full, then the lead in full, then at most two more as headlines; grouped under their desk, in that order.
 */
export function newsView(now: GameState, slice: Slice, before?: GameState): { desk: string; items: NewsItem[] }[] {
  const fresh = new Set((before ? now.events.fired.slice(before.events.fired.length)
    : now.events.fired.filter((f) => f.date >= now.date - 3)).map((f) => f.id));
  // R11.1: the office note's context now lives in old Liang's guide; do not print the note as a wall of text.
  const hidden = new Set(['news.1979q1.office_note']);
  const defs = slice.tick.events.filter((d) => d.family === 'news' && d.news && fresh.has(d.id) && !hidden.has(d.id));   // content order
  const letters = defs.filter((d) => d.news!.tone === 'opening'), rest = defs.filter((d) => d.news!.tone !== 'opening');
  const items: NewsItem[] = [
    ...letters.map((d) => ({ id: d.id, desk: d.news!.desk, name: d.name, ...(d.text ? { text: d.text } : {}), letter: true })),
    ...rest.slice(0, 1).map((d) => ({ id: d.id, desk: d.news!.desk, name: d.name, ...(d.text ? { text: d.text } : {}), letter: false })),
    ...rest.slice(1, 3).map((d) => ({ id: d.id, desk: d.news!.desk, name: d.name, letter: false })),
  ];
  const out: { desk: string; items: NewsItem[] }[] = [];
  for (const it of items) {
    const g = out.find((x) => x.desk === it.desk);
    if (g) g.items.push(it); else out.push({ desk: it.desk, items: [it] });
  }
  return out;
}
/** The live timed modifiers (§11.2): the target in words, the factor, the quarters left and the source's name. */
export function modifiersView(s: GameState, slice: Slice): { target: L; factor: number; quartersLeft: number; source: L }[] {
  return (s.events.modifiers ?? []).filter((m) => modifierLive(s, m)).map((m) => ({
    target: S.MODIFIER_TARGET[m.target] ?? raw(m.target), factor: m.factor,
    quartersLeft: Math.ceil((m.until - s.date + 1) / 3),
    source: slice.tick.events.find((d) => d.id === m.source)?.name ?? S.SYSTEM_CARDS[m.source] ?? raw(m.source),
  }));
}

/** The quarter's indicators, each with its change since the previous turn's start. */
export function briefing(now: GameState, slice: Slice, before?: GameState): { when: string; turn: number; rows: Indicator[] } {
  const a = indicators(now, slice), b = before ? indicators(before, slice) : undefined;
  return { when: formatYM(now.date), turn: now.turn + 1,
    rows: a.map((x, k) => (b ? { ...x, delta: x.value - b[k]!.value } : x)) };
}

// ---- R20: failed annual reviews carried into the next briefing ----

/** One missed indicator, with the amounts the review was scored against. */
export interface MissedReviewIndicator {
  indicator: string;
  label: L;
  actualValue: number;
  actual: string;
  targetValue?: number;
  target?: string;
  gap?: L;
}
/** A failed review held in the turn just ended (or the most recent one on a loaded save with no prior-turn state). */
export interface FailedReviewReport {
  date: number;
  at: string;
  score: number;
  passMark: number;
  veto?: { code: string; label: L };
  missed: MissedReviewIndicator[];
  detailMissing: boolean;
}

const isReviewShare = (indicator: string) => ['order_check', 'city_mood', 'recurring_coverage', 'services_met'].includes(indicator);

/** Format a review indicator using the UI's shared number, percentage and money forms. */
export const reviewIndicatorText = (indicator: string, x: number): string =>
  isReviewShare(indicator) ? pct(x)
    : indicator === 'projects_completed' ? x.toFixed(1)
      : indicator === 'exports_usd' || indicator === 'forex_earned_usd' ? `$${num(x)}`
        : num(x);

function failedReviewReport(r: GameState['reviews']['held'][number], position: number, slice: Slice, fallbackDate: number): FailedReviewReport {
  const targets = slice.tick.targets ?? [];
  const index = typeof r.index === 'number' && targets[r.index] ? r.index : position;
  const target = targets[index];
  const rawItems = Array.isArray(r.items) ? r.items : [];
  const missed: MissedReviewIndicator[] = [];
  for (const it of rawItems) {
    if (!it || typeof it.indicator !== 'string' || typeof it.value !== 'number' || !Number.isFinite(it.value)) continue;
    const def = target?.indicators.find((x) => x.indicator === it.indicator);
    const targetValue = def?.target;
    const inverse = it.indicator === 'order_check' || (def !== undefined && def.target < def.floor);
    const scored = typeof it.score === 'number' && Number.isFinite(it.score);
    const isMissed = scored
      ? it.score < 1 - 1e-9
      : targetValue !== undefined && (inverse ? it.value > targetValue : it.value < targetValue);
    if (!isMissed) continue;
    const actual = reviewIndicatorText(it.indicator, it.value);
    if (targetValue === undefined || !Number.isFinite(targetValue)) {
      missed.push({ indicator: it.indicator, label: S.INDICATOR[it.indicator] ?? raw(it.indicator), actualValue: it.value, actual });
      continue;
    }
    const diff = Math.max(0, inverse ? it.value - targetValue : targetValue - it.value);
    const gap: L = inverse && it.indicator === 'order_check'
      ? { zh: `${S.T.overBy.zh} ${(100 * diff).toFixed(1)} ${S.T.points.zh}`,
          en: `${S.T.overBy.en} ${(100 * diff).toFixed(1)} ${S.T.points.en}` }
      : inverse
        ? { zh: `${S.T.overBy.zh} ${reviewIndicatorText(it.indicator, diff)}`, en: `${S.T.overBy.en} ${reviewIndicatorText(it.indicator, diff)}` }
        : { zh: `${S.T.shortfall.zh} ${reviewIndicatorText(it.indicator, diff)}`, en: `${S.T.shortfall.en} ${reviewIndicatorText(it.indicator, diff)}` };
    missed.push({ indicator: it.indicator, label: S.INDICATOR[it.indicator] ?? raw(it.indicator), actualValue: it.value, actual,
      targetValue, target: reviewIndicatorText(it.indicator, targetValue), gap });
  }
  const rawVeto = (r as unknown as { vetoed?: unknown }).vetoed;
  const vetoCode = typeof rawVeto === 'string' && rawVeto.trim() ? rawVeto : rawVeto === true ? 'other' : undefined;
  const veto = vetoCode ? { code: vetoCode, label: S.VETO_REASON[vetoCode] ?? S.T.vetoReasonOther } : undefined;
  const date = typeof r.date === 'number' && Number.isFinite(r.date) ? r.date : fallbackDate;
  return {
    date, at: formatYM(date),
    score: typeof r.score === 'number' && Number.isFinite(r.score) ? r.score : 0,
    passMark: slice.params.review?.pass_mark ?? 0,
    ...(veto ? { veto } : {}),
    missed, detailMissing: rawItems.length === 0,
  };
}

/**
 * Failed annual reviews from the turn that just ended, for the top of the next briefing. Held records are append-only,
 * so the records beyond the prior turn's count are new. A loaded save has no prior-turn snapshot: its latest held
 * review is used only while it is still the freshly held one (the December review seen at January's turn start).
 * Old records without item details or targets still render.
 */
export function failedReviewsView(now: GameState, slice: Slice, before?: GameState): FailedReviewReport[] {
  const held = Array.isArray(now.reviews?.held) ? now.reviews.held : [];
  const entries = held.map((record, position) => ({ record, position }));
  const prior = before && Array.isArray(before.reviews?.held) ? before.reviews.held.length : undefined;
  let fresh: typeof entries;
  if (prior !== undefined) {
    fresh = entries.slice(prior);
  } else {
    const last = entries[entries.length - 1];
    fresh = last && last.record && now.date >= last.record.date && now.date - last.record.date <= 1 ? [last] : [];
  }
  return fresh.filter(({ record }) => record && record.pass === false)
    .map(({ record, position }) => failedReviewReport(record, position, slice, now.date));
}

// ---- panels ----

export function ledgerView(s: GameState, slice: Slice) {
  const v = fiscalViews(s, slice.params, slice.tick.fiscal);
  return {
    recurring: v.recurring, projects: v.projects, forexUsd: v.importAccessUSD, borrowing: v.borrowingCapacity,
    balances: { ...s.fiscal.balances },
    obligations: Object.entries(v.obligationsByKind).map(([k, x]) => ({ label: S.OBLIGATION[k] ?? raw(k), value: x })),
    settledLoans: v.loans.filter((l) => l.outstanding <= 0).length,
    loans: v.loans.filter((l) => l.outstanding > 0).map((l) => ({ id: l.id, kind: S.LOAN_KIND[l.kind] ?? raw(l.kind), outstanding: l.outstanding,
      next: l.schedule.filter((e) => e.date >= s.date).slice(0, 4).map((e) => ({ at: formatYM(e.date), principal: e.principal, interest: e.interest })) })),
    regime: named(slice.tick.fiscal?.regimes, s.fiscal.regime) ?? raw(s.fiscal.regime),
  };
}

export function areaView(s: GameState, id: number) {
  const a = s.areas.find((x) => x.id === id);
  if (!a) return undefined;
  const pops = s.pops.filter((g) => g.area === id);
  const h = s.housing.find((x) => x.area === id);
  return {
    name: place(a.name), access: a.access,
    pops: pops.map((g) => ({ label: S.POP_KIND[g.kind] ?? raw(g.kind), size: g.size, present: g.present })),
    housing: h ? { beds: h.beds, occupants: h.occupants, crowding: h.crowding, rent: h.rent } : undefined,
    jobs: s.labour.jobs.filter((j) => j.area === id).map((j) => ({ label: S.SECTOR[j.sector] ?? raw(j.sector), jobs: j.jobs, filled: j.filled })),
    utilities: a.utilities, facilities: a.facilities, illegalFloorShare: a.illegalFloorShare, roadKm: a.roadKm,
    firms: s.firms.filter((f) => f.area === id).length,
  };
}

export type RiskBand = 'low' | 'medium' | 'high';
/** Discipline risk as a hint: the chance of a fall within a year, banded. A hint only: the number stays hidden. */
export function riskBand(risk: number, slice: Slice): RiskBand {
  if (!(risk > 0)) return 'low';
  const year = 1 - Math.pow(1 - tripChance(risk, slice.params), 12);
  return year < 0.25 ? 'medium' : 'high';
}
/** The unlock key content sets when the mandate is met (content/slice/events.yaml, event.mandate_met). */
export const MANDATE_MET = 'mandate.met';
const SEZ_EVENT = 'event.sez_established';
/** The mandate (§5.8): the SEZ's chosen priority, named by its card's option in content, and whether it is met. */
export function mandateView(s: GameState, slice: Slice): { priority?: L; met: boolean } {
  const priority = s.sez.priority ? optionLabel(s, slice, SEZ_EVENT, s.sez.priority) : undefined;
  return { ...(priority ? { priority } : {}), met: s.events.unlocked.includes(MANDATE_MET) };
}
const leaderName = (s: GameState, slice: Slice, id: string): L =>
  [...s.leadership.leaders, ...s.leadership.bench, ...slice.init.leaders].find((l) => l.id === id)?.name ?? raw(id);
/** R22 (§5.8): the province's trust is the Secretary's standing; `last` when one more failed review ends the run. */
export function trustView(s: GameState, slice: Slice) {
  const R = slice.params.review, trust = secretaryStanding(s);
  return { trust, pass: R.standing_pass, fail: R.standing_fail, last: trust - R.standing_fail <= R.recall_at };
}
/** village-choice §2: what the city can do about an area's illegal village floor, besides nothing. */
export const VILLAGE_UPGRADE = 'project.village_upgrade';
export const VILLAGE_CHOICES = [VILLAGE_UPGRADE, 'project.village_clearance', 'project.village_rehousing'] as const;
/** The floor a village project would cover in an area now. */
export const villageProjectM2 = (s: GameState, slice: Slice, template: string, area: number) =>
  Math.min(slice.params.projects[template]?.m2_max ?? 0, upgradableM2(s, area));
const trials = new WeakMap<GameState, Map<number, { people: number; unplaced: number }>>();
export function villageView(s: GameState, slice: Slice, area: number) {
  const all = upgradableM2(s, area), ban = s.villagePlots.find((v) => v.area === area)?.noBuildUntil;
  const choices = VILLAGE_CHOICES.filter((id) => slice.params.projects[id]).map((id) => {
    const m2 = villageProjectM2(s, slice, id, area), pp = slice.params.projects[id]!;
    return { id, m2, cost: projectCost(s, slice, id, 0, m2).yuan, months: pp.work_months, enough: m2 >= pp.m2_min!, clears: pp.no_build_months !== undefined, rehouse: pp.rehouse === true };
  });
  const clearing = choices.find((c) => c.clears && c.enough), of = trials.get(s) ?? new Map<number, { people: number; unplaced: number }>();
  trials.set(s, of);
  if (clearing && !of.has(area)) of.set(area, clearanceTrial(s, slice.params, area, clearing.m2, slice.tick.network));
  const here = s.fiscal.projects.filter((x) => x.area === area && (VILLAGE_CHOICES as readonly string[]).includes(x.template));
  return { all, choices, trial: clearing ? of.get(area) : undefined, live: here.find(liveProject),
    last: here.filter((x) => x.stage === 'done').at(-1), ban: ban !== undefined && ban > s.date ? ban : undefined };
}
export function leadersView(s: GameState, slice: Slice) {
  return {
    mandate: mandateView(s, slice),
    leaders: s.leadership.leaders.map((l) => ({
      id: l.id, name: l.name, role: S.ROLE[l.role] ?? raw(l.role), traits: l.traits.map((t) => S.TRAIT[t] ?? raw(t)),
      rapport: l.rapport, standing: l.standing, risk: S.RISK[riskBand(l.disciplineRisk, slice)],
      shortcuts: s.leadership.entangled.filter((e) => e.leader === l.id).length,
    })),
    falls: s.falls.map((f) => ({ at: formatYM(f.date), leader: leaderName(s, slice, f.leader), replacedBy: leaderName(s, slice, f.replacedBy) })),
  };
}

/** This year's review (the k-th December review takes the k-th target) scored as if held now, and the reviews held. */
export function reviewView(s: GameState, slice: Slice) {
  const t = slice.tick.targets?.[s.reviews.held.length];
  const now = t ? scoreReview(s, slice.params, t) : undefined;
  return {
    next: t && now ? { lightweight: t.lightweight, score: now.score, items: t.indicators.map((x, k) => ({
      label: S.INDICATOR[x.indicator] ?? raw(x.indicator), indicator: x.indicator, floor: x.floor, target: x.target, weight: x.weight,
      value: now.items[k]!.value, score: now.items[k]!.score, share: isReviewShare(x.indicator) })) } : undefined,
    held: s.reviews.held.map((r) => ({ at: formatYM(r.date), score: r.score, pass: r.pass, vetoed: r.vetoed })),
    indicatorNow: (k: Parameters<typeof indicatorValue>[2]) => indicatorValue(s, slice.params, k),
  };
}

export function verdictView(s: GameState, slice: Slice) {
  return reachedEnd(s) ? verdict(s, slice.params, slice.tick.fiscal!) : undefined;
}

export function projectsView(s: GameState, slice: Slice) {
  return s.fiscal.projects.filter(liveProject).map((x) => ({
    id: x.id, name: named(slice.tick.fiscal?.projects, x.template) ?? raw(x.template),
    where: x.zone !== undefined ? zoneName(s, slice, x.zone) : areaName(s, x.area),
    stage: S.STAGE[x.stage] ?? raw(x.stage), waiting: x.waiting ? S.WAITING[x.waiting] : undefined,
    progress: x.workTotal ? x.workDone / x.workTotal : 0, budget: x.budget, spent: x.spent, priority: x.priority,
  }));
}
export function teamsView(s: GameState, slice: Slice) {
  return (slice.tick.fiscal?.teams ?? []).filter((t) => !t.eventOnly && t.modes.includes('pool')).map((t) => ({
    id: t.id, name: t.name, live: s.fiscal.contracts.some((c) => c.team === t.id && contractLive(s, c)),
    costPerMonth: (slice.params.teams[t.id]?.cost_per_month ?? 0) * cityPrices(s), crew: slice.params.teams[t.id]?.crew ?? 0,
  }));
}
/** The cells site preparation would service in a zone: sim-core's buildable cells, less the land already serviced. */
export function siteCells(s: GameState, slice: Slice, runs: CellRuns): number {
  const served = new Set(cellsOfRuns(s.servicedLand, s.grid));
  return buildableCells(s, runs, slice.tick.buildable).filter((c) => !served.has(c)).length;
}
/** A project's cost before committing: its budget, or per cell for site preparation (cells from siteCells). */
export function projectCost(s: GameState, slice: Slice, template: string, cells = 0, m2 = 0): { yuan: number; forexUsd: number } {
  const pp = slice.params.projects[template];
  if (!pp) return { yuan: 0, forexUsd: 0 };
  return { yuan: Math.round((pp.budget ?? (pp.budget_per_m2 !== undefined ? pp.budget_per_m2 * m2 : (pp.budget_per_cell ?? 0) * cells)) * buildPrices(s, slice.params.works)), forexUsd: pp.forex_usd ?? 0 };
}

// ---- the queue, and zones drawn this turn ----

/** Whether an action makes a new zone: drawing one, or changing the use of part of a block (zoning §4.3). */
export const makesZone = (a: PlayerAction): a is PlayerAction & ({ type: 'create_zone' } | { type: 'change_use' } | { type: 'sell_land' }) =>
  a.type === 'create_zone' || ((a.type === 'change_use' || a.type === 'sell_land') && a.runs !== undefined);
/** The id the k-th queued action's zone will get, if it creates one: nextZoneId + the zones queued before it. */
export function queuedZoneIds(s: GameState, queue: readonly PlayerAction[]): Map<number, number> {
  const out = new Map<number, number>();
  let next = s.nextZoneId;
  queue.forEach((a, k) => { if (makesZone(a)) out.set(k, next++); });
  return out;
}

/** Cells a new zone may take: zoneCellsAllowed's clip, less the zones already queued this turn. */
export function clipZone(s: GameState, queue: readonly PlayerAction[], runs: CellRuns, protectedCells?: ReadonlySet<number>): CellRuns {
  const queued = new Set(queue.flatMap((a) => (a.type === 'create_zone' ? cellsOfRuns(a.runs, s.grid) : [])));
  return zoneCellsAllowed(s, runsOfCells(cellsOfRuns(runs, s.grid).filter((c) => !queued.has(c)), s.grid.width), undefined, protectedCells);
}

/** A drawn rectangle's cells (inclusive corners), clipped by clipZone. */
export function previewZone(s: GameState, queue: readonly PlayerAction[], x0: number, y0: number, x1: number, y1: number,
  protectedCells?: ReadonlySet<number>): CellRuns {
  const [ax, bx] = [Math.max(0, Math.min(x0, x1)), Math.min(s.grid.width - 1, Math.max(x0, x1))];
  const [ay, by] = [Math.max(0, Math.min(y0, y1)), Math.min(s.grid.height - 1, Math.max(y0, y1))];
  if (ax > bx || ay > by) return [];
  const runs: CellRuns = [];
  for (let y = ay; y <= by; y++) runs.push([y, ax, bx]);
  return clipZone(s, queue, runs, protectedCells);
}

const busName = (s: GameState, id: number): L => s.buses?.lines.find((l) => l.id === id)?.name ?? raw(`#${id}`);
export function actionLabel(s: GameState, slice: Slice, queue: readonly PlayerAction[], k: number): L {
  const a = queue[k]!;
  switch (a.type) {
    case 'set_enforcement': return cat(S.T.enforcement, S.ENFORCEMENT[a.level] ?? raw(a.level), ': ');
    case 'set_import_quota': return cat(S.T.importQuota, S.IMPORT_QUOTA[a.level] ?? raw(a.level), ': ');
    case 'set_permit_regime': return cat(S.T.permits, S.PERMIT[a.regime] ?? raw(a.regime), ': ');
    case 'set_auto_power': return cat(S.T.autoPowerTitle, a.enabled
      ? lv(S.T.policyOn, `${Math.round((a.maxBudgetShare ?? s.policy.autoPower?.maxBudgetShare ?? 0.15) * 100)}%`)
      : S.T.policyOff, ': ');
    case 'set_auto_repay': {
      const m = a.reserveMonths ?? s.policy.autoRepay?.reserveMonths ?? 6;
      return cat(S.T.autoRepayTitle, a.enabled
        ? { zh: `${S.T.policyOn.zh} · ${m}${S.BADGE.months!.zh}`, en: `${S.T.policyOn.en} · ${m} ${S.BADGE.months!.en}` }
        : S.T.policyOff, ': ');
    }
    case 'set_staffing': return cat(S.STAFFING.title, raw(`${Math.round(a.share * 100)}%`), ': ');
    case 'set_bureaus': {
      const m = a.reserveMonths ?? s.policy.bureaus?.reserveMonths ?? DEFAULT_BUREAU_RESERVE;
      return cat(S.T.bureausTitle, a.on.length ? joinL([...a.on.map((b) => S.BUREAU[b]!), { zh: `${m}${S.BADGE.months!.zh}`, en: `${m} ${S.BADGE.months!.en}` }], ' · ') : S.T.policyOff, ': ');
    }
    case 'set_auto_crews': return cat(S.T.autoCrewsTitle, a.enabled ? S.T.policyOn : S.T.policyOff, ': ');
    case 'create_zone': {
      const cells = a.runs.reduce((t, [, x0, x1]) => t + x1 - x0 + 1, 0);
      const tplName = a.template ? named(slice.tick.precedents, a.template) : undefined;
      const tpl = tplName ? place(tplName) : undefined;
      return cat(cat((a.housing === 'family' ? S.HOUSING_FOR.family : S.LAND_USE[a.use]) ?? raw(a.use), tpl ?? raw(`#${queuedZoneIds(s, queue).get(k)}`), ' ', ' '),
        { zh: `（${cells}${S.T.cells.zh}）`, en: ` (${cells} ${S.T.cells.en})` }, '');
    }
    case 'remove_zone': return cat(S.T.removeZone, zoneName(s, slice, a.zone), ': ');
    case 'commit_project': {
      const name = named(slice.tick.fiscal?.projects, a.template) ?? raw(a.template);
      const where = a.zone !== undefined ? zoneName(s, slice, a.zone) : areaName(s, a.area ?? 0);
      return cat(cat(S.T.commit, name, ': '), where, ' · ');
    }
    case 'cancel_project': return cat(S.T.cancel, raw(` #${a.project}`), '');
    case 'contract_team': return cat(S.T.contract, named(slice.tick.fiscal?.teams, a.team) ?? raw(a.team), ': ');
    case 'set_project_priority': return cat(cat(S.T.priority, raw(` #${a.project}`), ''), S.PRIORITY[a.priority] ?? raw(a.priority), ': ');
    case 'edit_zone': {
      const count = (runs: CellRuns | undefined) => (runs ? cellsOfRuns(runs, s.grid).length : 0), [more, less] = [count(a.add), count(a.remove)];
      const what: L[] = [...(a.intensity ? [cat(S.BLOCK.plan, S.INTENSITY[a.intensity]!)] : []), ...(more ? [lv(S.SHAPE.add, `+${more}`)] : []), ...(less ? [lv(S.SHAPE.trim, `−${less}`)] : []), ...(a.services === undefined ? [] : [a.services ? S.ESTATE.start : S.ESTATE.stop])];
      return cat(zoneRef(s, slice, a.zone), what.length ? joinL(what, ' · ') : S.T.zones, ': ');
    }
    case 'change_use': return cat(zoneRef(s, slice, a.zone), joinL([a.convert ? S.CHANGE.move : S.CHANGE.open, S.PLANNED_FOR[a.use] ?? raw(a.use),
      ...(a.runs ? [raw(`${cellsOfRuns(a.runs, s.grid).length} ha`)] : [])], ' · '), ': ');
    case 'sell_land': return cat(zoneRef(s, slice, a.zone), joinL([S.SALE.open, S.SALE_MODE[a.mode]!, ...(a.runs ? [raw(`${cellsOfRuns(a.runs, s.grid).length} ha`)] : [])], ' · '), ': ');
    case 'firm_ground': return cat(zoneRef(s, slice, a.zone), S.BLOCK.firm, ': ');
    case 'rename_zone': return cat(S.T.zones, zoneRef(s, slice, a.zone), ': ');
    case 'commit_works': {
      const n = a.cells ? cellsOfRuns(a.cells, s.grid).length : undefined;
      const where = zoneRef(s, slice, a.zone), ids = queuedZoneIds(s, queue);
      const isPark = s.zones.find((z) => z.id === a.zone)?.use === 'park' || queue.some((q, i) => q.type === 'create_zone' && q.use === 'park' && ids.get(i) === a.zone);
      return cat(cat(S.orderKind({ kind: 'service', ...(a.upgrade ? { upgrade: true } : {}), ...(isPark ? { park: true } : {}) }), where, ': '), n === undefined ? raw('') : { zh: `（${n}${S.T.cells.zh}）`, en: ` (${n} ${S.T.cells.en})` }, '');
    }
    case 'build_road': {
      const [x0, y0] = a.path[0] ?? [0, 0], [x1, y1] = a.path[a.path.length - 1] ?? [0, 0];
      return cat(S.ORDER_KIND.road!, raw(`${x0},${y0} → ${x1},${y1}`), ': ');
    }
    case 'place_structure': {
      const kind = a.kind === 'facility' && a.facility ? S.FACILITY[a.facility] ?? raw(a.facility) : S.STRUCTURE[a.kind] ?? raw(a.kind);
      const grows = a.kind === 'facility' && s.structures.some((q) => q.facility === a.facility && q.cell === a.cell[1] * s.grid.width + a.cell[0]);
      return cat(grows ? cat(S.T.enlargement, kind, '', ' ') : kind, cat(areaName(s, playableAreaOf(s, a.cell[1] * s.grid.width + a.cell[0])), raw(` · ${a.cell[0]},${a.cell[1]}`), ''), ': ');
    }
    case 'cancel_works': return cat(S.T.cancel, cat(orderName(s, a.order), raw(a.cells ? ` (${cellsOfRuns(a.cells, s.grid).length})` : ''), ''), ': ');
    case 'set_works_paused': return cat(a.paused ? S.T.pause : S.T.resume, orderName(s, a.order), ': ');
    case 'set_works_priority': return cat(cat(S.T.priority, orderName(s, a.order), ' ', ' · '), S.PRIORITY[a.priority] ?? raw(a.priority), ': ');
    case 'set_works_crews': return cat(cat(S.T.crews, orderName(s, a.order), ' ', ' · '), raw(String(a.crews)), ': ');
    case 'set_works_pace': return cat(cat(S.T.pace, orderName(s, a.order), ' ', ' · '), S.PACE[a.pace] ?? raw(a.pace), ': ');
    case 'buy_power': return cat(S.T.buyPower, raw(`${num(a.kw)} kW`), ' ', ' ');
    case 'repay_loans': return cat(S.T.repayLoan, raw(yuan(a.amount)), ': ');
    case 'draw_credit': return cat(S.T.drawCredit, raw(yuan(a.amount)), ': ');
    case 'create_bus_line': return { zh: `开通公交线路：${a.stops.length} 站，${a.fleet} 辆车`, en: `Open a bus line: ${a.stops.length} stops, ${a.fleet} buses` };
    case 'edit_bus_line': return cat(busName(s, a.line), joinL([...(a.active !== undefined ? [a.active ? S.T.busResume : S.T.busStop] : []), ...(a.fleet !== undefined ? [{ zh: `${a.fleet} 辆车`, en: `${a.fleet} buses` }] : [])], ', '), ': ');
    case 'remove_bus_line': return cat(S.T.busClose, busName(s, a.line), ': ');
    default: return raw((a as { type: string }).type);
  }
}

// ---- map overlays (§11): one RGBA pixel per cell ----

export const OVERLAY_LAYERS = ['areas', 'land_use', 'plan_1984', 'ground_1987', 'stages', 'network', 'traffic', 'utilities', 'held', 'demand', 'occupancy', 'illegal',
  'service_gap', 'mood', 'gap_school', 'gap_health', 'gap_leisure', 'gap_culture', 'gap_safety', 'buildable', 'land_cover'] as const;
export type OverlayLayer = (typeof OVERLAY_LAYERS)[number];
export type RGBA = [number, number, number, number];

/** A 0..1 value to a yellow-to-red ramp, half transparent. */
export function ramp(v: number): RGBA {
  const t = Math.max(0, Math.min(1, v));
  return [Math.round(240 - 40 * t), Math.round(220 - 180 * t), Math.round(120 - 90 * t), 170];
}
export const USE_COLOR: Record<string, RGBA> = {
  industrial: [126, 82, 160, 210], residential: [214, 192, 148, 210], commercial: [54, 96, 160, 210],
  reserve: [120, 160, 110, 200], park: [64, 132, 72, 220], civic: [128, 132, 158, 220],
};
const PLAYABLE: RGBA = [255, 236, 120, 60], CARD_ONLY: RGBA = [200, 150, 80, 60];
/** R8a (phase1-slice §5.5, §11.1): one colour per land-cover class. */
export const LAND_COVER_COLOR: Record<LandCoverClass, RGBA> = {
  water: [70, 120, 190, 200], tidal_flat: [140, 170, 190, 200], pond: [90, 170, 190, 210], hill: [110, 120, 90, 190],
  village: [170, 80, 60, 220], town: [120, 60, 70, 220], upland: [170, 160, 90, 180], lowland_farm: [190, 210, 120, 170],
  transport_yard: [120, 112, 104, 210],
};
/** Distinct colours for reclaimable wetland/sea and filled ground once reclamation unlocks (land-reclamation.md). */
export const FILL_COVER_COLOR: Readonly<Record<'wetland' | 'sea' | 'filled', RGBA>> = {
  wetland: [72, 188, 162, 225], sea: [64, 168, 226, 225], filled: [198, 176, 126, 210],
};

/** The mean of a value over the people it is known for, in an area or the whole slice. */
function peopleMean(s: GameState, of: (g: GameState['pops'][number]) => number | undefined, area?: number): number | undefined {
  let total = 0, n = 0;
  for (const g of s.pops) {
    const v = area === undefined || g.area === area ? of(g) : undefined;
    if (v !== undefined) { total += v * g.size; n += g.size; }
  }
  return n > 0 ? total / n : undefined;
}
const moodBand = (m: number): 'low' | 'mid' | 'high' => (m < 0.45 ? 'low' : m < 0.65 ? 'mid' : 'high');

/** needs-and-mood §7: a facility's capacity in its own unit. */
export function facilityCapacity(facility: string | undefined, capacity: number): L {
  const unit = S.FACILITY_UNIT[facility ?? ''] ?? S.T.places;
  return { zh: `${num(capacity)} ${unit.zh}`, en: `${num(capacity)} ${unit.en}` };
}
/** chapters.md §4: the works params at this month's building prices. */
export const cityWorks = (s: GameState, slice: Slice) => slice.params.works && pricedWorks(slice.params.works, buildPrices(s, slice.params.works));
/** §8: what a facility costs a month once it opens: pay, service and upkeep. */
export function facilityMonthly(s: GameState, slice: Slice, facility: string, grows = false): number {
  const W = cityWorks(s, slice), f = W?.facilities[facility];
  return W && f ? Math.round((f.staff ?? 0) * s.labour.wage.state + f.capacity * (f.service_per_place_month ?? 0) * cityPrices(s) + (f.yuan * (grows ? f.grow!.cost : 1) * W.maint_rate_year) / 12) : 0;
}

export interface MoodRow { label: L; mood: number; word: L; worst?: L }
/** needs-and-mood §8: the city's mood, and each group's of an area with the need it misses most. Undefined before the first month. */
export function moodView(s: GameState, slice: Slice, area: number): { city: MoodRow; groups: MoodRow[] } | undefined {
  const mood = peopleMean(s, (g) => (g.needs ? g.mood : undefined));
  if (mood === undefined) return undefined;
  const missing = new Map<NeedKind, number>();                 // people, by the need they miss most
  for (const g of s.pops) { const w = worstNeed(g, slice.params); if (w) missing.set(w, (missing.get(w) ?? 0) + g.size); }
  const top = [...missing].sort((a, b) => b[1] - a[1])[0]?.[0];
  const line = (label: L, m: number, w?: NeedKind): MoodRow => ({ label, mood: m, word: S.PEOPLE_MOOD[moodBand(m)], ...(w ? { worst: S.NEED[w]! } : {}) });
  return { city: line(S.T.cityMood, mood, top),
    groups: s.pops.filter((g) => g.area === area && g.needs).map((g) => line(S.POP_KIND[g.kind] ?? raw(g.kind), g.mood, worstNeed(g, slice.params))) };
}

/** traffic-and-logistics §8: what last month's jams cost the firms of an area, or of the whole city, weighted by who works there. */
export function jamView(s: GameState, slice: Slice, area?: number): { minutes: number; output: number; goods: number } | undefined {
  const t = s.traffic, T = slice.params.traffic, fc = freightContent(slice.params, slice.tick.network, slice.tick.gateways);
  if (!t || !T?.felt || !fc) return undefined;
  const firms = s.firms.filter((f) => f.staffed > 0 && (area === undefined || f.area === area)), rows = s.labour.jobs.filter((r) => area === undefined || r.area === area);
  const mean = <X>(xs: readonly X[], weight: (x: X) => number, of: (x: X) => number) => { const n = sum(xs.map(weight)); return n > 0 ? sum(xs.map((x) => weight(x) * of(x))) / n : 0; };
  const net = freightNetwork(s, fc);
  return {
    minutes: mean(rows, (r) => r.filled, (r) => t.late.find((x) => x.area === r.area)?.minutes ?? 0),
    output: mean(firms, (f) => f.staffed, (f) => lateLoss(t, T, f.area)),
    goods: mean(firms.filter((f) => firmFreight(f, fc.freight)), (f) => f.staffed, (f) => {
      const g = gatewayFor(fc, net, f.area, 'hong_kong', firmFreight(f, fc.freight)!.mode);
      return g ? 1 - deliveryShare(t, f.area, f.zone, g.id) : 0;
    }),
  };
}

export interface LivingRow {
  label: L; level: number; word: L; expects: number;
  month: { label: L; perHead: number }[];        // yuan a person this month, without the empty lines
}
/** needs-and-mood §14: how an area's groups live, what they expect and where their money goes. Empty before the first month. */
export function livingView(s: GameState, area: number): LivingRow[] {
  return s.pops.flatMap((g) => {
    if (g.area !== area || !g.living) return [];
    const { level, expects, size, month: b } = g.living, saved = b.closing - b.opening;
    const lines: [L, number][] = [[S.T.budgetIn, b.income], [S.T.budgetDrawn, -saved], [S.T.budgetRent, b.rent], [S.T.budgetFood, b.food], [S.T.budgetHome, b.home],
      [S.T.budgetOther, b.other], [S.T.budgetSaved, saved], [S.T.budgetHungry, b.hungry], [S.T.budgetUnpaid, b.unpaid]];
    return [{ label: S.POP_KIND[g.kind] ?? raw(g.kind), level, expects, word: S.LIVING.filter((w) => level >= w.from).at(-1)!.word,
      month: lines.map(([label, fen]) => ({ label, perHead: fen / FEN / size })).filter((x) => x.perHead >= 0.5) }];
  });
}

/** The per-area value a layer shows, 0..1 (rental crowding is shown as occupants ÷ beds, capped at 1.5). */
export function areaValue(s: GameState, layer: OverlayLayer, area: number): number {
  const a = s.areas.find((x) => x.id === area);
  if (!a) return 0;
  if (layer === 'illegal') return a.illegalFloorShare;
  if (layer === 'occupancy') return Math.min(1, (s.housing.find((h) => h.area === area)?.crowding ?? 0) / 1.5);
  if (layer === 'service_gap') return a.serviceGap;
  // needs-and-mood §8: red where people are unhappy, or go without a service
  if (layer === 'mood') return 1 - (peopleMean(s, (g) => (g.needs ? g.mood : undefined), area) ?? 1);
  if (layer.startsWith('gap_')) return 1 - (peopleMean(s, (g) => g.needs?.[layer.slice(4) as NeedKind], area) ?? 1);
  return 0;
}

/** The buildable cells the player can use now: closed and card-only land is left out (new-land §2). */
function openLand(s: GameState, slice: Slice): number[] {
  const g = areaGrid(s);
  return [...(slice.tick.buildable?.cells ?? []), ...(landNow(s, slice)?.extra ?? [])].filter((c) => g[c]! >= 0);
}

export function overlayRgba(s: GameState, slice: Slice, layer: OverlayLayer): Uint8ClampedArray {
  const { width: W, height: H } = s.grid;
  const px = new Uint8ClampedArray(W * H * 4);
  const paint = (cells: Iterable<number>, c: RGBA) => { for (const i of cells) px.set(c, i * 4); };
  if (layer === 'areas') for (const a of s.areas) paint(a.cells, a.access === 'playable' ? PLAYABLE : CARD_ONLY);
  else if (layer === 'land_use') for (const z of s.zones) paint(cellsOfRuns(z.runs, s.grid), USE_COLOR[z.use] ?? [255, 255, 255, 180]);
  else if (layer === 'plan_1984' || layer === 'ground_1987') { /* sceneOf draws these references; no base tint */ }
  else if (layer === 'land_cover') {
    const lc = slice.tick.landcover;
    if (lc) {
      const filled = s.filled?.length ? new Set(s.filled) : undefined;
      for (let c = 0; c < lc.classOf.length; c++) {
        const f = fillableNow(s, lc, c);
        if (f) { px.set(FILL_COVER_COLOR[f], c * 4); continue; }
        if (filled?.has(c)) { px.set(FILL_COVER_COLOR.filled, c * 4); continue; }
        const k = landCoverAt(lc, c);
        if (k) px.set(LAND_COVER_COLOR[k], c * 4);
      }
    }
  } else if (layer === 'buildable') {
    paint(openLand(s, slice), [150, 190, 120, 110]);
    paint(cellsOfRuns(s.servicedLand, s.grid), [60, 200, 120, 220]);
  } else if (layer === 'traffic') {
    for (const [c, x] of trafficByCell(s, slice.params, 'peak')) px.set(TRAFFIC_COLOR[trafficBand(Math.max(x.ratio, x.crossing?.ratio ?? 0))], c * 4);
  } else if (layer === 'stages' || layer === 'network' || layer === 'utilities' || layer === 'held' || layer === 'demand') {
    const k = constraintContext(s, slice);
    const zoned = [...k.zoneAt.keys()];
    if (layer === 'stages') {
      paint(zoned, STAGE_COLOR.zoned);
      for (const w of s.cellWorks) px.set(stageColor(w), w.cell * 4);
      paint(k.served, STAGE_COLOR.serviced);
    } else if (layer === 'network') {
      paint(zoned, NO_REACH);
      for (const [c, f] of k.spatial.frontage) px.set(depthColor(f.depth, slice.startNetwork.maxFrontageDepth), c * 4);
      paint(k.spatial.roads.component.keys(), ROAD_COLOR);
    } else if (layer === 'utilities') {
      for (const c of k.developable.values()) paint(c, NO_DEMAND);
      for (const [c, sh] of k.shares) px.set(shareColor(Math.min(sh.power, sh.water)), c * 4);
      for (const x of s.structures) px.set(x.kind === 'power_source' || x.kind === 'power_substation' ? POWER_COLOR
        : isPowerStation(x.kind) ? STATION_COLOR : x.kind === 'water_source' ? WATER_COLOR : FACILITY_COLOR, x.cell * 4);
    } else if (layer === 'held') {
      for (const c of zoned) px.set(RUNG_COLOR[cellConstraint(s, slice, c).rung], c * 4);
    } else {
      for (const [c, z] of k.zoneAt) {
        const b = z.use === 'industrial' ? k.cue.i : z.use === 'commercial' ? k.cue.c : z.use === 'residential' ? k.cue.r : undefined;
        px.set(b ? shareColor(b.level) : NO_DEMAND, c * 4);
      }
    }
  } else for (const a of s.areas) if (a.access === 'playable') paint(a.cells, ramp(areaValue(s, layer, a.id)));
  return px;
}

// the R5 overlays' colours (§11.2)
export const STAGE_COLOR = {
  zoned: [210, 210, 210, 90] as RGBA, planned: [120, 160, 255, 160] as RGBA, serviced: [60, 200, 120, 220] as RGBA,
};
/** A works cell's stage colour: planned, servicing (brighter with work done) or serviced. */
export function stageColor(w: Pick<CellWork, 'stage' | 'workDone' | 'workTotal'>): RGBA {
  if (w.stage === 'serviced') return STAGE_COLOR.serviced;
  if (w.stage === 'planned') return STAGE_COLOR.planned;
  const t = w.workDone / Math.max(1, w.workTotal);
  return [Math.round(120 - 60 * t), Math.round(160 + 40 * t), Math.round(255 - 135 * t), 200];
}
/** traffic-and-logistics §5: how full a road or crossing is. */
export const TRAFFIC_COLOR = { free: [70, 160, 90, 235] as RGBA, busy: [235, 170, 40, 240] as RGBA, jammed: [205, 40, 35, 245] as RGBA };
export const trafficBand = (ratio: number): keyof typeof TRAFFIC_COLOR => (ratio < 0.7 ? 'free' : ratio <= 1 ? 'busy' : 'jammed');
const ROAD_COLOR: RGBA = [24, 40, 56, 245], NO_REACH: RGBA = [190, 20, 30, 225], NO_DEMAND: RGBA = [40, 70, 90, 160];
const POWER_COLOR: RGBA = [255, 220, 60, 255], WATER_COLOR: RGBA = [80, 170, 255, 255], FACILITY_COLOR: RGBA = [200, 120, 255, 255];
const STATION_COLOR: RGBA = [255, 150, 60, 255];
/** Frontage depth 1 (deep blue) to the deepest reach (pale cyan): the network layer never reads as the Areas tint. */
export function depthColor(depth: number, max: number): RGBA {
  const t = max > 1 ? (depth - 1) / (max - 1) : 0;
  return [Math.round(30 + 110 * t), Math.round(110 + 110 * t), Math.round(210 + 45 * t), 230];
}
/** A share or a level 0..1: red (0) to green (1). */
export function shareColor(v: number): RGBA {
  const t = Math.max(0, Math.min(1, v));
  return [Math.round(230 - 170 * t), Math.round(70 + 140 * t), 70, 225];
}
export const RUNG_COLOR: Readonly<Record<Rung, RGBA>> = {
  unbuildable: [70, 55, 50, 210], unzoned: [0, 0, 0, 0], not_queued: [150, 150, 150, 200], waiting: [220, 30, 40, 230],
  no_frontage: [190, 0, 150, 230], servicing: [30, 80, 220, 225], settling: [150, 110, 60, 225], utility: [255, 130, 0, 235], low_demand: [150, 80, 220, 225],
  self_run: [86, 52, 104, 215], building: [0, 150, 170, 225], active: [0, 150, 70, 225],
};

/** The area (playable or card-only) a cell belongs to, or 0. */
export function areaAt(s: GameState, cell: number): number {
  for (const a of s.areas) {
    let lo = 0, hi = a.cells.length - 1;
    while (lo <= hi) { const m = (lo + hi) >> 1, v = a.cells[m]!; if (v === cell) return a.id; if (v < cell) lo = m + 1; else hi = m - 1; }
  }
  return 0;
}

/** The slice's bounding box in cells [x0, y0, x1, y1], over every area: the whole-territory fit. */
export function sliceBox(s: GameState): [number, number, number, number] {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const a of s.areas) for (const c of a.cells) {
    const x = c % s.grid.width, y = Math.floor(c / s.grid.width);
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  return [x0, y0, x1, y1];
}

/** The seven playable areas' bounding box, padded: the default build view (R11.1). */
export function playableBox(s: GameState, pad = 10): [number, number, number, number] {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const a of s.areas) {
    if (a.access !== 'playable') continue;
    for (const c of a.cells) {
      const x = c % s.grid.width, y = Math.floor(c / s.grid.width);
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
  }
  return Number.isFinite(x0) ? [x0 - pad, y0 - pad, x1 + pad, y1 + pad] : sliceBox(s);
}

/** One area's bounding box, padded, for the legend's "focus" controls. */
export function areaBox(s: GameState, id: number, pad = 6): [number, number, number, number] | undefined {
  const a = s.areas.find((x) => x.id === id);
  if (!a || !a.cells.length) return undefined;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const c of a.cells) {
    const x = c % s.grid.width, y = Math.floor(c / s.grid.width);
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  return [x0 - pad, y0 - pad, x1 + pad, y1 + pad];
}

/** The prologue's readiness panel (R11.1): the bar, its three parts and a first-wave target. */
export function readinessView(s: GameState, slice: Slice, before?: GameState) {
  const r = readiness(s, slice.params, slice.tick.buildable);
  const wave = slice.params.readiness.first_wave;
  const targetCards = Math.min(wave.max_cards, Math.max(wave.min_cards, 3));
  // The first-wave card count rounds, so find the smallest bar that actually yields the target.
  let targetBar = 0;
  for (let b = 0; b <= 1; b += 0.01) if (firstWaveCards(b, slice.params) >= targetCards) { targetBar = b; break; }
  const prev = before ? readiness(before, slice.params, slice.tick.buildable) : undefined;
  const delta = prev ? { bar: r.bar - prev.bar, roads: r.roads - prev.roads,
    servicedLand: r.servicedLand - prev.servicedLand, waterPower: r.waterPower - prev.waterPower } : undefined;
  const newFirms = before ? s.firms.filter((f) => f.opens !== undefined && f.opens > before.date && f.opens <= s.date).length : 0;
  return {
    bar: r.bar, roads: r.roads, servicedLand: r.servicedLand, waterPower: r.waterPower, weakest: r.weakest,
    forecast: firstWaveCards(r.bar, slice.params), targetCards, targetBar,
    ...(delta ? { delta } : {}), newFirms,
  };
}

// ---- R5 (§11.2): the planning map's derived views. Pure, never saved; they add no sim fields ----

/** A cue level below this reads low (the ladder's rung 8). */
export const LOW = 1 / 3;
type GrowthUse = 'industrial' | 'commercial' | 'residential';
export const isGrowthUse = (u: string): u is GrowthUse => u === 'industrial' || u === 'commercial' || u === 'residential';
export const isOpenFirm = (f: GameState['firms'][number], date: number) => f.opens !== undefined && date >= f.opens;
function inSorted(sorted: ArrayLike<number>, v: number): boolean {
  let lo = 0, hi = sorted.length - 1;
  while (lo <= hi) { const m = (lo + hi) >> 1, x = sorted[m]!; if (x === v) return true; if (x < v) lo = m + 1; else hi = m - 1; }
  return false;
}
export const growthContent = (slice: Slice) => ({ network: slice.startNetwork, ...(slice.tick.buildable ? { buildable: slice.tick.buildable } : {}) });
const isVillageCohort = (c: GameState['blocks'][number]['cohorts'][number]) =>
  VILLAGE_ARCHETYPES.includes(c.archetype) || c.builder === 'village_household';

/** A zone id named by an action: a current zone's label, or a zone queued this turn. */
function zoneRef(s: GameState, slice: Slice, id: number): L {
  if (s.zones.some((z) => z.id === id)) return zoneName(s, slice, id);
  return cat(S.T.newZone, raw(` #${id}`), '', '');
}
/** A works order's short name: its kind and id. */
function orderName(s: GameState, id: number): L {
  const o = s.worksOrders.find((q) => q.id === id);
  return cat(o ? S.orderKind(o) : S.ORDER_KIND.service!, raw(` #${id}`), '', '');
}

// ---- the I/C/R cue ----

export interface CueInput { label: L; level: number }
export interface CueBar { level: number; low: boolean; inputs: readonly [CueInput, CueInput] }
export interface Cue { i: CueBar; c: CueBar; r: CueBar }
const bar3 = (level: number, a: [L, number], b: [L, number]): CueBar => ({
  level, low: level < LOW, inputs: [{ label: a[0], level: a[1] }, { label: b[0], level: b[1] }] });
const clamp01 = (v: number) => Math.max(0, Math.min(1, Number.isFinite(v) ? v : 0));

/** Demand crowding (§5.11) by playable area, its highest, and the turned away last month. */
function crowdingNow(s: GameState): { max: number; byArea: Map<number, number>; turnedAway: number } {
  const playable = new Set(s.areas.filter((a) => a.access === 'playable').map((a) => a.id));
  const byArea = new Map<number, number>();
  let max = 0, turnedAway = 0;
  for (const h of s.housing) {
    if (!playable.has(h.area)) continue;
    const d = (h.occupants.rental + h.turnedAway) / Math.max(1, h.beds.rental);
    byArea.set(h.area, d);
    max = Math.max(max, d);
    turnedAway += h.turnedAway;
  }
  return { max, byArea, turnedAway };
}

/** The I/C/R demand cue (§11.2): each bar a level 0..1, with its two inputs. */
export function icrCue(s: GameState, slice: Slice): Cue {
  const p = slice.params, G = p.growth;
  if (!G) return { i: bar3(0, [S.CUE_INPUT.industrialDemand!, 0], [S.CUE_INPUT.headroom!, 0]),
    c: bar3(0, [S.CUE_INPUT.spending!, 0], [S.CUE_INPUT.shopPosts!, 0]), r: bar3(0, [S.CUE_INPUT.crowding!, 0], [S.CUE_INPUT.turnedAway!, 0]) };
  // I: demand against one organic firm's floor, and the best prospective utility share a new firm would see
  const I = G.industrial;
  const factor = I.regime_factor[s.fiscal.regime] ?? I.regime_factor.default!;
  const offer = sizeOffer(p, I.archetype, I.ownership, I.firm_jobs);
  const demand = clamp01((I.floor_m2_per_month * p.industry.order_index * orderFactor(s) * factor + s.growth.carry) / Math.max(1, offer.floorM2));
  const g = growthContent(slice);
  const ind = s.zones.filter((z) => z.use === 'industrial' && !z.owner);
  let best = 0;
  if (ind.length) {
    for (const z of ind) best = Math.max(best, prospectiveShare(s, z.area, offer.powerKw, offer.waterM3Day,
      placedSupply(s, g, () => true, { zone: z.id, kw: offer.powerKw, m3: offer.waterM3Day })));
  } else {
    for (const a of s.areas) if (a.access === 'playable') best = Math.max(best, prospectiveShare(s, a.id, offer.powerKw, offer.waterM3Day));
  }
  const headroom = clamp01(best / Math.max(1e-9, I.min_utility_share));
  // C: the formal service jobs spending supports, against the formal posts that have shop floor
  let induced = 0;
  for (const n of inducedServiceJobs(s, p).values()) induced += n;
  const formal = induced * G.services.formal_share;
  const posts = s.labour.servicePosts.reduce((n, x) => n + x.formal, 0);
  const shortfall = formal > 0 ? clamp01((formal - posts) / formal) : 0;
  // R: demand crowding and the turned away
  const cr = crowdingNow(s);
  const crowd = clamp01(cr.max / (2 * G.residential.min_crowding));
  const turned = cr.turnedAway > 0 ? 2 / 3 : 0;
  return {
    i: bar3(Math.min(demand, headroom), [S.CUE_INPUT.industrialDemand!, demand], [S.CUE_INPUT.headroom!, headroom]),
    c: bar3(shortfall, [S.CUE_INPUT.spending!, formal > 0 ? 1 : 0], [S.CUE_INPUT.shopPosts!, formal > 0 ? clamp01(posts / formal) : 0]),
    r: bar3(Math.max(crowd, turned), [S.CUE_INPUT.crowding!, crowd], [S.CUE_INPUT.turnedAway!, turned]),
  };
}

// ---- the constraint ladder ----

export const RUNGS = ['unbuildable', 'unzoned', 'not_queued', 'waiting', 'no_frontage', 'servicing', 'settling', 'utility', 'low_demand',
  'self_run', 'building', 'active'] as const;
export type Rung = (typeof RUNGS)[number];
export interface CellConstraint { rung: Rung; why?: L }
/** Power and water supplied share at a demanding cell, each 0..1 (§11.2 "A cell's supplied share"). R8c: water reads 1. */
export interface CellShare { power: number; water: number }

/** What the ladder reads, built once per state (§11.2): the views, the shares, the cue, the zones with building. */
export interface ConstraintContext {
  park: ReadonlySet<number>;                             // laid-out park cells, whatever is planned there
  spatial: SpatialViews;
  developable: Map<number, number[]>;
  land: CellLand;                            // b&c §13.4: a cell's m² that roads leave free
  served: Set<number>;
  settling: Map<number, SettlingCell>;       // land-reclamation.md: filled ground not yet firm
  zoneAt: Map<number, Zone>;
  works: Map<number, CellWork>;
  orders: Map<number, WorksOrder>;
  /** R13 A3: cells a live road order will build, so a zone cell on one reads active, not "no site formation ordered". */
  queuedRoadCells: Set<number>;
  siteAt: Map<number, GameState['fiscal']['projects'][number]>;
  structureAt: Map<number, GameState['structures'][number]>;
  buildingStructureAt: Map<number, WorksOrder>;
  shares: Map<number, CellShare>;
  cue: Cue;
  building: Set<number>;
  crowding: Map<number, number>;
}
const CTX = new WeakMap<GameState, ConstraintContext>();

/**
 * Each demanding cell's supplied share: the area's capacity pro rata, plus the cell's substation supply, scaled by the
 * city pool's factor when the areas' takes exceed it (§5.5, §11.2). Water is not an active constraint (R8c): it reads 1.
 */
function cellShares(s: GameState, slice: Slice, developable: Map<number, number[]>): Map<number, CellShare> {
  const out = new Map<number, CellShare>();
  const demand = { power: new Map<number, number>(), water: new Map<number, number>() };
  const areaNeed = new Map<number, { power: number; water: number }>();
  for (const f of s.firms) if (isOpenFirm(f, s.date)) {
    const a = areaNeed.get(f.area) ?? { power: 0, water: 0 };
    areaNeed.set(f.area, { power: a.power + f.powerKw, water: a.water + f.waterM3Day });
  }
  const areaOf = new Map<number, number>();
  for (const z of s.zones) {
    const cs = developable.get(z.id) ?? [];
    if (!cs.length) continue;
    let kw = 0, m3 = 0;
    for (const f of s.firms) if (f.zone === z.id && isOpenFirm(f, s.date)) { kw += f.powerKw; m3 += f.waterM3Day; }
    void m3;
    const split = largestRemainder(Math.ceil(kw), cs.map(() => 1));
    cs.forEach((c, i) => { if (split[i]! > 0) { demand.power.set(c, split[i]!); areaOf.set(c, z.area); } });
  }
  const cells = [...demand.power.keys()].sort((a, b) => a - b);
  if (!cells.length) return out;
  const placed = s.structures.some((x) => SOURCE_KINDS.power!.includes(x.kind))
    ? spatialViews(s, slice.startNetwork, { demand }).supply : undefined;
  // the pool's factor over what each area can take: its local plant plus what its cells receive from substations
  const delivered = new Map<number, { power: number }>();
  for (const c of cells) {
    const a = areaOf.get(c)!, got = Math.min(demand.power.get(c) ?? 0, placed?.power.get(c) ?? 0);
    delivered.set(a, { power: (delivered.get(a)?.power ?? 0) + got });
  }
  const f = poolFactor(areaTakes(s, new Map([...areaNeed].map(([a, n]) => [a, n.power])), delivered), powerPool(s).total);
  for (const c of cells) {
    const area = s.areas.find((a) => a.id === areaOf.get(c));
    const need = areaNeed.get(area?.id ?? -1)?.power ?? 0;
    const d = demand.power.get(c) ?? 0;
    const fromArea = need > 0 ? Math.max(0, area?.utilities.powerCap ?? 0) / need : 1;
    out.set(c, { power: d > 0 ? Math.min(1, fromArea + (placed?.power.get(c) ?? 0) / d) * f : 1, water: 1 });
  }
  return out;
}

/** The city power pool for the Economy drawer (§5.5, §11.2): supply, firms' need, spare, and the areas short of it. */
export function powerView(s: GameState, slice: Slice) {
  const pool = powerPool(s), bought = importedKw(s);
  const sited = s.firms.reduce((n, f) => n + f.powerKw, 0);
  const g = growthContent(slice);
  const supply = placedSupply(s, g, (f) => isOpenFirm(f, s.date));
  const shares = utilityShares(s, supply);
  const unmet = [...shares].filter(([, v]) => v < 1).map(([a]) => a).sort((a, b) => a - b);
  const maxKw = powerImportMaxKw(s, slice.params);
  // R13 B3: each playable area's demand against its local plant and what substations deliver, with the pool share
  const need = new Map<number, number>();
  for (const f of s.firms) if (isOpenFirm(f, s.date)) need.set(f.area, (need.get(f.area) ?? 0) + f.powerKw);
  const areaShare = poolShares(s, need, supply);
  const areas = s.areas.filter((a) => a.access === 'playable').map((a) => ({
    id: a.id, need: need.get(a.id) ?? 0, local: a.utilities.powerCap, delivered: supply.get(a.id)?.power ?? 0,
    share: areaShare.get(a.id) ?? 1,
  }));
  // R13 B3: power stations under construction, with each station type's engineering schedule
  const works = slice.params.works;
  const stations = s.worksOrders.filter((o) => liveOrder(o) && o.placement && isPowerStation(o.placement.kind)).map((o) => {
    const spec = o.placement!.kind === 'gas_turbine' ? works?.structures.gas_turbine : works?.structures.power_station;
    const monthsTotal = spec?.build_months ?? 0, unitsTotal = spec?.units ?? 0;
    const left = Math.max(0, o.unitsTotal - o.unitsDone);
    const rate = monthsTotal > 0 ? unitsTotal / monthsTotal : 0;
    return { id: o.id, area: playableAreaOf(s, o.placement!.cell), done: o.unitsDone, total: o.unitsTotal,
      monthsLeft: rate > 0 ? Math.ceil(left / rate) : undefined };
  });
  return { ...pool, onOrder: bought.pending, sited, spare: Math.max(0, pool.total - sited), unmet, areas, stationsBuilding: stations,
    room: Math.max(0, maxKw - bought.arrived - bought.pending), step: Math.min(500, Math.max(0, maxKw - bought.arrived - bought.pending)) };
}

/**
 * Freight for the Economy drawer (§5.12): each gateway's capacity and last month's unmet tonnes, and for each area
 * with shipping firms its path to the Hong Kong rail gateway and the weakest cell on it. `road`: some area's roads reach
 * it. `bridges`: the crossing projects a player can order, built once each. Undefined without freight.
 */
export function freightView(s: GameState, slice: Slice) {
  const fc = freightContent(slice.params, slice.tick.network, slice.tick.gateways);
  if (!fc) return undefined;
  const net = freightNetwork(s, fc), W = s.grid.width;
  const unmet = (k: string) => last(s.history.freightUnmet?.[k] ?? []);
  const gateways = fc.gateways.filter((g) => gatewayOpen(s, g)).map((g) => ({ id: g.id, name: g.name as L, capacity: net.capacity(g),
    road: s.areas.some((a) => a.access === 'playable' && net.path(a.id, g).capacity > 0),
    unmet: { in: unmet(`${g.id}:in`), out: unmet(`${g.id}:out`) } }));
  const hk = fc.gateways.find((g) => g.faces === 'hong_kong' && g.mode === 'rail');
  const shipping = [...new Set(s.firms.filter((f) => isOpenFirm(f, s.date) && firmFreight(f, fc.freight)).map((f) => f.area))].sort((a, b) => a - b);
  const areas = hk ? shipping.map((a) => {
    const p = net.path(a, hk);
    return { area: a, capacity: p.capacity, ...(p.weakest !== undefined ? { weakest: [p.weakest % W, Math.floor(p.weakest / W)] as const } : {}) };
  }) : [];
  const bridges = (slice.tick.fiscal?.projects ?? []).filter((t) => t.kind === 'crossing' && t.area !== undefined && slice.params.projects[t.id]).map((t) => {
    const pp = slice.params.projects[t.id]!;
    return { id: t.id, area: t.area!, name: t.name as L, cost: projectCost(s, slice, t.id).yuan, months: pp.work_months, adds: pp.gate,
      project: s.fiscal.projects.find((x) => x.template === t.id && x.stage !== 'cancelled') };
  });
  return { gateways, areas, bridges, hk: hk?.name as L | undefined };
}

/**
 * Exports left behind last month and why (traffic-and-logistics §8): a crossing that took all it can, or areas whose
 * one way out carries all it can. `widest`: that road is already the widest kind, so only other areas have room.
 */
export function stuckGoods(s: GameState, slice: Slice) {
  const fc = freightContent(slice.params, slice.tick.network, slice.tick.gateways);
  if (!fc) return undefined;
  const out = fc.gateways.filter((g) => g.faces === 'hong_kong')
    .map((g) => ({ g, tonnes: last(s.history.freightUnmet?.[`${g.id}:out`] ?? []) })).filter((x) => x.tonnes >= 1);
  if (!out.length) return undefined;
  const net = freightNetwork(s, fc), classes = roadClasses(s, fc.network), NEAR = 0.95;   // posts are whole, so a full road stays a little short
  const moved = allocateFreight(fc, net, firmDemands(s, slice.params, fc, new Map(s.firms.filter((f) => isOpenFirm(f, s.date)).map((f) => [f, f.posted]))));
  return { tonnes: out.reduce((n, x) => n + x.tonnes, 0),
    gates: out.filter(({ g }) => moved.gateways.some((m) => m.gateway === g.id && m.dir === 'out' && m.demand >= NEAR * m.capacity)).map(({ g }) => g.name as L),
    roads: moved.areas.flatMap((a) => {
      const g = a.dir === 'out' ? out.find((x) => x.g.id === a.gateway)?.g : undefined, way = g && net.path(a.area, g);
      return way?.weakest !== undefined && a.demand >= NEAR * way.capacity
        ? [{ area: a.area, to: g!.name as L, widest: classes.get(way.weakest) === ROAD_CLASSES.at(-1) }] : [];
    }) };
}

export function constraintContext(s: GameState, slice: Slice): ConstraintContext {
  const hit = CTX.get(s);
  if (hit) return hit;
  const spatial = spatialViews(s, slice.startNetwork);
  const developable = developableCells(s, growthContent(slice));
  const land = netLand(s, slice.startNetwork);
  const zoneAt = new Map<number, Zone>();
  for (const z of s.zones) for (const c of cellsOfRuns(z.runs, s.grid)) if (!zoneAt.has(c)) zoneAt.set(c, z);
  const siteAt = new Map<number, GameState['fiscal']['projects'][number]>();
  for (const x of s.fiscal.projects) if (x.cells && liveProject(x)) for (const c of cellsOfRuns(x.cells, s.grid)) siteAt.set(c, x);
  const building = new Set<number>();
  for (const b of s.blocks) for (const c of b.cohorts) if (c.zone !== undefined && c.stage === 'under_construction') building.add(c.zone);
  for (const f of s.firms) if (f.zone !== undefined && !isOpenFirm(f, s.date)) building.add(f.zone);
  // R13: a built or in-progress structure changes what a cell says (active/building, not "unzoned")
  const structureAt = new Map(s.structures.map((x) => [x.cell, x]));
  const buildingStructureAt = new Map<number, WorksOrder>();
  for (const o of s.worksOrders) if (liveOrder(o) && o.placement) buildingStructureAt.set(o.placement.cell, o);
  const queuedRoadCells = new Set<number>();
  for (const o of s.worksOrders) if (liveOrder(o) && o.path) for (const p of o.path) queuedRoadCells.add(p.cell);
  const ctx: ConstraintContext = {
    spatial, developable, land, served: new Set(cellsOfRuns(s.servicedLand, s.grid)), zoneAt,
    settling: new Map(s.settling?.map((x) => [x.cell, x])),
    works: new Map(s.cellWorks.map((w) => [w.cell, w])), orders: new Map(s.worksOrders.map((o) => [o.id, o])), queuedRoadCells, siteAt,
    structureAt, buildingStructureAt, park: parkCells(s),
    shares: cellShares(s, slice, developable), cue: icrCue(s, slice), building, crowding: crowdingNow(s).byArea,
  };
  CTX.set(s, ctx);
  return ctx;
}

/** Is the cell on the buildable layer (every cell is, without the layer)? With the state, water that can be filled or has been counts too. */
export const isBuildable = (slice: Slice, cell: number, s?: GameState) => !slice.tick.buildable || inSorted(slice.tick.buildable.cells, cell)
  || (s !== undefined && !!landNow(s, slice)?.extra?.has(cell));

/** The first constraint that applies at a cell, on §11.2's ladder. */
export function cellConstraint(s: GameState, slice: Slice, cell: number): CellConstraint {
  const k = constraintContext(s, slice);
  if (!isBuildable(slice, cell, s)) {
    const lc = slice.tick.landcover ? landCoverAt(slice.tick.landcover, cell) : undefined;   // R8a: name the class
    return lc ? { rung: 'unbuildable', why: S.LAND_COVER[lc]! } : { rung: 'unbuildable' };
  }
  // R13: a structure's cell is active (built) or building (in progress); it is not "unzoned" any more
  if (k.structureAt.get(cell)) return { rung: 'active' };
  const buildOrder = k.buildingStructureAt.get(cell);
  if (buildOrder) {
    return buildOrder.waiting ? { rung: 'waiting', why: S.WAITING[buildOrder.waiting] ?? raw(buildOrder.waiting) } : { rung: 'building' };
  }
  const z = k.zoneAt.get(cell);
  if (!z) {
    if (openingProtectedCells(slice.tick.landmarks).has(cell)) return { rung: 'unbuildable', why: S.T.protectedOldTown };
    const by = holderOf(s, cell);
    if (by) return { rung: 'self_run', why: neighbourLabel(slice, by.id) };
    return { rung: 'unzoned' };
  }
  // R13 A3: a non-growth zone (reserve) and a road cell are active even before site formation is ordered
  if (!isGrowthUse(z.use)) return { rung: 'active' };
  const served = k.served.has(cell);
  // a road whose zone hasn't formed the rest of the cell (b&c §13.4) is only a road
  if (k.queuedRoadCells.has(cell) || (k.spatial.roads.component.has(cell) && !served && !k.works.has(cell))) return { rung: 'active' };
  const w = k.works.get(cell);
  const o = w?.order !== undefined ? k.orders.get(w.order) : undefined;
  const live = o !== undefined && liveOrder(o) ? o : undefined;
  const settling = k.settling.get(cell);
  if (settling) return { rung: 'settling', why: raw(formatYM(settling.ready)) };
  const site = k.siteAt.get(cell);
  if (!served && z.owner) return k.spatial.frontage.has(cell) ? { rung: 'self_run', why: neighbourLabel(slice, z.owner) } : { rung: 'no_frontage' };
  if (!served && !live && !site) return { rung: 'not_queued' };
  if (!served) {
    if (live?.waiting) return { rung: 'waiting', why: S.WAITING[live.waiting] ?? raw(live.waiting) };
    if (site?.waiting) return { rung: 'waiting', why: S.WAITING[site.waiting] ?? raw(site.waiting) };
  }
  if (!k.spatial.frontage.has(cell)) return { rung: 'no_frontage' };
  if (!served) return { rung: 'servicing' };
  const sh = k.shares.get(cell);
  if (sh && Math.min(sh.power, sh.water) < 1) return { rung: 'utility' };
  const G = slice.params.growth;
  const room = G ? zoneRoomM2(s, z, zoneLandM2(s, z, k.developable.get(z.id) ?? [], k.land, G), G) : 0;
  // needs-and-mood §4: a family zone grows for waiting families and organisations, not for crowded workers
  const family = z.housing === 'family';
  if (room > 0 && family && !k.building.has(z.id) && !s.housing.some((m) => (m.waiting ?? 0) > 0) && !s.labour.organisations?.waiting) return { rung: 'low_demand', why: S.T.noFamiliesWaiting };
  if (room > 0 && !family) {
    const cue = z.use === 'industrial' ? k.cue.i : z.use === 'commercial' ? k.cue.c : k.cue.r;
    if (cue.low) return { rung: 'low_demand', why: cue.inputs[0].level <= cue.inputs[1].level ? cue.inputs[0].label : cue.inputs[1].label };
    if (z.use === 'residential' && G && (k.crowding.get(z.area) ?? 0) < G.residential.min_crowding) {
      return { rung: 'low_demand', why: S.CUE_INPUT.crowding! };
    }
  }
  if (k.building.has(z.id)) return { rung: 'building' };
  return { rung: 'active' };
}

/** The constraint as one line: the rung's name and, if any, why. */
/** The name of whoever runs a piece of land. */
export const neighbourLabel = (slice: Slice, id: string): L => slice.tick.neighbours?.find((n) => n.id === id)?.name ?? raw(id);

export function constraintLabel(c: CellConstraint): L {
  const r = S.RUNG[c.rung]!;
  return c.why ? cat(r, c.why, ': ') : r;
}

/**
 * The area most held back (§11.2): the playable area with the most zoned cells on the earliest rung, ties by area id.
 * Unbuildable and active cells never name an area. Undefined when nothing is held back.
 */
/**
 * R13 A3: what the inspector ranks first. An operational crisis (`utility`, `no_frontage`, `waiting`) outranks a passive
 * or isolated gap (`not_queued`), and formation and demand rank below both. Rungs absent here never name an area.
 */
const HELD_PRIORITY: readonly Rung[] = ['utility', 'no_frontage', 'waiting', 'not_queued', 'servicing', 'low_demand', 'building'];

export function mostHeldBack(s: GameState, slice: Slice): { area: number; name: L; constraint: CellConstraint; cells: number } | undefined {
  type Best = { rank: number; cells: number; constraint: CellConstraint };
  const best = new Map<number, Best>();
  const k = constraintContext(s, slice);
  for (const [c, z] of [...k.zoneAt].sort((a, b) => a[0] - b[0])) {
    if (z.owner) continue;                                  // its own developer's business: the panel says what it needs
    const con = cellConstraint(s, slice, c);
    const rank = HELD_PRIORITY.indexOf(con.rung);
    if (rank < 0) continue;
    const area = playableAreaOf(s, c) || z.area;
    const b = best.get(area);
    if (!b || rank < b.rank) best.set(area, { rank, cells: 1, constraint: con });
    else if (rank === b.rank) b.cells += 1;
  }
  let pick: [number, Best] | undefined;
  for (const e of [...best].sort((a, b) => a[0] - b[0])) {
    if (!pick || e[1].rank < pick[1].rank || (e[1].rank === pick[1].rank && e[1].cells > pick[1].cells)) pick = e;
  }
  return pick ? { area: pick[0], name: areaName(s, pick[0]), constraint: pick[1].constraint, cells: pick[1].cells } : undefined;
}

// ---- the cell inspector ----

export interface InspectorView {
  x: number; y: number; area?: L; zone?: L; use?: L; stage: L; landCover?: L;
  protected?: L;                                      // R13 C2: a designated park's status line
  progress?: { done: number; total: number };
  roadOnCell?: L;
  freeLandM2?: number;                                // b&c §13.4: what a road leaves of its cell
  frontage?: { depth: number; max: number };
  /** R11.1: an unzoned cell's frontage if it were zoned now, so scouting does not read "no access" beside a road. */
  prospectiveFrontage?: { depth: number; max: number };
  share?: CellShare; areaShare?: number;
  villageFloorM2?: number; villageArea?: number;   // the area whose village it is
  jobs: { filled: number; posted: number }; beds: { occupants: number; beds: number };
  site?: L; route?: L;
  /** R13: a built or in-progress structure on this cell, so the inspector reads as a structure, not "not zoned". */
  structure?: {
    hosted?: true;
    kind: L; status: L; capacity?: L;
    attach: readonly [number, number]; attachedToRoad: boolean;
    progress?: { done: number; total: number };
  };
  constraint: CellConstraint;
}

/** Playable land beside completed, playable roads, nearest first. Leave legality to the tool preview. */
export function roadStarts(s: GameState, slice: Slice, [x, y]: readonly [number, number]): [number, number][] {
  const roads = constraintContext(s, slice).spatial.roads.component;
  const { width, height } = s.grid;
  const starts = new Set<number>();
  for (const road of roads.keys()) {
    if (!playableAreaOf(s, road)) continue;
    for (const cell of [road - width, road - 1, road + 1, road + width]) {
      if (cell < 0 || cell >= width * height || Math.abs(cell % width - road % width) > 1) continue;
      if (!roads.has(cell) && playableAreaOf(s, cell)) starts.add(cell);
    }
  }
  const distance = (c: number) => (c % width - x) ** 2 + (Math.floor(c / width) - y) ** 2;
  return [...starts].sort((a, b) => distance(a) - distance(b) || a - b)
    .map((c) => [c % width, Math.floor(c / width)]);
}

/** The completed road graph excludes rail and pending works. Road cells don't get frontage. */
export function roadOnCell(s: GameState, slice: Slice, cell: number): L | undefined {
  if (!constraintContext(s, slice).spatial.roads.component.has(cell)) return undefined;
  return s.roads.includes(cell) ? S.T.completedRoad : S.T.openingRoad;
}

export function inspectorView(s: GameState, slice: Slice, x: number, y: number): InspectorView {
  const cell = y * s.grid.width + x, k = constraintContext(s, slice);
  const ground = groundLabel(s, slice, cell);
  const areaId = playableAreaOf(s, cell) || areaAt(s, cell);
  const z = k.zoneAt.get(cell), w = k.works.get(cell);
  const stage = k.park.has(cell) ? S.PARK.open : z?.use === 'park' && !z.protected ? (w ? S.PARK.laying : S.PARK.planned) : k.settling.has(cell) ? S.RUNG.settling! : w ? S.WORK_STAGE[w.stage]! : k.served.has(cell) ? S.WORK_STAGE.serviced! : z ? S.WORK_STAGE.zoned! : S.T.notZoned;
  const f = k.spatial.frontage.get(cell);
  const site = slice.startSites.find((q) => q.cell[0] === x && q.cell[1] === y);
  const route = slice.startNetwork.routes.find((r) => r.cells.includes(cell));
  const jobs = s.labour.jobs.filter((j) => j.area === areaId);
  const h = s.housing.find((q) => q.area === areaId);
  const village = s.blocks.filter((b) => b.area === areaId)
    .reduce((n, b) => n + b.cohorts.reduce((m, c) => m + (c.stage === 'completed' && isVillageCohort(c) ? c.m2 : 0), 0), 0);
  const share = k.shares.get(cell);
  const v: InspectorView = {
    x, y, stage, constraint: cellConstraint(s, slice, cell),
    jobs: { filled: jobs.reduce((n, j) => n + j.filled, 0), posted: jobs.reduce((n, j) => n + j.jobs, 0) },
    beds: { occupants: h ? h.occupants.local + h.occupants.rental : 0, beds: h ? h.beds.local + h.beds.rental : 0 },
  };
  if (areaId) v.area = areaName(s, areaId);
  if (ground) v.landCover = ground;
  if (z) { v.zone = zoneName(s, slice, z.id); v.use = (z.housing === 'family' ? S.HOUSING_FOR.family : S.LAND_USE[z.use]) ?? raw(z.use); }
  if (z?.protected) {
    const label = z.owner ? cat(S.NEIGHBOUR.heldBy, neighbourLabel(slice, z.owner), ' ') : z.use === 'civic' ? S.T.protectedCivic : S.T.protectedPark;
    v.protected = label;
    if (!z.owner) v.stage = label;
  } else if (openingProtectedCells(slice.tick.landmarks).has(cell)) {
    v.protected = S.T.protectedOldTown;
    if (!z && !w) v.stage = S.T.protectedOldTown;
  }
  if (w) v.progress = { done: w.workDone, total: w.workTotal };
  const road = roadOnCell(s, slice, cell);
  if (road) { v.roadOnCell = road; if (isBuildable(slice, cell, s)) v.freeLandM2 = k.land(cell); }
  else if (f) v.frontage = { depth: f.depth, max: slice.startNetwork.maxFrontageDepth };
  else if (!z) {
    // R11.1: the same road network, read as if this one cell were zoned. Unzoned cells otherwise always read "no road".
    const p = zoneFrontage(k.spatial.roads, [cell], slice.startNetwork.maxFrontageDepth).get(cell);
    if (p) v.prospectiveFrontage = { depth: p.depth, max: slice.startNetwork.maxFrontageDepth };
  }
  if (share) { v.share = share; v.areaShare = utilityShare(s, z?.area ?? areaId); }
  if (areaId && village > 0) { v.villageFloorM2 = village; v.villageArea = areaId; }
  const label = site && distinctSiteName(site, v.area);
  if (label) v.site = label;
  if (route) v.route = place(route.name);
  // R13: a structure reads as itself: built, or under construction with its progress
  const W = s.grid.width;
  const builtSt = k.structureAt.get(cell), buildOrder = k.buildingStructureAt.get(cell);
  const kindLabel = (kind: string, facility?: string): L => kind === 'facility'
    ? (S.FACILITY[facility ?? ''] ?? S.STRUCTURE.facility!)
    : (S.STRUCTURE[kind] ?? raw(kind));
  if (builtSt) {
    const cap = builtSt.kind === 'power_substation' || isPowerStation(builtSt.kind)
      ? raw(`${num(builtSt.capacity)} kW`) : builtSt.capacity > 0 ? facilityCapacity(builtSt.facility, builtSt.capacity) : undefined;
    v.structure = {
      kind: kindLabel(builtSt.kind, builtSt.facility), status: S.T.structureBuilt,
      ...(cap ? { capacity: cap } : {}),
      attach: [builtSt.attach % W, Math.floor(builtSt.attach / W)] as const,
      attachedToRoad: k.spatial.roads.component.has(builtSt.attach),
      ...(hostedCells(s, slice.params.works).has(cell) ? { hosted: true as const } : {}),
    };
    v.stage = S.T.structureBuilt;
  } else if (buildOrder?.placement) {
    const pl = buildOrder.placement, works = slice.params.works?.structures;
    const cap = pl.kind === 'power_substation' ? works?.power_substation.capacity
      : pl.kind === 'power_station' ? works?.power_station.capacity
      : pl.kind === 'gas_turbine' ? works?.gas_turbine?.capacity
      : pl.facility ? slice.params.works?.facilities?.[pl.facility]?.capacity : undefined;
    const capacity = cap === undefined ? undefined
      : pl.kind === 'power_substation' || isPowerStation(pl.kind) ? raw(`${num(cap)} kW`) : facilityCapacity(pl.facility, cap);
    v.structure = {
      kind: kindLabel(pl.kind, pl.facility), status: S.T.structureBuilding,
      ...(capacity ? { capacity } : {}),
      attach: [pl.attach % W, Math.floor(pl.attach / W)] as const,
      attachedToRoad: k.spatial.roads.component.has(pl.attach),
      progress: { done: buildOrder.unitsDone, total: buildOrder.unitsTotal },
    };
    v.stage = S.T.structureBuilding;
    if (!w) v.progress = { done: buildOrder.unitsDone, total: buildOrder.unitsTotal };
  }
  return v;
}

// ---- the floor at core zoom (render only) ----

/** Each cell's drawn share of what standard density allows there: the floor recorded on it, built and building (§11.2). */
export function floorSpread(s: GameState, slice: Slice): Map<number, number> {
  const out = new Map<number, number>();
  const G = slice.params.growth;
  if (!G) return out;
  const k = constraintContext(s, slice), m2 = new Map<number, number>();
  for (const r of s.floor ?? []) m2.set(r.cell, (m2.get(r.cell) ?? 0) + r.m2);
  for (const [c, n] of m2) {
    const use = k.zoneAt.get(c)?.use;
    if (use && isGrowthUse(use) && k.land(c) > 0) out.set(c, Math.min(1, n / (k.land(c) * G.far[use])));
  }
  return out;
}

/** Village floor over its plots' footprint, by area (§5.2): how much the settlement anchors thicken at core zoom. */
export function villageFloors(s: GameState): Map<number, number> {
  const out = new Map<number, number>();
  for (const v of s.villagePlots) {
    if (v.footprintM2 <= 0) continue;
    const m2 = s.blocks.filter((b) => b.area === v.area)
      .reduce((n, b) => n + b.cohorts.reduce((m, c) => m + (c.stage === 'completed' && isVillageCohort(c) ? c.m2 : 0), 0), 0);
    out.set(v.area, m2 / v.footprintM2);
  }
  return out;
}

// ---- the chips ----

export const DRAWERS = ['building', 'budget', 'population', 'economy', 'politics', 'history'] as const;
/** Chip drawers plus the prologue readiness detail panel (R11.1) and the register of named places. */
export type DrawerId = (typeof DRAWERS)[number] | 'readiness' | 'places';
export interface Chip { id: DrawerId; label: L; values: readonly [string, string]; captions: [L, L];                  // R7: the visible caption above each stat
  hints: readonly [L, L] }
const signedYuan = (v: number) => `${v < 0 ? '−' : '+'}${yuan(Math.abs(v))}`;

/** Works running and stalled: live orders and projects without and with a waiting reason. */
export function worksCounts(s: GameState): { running: number; stalled: number } {
  let running = 0, stalled = 0;
  for (const o of s.worksOrders) if (liveOrder(o)) { if (o.waiting) stalled++; else running++; }
  for (const x of s.fiscal.projects) if (liveProject(x)) { if (x.waiting || x.stage === 'stalled') stalled++; else running++; }
  return { running, stalled };
}
/** Crews in use last month (city works and projects) and the pool this month (§11.2's chip stats). */
export function crewsView(s: GameState, slice: Slice): { used: number; total: number } {
  const p = slice.params;
  const total = crewPool(s, p);                          // R9 (§5.6): the core, the arrivals and the pool contracts
  return { used: Math.round(last(s.history.constructionPosts) / Math.max(1e-9, p.labour.jobs_per_crew_unit)), total };
}
/** This year's review targets met now, out of all of them. */
export function targetsMet(s: GameState, slice: Slice): { met: number; of: number } {
  const r = reviewView(s, slice).next;
  if (!r) return { met: 0, of: 0 };
  return { met: r.items.filter((i) => i.score >= 1).length, of: r.items.length };
}

// ---- R13 B1: the persistent city bottleneck strip ----

/** One clickable warning: what is wrong, its figures, and the drawer (with an optional overlay) that explains it. */
export interface Bottleneck {
  id: 'power' | 'stalled' | 'housing' | 'services' | 'fiscal' | 'review' | 'idle';
  rank: number; label: L; value: L; detail: L;
  drawer: DrawerId; overlay?: OverlayLayer; area?: number;
}
const grantPerMonth = (s: GameState): number => {
  const recent = s.fiscal.ledger.filter((e) => e.type === 'grant' && e.date > s.date - 3);
  const months = new Set(recent.map((e) => e.date)).size;
  return months ? recent.reduce((a, e) => a + e.amount, 0) / months : 0;
};
/** The annual review's illegal-floor target (lower is better), from the next target; a tenth without content. */
export function illegalTargetOf(s: GameState, slice: Slice): number {
  const all = slice.tick.targets ?? [], next = all[Math.min(s.reviews.held.length, all.length - 1)];   // after the last review, its own
  return next?.indicators.find((i) => i.indicator === 'order_check')?.target ?? 0.1;
}
/** Monthly power-import burden and auto-buy budget-cap status, read from sim-core's own autoPowerQuote. */
export function powerImportSqueeze(s: GameState, slice: Slice): { share: number; budgetCapped: boolean; highCost: boolean; hasGasTurbine: boolean } {
  const apq = autoPowerQuote(s, slice.params);
  const rev = s.history.revenue.slice(-3);
  const avgRev = rev.length ? sum(rev) / rev.length : 0;
  const share = avgRev > 0 ? apq.existingCostMonth / avgRev : 0;
  const budgetCapped = s.policy.autoPower?.enabled === true && apq.status === 'budget_capped';
  const highCost = apq.existingCostMonth > 0 && share >= 0.20;
  const hasGasTurbine = !gateLock(s, slice, 'structure.gas_turbine') && !!slice.params.works?.structures.gas_turbine;
  return { share, budgetCapped, highCost, hasGasTurbine };
}
/** Format one review indicator's current or target value using the same rule as Politics and review cards. */
export function formatReviewMetric(item: { share: boolean; indicator: string }, value: number): string {
  return item.share ? pct(value) : item.indicator === 'projects_completed' ? value.toFixed(1) : num(value);
}
/** Unmet indicators of the next annual review, worst score first. */
export function reviewLaggingItems(next: NonNullable<ReturnType<typeof reviewView>['next']>) {
  return [...next.items].filter((i) => i.score < 1).sort((a, b) => a.score - b.score);
}
/**
 * The city's bottlenecks, worst first (§11.2, R13 B1): power, stalled works, housing, fiscal/review risk and idle crews.
 * A display ranking only: it reads existing views and never changes the sim. At most four are shown.
 */
export function bottlenecks(s: GameState, slice: Slice): Bottleneck[] {
  const out: Bottleneck[] = [];
  // 1. the power pool: a deficit, a spare margin too thin for the next firm (< 15%), or auto-buy budget-capped
  const pw = powerView(s, slice);
  const squeeze = powerImportSqueeze(s, slice);
  const spareRatio = pw.total > 0 ? pw.spare / pw.total : 0;
  if (pw.sited > 0 && (pw.spare <= 0 || spareRatio < 0.15 || squeeze.budgetCapped)) {
    const extra: L[] = [];
    if (squeeze.budgetCapped) extra.push(S.T.bnPowerBudgetCap);
    else if (squeeze.highCost && pw.imported > 0) extra.push(S.T.bnPowerCostHigh);
    out.push({ id: 'power', rank: 1, label: S.T.bnPower, value: raw(`${num(pw.sited)} / ${num(pw.total)} kW`),
      detail: joinL([S.T.bnPowerHint, cat(S.T.bnSpare, raw(num(pw.spare)), ': '), ...extra], ' · '), drawer: 'economy', overlay: 'utilities' });
  }
  // 2. stalled works and projects, naming the cause the queue gives
  const causes = new Map<string, number>();
  for (const o of s.worksOrders) if (liveOrder(o) && o.waiting) causes.set(o.waiting, (causes.get(o.waiting) ?? 0) + 1);
  for (const x of s.fiscal.projects) if (liveProject(x) && (x.waiting || x.stage === 'stalled')) {
    const why = x.waiting ?? 'paused';
    causes.set(why, (causes.get(why) ?? 0) + 1);
  }
  const stalled = [...causes.values()].reduce((a, n) => a + n, 0);
  if (stalled > 0) {
    const order = ['access', 'finance', 'capacity', 'mobilization', 'frozen', 'paused'];
    const parts = [...causes].sort((a, b) => order.indexOf(a[0]) - order.indexOf(b[0])).map(([k, n]) =>
      cat(S.WAITING[k] ?? raw(k), raw(` ${num(n)}`), ' '));
    if (causes.has('access')) parts.push(S.T.bnRoadAccessHint);
    out.push({ id: 'stalled', rank: 2, label: S.T.bnStalled, value: raw(num(stalled)),
      detail: joinL(parts, ' · '), drawer: 'building' });
  }
  // 3. housing and labour: only people actually turned away are a squeeze; idle vacancies are not
  const turned = s.housing.reduce((a, h) => a + h.turnedAway, 0), vacancies = last(s.history.vacancies);
  if (turned > 0) {
    out.push({ id: 'housing', rank: 3, label: S.T.bnHousing,
      value: joinL([cat(S.T.turnedAway, raw(num(turned)), ' '), cat(S.T.vacancies, raw(num(vacancies)), ' ')], ' · '),
      detail: S.T.bnHousingHint, drawer: 'population' });
  }
  // bureaus.md §4: the district where the most go without a school, a clinic or a police station
  const poor = worstService(s, slice);
  if (poor) {
    out.push({ id: 'services', rank: 3.5, label: S.T.bnServices, value: cat(areaName(s, poor.area), raw(num(poor.short)), ' '),
      detail: joinL([cat(raw(num(poor.short)), S.BUREAU_SHORT[poor.bureau]!, ' ', ' '), S.T.bnServicesHint], ' · '), drawer: 'population', area: poor.area });
  }
  // 4. fiscal and political risk: commitments, the grant-free balance, illegal floors and scrutiny
  const issues: { label: L; value: string }[] = [];
  let fiscalRisk = false, politicalRisk = false;
  const projected = commitments(s, slice).projected;
  if (projected < 0) { issues.push({ label: S.T.bnOverCommitted, value: yuan(-projected) }); fiscalRisk = true; }
  const exGrant = last(s.history.revenue) - grantPerMonth(s) - last(s.history.obligationsDue);
  if (exGrant < 0) { issues.push({ label: S.T.bnDeficitExGrant, value: yuan(-exGrant) }); fiscalRisk = true; }
  const illegal = realIllegalShare(s), illegalTarget = illegalTargetOf(s, slice);
  if (illegal > illegalTarget) { issues.push({ label: S.T.bnIllegalOver, value: `${pct(illegal)} / ${pct(illegalTarget)}` }); politicalRisk = true; }
  const threshold = slice.params.climate.failure_threshold;
  if (s.climate.scrutiny >= threshold / 2) { issues.push({ label: S.T.bnScrutinyHigh, value: `${num(s.climate.scrutiny)} / ${num(threshold)}` }); politicalRisk = true; }
  if (issues.length) {
    const first = issues[0]!;
    const label = fiscalRisk ? S.T.bnFiscal : first.label === S.T.bnIllegalOver ? S.T.bnIllegalRisk : S.T.bnPolitical;
    const extra = !fiscalRisk && illegal > illegalTarget ? [S.T.bnIllegalHint] : [];
    out.push({ id: 'fiscal', rank: 4, label, value: raw(first.value),
      // R13.1: the first issue's figure is already the pill's value, so its detail line names it once without repeating it
      detail: joinL([first.label, ...issues.slice(1).map((i) => cat(i.label, raw(i.value), ' ')), ...extra], ' · '),
      drawer: fiscalRisk || !politicalRisk ? 'budget' : 'politics' });
  }
  // 5. the annual review: mid-year pace warning when below pass mark, or in the quarter before December while a target is unmet
  const review = reviewView(s, slice).next, met = targetsMet(s, slice);
  const toDecember = (11 - (s.date % 12) + 12) % 12;
  const passMark = slice.params.review.pass_mark;
  const paceBehind = review !== undefined && toDecember <= 6 && review.score < passMark && s.history.months.length >= 6;
  if (review && (paceBehind || (toDecember <= 3 && met.met < met.of))) {
    const worst = reviewLaggingItems(review)[0];
    const lag = worst ? [cat(worst.label, raw(`${formatReviewMetric(worst, worst.value)} / ${formatReviewMetric(worst, worst.target)}`), ' ')] : [];
    out.push({ id: 'review', rank: 4.5, label: S.T.bnReview, value: raw(`${met.met} / ${met.of}`),
      detail: joinL([S.T.bnTargetsLow, raw(`${review.score.toFixed(2)} / ${passMark.toFixed(2)}`), ...lag], ' · '), drawer: 'politics' });
  }
  // 6. crews with too little work
  const crews = crewsView(s, slice), counts = worksCounts(s), idle = crews.total - crews.used;
  if (counts.running > 0 && idle >= Math.max(100, crews.total * 0.5)) {
    out.push({ id: 'idle', rank: 5, label: S.T.bnIdle, value: raw(`${num(idle)} / ${num(crews.total)}`), detail: S.T.bnIdleHint, drawer: 'building' });
  }
  return out.sort((a, b) => a.rank - b.rank).slice(0, 4);
}

/** The readiness dip a new firm's draw on the spare power margin explains, or undefined. */
export function readinessNote(s: GameState, slice: Slice, before?: GameState): L | undefined {
  const r = readinessView(s, slice, before);
  if (!r.delta || !before || !(r.newFirms > 0) || !((r.delta.waterPower ?? 0) < -0.0005)) return undefined;
  const after = r.waterPower, prev = after - (r.delta.waterPower ?? 0);
  return { zh: `${S.T.readinessDipFirms.zh}：${S.T.readinessDipLine.zh} ${pct(prev)} → ${pct(after)}（${num(r.newFirms)} ${S.T.firms.zh}）。`,
    en: `${S.T.readinessDipFirms.en}: ${S.T.readinessDipLine.en} ${pct(prev)} → ${pct(after)} (${num(r.newFirms)} ${S.T.firms.en.toLowerCase()}).` };
}

// ---- R13 B3: the Economy drawer's sector, power and commercial diagnostics ----

export type SectorKey = 'primary' | 'secondary' | 'tertiary' | 'construction';
/** The quarter's GDP by sector, its previous quarter and share of the total (construction is inside secondary). */
export function gdpSectorView(s: GameState) {
  const h = s.history.gdpSector;
  const cur = (k: SectorKey) => sum(h[k].slice(-3)), prev = (k: SectorKey) => sum(h[k].slice(-6, -3));
  const total = (['primary', 'secondary', 'tertiary'] as const).reduce((a, k) => a + cur(k), 0);
  return (['primary', 'secondary', 'tertiary', 'construction'] as const).map((k) => ({
    key: k, label: S.GDP_SECTOR[k]!, value: cur(k), previous: prev(k), delta: cur(k) - prev(k),
    share: k === 'construction' || total <= 0 ? undefined : cur(k) / total,
  }));
}
/** What moved GDP: the power pool's throttling factor, vacancies and the import approval setting. */
export function gdpDrivers(s: GameState, slice: Slice) {
  const shares = [...constraintContext(s, slice).shares.values()];
  const powerFactor = shares.length ? sum(shares.map((x) => Math.min(x.power, x.water))) / shares.length : 1;
  const q = quotaParams(slice.params, s.policy.importQuota);
  return { powerFactor, vacancies: last(s.history.vacancies), quotaLevel: s.policy.importQuota ?? 'balanced', quotaDemand: q.demand_factor };
}
/** Commercial demand, tertiary GDP and the trading companies' forex cue. */
/** Offices, hotels and warehouses (b&c §13.3): floor standing, being built, and wanted with no land yet, in m². */
export function officesView(s: GameState): { standing: number; building: number; waiting: number } {
  const floor = (stage: 'completed' | 'under_construction') => s.blocks.reduce((n, b) =>
    n + b.cohorts.reduce((k, c) => k + (c.archetype === 'office' && c.stage === stage ? c.m2 : 0), 0), 0);
  return { standing: floor('completed'), building: floor('under_construction'), waiting: s.growth.officeM2 ?? 0 };
}

/** Factory estates (b&c §13.3): halls standing empty and halls being built, in m². */
export function hallsView(s: GameState): { empty: number; building: number } {
  const floor = (stage: 'completed' | 'under_construction') => s.blocks.reduce((n, b) =>
    n + b.cohorts.reduce((k, c) => k + (c.stage === stage && isEstate(c) ? c.m2 : 0), 0), 0);
  return { empty: floor('completed'), building: floor('under_construction') };
}

export function commercialView(s: GameState, slice: Slice) {
  const cue = icrCue(s, slice).c;
  const view = gdpSectorView(s);
  const tertiary = view.find((x) => x.key === 'tertiary')!;
  const total = (['primary', 'secondary', 'tertiary'] as const).reduce((a, k) => a + (view.find((x) => x.key === k)?.value ?? 0), 0);
  const trading = s.firms.filter((f) => isOpenFirm(f, s.date) && f.ownership === 'trading_company').length;
  return { low: cue.low, level: cue.level, tertiary: tertiary.value, tertiaryShare: total > 0 ? tertiary.value / total : 0,
    trading, forex: s.fiscal.balances.forex, quota: s.policy.importQuota ?? 'balanced' };
}

// ---- R13 B3: scrutiny's sources, risk thresholds and migrants' mood ----

export interface ScrutinyDriver { label: L; value: number }
/** The modelled monthly drivers of scrutiny, in the climate step's own terms, plus the fade. Pure. */
export function scrutinyView(s: GameState, slice: Slice) {
  const C = slice.params.climate, pf = C.permit_factor[s.policy.permitRegime];
  // the import setting adds scrutiny only in a month whose forex balance fell (the climate step's own test)
  const lastLedger = s.fiscal.ledger.reduce((a, e) => Math.max(a, e.date), s.date - 1);
  const lastFx = s.fiscal.ledger.reduce((a, e) => a + (e.date === lastLedger && e.account === 'forex' ? e.amount : 0), 0);
  const drivers: ScrutinyDriver[] = [
    { label: S.T.illegalShare, value: C.gain.illegal_share * realIllegalShare(s) * pf },
    { label: S.T.loosePermits, value: (s.policy.permitRegime === 'loose' ? C.gain.loose_permit : 0) * pf },
    { label: S.T.scrutinySheds, value: shedScrutiny(s, slice.params) * pf },
    { label: S.T.scrutinyQuota, value: lastFx < 0 ? quotaParams(slice.params, s.policy.importQuota).scrutiny_gain * pf : 0 },
  ];
  if (s.climate.scrutiny > 0) drivers.push({ label: S.T.scrutinyFade, value: -s.climate.scrutiny * C.scrutiny_decay });
  const total = drivers.reduce((a, d) => a + d.value, 0);
  return { drivers, total, threshold: C.failure_threshold,
    quarters: C.failure_quarters, passMark: slice.params.review.pass_mark, permitFactor: pf };
}
/** The non-local present people's mean mood and its band; undefined without any. */
export function migrantMood(s: GameState): { mood: number; band: 'low' | 'mid' | 'high' } | undefined {
  const groups = s.pops.filter((g) => g.registration === 'nonlocal' && g.present > 0);
  const present = sum(groups.map((g) => g.present));
  if (!(present > 0)) return undefined;
  const mood = sum(groups.map((g) => g.mood * g.present)) / present;
  return { mood, band: mood < 0.4 ? 'low' : mood < 0.6 ? 'mid' : 'high' };
}

// ---- R13 B3/B4: the grant-free fiscal test and the construction credit line ----

export function fiscalTestView(s: GameState, slice: Slice) {
  const fc = slice.tick.fiscal;
  const regime = fc ? regimeOf(s, fc) : undefined;
  const revenue = last(s.history.revenue), due = last(s.history.obligationsDue), grant = grantPerMonth(s);
  const next12 = s.fiscal.loans.reduce((a, l) =>
    a + l.schedule.filter((e) => e.date >= s.date && e.date < s.date + 12).reduce((n, e) => n + e.principal + e.interest, 0), 0);
  const factor = regime ? grantFactor(regime, s.date) * modifierFactor(s, 'grant') : 0;   // R22: a failed review's cut
  const scheduled = (regime?.grantSchedule ?? []).filter((e) => e.from > s.date).slice(0, 3)
    .map((e) => ({ at: formatYM(e.from), factor: e.factor }));
  return { revenue, due, grant, balance: revenue - due, exGrant: revenue - grant - due, next12,
    grantFactor: factor, grantBase: slice.params.fiscal.provincial_base_grant_per_year / 12, scheduled };
}
/** The bank's construction line once content opens it: room, terms, and whether the tool gate still holds it. */
export function creditView(s: GameState, slice: Slice) {
  const fc = slice.tick.fiscal;
  if (!fc) return undefined;
  const regime = regimeOf(s, fc), first = regime.credit[0];
  if (!first) return undefined;
  const now = creditAt(regime, s.date), terms = now ?? first;
  return { open: now !== undefined, from: first.from, room: constructionCreditRoom(s, slice.params, fc),
    rate: terms.rateMonth, grace: terms.graceMonths, term: terms.termMonths, ceiling: terms.limitRevenueMultiple,
    shareMax: terms.bankLoanShareMax, locked: gateLock(s, slice, 'finance.credit') };
}

// ---- R13 B3: the Areas panel's compact per-district status ----

export interface AreaStatus {
  id: number; name: L; residents: number; jobs: { filled: number; posted: number }; serviceGap: number;
  held?: { label: L; cells: number };
}
const AREA_STATUS = new WeakMap<GameState, AreaStatus[]>();
/** Each playable area's residents, jobs and its worst held-back rung, for the map key's status list. Pure. */
export function areaStatus(s: GameState, slice: Slice): AreaStatus[] {
  const hit = AREA_STATUS.get(s);
  if (hit) return hit;
  const k = constraintContext(s, slice);
  const out = s.areas.filter((a) => a.access === 'playable').map((a) => {
    let rank = Infinity, con: CellConstraint | undefined, cells = 0;
    for (const [c] of k.zoneAt) {
      if (playableAreaOf(s, c) !== a.id) continue;
      if (k.zoneAt.get(c)?.owner) continue;
      const x = cellConstraint(s, slice, c), r = HELD_PRIORITY.indexOf(x.rung);
      if (r < 0) continue;
      if (r < rank) { rank = r; con = x; cells = 1; } else if (r === rank) cells++;
    }
    const jobs = s.labour.jobs.filter((j) => j.area === a.id);
    return {
      id: a.id, name: areaName(s, a.id), residents: s.pops.filter((g) => g.area === a.id).reduce((n, g) => n + g.stayedSixMonths, 0),
      jobs: { filled: jobs.reduce((n, j) => n + j.filled, 0), posted: jobs.reduce((n, j) => n + j.jobs, 0) },
      serviceGap: a.serviceGap,
      ...(con ? { held: { label: constraintLabel(con), cells } } : {}),
    };
  });
  AREA_STATUS.set(s, out);
  return out;
}

/**
 * The money committed and what is left after it (§11.2, R7), from existing exports only. `committed` is the live
 * orders' and projects' budget − spent (sim-core's unspentCommitments), the budgets of the orders this turn's queue
 * would create (`queuedBudget`, from previewWorks), and the one-off obligations (those with an end) still due this
 * quarter. `projected` is the money for projects less what moneyForProjects does not already hold back: the queue
 * and the one-offs. Recurring obligations stay in the ledger's net per quarter, against revenue.
 */
export function commitments(s: GameState, slice: Slice, queuedBudget = 0) {
  const quarterEnd = s.date + (2 - s.subStep);
  let oneOff = 0;
  for (const o of s.fiscal.obligations) {
    if (o.until === undefined || o.until < s.date) continue;          // recurring, or already past
    const months = Math.max(0, Math.min(o.until, quarterEnd) - Math.max(o.from, s.date) + 1);
    oneOff += months * obligationDue(o, s);
  }
  const live = unspentCommitments(s);
  return { live, queued: queuedBudget, oneOff, committed: live + queuedBudget + oneOff,
    projected: moneyForProjects(s, slice.params) - queuedBudget - oneOff };
}

export function chipsView(s: GameState, slice: Slice, queuedBudget = 0): Chip[] {
  const crews = crewsView(s, slice), wc = worksCounts(s), t = targetsMet(s, slice), m = commitments(s, slice, queuedBudget);
  return [
    { id: 'building', label: S.CHIP.building!, captions: [S.CHIP_STAT.crews!, S.CHIP_STAT.works!],
      values: [`${num(crews.used)} / ${num(crews.total)} · ${yuan(m.committed)}`, `${wc.running} / ${wc.stalled}`],
      hints: [S.T.crewsCommitted, S.T.worksRunning] },
    { id: 'budget', label: S.CHIP.budget!, captions: [S.CHIP_STAT.forProjects!, S.CHIP_STAT.commitments!],
      values: [yuan(moneyForProjects(s, slice.params)), `${yuan(m.committed)} · ${signedYuan(m.projected)}`],
      hints: [S.T.moneyForProjects, S.T.commitmentsHint] },
    { id: 'population', label: S.CHIP.population!, captions: [S.CHIP_STAT.residents!, S.CHIP_STAT.turnedAway!],
      values: [num(sum(s.pops.map((g) => g.stayedSixMonths))), num(sum(s.housing.map((h) => h.turnedAway)))],
      hints: [S.T.residents, S.T.turnedAway] },
    { id: 'economy', label: S.CHIP.economy!, captions: [S.CHIP_STAT.gdp!, S.CHIP_STAT.vacancies!],
      values: [yuan(quarterGdp(s, slice)), num(last(s.history.vacancies))],
      hints: [S.T.gdpQuarter, S.T.vacancies] },
    { id: 'politics', label: S.CHIP.politics!, captions: [S.CHIP_STAT.scrutiny!, S.CHIP_STAT.targets!],
      values: [num(s.climate.scrutiny), `${t.met} / ${t.of}`],
      hints: [S.T.scrutiny, S.T.targetsMet] },
    { id: 'history', label: S.CHIP.history!, captions: [S.CHIP_STAT.aboveNation!, S.CHIP_STAT.aboveShenzhen!],
      values: comparisonChip(s, slice), hints: [S.T.aboveNationHint, S.T.aboveShenzhenHint] },
  ];
}

// ---- the works queue (the Building drawer) ----

export interface WorkRow {
  id: number; kind: L; where: L; stage: L; waiting?: L; paused: boolean; priority: string;
  done: number; total: number; spent: number; budget: number;
  estate?: number;                                        // needs-and-mood §18: yuan its block's builders paid for it
  crew: number; crewDefault: number; crewMax: number;    // R11.2/R13: this order's cap and the drawer's choices
  crewPerCell?: number; crewReachable?: number;          // R13 B2: a service order's per-cell step and reached cells
  ownPace?: true;                                         // R8c: a power station keeps its own schedule, whatever crews it has
  boost?: number;                                         // the crews `Boost all` would set; absent when more crews change nothing
  crewPending?: boolean;                                  // R11.2: a new allocation is queued this turn
  cancelling: boolean;                                   // R11.2: a cancel is queued for this order
  compensation?: number;                                 // R11.2: land compensation owed by this order
  byClass?: Partial<Record<string, number>>;              // R11.2: a service order's cells by land-cover class
  gap?: { x: number; y: number };                        // disconnected road end or waiting structure
  cells?: { x: number; y: number; stage: L }[];
}
function orderWhere(s: GameState, slice: Slice, o: WorksOrder): L {
  const W = s.grid.width, xy = (c: number) => `${c % W},${Math.floor(c / W)}`;
  if (o.kind === 'service') return o.zone !== undefined ? zoneRef(s, slice, o.zone) : S.ORDER_KIND.service!;
  if (o.kind === 'road') {
    const a = o.path?.[0]?.cell ?? 0, b = o.path?.[o.path.length - 1]?.cell ?? a;
    return cat(areaName(s, playableAreaOf(s, a)), raw(` · ${xy(a)} → ${xy(b)}`), '', '');
  }
  const pl = o.placement!;
  const kind = pl.kind === 'facility' && pl.facility ? S.FACILITY[pl.facility] ?? raw(pl.facility) : S.STRUCTURE[pl.kind]!;
  return cat(pl.grows ? cat(S.T.enlargement, kind, '', ' ') : kind, cat(areaName(s, playableAreaOf(s, pl.cell)), raw(` · ${xy(pl.cell)}`), '', ''), ': ');
}
export function worksView(s: GameState, slice: Slice, queue: readonly PlayerAction[] = []): WorkRow[] {
  const W = s.grid.width, works = slice.params.works;
  const cancelling = new Set(queue.flatMap((a) => (a.type === 'cancel_works' ? [a.order] : [])));
  const crewsQueued = new Map(queue.flatMap((a) => (a.type === 'set_works_crews' ? [[a.order, a.crews] as const] : [])));
  // R13 B2: a service order's default cap follows its reachable unfinished cells, so the drawer shows the same
  // number the pool will give it this month
  const views = works && s.worksOrders.some((o) => liveOrder(o) && o.kind === 'service') ? spatialViews(s, slice.startNetwork) : undefined;
  return s.worksOrders.filter(liveOrder).map((o) => {
    const cells = o.kind === 'service' ? s.cellWorks.filter((w) => w.order === o.id) : [];
    const byClass = o.kind === 'service' && slice.tick.landcover
      ? cells.reduce((m, w) => { const k = groundAt(slice.tick.landcover!, w.cell); if (k) m[k] = (m[k] ?? 0) + 1; return m; },
        {} as Partial<Record<string, number>>) : undefined;
    const start = o.kind === 'road' ? o.path?.[0]?.cell : o.placement?.cell;
    const gap = o.waiting === 'access' && start !== undefined ? { x: start % W, y: Math.floor(start / W) } : undefined;
    const compensation = s.fiscal.obligations
      .filter((x) => x.kind === 'compensation' && x.createdBy === `works.${o.id}`)
      .reduce((n, x) => n + x.perMonth, 0);
    const reachable = o.kind === 'service' && works ? orderReachableCells(s, o, views) : undefined;
    const defaultCrew = works ? orderCrewCap(s, o, works, views) : 0;
    const dirs = Math.max(1, reachable ?? 1);
    const crew = crewsQueued.get(o.id) ?? o.crew ?? (reachable === 0 ? 0 : defaultCrew);
    const crewMax = works ? Math.max(works.crew_per_front, works.crew_per_cell) * 10 * dirs : 0;
    const ownPace = !!o.placement && isPowerStation(o.placement.kind);
    // more crews help only an order that is at work and can use them
    const boost = Math.min(crewMax, defaultCrew * 4);
    const canBoost = !ownPace && !o.paused && o.waiting !== 'access' && reachable !== 0 && !cancelling.has(o.id) && defaultCrew > 0 && crew < boost;
    return {
      id: o.id, kind: S.orderKind(o), where: orderWhere(s, slice, o), stage: S.ORDER_STAGE[o.stage]!,
      ...(o.waiting ? { waiting: S.WAITING[o.waiting] ?? raw(o.waiting) } : {}), paused: o.paused, priority: o.priority,
      done: o.unitsDone, total: o.unitsTotal, spent: o.spent, budget: o.budget, ...(o.estate !== undefined ? { estate: o.estate } : {}),
      crew, crewDefault: defaultCrew, crewMax, ...(ownPace ? { ownPace } : {}), ...(canBoost ? { boost } : {}),
      ...(o.kind === 'service' && works ? { crewPerCell: works.crew_per_cell, crewReachable: reachable } : {}),
      ...(crewsQueued.has(o.id) ? { crewPending: true } : {}), cancelling: cancelling.has(o.id),
      ...(compensation > 0 ? { compensation } : {}), ...(byClass && Object.keys(byClass).length ? { byClass } : {}),
      ...(gap ? { gap } : {}),
      ...(o.kind === 'service' ? { cells: cells.map((w) => ({ x: w.cell % W, y: Math.floor(w.cell / W), stage: S.WORK_STAGE[w.stage]! })) } : {}),
    };
  });
}

// ---- the briefing: where work finished ----

export interface Finished { area: number; name: L; serviced: number; roads: number; sources: number; facilities: number; orders: number; firms: number }
/** What finished between two turn starts, by playable area (§11.2). */
export function finishedWork(now: GameState, before: GameState | undefined): Finished[] {
  if (!before) return [];
  const rows = new Map<number, Finished>();
  const row = (area: number) => {
    let r = rows.get(area);
    if (!r) { r = { area, name: areaName(now, area), serviced: 0, roads: 0, sources: 0, facilities: 0, orders: 0, firms: 0 }; rows.set(area, r); }
    return r;
  };
  const was = new Set(cellsOfRuns(before.servicedLand, before.grid));
  for (const c of cellsOfRuns(now.servicedLand, now.grid)) if (!was.has(c)) row(playableAreaOf(now, c)).serviced++;
  const roads = new Set(before.roads);
  for (const c of now.roads) if (!roads.has(c)) row(playableAreaOf(now, c)).roads++;
  for (const x of now.structures) if (x.id >= before.nextStructureId) {
    const r = row(playableAreaOf(now, x.cell));
    if (x.kind === 'facility') r.facilities++; else r.sources++;
  }
  const doneBefore = new Set(before.worksOrders.filter((o) => o.stage === 'done').map((o) => o.id));
  for (const o of now.worksOrders) if (o.stage === 'done' && !doneBefore.has(o.id)) {
    const cell = o.kind === 'road' ? o.path?.[0]?.cell : o.kind === 'structure' ? o.placement?.cell
      : now.cellWorks.find((w) => w.order === o.id)?.cell;
    row(cell !== undefined ? playableAreaOf(now, cell) : now.zones.find((z) => z.id === o.zone)?.area ?? 0).orders++;
  }
  for (const f of now.firms) if (f.opens !== undefined && f.opens > before.date && f.opens <= now.date) row(f.area).firms++;
  return [...rows.values()].filter((r) => r.area > 0).sort((a, b) => a.area - b.area);
}

// ---- the queue: removing an action keeps the others valid ----

const ZONE_REF_TYPES = new Set(['commit_works', 'commit_project', 'edit_zone', 'change_use', 'sell_land', 'firm_ground', 'remove_zone', 'rename_zone']);
const zoneRefOf = (a: PlayerAction): number | undefined => (ZONE_REF_TYPES.has(a.type) ? (a as { zone?: number }).zone : undefined);

/**
 * The queue without action k (§11.2): removing a queued create_zone also removes the queued actions naming its zone,
 * and renumbers references to the zones queued after it.
 */
export function dropQueued(s: GameState, queue: readonly PlayerAction[], k: number): PlayerAction[] {
  const zid = queuedZoneIds(s, queue).get(k), dropped = queue[k];
  return queue.flatMap((a, j) => {
    if (j === k) return [];
    const ref = zoneRefOf(a);
    // works ordered after a change to the same block were priced on it (zoning-and-redevelopment §6.2)
    if ((dropped?.type === 'edit_zone' || dropped?.type === 'change_use') && j > k && a.type === 'commit_works' && ref === dropped.zone) return [];
    if (zid === undefined || ref === undefined) return [a];
    if (ref === zid) return [];
    return ref > zid ? [{ ...a, zone: ref - 1 } as PlayerAction] : [a];
  });
}
