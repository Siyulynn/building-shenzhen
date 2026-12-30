/**
 * The guided opening (R11.1 playtest revision): a small, deterministic set of UI-only steps. It never
 * changes the session; main.ts advances it when the player actually does the step. The suggested
 * block is just south of the market on Jianshe Road outside the protected Shenzhenxu old town (cells
 * 387,380 and 387,381): buildable, in area 2, and fronting the road at depth 1.
 *
 * R13 C1: the same panel carries Old Liang's one-time dialogues for the rest of the run. They are
 * purely state-driven (unlocks, the SEZ, the power pool, stalled works, credit, imports, intensity and
 * the annual review); no tip reads a calendar year. `guidanceMode` switches them off for a run and
 * leaves only the low-guidance unlock badges on the persistent bottleneck strip.
 */
import type { Session } from './controller.js';
import type { UiState } from './render.js';
import { chapterIndex, liangRetired, type AdvisorId } from './chapters.js';
import { cityContent, shopDemand } from './change-block.js';
import { blockView } from './block-view.js';
import { creditView, crewsView, gateLock, isGrowthUse, illegalTargetOf, powerImportSqueeze, powerView, pct, readinessView, reviewView, stuckGoods, worksCounts } from './views.js';
import { buildPrices, cellsOfRuns, avenueAt, conversionQuote, fillableNow, HIGH_INTENSITY_KEY, landmarkOpenCells, landQuote, liveOrder, saleCells, suggestLot, runsOfCells, zoneCellsAllowed, moneyForProjects, realIllegalShare, trafficByCell, roadClasses, playableAreaOf, type FillKind, type GameState, type Slice } from '@sz/sim-core';
import * as S from './strings.js';
import type { L } from './strings.js';

export const STARTER_CELLS: readonly (readonly [number, number])[] = [[387, 380], [387, 381]];
export const STARTER_FROM: readonly [number, number] = [387, 380];
export const STARTER_TO: readonly [number, number] = [387, 381];
export const WENJINDU_ROAD_ID = 'site.dongmen_wenjindu_road';

/** Cells on the opening Dongmen–Wenjindu sand track that are still track-class. */
export function wenjinduTrackCells(s: GameState, slice: Slice): [number, number][] {
  const route = slice.startNetwork.routes.find((r) => r.id === WENJINDU_ROAD_ID);
  if (!route) return [];
  const classes = roadClasses(s, slice.startNetwork);
  const W = s.grid.width;
  return route.cells.filter((c) => classes.get(c) === 'track').map((c) => [c % W, Math.floor(c / W)]);
}

/** A drawer a dialogue can open in one click (the readiness strip has no helper button of its own). */
export type HelperDrawer = 'building' | 'budget' | 'population' | 'economy' | 'politics';

export interface Tutorial {
  step: number;
  kind?: 'scrutiny' | 'sez';          // R11.1/R11.2: a one-off panel, not a guide step
  tip?: string;                        // R13 C1: the one-time dialogue's id, for seenTips
  title: L;
  body: L;
  target?: string;
  waiting: boolean;
  cells?: readonly (readonly [number, number])[];
  cellLabel?: L;
  action?: 'start' | 'block' | 'done' | 'scrutiny' | 'sez' | 'tip';
  helper?: HelperDrawer;
  by?: AdvisorId;                      // absent: Old Liang
}

const CONTENT: readonly { title: L; body: L }[] = [
  { title: S.T.tut0Title, body: S.T.tut0Body },
  { title: S.T.tut1Title, body: S.T.tut1Body },
  { title: S.T.tut2Title, body: S.T.tut2Body },
  { title: S.T.tut3Title, body: S.T.tut3Body },
  { title: S.T.tut4Title, body: S.T.tut4Body },
  { title: S.T.tut5Title, body: S.T.tut5Body },
];

/** R13 C1: one contextual Old Liang dialogue. `historical` tips are seeded seen when a pre-C1 save loads. */
export interface TipDef {
  id: string; title: L; body: L | ((s: GameState, slice: Slice) => L);
  when: (s: GameState, slice: Slice) => boolean;
  cells?: (s: GameState, slice: Slice) => readonly (readonly [number, number])[];
  cellLabel?: L;
  helper?: HelperDrawer;
  historical?: boolean;
  by?: AdvisorId;                      // who says it; absent: Old Liang, or after him whoever minds that subject
}

/** R13.1: the power tip names exactly what opened; substations are not claimed before their own key is set. */
const powerTipBody = (s: GameState): L => {
  const buy = unlocked(s, 'power.purchase'), sub = unlocked(s, 'power.substations');
  if (buy && sub) return S.T.tipPowerBody;
  if (buy) return S.T.tipPowerBuyOnlyBody;
  if (sub) return S.T.tipPowerSubOnlyBody;
  return S.T.tipPowerBody;
};

const unlocked = (s: GameState, key: string) => s.events.unlocked.includes(key);

/** chapters.md §9: true once the first chapter is over. */
const later = (s: GameState, slice: Slice) => chapterIndex(s, slice) > 0;
const jammed = (s: GameState, slice: Slice) => [...trafficByCell(s, slice.params, 'peak').values()].some((x) => x.ratio > 1);
/** Money for projects worth more than a quarter's revenue while most crews wait: the city could be building. */
const idleMoney = (s: GameState, slice: Slice) => {
  const crews = crewsView(s, slice), revenue = s.history.revenue.slice(-3).reduce((a, b) => a + b, 0);
  return revenue > 0 && moneyForProjects(s, slice.params) > revenue && crews.used < crews.total * 0.5;
};

export const BLOCK_LESSON = 'read-block', CHANGE_LESSON = 'change-use', SALE_LESSON = 'sell-land';
/** Lessons a panel tells the first time it opens; they are remembered with the tips. */
const PANEL_LESSONS: readonly string[] = [CHANGE_LESSON, SALE_LESSON];
/** The cells of the first zone with a finished building, for the lesson on reading a block. */
function builtBlock(s: GameState): [number, number][] {
  const zone = s.floor?.find((r) => !r.building)?.zone, z = s.zones.find((q) => q.id === zone && !q.protected);
  return z ? cellsOfRuns(z.runs, s.grid).map((c) => [c % s.grid.width, Math.floor(c / s.grid.width)]) : [];
}
const xy = (s: GameState, cells: readonly number[]): [number, number][] => cells.map((c) => [c % s.grid.width, Math.floor(c / s.grid.width)]);
const zoneXY = (s: GameState, zone: number | undefined) => xy(s, cellsOfRuns(s.zones.find((z) => z.id === zone)?.runs ?? [], s.grid));
/** The orchard's cells, while most of it can still be drawn as a park. */
function orchardFree(s: GameState, slice: Slice): [number, number][] {
  const lm = slice.tick.landmarks?.find((q) => q.id === 'lizhi-park'), open = lm && landmarkOpenCells(s, lm, slice.tick.network);
  if (!lm || !open) return [];
  const free = cellsOfRuns(zoneCellsAllowed(s, runsOfCells([...open].sort((a, b) => a - b), s.grid.width)), s.grid);
  return free.length * 2 > lm.cells.length ? xy(s, free) : [];
}
/** The biggest block that is full on ground prepared to its plan and could be planned denser. */
const fullest = new WeakMap<GameState, { zone: number | undefined }>();
function fullBlock(s: GameState, slice: Slice): number | undefined {
  const known = fullest.get(s);
  if (known) return known.zone;
  const { params, tick: { network } } = slice, avenue = params.works && network ? avenueAt({ params, works: params.works, network }) : undefined;
  const zone = [...s.zones].sort((a, b) => b.cellCount - a.cellCount).find((z) => {
    // High density needs an avenue as well, so the lesson points only at blocks that can go up now.
    if (z.protected || !isGrowthUse(z.use) || z.intensity !== 'low' && z.intensity !== undefined) return false;
    if (z.intensity === undefined && !(unlocked(s, HIGH_INTENSITY_KEY) && avenue?.(s, cellsOfRuns(z.runs, s.grid)))) return false;
    const b = blockView(s, slice, cellsOfRuns(z.runs, s.grid)[0]!);
    return !!b?.room?.full && b.prepared?.done === b.prepared?.total;
  })?.id;
  fullest.set(s, { zone });
  return zone;
}
/** While shops lack room that customers would fill: the factory block nearest the shops whose firms have somewhere to go. */
const SHORT_OF_SHOPS_M2 = 5000;
const candidates = new WeakMap<GameState, { zone: number | undefined }>();
function convertible(s: GameState, slice: Slice): number | undefined {
  const known = candidates.get(s);
  if (known) return known.zone;
  const find = () => {
    const shops = s.zones.filter((z) => z.use === 'commercial' && !z.owner);
    if (!shops.length) return undefined;
    const d = shopDemand(s, slice);
    if (d.wanted < SHORT_OF_SHOPS_M2 || d.room * 2 > d.wanted) return undefined;
    const mid = (z: GameState['zones'][number]) => { const c = zoneXY(s, z.id); return [0, 1].map((k) => c.reduce((n, p) => n + p[k]!, 0) / c.length); };
    const near = (z: GameState['zones'][number]) => { const [ax, ay] = mid(z); return Math.min(...shops.map(mid).map(([bx, by]) => Math.hypot(ax! - bx!, ay! - by!))); };
    return s.zones.filter((z) => z.use === 'industrial' && !z.protected).sort((a, b) => near(a) - near(b))
      .find((z) => { const q = conversionQuote(s, z.id, cityContent(slice)); return !!q?.firms && !q.shortM2; })?.id;
  };
  const zone = find();
  candidates.set(s, { zone });
  return zone;
}
/** The block with the most land somebody would buy at the set price. */
const wantedLand = new WeakMap<GameState, { zone: number | undefined }>();
function sellable(s: GameState, slice: Slice): number | undefined {
  const known = wantedLand.get(s);
  if (known) return known.zone;
  const w = cityContent(slice), free = new Map(s.zones.map((z) => [z.id, saleCells(s, z, w).length]));
  const zone = s.zones.filter((z) => free.get(z.id)! > 0).sort((a, b) => free.get(b.id)! - free.get(a.id)! || a.id - b.id)
    .find((z) => landQuote(s, z.id, suggestLot(s, z, w, 1), w)?.buyer)?.id;
  wantedLand.set(s, { zone });
  return zone;
}
/** Whether a cell is water of a kind the city may fill now, in an area it may use. */
const canFill = (kind: FillKind, s: GameState, slice: Slice) => (c: number) => fillableNow(s, slice.tick.landcover, c) === kind && playableAreaOf(s, c) > 0;
export const fillCells = (kind: FillKind) => (s: GameState, slice: Slice) => xy(s, [...(slice.tick.landcover?.fill?.kinds.keys() ?? [])].filter(canFill(kind, s, slice)));
/** The same question without the list, as it is asked on every screen. */
const fillOpen = (kind: FillKind, s: GameState, slice: Slice) => {
  const fill = slice.tick.landcover?.fill;
  if (!fill || !unlocked(s, fill.opens[kind])) return false;
  const can = canFill(kind, s, slice);
  for (const c of fill.kinds.keys()) if (can(c)) return true;
  return false;
};
/** Who explains Change use: the first time it is opened under full guidance, and whenever it is asked for. */
export function changeLesson(s: GameState, ui: Pick<UiState, 'guidanceMode' | 'seenTips' | 'changeHelp'>): AdvisorId | undefined {
  return (ui.guidanceMode === 'full' && !ui.seenTips.includes(CHANGE_LESSON)) || ui.changeHelp ? (liangRetired(s) ? 'su' : 'liang') : undefined;
}
/** Who explains Sell land, by the same rule. Money is Fang's subject. */
export function saleLesson(s: GameState, ui: Pick<UiState, 'guidanceMode' | 'seenTips' | 'saleHelp'>): AdvisorId | undefined {
  return (ui.guidanceMode === 'full' && !ui.seenTips.includes(SALE_LESSON)) || ui.saleHelp ? (liangRetired(s) ? 'fang' : 'liang') : undefined;
}
/** Who explains a block, now that the player looks at one with something on it; nobody once it has been read. */
export function blockLesson(s: GameState, ui: Pick<UiState, 'guidanceMode' | 'seenTips' | 'blockHelp' | 'tutorial'>, built: boolean): AdvisorId | undefined {
  const first = ui.guidanceMode === 'full' && !ui.tutorial && built && !ui.seenTips.includes(BLOCK_LESSON);
  return first || ui.blockHelp ? (liangRetired(s) ? 'su' : 'liang') : undefined;
}

/** Overseas Chinese Town, once the city has answered its plan: what helps it depends on that answer. */
const octPlan = (s: GameState) => s.neighbours?.find((n) => n.id === 'oct' && n.starts !== undefined);

/** The second and third chapters' beats (chapters.md §9; tutorials-dialogues-and-events.md §3.3). */
const CHAPTER_TIPS: readonly TipDef[] = [
  { id: 'second-chapter', historical: true, by: 'liang', helper: 'budget',
    title: S.T.tipSecondChapterTitle, body: S.T.tipSecondChapterBody, when: later },
  { id: 'third-chapter', historical: true, by: 'fang', helper: 'budget',
    title: S.T.tipThirdChapterTitle, body: S.T.tipThirdChapterBody,
    when: (s, slice) => chapterIndex(s, slice) >= 2 },
  { id: 'dearer', historical: true, by: 'fang', helper: 'budget',
    title: S.T.tipDearerTitle, body: S.T.tipDearerBody,
    when: (s, slice) => later(s, slice) && buildPrices(s, slice.params.works) > 1.05 },
  { id: 'west-open', historical: true, by: 'su',
    title: S.T.tipWestTitle, body: S.T.tipWestBody, when: (s) => !!s.joined?.length },
  { id: 'oct-neighbour', historical: true, by: 'su',
    title: S.T.tipOctTitle, body: (s) => octPlan(s)?.publicRoad ? S.T.tipOctRoadBody : S.T.tipOctBody,
    when: (s) => octPlan(s) !== undefined },
  { id: 'rail-viaduct', historical: true, by: 'su',
    title: S.T.tipViaductTitle, body: S.T.tipViaductBody,
    when: (s, slice) => later(s, slice) && s.events.fired.some((f) => f.id === 'news.1987q4.rail_viaduct') },
  { id: 'worker-dorms', historical: true, by: 'su', helper: 'population',
    title: S.T.tipDormsTitle, body: S.T.tipDormsBody,
    when: (s, slice) => later(s, slice) && s.zones.some((z) => z.use === 'residential' && z.housing === 'workers') },
  { id: 'liang-retires', historical: true, by: 'liang',
    title: S.T.tipRetireTitle, body: S.T.tipRetireBody, when: liangRetired },
  { id: 'first-bus', by: 'su',
    title: S.T.tipBusTitle, body: S.T.tipBusBody,
    when: (s, slice) => later(s, slice) && !s.buses?.lines.length && jammed(s, slice) },
  { id: 'stuck-exports', by: 'fang', helper: 'economy',
    title: S.T.tipStuckTitle, body: S.T.tipStuckBody,
    when: (s, slice) => later(s, slice) && stuckGoods(s, slice) !== undefined },
  { id: 'idle-money', by: 'fang', helper: 'building',
    title: S.T.tipIdleTitle, body: S.T.tipIdleBody,
    when: (s, slice) => later(s, slice) && idleMoney(s, slice) },
];

const speakerOf = (tip: TipDef, s: GameState): AdvisorId => tip.by ?? (!liangRetired(s) ? 'liang'
  : tip.helper === 'budget' || tip.helper === 'politics' ? 'fang' : 'su');

/**
 * The catalogue, in the order the beats become relevant. Each fires at most once a run and only from
 * sim state. The opening tutorial and the scrutiny/SEZ panels above are separate, older beats.
 */
export const TIPS: readonly TipDef[] = [
  ...CHAPTER_TIPS,
  { id: 'wenjindu-road', historical: true,
    title: S.T.tipWenjinduRoadTitle, body: S.T.tipWenjinduRoadBody,
    when: (s, slice) => s.turn >= 1 && wenjinduTrackCells(s, slice).length > 0,
    cells: wenjinduTrackCells, cellLabel: S.T.upgradeHere },
  // zoning-and-redevelopment.md §6.3, lesson 1: the panel sends the player to a block, and the inspector explains it
  { id: BLOCK_LESSON, title: S.T.tipBlockTitle, body: S.T.tipBlockBody, cellLabel: S.T.tipBlockCells,
    when: (s) => builtBlock(s).length > 0, cells: builtBlock },
  // zoning-and-redevelopment.md §6.3: the player draws the park the event only talks about
  { id: 'parks', historical: true, cellLabel: S.T.tipParksCells, title: S.T.tipParksTitle,
    body: (s, slice) => (orchardFree(s, slice).length ? S.T.tipParksBody : S.T.tipParksPlainBody),
    when: (s) => unlocked(s, 'tools.parks') && !s.zones.some((z) => z.use === 'park' && !z.owner), cells: orchardFree },
  { id: 'park-gate', title: S.T.tipGateTitle, body: S.T.tipGateBody, cellLabel: S.T.tipGateCells,
    when: (s) => s.worksOrders.some((o) => o.park && liveOrder(o) && o.waiting === 'access'),
    cells: (s) => zoneXY(s, s.worksOrders.find((o) => o.park && liveOrder(o) && o.waiting === 'access')?.zone) },
  { id: 'park-open', title: S.T.tipParkOpenTitle, body: S.T.tipParkOpenBody, when: (s) => !!s.parkLand?.length },
  { id: 'denser', title: S.T.tipDenserTitle, body: S.T.tipDenserBody, cellLabel: S.T.tipDenserCells,
    when: (s, slice) => fullBlock(s, slice) !== undefined, cells: (s, slice) => zoneXY(s, fullBlock(s, slice)) },
  // zoning-and-redevelopment.md §4.3: compare changing the plan with moving the factories out
  { id: 'convert', title: S.T.tipConvertTitle, body: S.T.tipConvertBody, cellLabel: S.T.tipConvertCells,
    when: (s, slice) => convertible(s, slice) !== undefined, cells: (s, slice) => zoneXY(s, convertible(s, slice)) },
  // zoning-and-redevelopment.md §3.4: keep, agree or auction, the first time somebody would buy
  { id: 'land-sale', title: S.T.tipSaleTitle, body: S.T.tipSaleBody, cellLabel: S.T.tipSaleCells, by: 'fang',
    when: (s, slice) => unlocked(s, 'land.sales') && !s.landSales?.length && sellable(s, slice) !== undefined, cells: (s, slice) => { const z = s.zones.find((q) => q.id === sellable(s, slice)); return z ? xy(s, saleCells(s, z, cityContent(slice))) : []; } },
  // land-reclamation.md: where the city may fill, once it may
  { id: 'fill', title: S.T.tipFillTitle, body: S.T.tipFillBody, cellLabel: S.T.tipFillCells, by: 'su',
    when: (s, slice) => !s.filled?.length && fillOpen('wetland', s, slice), cells: fillCells('wetland') },
  { id: 'fill-sea', title: S.T.tipSeaTitle, body: S.T.tipSeaBody, cellLabel: S.T.tipSeaCells, by: 'su',
    when: (s, slice) => fillOpen('sea', s, slice), cells: fillCells('sea') },
  { id: 'corps', historical: true, helper: 'population',
    title: S.T.tipCorpsTitle, body: S.T.tipCorpsBody,
    when: (s) => unlocked(s, 'tools.corps') },
  { id: 'power-unlock', historical: true, helper: 'economy',
    title: S.T.tipPowerTitle, body: powerTipBody,
    when: (s) => unlocked(s, 'power.purchase') || unlocked(s, 'power.substations') },
  { id: 'power-deficit', helper: 'economy',
    title: S.T.tipDeficitTitle,
    body: (s, slice) => (powerView(s, slice).room > 0 ? S.T.tipDeficitBody : S.T.tipDeficitCeilingBody),
    when: (s, slice) => { const pw = powerView(s, slice); return pw.sited > 0 && pw.spare <= 0; } },
  { id: 'power-import-cost', by: 'fang', helper: 'economy',
    title: S.T.tipPowerCostTitle,
    body: (s, slice) => (powerImportSqueeze(s, slice).hasGasTurbine ? S.T.tipPowerCostBody : S.T.tipPowerCostStationBody),
    when: (s, slice) => {
      if (gateLock(s, slice, 'structure.power_station')) return false;
      const sq = powerImportSqueeze(s, slice);
      const pw = powerView(s, slice);
      return pw.imported > 0 && pw.sited > pw.local + pw.stations && (sq.budgetCapped || sq.share >= 0.22);
    } },
  { id: 'stalled', helper: 'building',
    title: S.T.tipStalledTitle, body: S.T.tipStalledBody,
    when: (s) => worksCounts(s).stalled > 0 },
  { id: 'credit', historical: true, helper: 'budget',
    title: S.T.tipCreditTitle, body: S.T.tipCreditBody,
    when: (s, slice) => unlocked(s, 'finance.credit') || (creditView(s, slice)?.open ?? false) || s.fiscal.loans.length > 0 },
  { id: 'quota', historical: true, helper: 'politics',
    title: S.T.tipQuotaTitle, body: S.T.tipQuotaBody,
    when: (s) => unlocked(s, 'tools.import_quota') },
  { id: 'factory-estates', historical: true, helper: 'economy',
    title: S.T.tipEstatesTitle, body: S.T.tipEstatesBody,
    when: (s) => unlocked(s, 'industry.estates') },
  { id: 'intensity', historical: true, helper: 'economy',
    title: S.T.tipIntensityTitle, body: S.T.tipIntensityBody,
    when: (s) => unlocked(s, 'intensity.high') },
  { id: 'review', helper: 'politics',
    title: S.T.tipReviewTitle, body: S.T.tipReviewBody,
    when: (s, slice) => {
      if (s.reviews.held.some((r) => !r.pass)) return true;
      const illegal = realIllegalShare(s);
      if (illegal > 0 && illegal > illegalTargetOf(s, slice)) return true;
      const next = reviewView(s, slice).next;
      // the score is only a tempo cue near year end once the year has some play behind it, never a calendar branch
      const toDecember = (11 - (s.date % 12) + 12) % 12;
      const warnUnder = (slice.params.review?.pass_mark ?? 0.6) + 0.1;
      return next !== undefined && toDecember <= 3 && next.score < warnUnder && s.history.months.length >= 6;
    } },
];

/** The next unseen tip whose state trigger is true, or undefined. */
export function guidanceTip(s: GameState, seenTips: readonly string[], slice: Slice): TipDef | undefined {
  return TIPS.find((t) => !seenTips.includes(t.id) && t.when(s, slice));
}

/** A pre-C1 save has no tip record: seed the transitions that already happened so they do not spam. */
export function seedSeenTips(s: GameState, slice: Slice): string[] {
  return TIPS.filter((t) => t.historical && t.when(s, slice)).map((t) => t.id);
}

/** Keep only ids this build knows, in catalogue order, so a save never grows a stale list. */
export function normalizeSeenTips(ids: readonly string[]): string[] {
  return [...TIPS.map((t) => t.id), ...PANEL_LESSONS].filter((id) => ids.includes(id));
}

/** R13 C1: a low-guidance unlock badge on the persistent strip. `tip` is the dialogue it stands in for. */
export interface UnlockNotice { key: string; label: L; drawer: HelperDrawer; tip?: string; tool?: 'zone'; overlay?: 'land_cover'; fillKind?: FillKind }
export const UNLOCK_NOTICES: readonly UnlockNotice[] = [
  { key: 'tools.corps', label: S.T.unlockCorps, drawer: 'population', tip: 'corps' },
  { key: 'power.purchase', label: S.T.unlockPower, drawer: 'economy', tip: 'power-unlock' },
  { key: 'power.substations', label: S.T.unlockSubstation, drawer: 'economy', tip: 'power-unlock' },
  { key: 'investors.sez', label: S.T.unlockSez, drawer: 'economy' },
  { key: 'finance.credit', label: S.T.unlockCredit, drawer: 'budget', tip: 'credit' },
  { key: 'tools.import_quota', label: S.T.unlockQuota, drawer: 'politics', tip: 'quota' },
  { key: 'industry.estates', label: S.T.unlockEstates, drawer: 'economy', tip: 'factory-estates' },
  { key: 'tools.parks', label: S.T.unlockParks, drawer: 'population', tip: 'parks' },
  { key: 'land.sales', label: S.T.unlockSales, drawer: 'budget', tip: 'land-sale' },
  { key: 'tools.fill', label: S.T.unlockFill, drawer: 'building', tip: 'fill', tool: 'zone', overlay: 'land_cover', fillKind: 'wetland' },
  { key: 'tools.fill_sea', label: S.T.unlockSea, drawer: 'building', tip: 'fill-sea', tool: 'zone', overlay: 'land_cover', fillKind: 'sea' },
  { key: 'intensity.high', label: S.T.unlockIntensity, drawer: 'economy', tip: 'intensity' },
];

/** The unlocks not yet dismissed in low guidance, newest catalogue entry last. */
export function pendingUnlocks(s: GameState, seenUnlocks: readonly string[]): UnlockNotice[] {
  return UNLOCK_NOTICES.filter((n) => unlocked(s, n.key) && !seenUnlocks.includes(n.key));
}

/** The tip id a dismissed low-guidance badge stands for, so switching back to full does not repeat it. */
export function tipOfUnlock(key: string): string | undefined {
  return UNLOCK_NOTICES.find((n) => n.key === key)?.tip;
}

/** The step shown now. Action steps advance when the state shows the player did them. */
export function tutorialView(x: Session, ui: UiState, slice?: Slice): Tutorial | undefined {
  // R13 C1: low guidance keeps Old Liang quiet; the unlock badges and the bottleneck strip carry the news
  if (ui.guidanceMode === 'low') return undefined;
  // R13 C1: the SEZ result fires even if the opening guide was never finished; it is the bigger transition
  if (slice && x.state.sez.opened !== undefined && !ui.sezReported) {
    const r = readinessView(x.state, slice);
    const met = r.bar >= r.targetBar;
    const lead = met ? S.T.sezResultMet : S.T.sezResultMissed;
    const wave = x.state.sez.waveCards ?? r.forecast;
    const body: L = {
      zh: `${lead.zh}特区挂牌时准备程度 ${pct(r.bar)}（目标 ${pct(r.targetBar)}），引来首批投资意向 ${wave} 份。商业区、大道、电厂、基建贷款和外商洽谈都已放开；筹备考核到此收口，往后盯着城市瓶颈条和省里年度考核。`,
      en: `${lead.en} Readiness stood at ${pct(r.bar)} (target ${pct(r.targetBar)}), bringing ${wave} first wave offers. Commercial zones, avenues, power stations, construction credit and investor talks are now open; preparation checks close here, and the bottleneck strip and annual review carry on from now.`,
    };
    return { step: 0, kind: 'sez', title: S.T.sezResultTitle, body, waiting: false, action: 'sez', helper: 'economy' };
  }
  if (!ui.tutorial) {
    // R11.1: the first scrutiny score gets one explanation, pointing at Politics and its thresholds.
    if (!ui.scrutinySeen && Math.round(x.state.climate.scrutiny) > 0) {
      return { step: 0, kind: 'scrutiny', title: S.T.tutScrutinyTitle, body: S.T.tutScrutinyBody,
        waiting: false, action: 'scrutiny', helper: 'politics' };
    }
    // R13 C1: then Old Liang's next state-driven one-time dialogue, one at a time.
    if (slice) {
      // A park already on this turn's list has taught its lesson.
      const drawn = x.queue.some((a) => a.type === 'create_zone' && a.use === 'park');
      const tip = guidanceTip(x.state, drawn ? [...ui.seenTips, 'parks'] : ui.seenTips, slice);
      if (tip) {
        const cells = tip.cells?.(x.state, slice);
        return { step: 0, tip: tip.id, title: tip.title,
          body: typeof tip.body === 'function' ? tip.body(x.state, slice) : tip.body, waiting: false,
          action: 'tip', by: speakerOf(tip, x.state), ...(tip.helper ? { helper: tip.helper } : {}),
          ...(cells?.length ? { cells } : {}), ...(tip.cellLabel ? { cellLabel: tip.cellLabel } : {}) };
      }
    }
    return undefined;
  }
  let step = ui.tutorialStep;
  const firstPending = x.state.pendingCards.some((c) => c.card === 'event.first_project' && x.answers[c.id] === undefined);
  if (step === 1 && !firstPending) step = 2;                                     // the opening card is answered or gone
  if (step === 2 && ui.tool === 'zone') step = 3;                                // Zones is open
  if (step === 3 && x.queue.some((a) => a.type === 'create_zone')) step = 4;     // a zone is queued
  if (step === 4 && (x.state.turn > 0 || x.mode === 'paused')) step = 5;         // the quarter ended
  const c = CONTENT[Math.min(step, CONTENT.length - 1)]!;
  if (step === 0) return { step, ...c, waiting: false, action: 'start' };
  if (step === 1) return { step, ...c, waiting: true, target: '[data-act=decisions]' };
  if (step === 2) return { step, ...c, waiting: true, target: '[data-tool=zone]' };
  if (step === 3) return { step, ...c, waiting: true, cells: STARTER_CELLS, action: 'block' };
  if (step === 4) return { step, ...c, waiting: true, target: '[data-act=submit]' };
  return { step, ...c, waiting: false, target: '[data-drawer=readiness]', action: 'done' };
}
