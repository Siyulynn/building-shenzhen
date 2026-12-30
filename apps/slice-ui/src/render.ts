/**
 * The planning-map HUD as HTML (phase1-slice.md §11.1, §11.2): pure functions of the session, the UI's own choices
 * and the language. They read the views and the sim state and change neither; main.ts puts what they return on the
 * page. The chrome shows one language; place labels (marked by place() in the views) read zh and en in both.
 */
import {
  type HousingMarket, type CellTraffic, type CommuteRow, type BusLine, LOADS, MAX_BUS_STOPS, MAX_LINE_FLEET, PERIODS, autoPowerQuote, busPrice, buyPower, busUpkeep, cellTraffic, cityPrices, cityFlatCostPerM2, newFlatM2, fiscalFlows, isPowerStation, powerImportMaxKw,
  ENFORCEMENT_LEVELS, IMPORT_QUOTAS, REVIEW_CARD, modifierLive, totalOwed, HIGH_INTENSITY_KEY, INTENSITIES, LAND_USES, PERMIT_REGIMES, SHORTCUT_CARD, HOUSING_FOR, areaLifeStages, crewPool, flatBeds, factoryLoss, formatYM, inducedServiceJobs, newcomerGain, sweepActive, zoneFrontage,
  landMarket, suggestLot, statePosts, type GameState, type LandMarket,
  type Intensity, type Slice, type StartSite,
  holderOf,
  BUREAU_BUILDS, MAX_BUREAU_RESERVE, MAX_STAFFING, MIN_STAFFING, servicesMet,
} from '@sz/sim-core';
import { compactAxis, powerGauge, reviewGauge, stackedBar, trendChart } from './charts.js';
import { unanswered, type Session, type UiError } from './controller.js';
import { LANGS, LANG_NAME, HTML_LANG, pick, type Lang } from './lang.js';
import { renderComparison } from './comparison.js';
import { FACILITY_MARK } from './facility-marks.js';
import { bureauBudget, bureauOrders, effectiveBureaus, growthAt, serviceRows, siteFor, staffingView } from './services-view.js';
import * as S from './strings.js';
import { bi, type L } from './strings.js';
import { BUILD_TOOLS, TOOLS, busesNow, queuedBudget, type GesturePreview, type Plan, type Tool, type ToolOptions, type XY } from './tools.js';
import { liveFeedback, queueFeedback, queueEstimate, type Placement, type RemovalImpact } from './placement.js';
import { BLOCK_LESSON, blockLesson, changeLesson, saleLesson, pendingUnlocks, tutorialView } from './tutorial.js';
import { neighbourView, type NeighbourView } from './neighbour-view.js';
import { blockView, parkUpkeep, type BlockView, type FloorLine } from './block-view.js';
import { saleOffer } from './sell-land.js';
import { densityChoices, densityQuote, groundOffers, queuedFor, sameUse, useChoices, useQuote, worksOn } from './change-block.js';
import { ADVISORS, advisorRole, chapterIndex, chapterLook, readStoredBanner, sloganOf } from './chapters.js';
import { fileCopyDue, newFileCopy, type FileCopy, readStoredGuidanceMode, type GuidanceMode } from './saves.js';
import type { CityPresentation } from './campaign-presentation.js';
import {
  DRAWERS, FILL_COVER_COLOR, LAND_COVER_COLOR, powerImportSqueeze, powerView, freightView, stuckGoods, cityWorks, RUNG_COLOR, STAGE_COLOR, USE_COLOR, actionLabel, areaName, areaView, briefing, cardStack, chipsView, constraintContext,
  commitments, constraintLabel, finishedWork, formatReviewMetric, icrCue, inspectorView, ledgerView, leadersView, mostHeldBack, num, optionLabel, pct, projectsView,
  reviewLaggingItems, reviewView, readinessView, distinctSiteName, roadOnCell, teamsView, verdictView, worksCounts, worksView, yuan, zoneName, gateLock, newsView, modifiersView,
  failedReviewsView, GROUND_COLOR, trustView, villageView, VILLAGE_CHOICES,
  bottlenecks, gdpSectorView, gdpDrivers, commercialView, hallsView, officesView, scrutinyView, migrantMood, fiscalTestView, creditView, areaStatus, readinessNote, illegalTargetOf,
  facilityCapacity, facilityMonthly, livingView, jamView, moodView, TRAFFIC_COLOR, type DrawerId, type OverlayLayer, type WorkRow,
  PLAN_IDS, PLAN_USE_COLOR, type PlanId,
  neighbourLabel,
} from './views.js';
import { groundLabel } from './land-now.js';
import { drawerPlaces, NO_FILTERS, renderNamedPlaces, type PlacesUi } from './places-view.js';

/** The UI's own choices: never part of the session, never sent to the sim. */
export interface UiState {
  subject?: 'city' | 'land' | 'net' | 'area';
  layer: OverlayLayer;
  cityView: CityPresentation;                  // campaign-3d.md §2: session-local 3D preference, initially City
  cityHintSeen?: boolean;                      // campaign-3d.md §2: one-time contextual hint on first 3D use
  inspectorLayer?: OverlayLayer | null;        // optional layer required while an inspector row is focused
  tool: Tool;
  reviewMode?: boolean;
  opts: ToolOptions;
  guide: boolean;                              // the historical plan drawn over the map; commits nothing
  planId?: PlanId | undefined;                 // the plan the player picked; none follows the chapter
  drawer: DrawerId | null;                     // one at a time
  decisions: boolean;                          // the card modal
  briefing: boolean;                           // the start-of-turn briefing, over the dimmed map
  selected: { x: number; y: number } | null;   // the inspected cell
  accessStart?: Placement | null; // null: no suggestion nearby
  area: number;                                // the Population drawer's area
  tutorial: boolean;                           // R11.1: the guided opening, session-only
  tutorialStep: number;
  guidanceMode: GuidanceMode;                  // R13 C1: full (Old Liang) or low (strips only)
  seenTips: readonly string[];                 // R13 C1: one-time dialogues already shown
  density?: Intensity | 'open';                // zoning §4.2: the density card is open, with this tier picked
  changeHelp?: boolean;                        // the lesson on changing a use, asked for again
  saleHelp?: boolean;                          // the same for selling land
  blockHelp?: boolean;                         // the lesson on reading a block, asked for again
  seenUnlocks: readonly string[];              // R13 C1: low-guidance unlock badges already dismissed
  fileCopy: FileCopy;                          // this run's last exported file and when to ask for the next
  scrutinySeen: boolean;                       // R11.1: old Liang has explained the first scrutiny score
  sezReported: boolean;                        // R11.2: the prologue result has been shown
  details: boolean;                            // R11.1: full flyout descriptions; off = one brief line
  chapterStart?: boolean;                      // begun from the title screen: its first briefing opens the chapter
  banner: boolean;                             // chapters.md §9: the period slogan in the top bar
  inspectVerdict: boolean;                     // R13.1: the final 1984 map is on screen with the verdict folded away
  toast?: L;                                   // R13 A3: immediate confirmation feedback (e.g. buy power)
  powerBuyKw?: number;                         // Track 3: manual power purchase slider value
  creditDrawAmt?: number;                      // Track 3: construction credit draw slider value
  repayAmt?: number;                           // Track 3: loan repayment slider value
  places: PlacesUi;                            // the register of named places: its filters and the way back
}
export const initialUi = (slice: Slice): UiState => ({
  subject: 'city', layer: 'land_use', cityView: 'city', tool: 'select', guide: false, drawer: null, decisions: false, briefing: true, selected: null, area: 1,
  tutorial: true, tutorialStep: 0, guidanceMode: readStoredGuidanceMode(), seenTips: [], seenUnlocks: [], fileCopy: newFileCopy(0),
  places: NO_FILTERS, scrutinySeen: false, sezReported: false, details: false, inspectVerdict: false, banner: readStoredBanner(),
  opts: { use: 'industrial', planOnly: false, facility: Object.keys(slice.params.works?.facilities ?? {})[0] ?? 'school' },
});
/** Everything a screen reads. */
export interface View {
  readonly slice: Slice; readonly x: Session; readonly ui: Readonly<UiState>; readonly lang: Lang;
  readonly selectedSite?: StartSite | undefined;
  readonly historical?: import('./views.js').HistoricalPlan | undefined;   // the plan in force, the chapter's or the picked one
  readonly placesHeld?: boolean;               // a draft is open, so the register may not move the map
}

const ESC: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (t: string) => t.replace(/[&<>"']/g, (c) => ESC[c]!);

/** The advisors' portraits (tutorials-dialogues-and-events.md §2.2). Unified 480×600 WebP editorial set. */
const PORTRAIT = {
  liang: new URL('./assets/laoliang.webp', import.meta.url).href,
  fang: new URL('./assets/fang.webp', import.meta.url).href,
  su: new URL('./assets/su.webp', import.meta.url).href,
};

/** The language's text of a string, escaped. */
const tx = (lang: Lang) => (l: L) => esc(pick(l, lang));
const EN_SINGULAR: Readonly<Record<string, string>> = {
  hectares: 'hectare', 'quarters left': 'quarter left', 'firms opened': 'firm opened',
  cells: 'cell', 'cells held back': 'cell held back', facilities: 'facility', sources: 'source',
  'works done': 'work done', 'serviced cells': 'serviced cell', 'cells formed': 'cell formed', 'road cells': 'road cell',
};
const countUnit = (n: number, label: L, lang: Lang): string => {
  const text = pick(label, lang);
  return esc(lang === 'en' && n === 1 ? (EN_SINGULAR[text] ?? text) : text);
};
/** R13.1: Chinese copy uses full-width punctuation; English keeps its half-width marks. */
const colon = (lang: Lang) => (lang === 'zh' ? '：' : ': ');
const parens = (lang: Lang, text: string) => (lang === 'zh' ? `（${text}）` : `(${text})`);
const countTag = (lang: Lang, text: string) => (lang === 'zh' ? `（${text}）` : ` (${text})`);

export const pageTitle = (lang: Lang) => pick(S.T.title, lang);
export const htmlLang = (lang: Lang) => HTML_LANG[lang];

/** An error as the chosen language shows it: the string-table entry, then its detail. */
export function errorText(e: UiError, lang: Lang): string {
  const what = pick(e.what, lang);
  return e.detail === undefined ? what : `${what}: ${e.detail}`;
}

/** A diagnostic (sim-core's own message, or ids): shown as written, marked so the language checks skip it (§11.1). */
const diag = (d: string) => `<span class="diag" lang="en">${esc(d)}</span>`;

/** The switch: each language named in its own script (§11.1). */
export function renderLangSwitch(lang: Lang): string {
  return `<div class="lang" role="group" aria-label="${esc(pick(S.T.language, lang))}">${LANGS.map((k) =>
    `<button data-act="lang" data-lang="${k}" lang="${HTML_LANG[k]}" class="${k === lang ? 'sel' : ''}">${esc(LANG_NAME[k])}</button>`).join('')}</div>`;
}

const bar = (n: number) => `<div class="bar"><i style="width:${Math.round(100 * Math.max(0, Math.min(1, n)))}%"></i></div>`;
const ledger = (key: string, title: string, body: string) =>
  `<details class="ledger" data-key="${key}"><summary>${title}</summary><div class="ledger-body">${body}</div></details>`;
const effectiveAutoPower = (x: Session) => {
  const base = x.state.policy.autoPower ?? { enabled: false, maxBudgetShare: 0.15 };
  let cur = { ...base };
  for (const a of x.queue) {
    if (a.type === 'set_auto_power') cur = { enabled: a.enabled, maxBudgetShare: a.maxBudgetShare ?? cur.maxBudgetShare };
  }
  return cur;
};
const effectiveAutoRepay = (x: Session) => {
  const base = x.state.policy.autoRepay ?? { enabled: false, reserveMonths: 6 };
  let cur = { ...base };
  for (const a of x.queue) {
    if (a.type === 'set_auto_repay') cur = { enabled: a.enabled, reserveMonths: a.reserveMonths ?? cur.reserveMonths };
  }
  return cur;
};
const effectiveAutoCrews = (x: Session) => {
  let cur = x.state.policy.autoCrews === true;
  for (const a of x.queue) if (a.type === 'set_auto_crews') cur = a.enabled;
  return cur;
};
const row = (lang: Lang) => (l: L, val: string) => `<tr><td>${tx(lang)(l)}</td><td class="n">${esc(val)}</td></tr>`;
const closeBtn = (lang: Lang, act: string) => `<button class="x" data-act="${act}" aria-label="${esc(pick(S.T.close, lang))}">✕</button>`;
const off = (v: View) => (v.x.mode !== 'turn' ? 'disabled' : '');
const delta = (d: number | undefined, money?: boolean) => d === undefined || d === 0 ? ''
  : `<span class="${d > 0 ? 'up' : 'down'}">${d > 0 ? '+' : '−'}${money ? yuan(Math.abs(d)) : num(Math.abs(d))}</span>`;

// ---- the first level: the quarter, the cue, the overlay switcher, the chips, the stack ----

/** The quarter label (top left): the date and the turn out of 21, the language switch and the guidance toggle. */
export function renderQuarter(v: View): string {
  const { x } = v, s = x.state, t = tx(v.lang);
  const turn = Math.min(s.turn + 1, s.scenario.turns);
  const full = v.ui.guidanceMode === 'full';
  const slogan = v.ui.banner ? sloganOf(s, v.slice) : undefined;
  const year = Math.floor(s.date / 12), month = s.date % 12;
  const stamp = v.lang === 'zh' ? `${year}年${month + 1}月` : `${'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')[month]} ${year}`;
  return `<b class="office">★ ${v.lang === 'zh' ? '深圳市 · 规划办' : 'Shenzhen · Planning'}</b><div class="when">${stamp}</div>
    <div class="muted">${t(S.T.turn)} ${turn} / ${s.scenario.turns}${x.mode === 'paused' ? ` · ${t(S.T.paused)}` : ''}</div>
    ${slogan ? `<div class="slogan">${t(slogan)}</div>` : ''}
    <div id="cue">${renderCue(v)}</div><div id="signals"></div>
    <span class="quarteracts">
      <button class="guidebtn" data-act="guidance" aria-pressed="${full}" title="${t(full ? S.T.guidanceFull : S.T.guidanceLow)} · ${t(full ? S.T.guidanceFullTitle : S.T.guidanceLowTitle)}">${t(chapterIndex(s, v.slice) > 0 ? S.T.advisors : S.T.tutorialSpeaker)}</button>
      ${renderLangSwitch(v.lang)}
      <button class="gamebtn" data-act="gameMenu">${v.lang === 'zh' ? '菜单' : 'Menu'}</button>
    </span>`;
}

/** The I/C/R cue (top centre): three bars and no numbers; hovering a bar names its two inputs. */
export function renderCue(v: View): string {
  const t = tx(v.lang), cue = icrCue(v.x.state, v.slice);
  return `<span class="muted">${t(S.T.demandCue)}</span>` + (['i', 'c', 'r'] as const).map((k) => {
    const b = cue[k];
    return `<div class="cue${b.low ? ' low' : ''}"><b>${t(S.CUE[k]!)}</b>${bar(b.level)}
      <span class="tip">${b.inputs.map((i) => t(i.label)).join('<br>')}${b.low ? `<br><em>${t(S.T.low)}</em>` : ''}</span></div>`;
  }).join('');
}

/** Land-cover swatches, adding reclaimable wetland/sea and filled ground as those open. */
function landCoverLegend(lang: Lang, s?: GameState): string {
  const t = tx(lang);
  const sample = (color: string, label: string) => `<div><i class="sw" style="background:${color}"></i>${label}</div>`;
  const rgb = (color: readonly number[]) => `rgba(${color.slice(0, 3).join(',')},.75)`;
  const extra: ('wetland' | 'sea' | 'filled')[] = [];
  if (s?.events.unlocked.includes('tools.fill')) extra.push('wetland');
  if (s?.events.unlocked.includes('tools.fill_sea')) extra.push('sea');
  if (s?.filled?.length) extra.push('filled');
  const head = extra.map((k) => sample(rgb(FILL_COVER_COLOR[k]), t(S.LAND_COVER[k]!))).join('');
  const rest = Object.entries(LAND_COVER_COLOR).map(([k, c]) => sample(rgb(c), t(S.LAND_COVER[k]!))).join('');
  return head + rest;
}

/** Shared layer swatch HTML for 2D and 3D Planning legends (campaign-3d.md §2). */
export function renderLayerDetail(layer: OverlayLayer, lang: Lang, s?: GameState): string {
  const t = tx(lang), tr = (en: string, zh: string) => lang === 'zh' ? zh : en;
  const sample = (color: string, label: string) => `<div><i class="sw" style="background:${color}"></i>${label}</div>`;
  const rgb = (color: readonly number[]) => `rgba(${color.slice(0, 3).join(',')},.75)`;
  const shades = (colors: Record<string, readonly number[]>, labels: Readonly<Record<string, L>>) =>
    Object.entries(colors).map(([k, c]) => sample(rgb(c), t(labels[k]!))).join('');
  switch (layer) {
    case 'land_use': return `<b>${t(S.T.zoneKey)}</b>
      ${(['industrial', 'residential', 'commercial', 'park', 'civic'] as const).map((k) => sample(rgb(USE_COLOR[k]!), t(S.LAND_USE[k]!))).join('')}
      <div><i class="sw zone-edge"></i>${t(S.CITY_VIEW.zoneOutline)}</div>`;
    case 'land_cover': return landCoverLegend(lang, s);
    case 'ground_1987': return `${shades(GROUND_COLOR, S.GROUND)}<div class="muted">${t(S.GROUND_NOTE)}</div>`;
    case 'held': return shades(RUNG_COLOR, S.RUNG);
    case 'stages': return shades(STAGE_COLOR, S.WORK_STAGE);
    case 'network': return sample('linear-gradient(to right,#1e6ed2,#8cdcff)', tr('Shallow to deep frontage', '临路由近至远')) + sample('#be141e', tr('No frontage', '不临路'));
    case 'traffic': return shades(TRAFFIC_COLOR, S.TRAFFIC);
    case 'utilities':
    case 'demand': return sample('linear-gradient(to right,#e64646,#3cd246)', '0 – 100%') + sample('#28465a', t(S.T.noDemand));
    case 'mood': return sample('linear-gradient(to right,#f0dc78,#c8281e)', tr('Content to unhappy', '满意至不满'));
    case 'service_gap': case 'gap_school': case 'gap_health': case 'gap_leisure': case 'gap_culture': case 'gap_safety':
      return sample('linear-gradient(to right,#f0dc78,#c8281e)', tr('Well served to unserved', '服务充足至没有服务'));
    case 'illegal':
    case 'occupancy': return sample('linear-gradient(to right,#f0dc78,#c8281e)', layer === 'illegal' ? '0 – 100%' : tr('0 – 1.5 occupants per bed', '每床 0 – 1.5 人'));
    case 'buildable': return sample('rgba(150,190,120,.75)', tr('Formable', '可平整')) + sample('rgba(60,200,120,.85)', t(S.WORK_STAGE.serviced!));
    case 'areas': return sample('rgba(255,236,120,.65)', t(S.T.playableArea)) + sample('rgba(200,150,80,.65)', t(S.T.cardOnlyArea));
    default: return '';
  }
}

/** 3D layer selector shared by City and Planning Key panels so keyboard focus never drops across layer switches. */
export function renderCityLayerSelect(
  layer: OverlayLayer, showZones: boolean, preference: CityPresentation, lang: Lang, forced = false,
): string {
  const t = tx(lang), active: OverlayLayer = showZones ? 'land_use' : layer;
  const baseLabel = preference === 'planning' || forced ? S.CITY_VIEW.planLayer : S.CITY_VIEW.cityNoOverlay;
  const groups: readonly [L, readonly OverlayLayer[]][] = [
    [S.CITY_VIEW.onSite, ['stages', 'land_cover', 'buildable', 'ground_1987']],
    [S.CITY_VIEW.infrastructure, ['network', 'utilities', 'traffic', 'held', 'demand']],
    [S.CITY_VIEW.districts, ['areas', 'mood', 'service_gap', 'gap_school', 'gap_health', 'gap_leisure', 'gap_culture', 'gap_safety', 'occupancy', 'illegal']],
  ];
  return `<label class="city-layer-pick">${t(S.T.overlay)} <select data-ui="layer"${forced ? ' disabled' : ''}>
    <option value="land_use" ${active === 'land_use' ? 'selected' : ''}>${t(baseLabel)}</option>
    ${groups.map(([label, list]) => `<optgroup label="${t(label)}">${list.map((l) =>
      `<option value="${l}" ${active === l ? 'selected' : ''}>${t(S.OVERLAYS[l]!)}</option>`).join('')}</optgroup>`).join('')}
  </select></label>`;
}

/** 3D Planning active legend swatches (shown only in Planning mode, hidden in City mode; campaign-3d.md §2). */
export function renderCityPlanningLegend(layer: OverlayLayer, showZones: boolean, building: boolean, lang: Lang, s?: GameState): string {
  const t = tx(lang), active: OverlayLayer = showZones ? 'land_use' : layer;
  return `<div class="key city-plan-key">
    ${renderLayerDetail(active, lang, s)}
    ${building ? `<div><i class="sw water-edge"></i>${t(S.CITY_VIEW.waterBoundary)}</div>` : ''}
  </div>`;
}

/** The overlay switcher (top right): the dropdown, the map controls and the key (R11.1). */
export function renderOverlaySelect(v: View): string {
  const t = tx(v.lang), s = v.x.state;
  // R13 B3: the Areas legend is a compact per-district status list, each still one click to focus
  const status = areaStatus(s, v.slice);
  const areas = status.map((a) => `<div class="arearow"><button data-act="focusArea" data-id="${a.id}"
    title="${esc(t(S.T.focusArea))}" aria-label="${esc(`${t(a.name)} · ${t(S.T.focusArea)}`)}">${a.id}</button>
    <span class="areastat"><b>${esc(t(a.name))}</b>${a.held ? ` <i class="abadge">${t(S.T.areaHeld)}</i>` : ''}
      <small>${t(S.T.residents)} ${num(a.residents)} · ${t(S.T.jobsShort)} ${num(a.jobs.filled)}/${num(a.jobs.posted)}${a.serviceGap > 0 ? ` · ${t(S.T.serviceGap)} ${pct(a.serviceGap)}` : ''}</small>
      ${a.held ? `<small class="heldline">${t(a.held.label)}${countTag(v.lang, `${num(a.held.cells)}${v.lang === 'zh' ? '' : ' '}${t(S.T.cells)}`)}</small>` : ''}</span></div>`).join('');
  const cardOnly = s.areas.filter((a) => a.access !== 'playable').map((a) => `<div class="arearow"><button data-act="focusArea" data-id="${a.id}"
    title="${esc(t(S.T.focusArea))}" aria-label="${esc(`${t(areaName(s, a.id))} · ${t(S.T.focusArea)}`)}">${a.id}</button>
    <span class="muted">${esc(t(areaName(s, a.id)))} · ${t(a.access === 'closed' ? S.T.closedLand : S.T.cardsOnly)}</span></div>`).join('');
  const tr = (en: string, zh: string) => v.lang === 'zh' ? zh : en;
  const subject = v.ui.subject ?? 'city';
  const plan = !!v.historical && (v.ui.guide || v.ui.layer === 'plan_1984');
  const names = { city: tr('City', '城区'), land: tr('Land', '地类'), net: tr('Access', '通达'), area: tr('Districts', '片区') };
  const layers: Record<keyof typeof names, OverlayLayer[]> = {
    city: ['land_use', 'stages'], land: ['buildable', 'land_cover', 'ground_1987'], net: ['network', 'traffic', 'utilities', 'held', 'demand'], area: ['areas', 'mood', 'service_gap', 'gap_school', 'gap_health', 'gap_leisure', 'gap_culture', 'gap_safety', 'occupancy', 'illegal'],
  };
  const layer = v.ui.layer;
  const sample = (color: string, label: string) => `<div><i class="sw" style="background:${color}"></i>${label}</div>`;
  const rgb = (color: readonly number[]) => `rgba(${color.slice(0, 3).join(',')},.75)`;
  const shades = (colors: Record<string, readonly number[]>, labels: Readonly<Record<string, L>>) =>
    Object.entries(colors).map(([k, c]) => sample(rgb(c), t(labels[k]!))).join('');
  const detail = () => {
    switch (layer) {
      case 'land_cover': return landCoverLegend(v.lang, s);
      case 'ground_1987': return `${shades(GROUND_COLOR, S.GROUND)}<div class="muted">${t(S.GROUND_NOTE)}</div>`;
      case 'held': return shades(RUNG_COLOR, S.RUNG);
      case 'stages': return shades(STAGE_COLOR, S.WORK_STAGE);
      case 'network': return sample('linear-gradient(to right,#1e6ed2,#8cdcff)', tr('Shallow to deep frontage', '临路由近至远')) + sample('#be141e', tr('No frontage', '不临路'));
      case 'traffic': return shades(TRAFFIC_COLOR, S.TRAFFIC);
      case 'utilities':
      case 'demand': return sample('linear-gradient(to right,#e64646,#3cd246)', '0 – 100%') + sample('#28465a', t(S.T.noDemand));
      case 'mood': return sample('linear-gradient(to right,#f0dc78,#c8281e)', tr('Content to unhappy', '满意至不满'));
      case 'service_gap': case 'gap_school': case 'gap_health': case 'gap_leisure': case 'gap_culture': case 'gap_safety':
        return sample('linear-gradient(to right,#f0dc78,#c8281e)', tr('Well served to unserved', '服务充足至没有服务'));
      case 'illegal':
      case 'occupancy': return sample('linear-gradient(to right,#f0dc78,#c8281e)', layer === 'illegal' ? '0 – 100%' : tr('0 – 1.5 occupants per bed', '每床 0 – 1.5 人'));
      default: return '';
    }
  };
  const pin = (action: string, name: string) => `<button data-act="${action}" popovertarget="locations" popovertargetaction="hide">${name}</button>`;
  const zoneTints = { industrial: '#966341', residential: '#c08c2f', commercial: '#856178' };
  return `<nav class="subjects" aria-label="${t(S.T.overlay)}">${Object.entries(names).map(([id, label]) =>
    `<button data-act="mapSubject" data-id="${id}" aria-pressed="${subject === id}">${label}</button>`).join('')}
    <button data-act="mapPlan" aria-pressed="${plan}" ${v.historical ? '' : 'disabled'}>${t(S.PLANS[v.historical?.id ?? 'plan_1984'].name)}</button>
    ${plan ? `<span class="planyears" role="group" aria-label="${t(S.PLAN_PICK)}">${PLAN_IDS.map((id) =>
      `<button data-act="planYear" data-id="${id}" aria-pressed="${v.historical!.id === id}">${S.PLANS[id].year}</button>`).join('')}</span>` : ''}
    <button data-act="mapGround" aria-pressed="${v.ui.layer === 'ground_1987'}" title="${t(S.GROUND_NOTE)}">${t(S.OVERLAYS.ground_1987!)}</button>
  </nav>
  <button class="map-locate" popovertarget="locations" aria-label="${tr('Map locations', '地图定位')}" title="${tr('Map locations', '地图定位')}">⌖</button>
  <div id="locations" popover>
    ${pin('mapFitOld', tr('Old town', '老城区'))}${pin('mapFitBasin', tr('Basin', '盆地'))}
    ${pin('mapFitPlayable', t(S.T.fitPlayable))}${pin('mapFitAll', t(S.T.fitAll))}
    ${plan ? pin('mapExample', '华强北 · Huaqiang N.') : ''}
  </div>
  <details class="atlas-key"><summary>${tr('☷ Key', '☷ 图例')}${layer !== 'land_use' ? ' · ' + t(S.OVERLAYS[layer]!) : ''}</summary>
    <section class="key">
      <label>${t(S.T.overlay)} <select data-ui="layer">
        ${layer === 'land_use' && subject !== 'city' ? `<option selected value="land_use">${names[subject]}</option>` : ''}
        ${(Object.keys(names) as (keyof typeof names)[]).map(k =>
          `<optgroup label="${names[k]}">${layers[k].map(l =>
            `<option value="${l}" ${layer === l && (l !== 'land_use' || subject === 'city') ? 'selected' : ''}>${t(S.OVERLAYS[l]!)}</option>`).join('')}</optgroup>`).join('')}
      </select></label>
      ${detail()}
      ${plan ? `<b>${t(S.PLANS[v.historical!.id].name)}</b>
        ${v.historical!.id === 'plan_1984' ? `<div><i class="sw proposal"></i>${t(S.T.historicalProposal)}</div>
        ${sample('repeating-linear-gradient(45deg,#245592 0 1px,#cadaee 1px 4px)', t(S.T.historicalWorks))}
        <div><i class="sw reference"></i>${t(S.T.historicalReference)}</div>` : targetKey(v)}
        <div><i class="sw avenue planned"></i>${t(S.T.historicalRoadAvenue)}</div>
        <div><i class="sw street planned"></i>${t(S.T.historicalRoadStreet)}</div>
        <div><i class="sw track planned"></i>${t(S.T.historicalRoadTrack)}</div>
        <button data-act="mapExample">华强北 · Huaqiang N. ↗</button>` : ''}
      <b>${names[subject]}</b>
      ${sample('#594335', tr('Protected old town', '受保护的老城区'))}
      ${subject === 'net' ? sample('#af9239', tr('Next to road', '临路')) : ''}
      ${subject === 'land' ? sample('#879a59', tr('Formable', '可平整')) + sample('#71644a', t(S.WORK_STAGE.serviced!)) + sample('#928270', t(S.T.notFormable)) : ''}
      ${subject === 'land' || v.ui.tool !== 'select' ? sample('#85ab94', tr('Water cells', '水域网格')) : ''}
      <div><i class="sw playable"></i>${t(S.T.playableArea)}</div>
      <div><i class="sw card"></i>${t(S.T.cardOnlyArea)}</div>
      <div><i class="sw border"></i>${t(S.T.cityBorder)}</div>
      <div><i class="sw farm"></i>${t(S.T.farmlandBuildable)}</div>
      ${v.ui.tool === 'zone' ? `<div class="muted">${t(S.T.notFormable)}</div>
        <div><i class="sw villageNoform"></i>${t(S.T.notFormableVillage)}</div>
        <div><i class="sw hillNoform"></i>${t(S.T.notFormableHill)}</div>` : ''}
      ${subject === 'city' || v.ui.tool === 'zone' ? `<b>${t(S.T.zoneKey)}</b>
        ${Object.entries(zoneTints).map(([k, color]) => sample(color, t(S.LAND_USE[k]!))).join('')}
        ${sample('#657f3f', t(S.LAND_USE.park!))}${sample('#947343', t(S.LAND_USE.civic!))}` : ''}
      <div><i class="sw works"></i>${t(S.STAGE.building!)}</div>
      <div><i class="sw queue-mark"></i>${t(S.ORDER_STAGE.queued!)}</div>
      <div><i class="sw railway"></i>${tr('Railway', '铁路')}</div>
      <b>${t(S.STRUCTURE.facility!)}</b>${Object.entries(FACILITY_MARK).map(([k, m]) =>
        `<div><svg class="facility-mark" viewBox="0 0 24 24" aria-hidden="true"><path fill="${m.color}" fill-rule="evenodd" d="${m.sign}"/></svg>${t(S.FACILITY[k]!)}</div>`).join('')}
      ${['track','street','avenue'].map(k => `<div><i class="sw ${k}"></i>${t(S.ROAD_CLASS[k]!)}</div>`).join('')}
    <details class="key"><summary>${t(S.T.areasLegend)}${countTag(v.lang, String(status.length + s.areas.filter((a) => a.access !== 'playable').length))}</summary>${areas}${cardOnly}</details>
    <details class="key"><summary>${t(S.T.temporaryAlignments)}</summary><div class="hint">${t(S.T.temporaryAlignmentHint)}</div>${v.slice.startNetwork.routes.map((r) =>
      `<div><i class="sw ${r.kind === 'road' ? 'street' : 'railway'}"></i>${esc(bi(r.name))}</div>`).join('')}</details>
    </section>
  </details>`;
}

/** The key of a 1987 or 1992 plan: uses by colour, then what the edges and the faint land mean (chapters.md §11). */
function targetKey(v: View): string {
  const t = tx(v.lang), used = new Set(v.historical!.zones.map((z) => z.use));
  return `${Object.entries(PLAN_USE_COLOR).filter(([k]) => used.has(k)).map(([k, c]) => `<div><i class="sw" style="background:${c}"></i>${t(S.PLAN_USE[k]!)}</div>`).join('')}
        <div><i class="sw planworks"></i>${t(S.PLAN_STATE.works!)}</div>
        ${(['record', 'later_map', 'guess'] as const).map((b) => `<div><i class="sw ${b}"></i>${t(S.PLAN_BASIS[b])}</div>`).join('')}
        <div class="muted">${t(S.PLAN_FAINT)}</div><div class="muted">${t(S.PLANS[v.historical!.id].note)}</div>`;
}
/** What the shown 1987 or 1992 plan says about a cell, with what it rests on. */
function planLine(v: View, cell: number): string {
  const p = v.historical, t = tx(v.lang);
  if (!p || p.id === 'plan_1984' || !v.ui.guide) return '';
  const z = p.zones.find((q) => q.cells.includes(cell));
  return z?.basis ? `<div class="planline"><b>${t(S.PLANS[p.id].name)}${colon(v.lang)}${esc(bi(z.name))}</b><br>${t(S.PLAN_USE[z.use]!)} · ${t(S.PLAN_STATE[z.stage]!)}
      <div class="muted">${t(S.PLAN_BASIS[z.basis])}</div></div>` : '';
}

/** Keep the signed balance legible even when the headline has to be abbreviated. */
export function compactMoney(value: string, lang: Lang): string {
  const amount = Number(value.replace(/[¥,]/g, '').replace('−', '-'));
  if (!Number.isFinite(amount)) return value;
  const unit = lang === 'zh' ? 10_000 : Math.abs(amount) >= 1e6 ? 1e6 : 1_000;
  const suffix = lang === 'zh' ? '万' : unit === 1e6 ? 'M' : 'k';
  return Math.abs(amount) < unit ? value : `${amount < 0 ? '−' : ''}¥${Number((Math.abs(amount) / unit).toPrecision(4))}${suffix}`;
}

/** Five headlines. Hover or focus for both full readings before opening a report. */
export function renderChips(v: View): string {
  const t = tx(v.lang);
  const queued = queuedBudget(v.x), balance = commitments(v.x.state, v.slice, queued).projected;
  const stat = (c: ReturnType<typeof chipsView>[number], k: 0 | 1) =>
    `<small>${t(c.captions[k])}</small>${esc(c.values[k])}<em>${t(c.hints[k])}</em>`;
  return chipsView(v.x.state, v.slice, queued).map((c) => {
    const headline = c.id === 'budget' ? compactMoney(yuan(balance), v.lang) : c.id === 'building' ? c.values[0].split(' · ')[0]!
      : c.id === 'economy' ? compactMoney(c.values[0], v.lang) : c.id === 'politics' ? c.values[1] : c.values[0];
    const label = c.id === 'budget' ? (v.lang === 'zh' ? '预算余额' : 'Budget left') : t(c.label);
    return `<button class="chip${v.ui.drawer === c.id ? ' sel' : ''}" data-act="drawer" data-drawer="${c.id}">
      <b>${label}</b><strong class="${c.id === 'budget' && balance < 0 ? 'down' : ''}">${esc(headline)}</strong>
      <span class="tip">${stat(c, 0)}${stat(c, 1)}</span></button>`;
  }).join('');
}

/** R11.1: the readiness strip in the lower-right stack; the details open as a drawer. R13 B1: it stacks above the bottleneck strip. */
export function renderReadinessStrip(v: View): string {
  const { x, slice } = v, t = tx(v.lang);
  if (x.state.sez.opened || x.mode === 'over') return '';
  const r = readinessView(x.state, slice);
  const weakest = r.weakest === 'servicedLand' ? S.T.readyLand : r.weakest === 'waterPower' ? S.T.readyWaterPower : S.T.readyRoads;
  return `<button class="readystrip${v.ui.drawer === 'readiness' ? ' sel' : ''}" data-act="drawer" data-drawer="readiness" title="${t(S.T.readinessTarget)} ${pct(r.targetBar)} · ${t(S.T.weakestPart)} · ${t(weakest)}">
    <span class="readyrow"><b>${t(S.T.bar)}</b><span>${pct(r.bar)}</span><small>${t(S.T.readinessTarget)} ${pct(r.targetBar)}</small></span>
    <span class="bar readibar"><i style="width:${Math.round(100 * Math.max(0, Math.min(1, r.bar)))}%"></i><b class="mark" style="left:${Math.round(100 * r.targetBar)}%"></b></span>
    <small class="readyweak">${t(S.T.weakestPart)}${colon(v.lang)}${t(weakest)}</small>
  </button>`;
}

/** R13 C1: in low guidance, newly unlocked features as compact dismissible badges above the bottleneck strip. */
export function renderUnlocks(v: View): string {
  if (v.ui.guidanceMode !== 'low') return '';
  const list = pendingUnlocks(v.x.state, v.ui.seenUnlocks).slice(0, 4);   // the strip stays compact like the bottlenecks
  if (!list.length) return '';
  const t = tx(v.lang);
  const rows = list.map((n) => `<div class="unlock">
    <button class="ub" data-act="unlock" data-key="${esc(n.key)}" data-drawer="${n.drawer}"${n.tool ? ` data-tool="${n.tool}"` : ''}${n.overlay ? ` data-overlay="${n.overlay}"` : ''}${n.fillKind ? ` data-fill="${n.fillKind}"` : ''}><b>${t(S.T.unlockNew)}</b> ${t(n.label)}</button>
    <button class="ux" data-act="dismissUnlock" data-key="${esc(n.key)}" aria-label="${esc(t(S.T.unlockDismiss))}">✕</button></div>`).join('');
  return `<div class="unlocks" role="group" aria-label="${esc(t(S.T.unlockNew))}">${rows}</div>`;
}

/** Browser saves can vanish, so once in a while the game asks the player to keep a file. */
export function renderCopyReminder(v: View): string {
  if (!fileCopyDue(v.ui.fileCopy, v.x)) return '';
  const t = tx(v.lang);
  return `<div class="copy-reminder" role="status"><b>${t(S.MENU.copyTitle)}</b><p>${t(S.MENU.browserOnly)}</p>
    <button data-act="copyExport">${t(S.MENU.exportFile)}</button> <button data-act="copyLater">${t(S.MENU.copyLater)}</button></div>`;
}

/** R13 B1: the persistent, prioritized city bottleneck strip. At most four pills, each opening its drawer (and overlay). */
export function renderBottlenecks(v: View): string {
  const t = tx(v.lang), list = bottlenecks(v.x.state, v.slice);
  const pills = list.map((b) => `<button class="bn ${b.id}" data-act="bottleneck" data-drawer="${b.drawer}"${b.area !== undefined ? ` data-area="${b.area}"` : ''}
      ${b.overlay ? `data-overlay="${b.overlay}"` : ''} title="${esc(t(b.detail))}" aria-label="${esc(`${t(b.label)}: ${t(b.value)}`)}">
      <b>${t(b.label)}</b><span>${t(b.value)}</span><small>${t(b.detail)}</small></button>`).join('');
  return `<div class="bottlenecks" role="group" aria-label="${esc(t(S.T.cityBottlenecks))}">
    <div class="bhead">${t(S.T.cityBottlenecks)}</div>
    ${pills || `<div class="bnclear">${t(S.T.noBottleneck)}</div>`}</div>`;
}

/** The bottom-right stack: readiness, the queue, Briefing, Pending decisions, End quarter or Continue; errors as a toast. */
export function renderStack(v: View): string {
  const { x, slice } = v, s = x.state, t = tx(v.lang);
  const feedback = x.queue.length ? queueFeedback(x) : undefined;
  const queued = x.mode === 'turn' && x.queue.length ? x.queue.map((_, k) =>
    `<div class="q"><span>${k + 1}. ${t(actionLabel(s, slice, x.queue, k))}${connections(feedback?.get(k), v.lang)}</span><button data-act="dequeue" data-k="${k}" aria-label="${esc(pick(S.T.remove, v.lang))}">✕</button></div>`).join('') : '';
  // R13: the cards already answered this turn sit in the same list, each clearable before End quarter
  const answeredCards = cardStack(s, slice).filter((c) => x.answers[c.id] !== undefined);
  const answered = answeredCards.map((c) => {
    const opt = x.answers[c.id]!;
    const chosen = optionLabel(s, slice, c.card, opt) ?? { zh: opt, en: opt };
    return `<div class="q"><span>${t(c.title)} · ${t(chosen)}${c.count > 1 ? ` ×${c.count}` : ''}</span><button data-act="clearAnswer" data-ids="${esc(c.ids.join(','))}" aria-label="${esc(pick(S.T.remove, v.lang))}">✕</button></div>`;
  }).join('');
  const estimate = queued ? queueEstimate(x) : undefined;
  const invalid = estimate && !estimate.ok && estimate.code === 'road_needs_connection'
    ? `<div class="down">${t(S.PLACEMENT.invalid)}</div>` : '';
  const queue = queued || answered ? `<details class="queue"${invalid ? ' open' : ''}><summary>${t(S.T.queue)} · ${x.queue.length + answeredCards.length}</summary>${invalid}${queued}${answered}</details>` : '';
  const cards = cardStack(s, slice).length, must = unanswered(x).length;
  const error = x.error ? `<div class="err" role="alert">${x.error.what === S.T.error ? '' : `${t(S.T.error)}${colon(v.lang)}`}${t(x.error.what)}${x.error.detail !== undefined ? `${colon(v.lang)}${diag(x.error.detail)}` : ''}</div>` : '';
  const committed = commitments(s, slice, queuedBudget(x));
  const over = committed.projected < 0 ? `<div class="warn">${t(S.T.overspend)}${colon(v.lang)}${yuan(-committed.projected)}</div>` : '';
  const go = x.mode === 'over' ? '' : quarterSeal(v.lang, must, t(x.mode === 'paused' ? S.T.continue : S.T.endQuarter));
  const showVerdict = x.mode === 'over' && v.ui.inspectVerdict ? `<button class="go" data-act="showVerdict">${t(S.T.showVerdict)}</button>` : '';
  const decide = answeredCards.length
    ? `${t(S.T.pendingDecisions)} ${cards} · ${answeredCards.length} ${t(S.T.chosenCount)} · ${must} ${t(S.T.toAnswer)}`
    : `${t(S.T.pendingDecisions)} ${cards} · ${must} ${t(S.T.toAnswer)}`;
  const toast = v.ui.toast ? `<div class="toast" role="status">${t(v.ui.toast)}</div>` : '';
  const trust = trustView(s, slice), holds = bottlenecks(s, slice);
  const problem = holds[0];
  return `<div class="updates">${toast}${error}${over}${renderCopyReminder(v)}${renderUnlocks(v)}${queue}</div>
    <div id="indicators">${renderReadinessStrip(v)}
    <details class="problems"><summary>${problem ? t(problem.label) : t(S.T.cityBottlenecks)} · ${holds.length}</summary>${renderBottlenecks(v)}</details>
    <button class="standing${trust.last ? ' danger' : ''}" data-act="drawer" data-drawer="politics" title="${t(trust.last ? S.T.lastWarning : S.T.trustRule)}">${trust.last ? '⚠ ' : ''}${v.lang === 'zh' ? '信任' : 'Trust'} ${trust.trust}</button></div>
    <div class="turn-actions"><button data-act="briefing" ${x.mode !== 'turn' ? 'disabled' : ''}>${t(S.T.briefing)}</button>
    <button data-act="decisions" title="${decide}" class="${must ? 'must' : cards ? 'answered' : ''}">${v.lang === 'zh' ? '待批示' : 'Decisions'} · ${must || cards}</button>${showVerdict}</div>
    ${go}`;
}

function quarterSeal(lang: Lang, pending: number, title: string): string {
  const zh = lang === 'zh';
  const status = pending ? (zh ? `${pending}件待批` : `${pending} pending`) : zh ? '可提交' : 'Ready';
  return `<button id="stamp" data-act="${pending ? 'decisions' : 'submit'}" aria-label="${title} · ${status}">
    <svg viewBox="0 0 120 120" aria-hidden="true" stroke="currentColor" fill="none">
      <defs><path id="rim" d="M15 62 A45 45 0 0 1 105 62"/></defs>
      <circle cx="60" cy="60" r="58" fill="#fcf2d9" stroke-width="2"/><circle cx="60" cy="60" r="54.5" stroke-width="2.5"/>
      <circle cx="60" cy="60" r="51.5" stroke-width=".8" stroke-dasharray="5 1.4 8 1.8"/>
      <text class="rim" text-anchor="middle"><textPath href="#rim" startOffset="50%">${zh ? '深圳市规划办 · 季度审阅' : 'SHENZHEN · PLANNING'}</textPath></text>
      <path class="star" d="M60 26 L65 41 L81 41 L68 51 L73 67 L60 57 L47 67 L52 51 L39 41 L55 41 Z M16 69H104V87H16Z"/>
      <text x="60" y="82.6" text-anchor="middle" class="stampword">${title}</text>
      <path d="M28 90H92"/><text x="60" y="100.5" class="sealnote" text-anchor="middle">${status}</text>
    </svg></button>`;
}

/** R11.1/R13 C1: Old Liang's dialogue: the opening steps, the scrutiny/SEZ panels and the one-time tips. */
export function renderTutorial(v: View): string {
  const tut = tutorialView(v.x, v.ui, v.slice);
  if (!tut) return '';
  const who = ADVISORS[tut.by ?? 'liang'];
  const t = tx(v.lang), scrutiny = tut.kind === 'scrutiny', sez = tut.kind === 'sez', tip = tut.tip !== undefined;
  const drawerLabel = tut.helper ? t(S.CHIP[tut.helper]!) : '';
  const helper = tut.helper
    ? `<button data-act="tipDrawer" data-drawer="${tut.helper}"${tut.tip ? ` data-tip="${esc(tut.tip)}"` : ''}>${v.lang === 'zh' ? `${t(S.T.tipOpen)}${drawerLabel}` : `${t(S.T.tipOpen)} ${drawerLabel}`}</button>`
    : '';
  const action = tut.action === 'start' ? `<button class="go" data-act="tutorialNext">${t(S.T.tutorialStart)}</button>`
    : tut.action === 'block' ? `<button data-act="tutorialBlock">${t(S.T.tutorialUseBlock)}</button>`
    : tut.action === 'done' ? `<button class="go" data-act="tutorialDone">${t(S.T.tutorialDone)}</button>`
    : tut.action === 'scrutiny' ? `<button class="go" data-act="scrutinyDone">${t(S.T.tutScrutinyDone)}</button>`
    : tut.action === 'sez' ? `<button class="go" data-act="sezDone">${t(S.T.sezResultDone)}</button>`
    : tut.action === 'tip' ? `<button class="go" data-act="tipDone" data-tip="${esc(tut.tip!)}">${t(S.T.tipGotIt)}</button>` : '';
  const step = sez ? t(S.T.sezResult) : scrutiny ? t(S.T.scrutiny) : tip ? t(S.T.guidance) : `${tut.step + 1} / 6`;
  const stationery = chapterLook(v.x.state, v.slice).stationery;
  const role = advisorRole(who.id, v.x.state);
  return `${stationery ? `<div class="tutbar"><span>${t(stationery)}</span><span>${step}</span></div>` : ''}
    <div class="tuthead"><span class="grip" aria-hidden="true">⠿</span><b>${t(who.name)}</b>
      <small>${t(role)}</small>${stationery ? '' : `<span class="tutstep">${step}</span>`}
      <button class="tutmode" data-act="dockGuide" title="${v.lang === 'zh' ? '移回印章上方' : 'Return above seal'}" aria-label="${v.lang === 'zh' ? '移回印章上方' : 'Return above seal'}">↘</button>
      <button class="tutmode" data-act="guidance" title="${esc(t(S.T.guidanceToLow))}">${t(S.T.guidanceToLow)}</button></div>
    <div class="tutbody"><img class="tutportrait" src="${esc(PORTRAIT[who.id])}" alt="" width="68" height="85">
      <div class="tutsay"><h3>${t(tut.title)}</h3><p>“${t(tut.body)}”</p>
      <div class="opts">${action}${helper}</div>
      ${tut.waiting ? `<div class="muted">${t(S.T.tutorialWait)}</div>` : ''}</div></div>`;
}

// ---- the tool rail and its flyout ----

const GLYPH: Readonly<Record<Tool, string>> = {
  select: 'M16 10A6.5 6.5 0 1 1 3 10A6.5 6.5 0 1 1 16 10M14 15L21 22',
  road: 'M3 21L8 3M21 21L16 3M12 4V7M12 11V14M12 18V21',
  zone: 'M3 3H21V21H3ZM3 12H21M12 3V21M5 10L10 5M15 19L19 15',
  service: 'M3 6H20M5 10H17M2 15H22M6 18L3 21M12 18L9 21M18 18L15 21',
  erase: 'M3 14L14 3L21 10L10 21H8ZM9 8L16 15M10 21H22',
  power: 'M14 2L4 14H11L9 22L20 9H13Z',
  station: 'M2 21V4H6V13L13 8V13L21 8V21ZM6 17H9M14 17H17',
  facility: 'M3 21H21M3 9L12 3L21 9ZM6 9V21M12 9V21M18 9V21',
  shape: 'M4 4H20V20H4ZM8 12H16M12 8V16', change: 'M4 8H18L14 4M20 16H6L10 20', sell: 'M14 4L20 10L13 17L7 11ZM10 14L3 21M12 21H22',
  bus: 'M4 4H20V17H4ZM4 11H20M12 4V11M7 17V20M17 17V20M7 14H8M16 14H17',
};
const toolIcon = (tool: Tool) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${GLYPH[tool]}"/></svg>`;

/** R9 (§11.2): the gate a whole tool needs; its zone uses, road classes and tiers are gated inside the flyout. */
const TOOL_GATE: Partial<Record<Tool, string>> = { power: 'structure.power_substation', station: 'structure.power_station', facility: 'structure.facility' };
/** R11.1/R13 B3: a gated choice is greyed; R13.1 keeps the button compact and puts the opener in its title. */
const lockedButton = (lock: L, lang: Lang, label: string) => {
  const why = pick(lock, lang);
  return `<button class="lockedchoice" disabled aria-disabled="true" title="${esc(why)}" aria-label="${esc(`${label} — ${why}`)}">${label}</button>`;
};
/** R13.1: one compact caption under a group of locked choices, never inside the buttons themselves. */
const lockNote = (locks: readonly (L | undefined)[], lang: Lang) => {
  const uniq = [...new Map(locks.filter((l): l is L => l !== undefined).map((l) => [pick(l, lang), l])).values()];
  return uniq.length ? `<div class="locknote">${uniq.map((l) => esc(pick(l, lang))).join(' · ')}</div>` : '';
};

export function renderRail(v: View): string {
  const t = tx(v.lang), s = v.x.state;
  const tools = TOOLS.map((k) => {
    const lock = TOOL_GATE[k] ? gateLock(s, v.slice, TOOL_GATE[k]!) : undefined;
    const dis = (BUILD_TOOLS.includes(k) && v.x.mode !== 'turn') || lock ? 'disabled' : '';
    const why = lock ? pick(lock, v.lang) : '';
    return `<button class="tool${v.ui.tool === k ? ' sel' : ''}${lock ? ' locked' : ''}" data-act="tool" data-tool="${k}" ${dis}
    ${lock ? `title="${esc(why)}"` : ''}>${toolIcon(k)}<span>${k === 'erase' && v.lang === 'en' ? 'Erase' : t(S.TOOL[k]!)}</span></button>`;
  });
  const utility = (k: Tool) => k === 'power' || k === 'station' || k === 'facility';
  const group = `<details class="utilities"><summary class="tool${utility(v.ui.tool) ? ' sel' : ''}">${toolIcon('power')}${v.lang === 'zh' ? '水电设施' : 'Utilities'}<i class="more" aria-hidden="true">▸</i></summary>
    <div>${tools.filter((_, i) => utility(TOOLS[i]!)).join('')}</div></details>`;
  return tools.map((item, i) => TOOLS[i] === 'erase' ? group + item : utility(TOOLS[i]!) ? '' : item).join('');
}

/** b&c §13.3: the halls development companies have standing empty and under way, once they build any. */
function hallRows(v: View): string {
  const tr = row(v.lang), o = hallsView(v.x.state), m2 = (x: number) => `${num(x)} m²`;
  return o.empty || o.building ? tr(S.T.hallsEmpty, m2(o.empty)) + tr(S.T.hallsBuilding, m2(o.building)) : '';
}

/** b&c §13.3: the offices, hotels and warehouses the city holds, builds and still has no land for. */
function officeRows(v: View): string {
  const tr = row(v.lang), o = officesView(v.x.state), m2 = (x: number) => `${num(x)} m²`;
  return tr(S.T.officesStanding, m2(o.standing)) + tr(S.T.officesBuilding, m2(o.building)) + tr(S.T.officesWaiting, m2(o.waiting));
}

/** R9 (§5.6): the works pace, for the tools that order works; greyed until works.priority opens. */
function paceRow(v: View): string {
  const t = tx(v.lang), cur = v.ui.opts.pace ?? 'normal', lock = gateLock(v.x.state, v.slice, 'works.priority');
  const locks: (L | undefined)[] = [];
  const steps = ['normal', 'push', 'all_out'].map((k) => {
    const l = k !== 'normal' ? lock : undefined;
    locks.push(l);
    return l ? lockedButton(l, v.lang, t(S.PACE[k]!))
      : `<button data-act="pace" data-pace="${k}" class="${cur === k ? 'sel' : ''}" title="${esc(t(S.PACE_BRIEF[k]!))}">${t(S.PACE[k]!)}</button>`;
  }).join('');
  return `<div class="muted">${t(S.T.pace)}</div><div class="opts">${steps}</div>${lockNote(locks, v.lang)}
    <div class="hint">${t(v.ui.details ? S.T.paceHint : S.PACE_BRIEF[cur]!)}</div>`;
}

/** R13 B3: a structure's or facility's unit numbers, before the click. */
function structureNumbers(v: View, spec: { units: number; yuan: number; capacity: number; forex_usd?: number; build_months?: number; fuel_per_month?: number },
  kind: 'power' | 'station' | 'facility'): string {
  const t = tx(v.lang), tr = row(v.lang), works = v.slice.params.works;
  const months = spec.build_months ?? Math.ceil(spec.units / Math.max(1, works?.crew_per_front ?? 1));
  const cap = kind === 'facility' ? t(facilityCapacity(v.ui.opts.facility, spec.capacity)) : `${num(spec.capacity)} kW`;
  const fuel = (spec.fuel_per_month ?? 0) > 0 ? tr(S.T.fuelCost, yuan(Math.round(spec.fuel_per_month! * cityPrices(v.x.state)))) : '';
  return `<div class="muted">${t(S.T.toolNumbers)}</div><table class="params">
    ${tr(S.T.cost, `${yuan(spec.yuan)} · $${num(spec.forex_usd ?? 0)}`)}${tr(S.T.capacityCol, cap)}
    ${tr(S.T.months, num(months))}${fuel}${kind === 'facility' ? tr(S.T.monthlyCost, yuan(facilityMonthly(v.x.state, v.slice, v.ui.opts.facility))) : ''}</table>`;
}

/** The open tool's flyout: what it does, its choices, and R13 B3's pre-commit numbers. */
export function renderFlyout(v: View): string {
  const t = tx(v.lang), tr = row(v.lang), { ui, slice } = v, k = ui.tool;
  const works = cityWorks(v.x.state, slice);
  let body = `<div class="muted">${t(S.TOOL_HINT[k]!)}</div>`;
  if (k === 'road' || k === 'station') {
    const R = S.REVIEW, review = !!ui.reviewMode;
    const hint = k === 'road' ? (review ? R.draw : R.quickRoad) : (review ? R.pin : R.quickStation);
    body = `<div class="opts build-mode">
      <button data-act="quickMode" aria-pressed="${!review}" class="${review ? '' : 'sel'}">${t(R.quick)}</button>
      <button data-act="reviewMode" aria-pressed="${review}" class="${review ? 'sel' : ''}">${t(R[k])}</button>
      </div><div class="hint gesture">${t(hint)}</div>
      <button data-act="findRoadAccess">${t(S.ROAD_ACCESS.find)}</button>
      ${ui.accessStart === undefined ? '' : `<div class="hint" role="status">${ui.accessStart
        ? `${t(S.ROAD_ACCESS[k])} · ${ui.accessStart.start.join(',')}<br>${t(S.T.attachedRoad)} · ${ui.accessStart.attach.join(',')}` : t(S.ROAD_ACCESS.none)}</div>`}
      <div class="muted">${t(S.ROAD_ACCESS.wait)}</div>
      <div class="muted">${t(review && k === 'road' ? R.bend : S.TOOL_HINT[k]!)}</div>
      <div class="hint gesture">${t(S.T.mapNavigationHint)}</div>`;
  } else if (BUILD_TOOLS.includes(k)) {
    const drag = k === 'zone' || k === 'service' || k === 'shape' || (k === 'change' && !!ui.opts.change?.part) || (k === 'sell' && !!ui.opts.sell?.part);
    body += `<div class="hint gesture">${t(drag ? S.T.mapGestureHint : S.T.mapNavigationHint)}</div>`;
  }
  body += `<label class="switch"><input type="checkbox" data-ui="details" ${ui.details ? 'checked' : ''}> ${t(S.T.showDetails)}</label>`;
  // R7 (§13 vocabulary): the Form site hint, wherever site formation is ordered
  const formation = `<div class="hint"><b>${t(S.T.siteFormation)}:</b> ${t(S.T.formationHint)}</div>`;
  if (k === 'service') body += (v.ui.details ? formation : `<div class="hint"><b>${t(S.T.siteFormation)}:</b> ${t(S.T.formationBrief)}</div>`) + paceRow(v);
  if (k === 'power') body += paceRow(v);                // a station builds at its own pace (§5.6)
  if (k === 'zone') {
    // R8b (§11.2): public is gone; facilities are placed directly
    const useLocks: (L | undefined)[] = [];
    const uses = LAND_USES.filter((u) => u !== 'reserve' && u !== 'civic').map((u) => {
      const lock = gateLock(v.x.state, slice, `zone.${u}`);   // R9 (§11.2)
      useLocks.push(lock);
      return lock ? lockedButton(lock, v.lang, t(S.LAND_USE[u]!)) : `<button data-act="use" data-use="${u}" class="${ui.opts.use === u ? 'sel' : ''}"
      style="border-left:6px solid rgba(${USE_COLOR[u]!.slice(0, 3).join(',')})">${t(S.LAND_USE[u]!)}</button>`;
    }).join('');
    // R8b (§5.3): the intensity; high is shown disabled with its reason until it is unlocked
    const tier = ui.opts.intensity ?? 'standard', highOpen = v.x.state.events.unlocked.includes(HIGH_INTENSITY_KEY);
    // R9 (§11.2): a tier's gate names its opener; without gates, high keeps its R8b reason
    const tierLocks: (L | undefined)[] = [];
    const tiers = INTENSITIES.map((k) => {
      const lock = gateLock(v.x.state, slice, `zone.intensity.${k}`) ?? (k === 'high' && !highOpen && !slice.tick.gates?.length ? S.T.highLocked : undefined);
      tierLocks.push(lock);
      return lock ? lockedButton(lock, v.lang, t(S.INTENSITY[k]!))
        : `<button data-act="intensity" data-tier="${k}" class="${tier === k ? 'sel' : ''}" title="${esc(t(S.INTENSITY_DETAIL[k]!))}">${t(S.INTENSITY[k]!)}</button>`;
    }).join('');
    const planId = v.historical?.id ?? 'plan_1984';
    const guides = v.historical?.zones.length ? v.historical.zones : (slice.tick.precedents ?? []).filter((p) => p.cells.length);
    // R13 B3: the per-cell cost, floor cap and site-formation months of the current use and tier
    const G = slice.params.growth, intensity = G?.intensity?.[tier];
    const park = ui.opts.use === 'park' ? works?.park : undefined, svc = park ?? works?.service;
    const cellCost = (svc?.yuan_per_cell ?? 0) * (park ? 1 : intensity?.formation_cost ?? 1);
    const cellUnits = (svc?.units_per_cell ?? 0) * (park ? 1 : intensity?.formation_work ?? 1);
    const cellMonths = Math.ceil(cellUnits / Math.max(1, works?.crew_per_cell ?? 1));
    const floorCap = G ? 10000 * (ui.opts.use === 'reserve' || ui.opts.use === 'park' || ui.opts.use === 'civic' ? 0 : G.far[ui.opts.use]) * (intensity?.far ?? 1) : 0;
    // needs-and-mood §4: a residential zone is for workers or for families; organisations and the city pay for family flats
    const forWhom = ui.opts.housing ?? 'workers', perPerson = cityFlatCostPerM2(v.x.state, slice.params) * newFlatM2(v.x.state, slice.params);
    const homes = ui.opts.use !== 'residential' || !slice.params.households?.families ? '' : `<div class="muted">${t(S.T.housingFor)}</div>
      <div class="opts">${HOUSING_FOR.map((k) => `<button data-act="housingFor" data-for="${k}" class="${forWhom === k ? 'sel' : ''}"
        title="${esc(k === 'family' ? `${t(S.T.flatsHint)} ${t(S.T.flatCost)}: ${yuan(perPerson)}` : t(S.T.dormHint))}">${t(S.HOUSING_FOR[k]!)}</button>`).join('')}</div>
      <div class="hint">${t(forWhom === 'family' ? S.T.flatsHint : S.T.dormHint)}</div>
      ${forWhom === 'family' ? `<table class="params">${tr(S.T.flatCost, yuan(perPerson))}${tr(S.T.familiesWaiting, num(v.x.state.housing.reduce((n, m) => n + (m.waiting ?? 0), 0)))}${tr(S.T.organisationsWaiting, num(v.x.state.labour.organisations?.waiting ?? 0))}</table>` : ''}
      ${forWhom === 'family' && slice.params.households.families.estates ? `<label title="${esc(t(S.ESTATE.hint))}"><input type="checkbox" data-ui="services" ${ui.opts.noServices ? '' : 'checked'}> ${t(S.ESTATE.bring)}</label><div class="hint">${t(S.ESTATE.hint)}</div>` : ''}`;
    body += `<div class="opts">${uses}</div>${lockNote(useLocks, v.lang)}${homes}
      ${park ? `<div class="hint">${t(S.PARK.notes)}</div>` : `<div class="muted">${t(S.T.intensity)}</div><div class="opts">${tiers}</div>${lockNote(tierLocks, v.lang)}
      <div class="hint">${t(ui.details ? S.T.intensityHint : S.INTENSITY_BRIEF[tier]!)}</div>`}
      <div class="muted">${t(S.T.toolNumbers)}</div><table class="params">
        ${tr(S.T.costPerCell, `${yuan(cellCost)} · $0`)}${park ? tr(S.PARK.visitors, num(slice.params.needs?.leisure.per_park_cell ?? 0)) + tr(S.PARK.upkeep, yuan(parkUpkeep(v.x.state, park, 1))) : tr(S.T.floorCap, `${num(floorCap)} m²`)}
        ${tr(S.T.buildMonthsCol, num(cellMonths))}</table>
      ${ui.opts.use === 'commercial' ? `<div class="hint">${t(S.T.commercialUpside)}</div><table class="params">${officeRows(v)}</table>` : ''}
      <div class="hint">${t(S.T.temporaryAlignmentHint)}</div>
      ${ui.opts.planOnly ? '' : park ? paceRow(v) : (ui.details ? formation : `<div class="hint"><b>${t(S.T.siteFormation)}:</b> ${t(S.T.formationBrief)}</div>`) + paceRow(v)}
      <label><input type="checkbox" data-ui="planOnly" ${ui.opts.planOnly ? 'checked' : ''}> ${t(S.T.planOnly)}</label>
      <label><input type="checkbox" data-ui="guide" ${ui.guide ? 'checked' : ''}> ${t(S.PLANS[planId].show)}</label>
      <div class="hint">${t(S.PLANS[planId].note)}</div>
      ${v.historical ? `<div class="muted">${t(S.PLANS[planId].name)} · ${esc(v.historical.date)}</div>` : ''}
      <details class="key historical"><summary>${t(S.PLANS[planId].zones)} (${guides.length})</summary>
        ${guides.map((p) => `<div class="q"><span>${esc(bi(p.name))}</span></div>`).join('')}</details>`;
  } else if (k === 'road') {
    // R8d (§5.12): the tier before the drag
    const cls = ui.opts.roadClass ?? 'street', roadLocks: (L | undefined)[] = [];
    body += `<div class="muted">${t(S.T.roadTier)}</div><div class="opts">${(['track', 'street', 'avenue'] as const).map((c) => {
      const lock = gateLock(v.x.state, slice, `road.${c}`);   // R9 (§11.2)
      roadLocks.push(lock);
      return lock ? lockedButton(lock, v.lang, t(S.ROAD_CLASS[c]!))
        : `<button data-act="roadClass" data-cls="${c}" class="${cls === c ? 'sel' : ''}">${t(S.ROAD_CLASS[c]!)}</button>`;
    }).join('')}</div>${lockNote(roadLocks, v.lang)}
      <div class="hint">${t(v.ui.details ? S.T.roadTierHint : S.T.roadTierBrief)}</div>
      <div class="muted">${t(S.T.toolNumbers)}</div><table class="params multi">
        <tr><td></td><td class="n">${t(S.T.costPerCell)}</td><td class="n">${t(S.T.capacityCol)}</td><td class="n">${t(S.T.buildMonthsCol)}</td></tr>
        ${(['track', 'street', 'avenue'] as const).map((c) => {
          const rp = works?.roads?.classes[c], units = rp?.units_per_cell ?? works?.road.units_per_cell ?? 0;
          const months = Math.ceil(units / Math.max(1, works?.crew_per_front ?? 1));
          return `<tr><td>${t(S.ROAD_CLASS[c]!)}</td><td class="n">${yuan(units * (works?.road.yuan_per_cell ?? 0) / Math.max(1, works?.road.units_per_cell ?? 1))}</td>
            <td class="n">${num(rp?.capacity_t_month ?? 0)} ${t(S.T.tonMonth)}</td><td class="n">${num(months)}</td></tr>`;
        }).join('')}</table>
      <div class="hint">${t(S.T.temporaryAlignmentHint)}</div>${paceRow(v)}`;
  } else if (k === 'power' || k === 'station' || k === 'facility') {
    const structures = works?.structures;
    if (k === 'facility') {
      const types = Object.keys(works?.facilities ?? {});
      const spec = works?.facilities[ui.opts.facility] ?? Object.values(works?.facilities ?? {})[0];
      body += `<label>${t(S.T.facilityType)} <select data-ui="facility">${types.map((f) =>
        `<option value="${esc(f)}" ${ui.opts.facility === f ? 'selected' : ''}>${t(S.FACILITY[f] ?? { zh: f, en: f })}</option>`).join('')}</select></label>`;
      if (spec) body += structureNumbers(v, spec, 'facility');
      body += paceRow(v);
    } else if (structures) {
      if (k === 'station' && structures.gas_turbine) {
        const picked = ui.opts.stationKind ?? 'power_station';
        const gtLock = gateLock(v.x.state, slice, 'structure.gas_turbine');
        const activeKind = picked === 'gas_turbine' && !gtLock ? 'gas_turbine' : 'power_station';
        const buttons = `<button data-act="stationKind" data-kind="power_station" class="${activeKind === 'power_station' ? 'sel' : ''}">${t(S.STRUCTURE.power_station!)}</button>`
          + (gtLock ? lockedButton(gtLock, v.lang, t(S.STRUCTURE.gas_turbine!))
            : `<button data-act="stationKind" data-kind="gas_turbine" class="${activeKind === 'gas_turbine' ? 'sel' : ''}">${t(S.STRUCTURE.gas_turbine!)}</button>`);
        body += `<div class="muted">${t(S.T.stationType)}</div><div class="opts">${buttons}</div>${lockNote([gtLock], v.lang)}`;
        body += structureNumbers(v, activeKind === 'gas_turbine' ? structures.gas_turbine : structures.power_station, k);
      } else {
        body += structureNumbers(v, structures[k === 'power' ? 'power_substation' : 'power_station'], k);
      }
    }
  }
  else if (k === 'bus') body += busPanel(v);
  else if (k === 'change' && ui.opts.change) body = renderChangeUse(v, ui.opts.change);
  else if (k === 'sell' && ui.opts.sell) body = renderSale(v, ui.opts.sell);
  else if (k === 'shape' && ui.opts.shape) {
    const { mode, zone } = ui.opts.shape, z = v.x.state.zones.find((q) => q.id === zone);
    body = `${z ? `<b>${t(zoneName(v.x.state, slice, zone))}</b>` : ''}<div class="opts">${(['add', 'trim'] as const).map((m) =>
      `<button data-act="shapeMode" data-mode="${m}" aria-pressed="${mode === m}" class="${mode === m ? 'sel' : ''}">${t(S.SHAPE[m])}</button>`).join('')}</div>
      <div class="hint">${t(mode === 'add' ? S.SHAPE.addHint : S.SHAPE.trimHint)}</div><button class="go" data-act="shapeDone">${t(S.SHAPE.done)}</button>`;
  }
  return `<h3>${t(S.TOOL[k]!)}</h3>${body}`;
}

/** traffic-and-logistics §5: the line being drawn, then each line with its riders and its money. */
function busPanel(v: View): string {
  const t = tx(v.lang), tr = row(v.lang), s = v.x.state, B = v.slice.params.traffic?.bus;
  if (!B) return '';
  const { lines, spare } = busesNow(v.x), stops = v.ui.opts.stops ?? [], fleet = v.ui.opts.fleet ?? 3, on = v.x.mode === 'turn';
  const step = (act: string, id: string, n: number) => `<button data-act="${act}" ${id} data-d="-1" ${n > 1 && on ? '' : 'disabled'} aria-label="−1">−</button> <b>${num(n)}</b> <button data-act="${act}" ${id} data-d="1" ${n < MAX_LINE_FLEET && on ? '' : 'disabled'} aria-label="+1">+</button>`;
  const lineOf = (l: BusLine): string => {
    const m = s.traffic?.buses?.find((x) => x.line === l.id), id = `data-line="${l.id}"`;
    const needFleet = m && !m.severed && (m.refused > 0 || m.full > 0.85)
      ? Math.min(MAX_LINE_FLEET, Math.max(l.fleet + 1, Math.ceil(l.fleet * (m.riders + m.refused) / Math.max(1, m.riders) / 0.8)))
      : 0;
    const month = !m ? `<div class="hint">${t(S.T.busFirst)}</div>` : m.severed ? `<div class="hint down">${t(S.T.busSevered)}</div>` : `<table class="params">
      ${tr(S.T.busRiders, num(m.riders))}${m.refused > 0 ? tr(S.T.busRefused, num(m.refused)) : ''}${tr(S.T.busFull, pct(m.full))}${tr(S.T.busWait, m.runs[0]! > 0 ? m.wait[0]!.toFixed(0) : '–')}
      ${tr(S.T.busMoney, yuan(m.fares - busUpkeep(s, v.slice.params, s.buses?.lines.find((x) => x.id === l.id)?.fleet ?? l.fleet)))}</table>`;
    return `<div class="busline"><div><b>${t(l.name)}</b> · ${num(l.stops.length)} ${t(S.T.busStopCount)}</div>
      <div class="bus-slider">${t(S.T.busFleet)} ${step('busFleet', id, l.fleet)}<input type="range" data-ui="busFleet" ${id} min="1" max="${MAX_LINE_FLEET}" value="${l.fleet}" ${on ? '' : 'disabled'}></div>${l.active ? month : ''}
      <div class="opts">${needFleet > l.fleet ? `<button data-act="busMatch" ${id} data-fleet="${needFleet}" ${on ? '' : 'disabled'}>${t(S.T.busMatchDemand)}${countTag(v.lang, num(needFleet))}</button>` : ''}${s.buses?.lines.some((x) => x.id === l.id) ? `<button data-act="busActive" ${id} data-on="${l.active ? 0 : 1}" ${on ? '' : 'disabled'}>${t(l.active ? S.T.busStop : S.T.busResume)}</button>` : ''}
      <button data-act="busRemove" ${id} ${on ? '' : 'disabled'}>${t(S.T.busRemove)}</button></div></div>`;
  };
  return `<div class="busline"><div><b>${t(S.T.busNew)}</b> · ${t(S.T.busHow)}</div><table class="params">
      ${tr(S.T.busStops, `${num(stops.length)} / ${MAX_BUS_STOPS}`)}${tr(S.T.busPrice, yuan(Math.max(0, fleet - spare) * busPrice(s, v.slice.params)))}${tr(S.T.busRun, yuan(busUpkeep(s, v.slice.params, fleet)))}</table>
    <div class="bus-slider">${t(S.T.busFleet)} ${step('busNewFleet', '', fleet)}<input type="range" data-ui="busNewFleet" min="1" max="${MAX_LINE_FLEET}" value="${fleet}" ${on ? '' : 'disabled'}></div>
    <div class="opts"><button data-act="busOpen" ${stops.length >= 2 && on ? '' : 'disabled'}>${t(S.T.busOpen)}</button><button data-act="busClear" ${stops.length ? '' : 'disabled'}>${t(S.T.busClear)}</button></div></div>
    <div class="muted">${t(S.T.busLines)}${spare > 0 ? ` · ${t(S.T.busSpare)} ${num(spare)}` : ''}</div>${lines.length ? lines.map(lineOf).join('') : `<div class="hint">${t(S.T.busNone)}</div>`}
    <div class="hint">${t(S.T.busHint)}</div>`;
}

function connection(p: Placement, lang: Lang): string {
  const t = tx(lang), P = S.PLACEMENT;
  const start = p.kind === 'road' ? `${t(P.start)} ${p.start} · ` : '';
  const selected = p.kind === 'structure' && p.source !== 'missing' ? `${t(S.T.attachedRoad)} ${p.attach} · ` : '';
  if (p.effective) return `${start}${selected}${t(P.built)}${selected && p.source === 'built' ? '' : ` ${p.effective}`}`;
  if (p.access === 'frontage') return selected + t(P.frontage);
  const target = p.alternative ?? p.attach;
  if (p.order !== undefined) return `${start}${t(P.unfinished)} #${p.order} · ${target}${p.paused ? ` · ${t(S.T.resume)} #${p.order}` : ''}`;
  if (p.source === 'queued' || p.alternative) return `${start}${t(P.queued)} ${target}${p.queueIndex === undefined ? '' : ` (${p.queueIndex + 1})`}`;
  return `${start}${t(P.missing)}`;
}

function connections(list: Placement[] | undefined, lang: Lang): string {
  return list?.map((p) => `<span class="connection ${p.effective ? 'muted' : 'down'}">${connection(p, lang)}</span>`).join('') ?? '';
}

/** Same plain-text warning for a map erasure and the queue's remove button. */
export function removalWarning(x: Session, impact: RemovalImpact, lang: Lang): string {
  const label = (k: number) => pick(actionLabel(x.state, x.slice, x.queue, k), lang);
  const lost = [...impact.lost.map(label), ...(impact.lostLive ?? []).map((id) => `#${id}`)];
  return [impact.invalid !== undefined ? `${label(impact.invalid)} · ${pick(S.PLACEMENT.invalid, lang)}` : '',
    lost.length ? `${pick(S.PLACEMENT.lost, lang)} ${lost.join(' · ')}` : ''].filter(Boolean).join('\n');
}

/** The live preview next to the cursor while a tool is used. */
export function renderPreview(plan: Plan, v: Pick<View, 'x' | 'lang' | 'slice'>): string {
  const t = tx(v.lang), tr = row(v.lang);
  const pool = crewPool(v.x.state, v.slice.params);
  if (plan.kind === 'none') return '';
  if (plan.kind === 'refused') return `<div class="refused">${t(plan.what)}${plan.detail ? `<div class="muted">${diag(plan.detail)}</div>` : ''}</div>`;
  if (plan.kind === 'dequeue') return `<div>${t(S.T.remove)}${colon(v.lang)}${t(plan.label)}</div>
    ${plan.impact ? `<div class="down">${esc(removalWarning(v.x, plan.impact, v.lang))}</div>` : ''}`;
  const p = plan.preview;
  if (p.joins) return `<div>${t(S.T.roadsJoin)}</div>`;
  // R13 B3: the active zone type, and the pre-flight check before the mouse comes up
  const zoneAction = plan.actions.find((a) => a.type === 'create_zone');
  const use = zoneAction?.type === 'create_zone' ? S.LAND_USE[zoneAction.use] : undefined;
  const zone = p.zone ? `<div class="preflight"><b>${t(S.T.preflight)}</b>
    <table>${tr(S.T.cells, num(p.zone.total))}${tr(S.T.formableCount, num(p.zone.formable))}
      ${tr(S.T.excludedCount, num(p.zone.excluded))}${tr(S.T.accessCount, `${num(p.zone.roadAccess)} / ${num(p.zone.formable)}`)}</table>
    ${p.zone.roadAccess === 0 ? `<div class="down">${t(zoneAction?.type === 'create_zone' && zoneAction.use === 'park' ? S.PARK.noGate : S.T.noAccessWarn)}</div>` : ''}</div>` : '';
  const kind = plan.actions.find((a) => a.type === 'place_structure')?.kind;
  const role = kind && isPowerStation(kind) ? S.PLACEMENT.generation : kind === 'power_substation' ? S.PLACEMENT.delivery : S.T.capacityCol;
  const structure = p.structure ? tr(role, t(p.structure.capacity)) + (p.structure.monthly !== undefined ? tr(S.T.monthlyCost, yuan(p.structure.monthly)) : '')
    + (p.structure.people !== undefined ? tr(S.T.peopleGain, num(p.structure.people)) : '')
    + (p.structure.reach ? tr(S.T.reachBest, `${p.structure.reach.best_km} km`) + tr(S.T.reachFar, `${p.structure.reach.far_km} km`) : '') : '';
  const heading = p.placements ? `<b>${t(S.PLACEMENT.allowed)}</b>${p.structure ? ` · ${p.placements[0]!.start}` : ''}` : '';
  return `${heading}${p.area ? `<div>${t(areaName(v.x.state, p.area))}</div>` : ''}${connections(p.placements, v.lang)}${use ? `<div class="muted">${t(S.T.zoneTypeActive)}${colon(v.lang)}${t(use)}</div>` : ''}<table>
    ${tr(S.T.cells, num(p.cells))}${p.bridges ? tr(S.T.bridges, num(p.bridges)) : ''}
    ${tr(S.T.cost, `${yuan(p.budget)}${p.forexUsd || p.structure ? ` + $${num(p.forexUsd)}` : ''}`)}
    ${p.compensation ? tr(S.OBLIGATION.compensation!, yuan(p.compensation)) : ''}
    ${p.budget > 0 && p.compensation > 0 ? tr(S.T.previewTotal, yuan(p.budget + p.compensation)) : ''}
    ${Object.keys(p.byClass).length > 0 ? tr(S.T.landCover, Object.entries(p.byClass).map(([k, n]) => `${t(S.LAND_COVER[k]!)} ${num(n!)}`).join(', ')) : ''}
    ${p.orders ? `${tr(S.T.units, num(p.units))}${tr(S.T.crewPerMonth, `${num(p.crewPerMonth)} / ${num(pool)}`)}${tr(S.T.months, num(p.months))}` : ''}
    ${structure}
    ${p.pace ? `${tr(S.T.monthsSaved, num(p.pace.monthsSaved))}${tr(S.T.extraYuan, yuan(p.pace.extraYuan))}` : ''}</table>
    ${p.structure && p.placements?.[0] && !p.placements[0].effective && p.placements[0].source === 'missing' ? `<div class="down">${t(S.T.unconnectedWarn)}</div>` : ''}
    ${p.placements ? `<div class="muted">${t(S.PLACEMENT.estimate)}</div>` : ''}${zone}
    ${p.structure?.grows ? `<div>${t(S.T.enlargeHint)}</div>` : p.structure?.hosted ? `<div>${t(S.T.hostedHere)}</div>` : ''}${p.structure?.reach ? `<div class="muted">${t(S.T.reachHint)}</div>` : ''}
    ${p.structure?.people === 0 ? `<div class="down">${t(S.T.noGain)}</div>` : ''}${p.note ? `<div class="down">${t(p.note)}</div>` : ''}${fillNote(p, v.lang)}`;
}

/** land-reclamation.md: what filling adds to an order: the wait after it, and the reserve it would cover. */
function fillNote(p: GesturePreview, lang: Lang): string {
  const f = p.fill, t = tx(lang);
  return !f ? '' : `<div class="muted">${num(f.cells)} ${t(S.BLOCK.fills)} ${num(f.settle)} ${t(S.BLOCK.fillsMonths)}</div>`
    + (f.reserve ? `<div class="down">${num(f.reserve)} ${t(S.BLOCK.reserveWarn)}</div>` : '');
}

/** Selected support and effective access can differ (another built road or frontage). */
function reviewSupport(p: Placement, lang: Lang): string {
  const t = tx(lang), R = S.REVIEW, [x, y] = p.start, [a, b] = p.attach;
  const direction = a < x ? R.west : a > x ? R.east : b < y ? R.north : b > y ? R.south : undefined;
  const label = p.kind === 'road' ? `${t(S.PLACEMENT.start)} ${p.start} · ` : '';
  const target = direction ? `${t(direction)} ${p.attach} · ` : '';
  const id = p.order !== undefined ? ` #${p.order}` : p.queueIndex !== undefined ? ` (${p.queueIndex + 1})` : '';
  const access = p.access === 'waiting' ? t(R.waiting) : p.access === 'frontage' ? t(S.PLACEMENT.frontage)
    : `${t(p.access === 'upgrade' ? R.upgrade : S.PLACEMENT.built)} ${p.effective ?? p.attach}`;
  return `<div class="review-support">${label}${target}${t(R[p.source])}${id}${p.paused ? ` · ${t(S.WAITING.paused!)}` : ''}
    <div class="${p.access === 'waiting' ? 'down' : 'muted'}">${access}</div></div>`;
}

/** Inspector replacement. Only the fixed draft's plan belongs here, never the cursor extension. */
export function renderReview(plan: Plan, v: Pick<View, 'x' | 'lang' | 'slice'>, info: {
  tool: 'road' | 'station'; points: readonly XY[]; attach?: XY; choices: number; changed: boolean;
}): string {
  const t = tx(v.lang), R = S.REVIEW, road = info.tool === 'road', last = info.points.at(-1);
  const button = (act: string, label: L, key: string, shortcut: string, disabled = false) =>
    `<button data-act="${act}" aria-keyshortcuts="${key}"${disabled ? ' disabled' : ''}>${t(label)} <kbd>${shortcut}</kbd></button>`;
  const actions = `<div class="review-actions">
    ${button('reviewUndo', R.undo, 'Backspace', t(R.backspace), !last)}
    ${button('reviewQueue', R.queue, 'Enter', t(R.enter), !last || plan.kind !== 'actions')}
    ${button('reviewCancel', S.T.cancel, 'Escape', t(R.escape))}</div>`;
  const title = road ? `${t(R.fixed)} (${info.points.length})` : t(R.site);
  const cycle = !road && last ? `<div class="review-cycle">
    ${button('reviewCycle', R.cycle, 'R', 'R', info.choices < 2)}
    ${info.choices === 1 ? t(R.only) : info.choices === 0 ? `${t(R.placeholder)} ${t(S.PLACEMENT.missing)}` : t(R.choose)}</div>` : '';
  let body = '';
  if (!last) body = t(road ? R.draw : R.pin);
  else if (plan.kind !== 'actions') {
    body = `<div class="down" role="alert">${t(plan.kind === 'refused' ? plan.what : S.T.refused)}</div>
      ${!road && info.attach ? `${t(S.T.attachedRoad)} ${info.attach} · ` : ''}${t(road ? R.fixRoad : R.fixStation)}`;
  } else {
    const p = plan.preview, tr = row(v.lang);
    body = p.joins ? `<b>${t(S.T.roadsJoin)}</b>` : `<b>${t(R.total)} · ${yuan(p.budget)} + $${num(p.forexUsd)}</b>
      <div>${t(R.orders)} ${num(p.orders)} · ${t(R.cells)} ${num(p.cells)} · ${num(p.bridges)} ${t(S.T.bridges)}</div>
      ${p.placements?.map((s) => reviewSupport(s, v.lang)).join('') ?? ''}
      <table>${tr(S.T.units, num(p.units))}${tr(S.T.crewPerMonth, `${num(p.crewPerMonth)} / ${num(crewPool(v.x.state, v.slice.params))}`)}
      ${tr(R.duration, num(p.months))}${p.structure ? tr(S.PLACEMENT.generation, t(p.structure.capacity)) : ''}</table>
      <div class="muted">${t(S.PLACEMENT.estimate)}${road ? '' : ` ${t(R.generation)}`}</div>`;
  }
  return `<section class="city-draft campaign-review"><header><b>${title}</b> ${last ?? ''}${actions}</header>
    ${info.changed ? `<div class="down" role="alert">${t(R.changed)}</div>` : ''}${cycle}${body}</section>`;
}

// ---- the cell inspector ----

export function renderInspector(v: View): string {
  const { ui, x, slice } = v, t = tx(v.lang), tr = row(v.lang);
  if (!ui.selected) return '';
  const c = inspectorView(x.state, slice, ui.selected.x, ui.selected.y);
  const share = c.share ? pct(c.share.power) : pick(S.T.noDemand, v.lang);
  const block = blockView(x.state, slice, c.y * x.state.grid.width + c.x);
  const cell = `${c.area ? `<div>${t(c.area)}</div>` : ''}${c.site ? `<div>${t(c.site)}</div>` : ''}
    ${c.route ? `<div>${t(c.route)} · ${t(S.T.temporaryAlignment)}</div>` : ''}
    ${c.landCover ? `<div class="muted">${t(S.T.landCover)}${colon(v.lang)}${t(c.landCover)}</div>` : ''}
    <div class="muted">${t(S.T.perCell)}</div><table>
      ${c.protected ? tr(c.protected, '✓') : ''}
      ${tr(S.T.stage, pick(c.stage, v.lang))}
      ${c.structure ? `<tr><td>${t(S.T.structure)}</td><td class="n">${t(c.structure.kind)}</td></tr>
        ${c.structure.capacity ? tr(S.T.structCapacity, pick(c.structure.capacity, v.lang)) : ''}
        <tr><td>${t(S.T.attachedRoad)}</td><td class="n">${c.structure.attach[0]},${c.structure.attach[1]} · ${t(c.structure.attachedToRoad ? S.T.roadAccess : S.T.noRoadAccess)}</td></tr>
        ${c.structure.hosted ? `<tr><td colspan="2">${t(S.T.hostedHere)}</td></tr>` : ''}` : ''}
      ${c.progress ? `<tr><td>${t(S.T.progress)}${bar(c.progress.done / c.progress.total)}</td><td class="n">${num(c.progress.done)} / ${num(c.progress.total)}</td></tr>` : ''}
      ${tr(S.T.roadAccess, c.roadOnCell ? t(c.roadOnCell) : c.frontage ? `${t(S.T.depth)} ${c.frontage.depth} / ${c.frontage.max}`
        : c.prospectiveFrontage ? `${t(S.T.frontageIfZoned)} · ${t(S.T.depth)} ${c.prospectiveFrontage.depth} / ${c.prospectiveFrontage.max}`
        : `${t(S.T.noFrontageNear)} (${slice.startNetwork.maxFrontageDepth})`)}
      ${c.freeLandM2 !== undefined ? tr(S.T.freeLand, `${num(c.freeLandM2)} m²`) : ''}
      ${tr(S.T.supplied, share)}</table>
    <div class="muted">${t(S.T.stocks)}</div><table>
      ${c.villageFloorM2 !== undefined ? tr(S.T.villageFloor, `${num(c.villageFloorM2)} m²`) : ''}
      ${c.areaShare !== undefined ? tr(S.T.areaShare, pct(c.areaShare)) : ''}
      ${tr(S.T.jobs, `${num(c.jobs.filled)} / ${num(c.jobs.posted)}`)}${tr(S.T.beds, `${num(c.beds.occupants)} / ${num(c.beds.beds)}`)}</table>
    ${c.villageArea !== undefined ? `<button data-act="villageOpen" data-area="${c.villageArea}">${t(S.T.villageDecide)}</button>` : ''}
    ${trafficBlock(v, c.y * x.state.grid.width + c.x)}
    <div class="held"><b>${t(S.T.heldBackBy)}:</b> ${t(constraintLabel(c.constraint))}</div>`;
  const close = closeBtn(v.lang, 'unselect'), title = `${t(S.T.cell)} ${c.x},${c.y}`, onPlan = planLine(v, c.y * x.state.grid.width + c.x),
    places = growthBox(v, c.y * x.state.grid.width + c.x) + renderNamedPlaces(v, c.y * x.state.grid.width + c.x);
  const neighbour = neighbourView(x.state, slice, c.y * x.state.grid.width + c.x);
  if (neighbour) return `${close}${renderNeighbour(v, neighbour)}${onPlan}${places}<details data-key="cell"><summary>${t(S.BLOCK.details)} · ${title}</summary>${cell}</details>`;
  return block ? `${close}${renderBlock(v, block)}${onPlan}${places}<details data-key="cell"><summary>${t(S.BLOCK.details)} · ${title}</summary>${cell}</details>`
    : `${close}<h3>${title}</h3>${onPlan}${places}${cell}`;
}

/** needs-and-mood §7: a school or clinic on this square, its size, and the button that makes it bigger. */
function growthBox(v: View, cell: number): string {
  const { x, slice } = v, t = tx(v.lang), g = growthAt(x, cell);
  if (!g) return '';
  const lock = gateLock(x.state, slice, 'structure.facility');
  const act = g.full ? `<div class="muted">${t(S.T.fullSize)}</div>` : g.underWay ? `<div>${t(S.T.enlarging)}</div>` : lock ? `<div class="muted">${t(lock)}</div>`
    : `<div class="opts"><button data-act="enlarge" data-cell="${cell}" ${off(v)}>${t(S.T.enlarge)} · +${t(facilityCapacity(g.facility, g.step))} · ${yuan(g.yuan)}</button></div><div class="muted">${t(S.T.enlargeHint)}</div>`;
  return `<div class="growth"><b>${t(S.FACILITY[g.facility]!)}</b> · ${t(facilityCapacity(g.facility, g.capacity))}${act}</div>`;
}

/** semi-independent-zones.md §7: who runs it, what it has built, and what it needs from the city. */
function renderNeighbour(v: View, n: NeighbourView): string {
  const t = tx(v.lang), N = S.NEIGHBOUR, zh = v.lang === 'zh', gap = zh ? '' : ' ', m2 = (x: number) => `${num(x)} m²`;
  const line = (label: L, body: string) => (body ? `<dt>${t(label)}</dt><dd>${body}</dd>` : '');
  const built = [n.ground ? `<div>${t(N.ground)} ${num(n.ground.done)} / ${num(n.ground.total)} ${t(S.BLOCK.hectares)}</div>` : '',
    ...n.floor.map((x) => `<div>${t(x.use)} ${[x.built ? m2(x.built) : '', x.building ? `${m2(x.building)} ${t(S.BLOCK.building)}` : ''].filter(Boolean).join(zh ? '，' : ', ')}</div>`),
    n.firms ? `<div>${num(n.firms)}${gap}${t(N.firms)}${zh ? '，' : ', '}${num(n.jobs.filled)}${gap}${t(N.staff)}</div>` : ''].join('');
  const needs = [n.powerShort ? t(N.needPower) : '', n.phase === 'building' && !n.streets && n.noRoad ? `${num(n.noRoad)}${gap}${t(N.needRoad)}` : '',
    n.road && n.road.done < n.road.total ? `${t(N.road)}${colon(v.lang)}${t(N.roadOf)} ${num(n.road.done)} / ${num(n.road.total)}` : ''].filter(Boolean);
  return `<h3>${t(n.name)}</h3><div class="muted">${num(n.hectares)} ${t(S.BLOCK.hectares)} · ${t(n.area)}</div>
    <p class="neighbour">${t(N.who)}</p><dl class="block">
      ${line(N.plan, n.phase === 'planning' ? t(N.planning) : `${t(n.here ?? N.empty)}${n.starts !== undefined ? `<div>${t(N.preparing)} ${formatYM(n.starts)}</div>` : ''}`)}
      ${line(N.built, built)}
      ${line(N.visitors, n.visitors ? `<div>${num(n.visitors.people)} ${t(N.aMonth)}</div><div>${num(n.visitors.jobs)}${gap}${t(N.visitorJobs)}</div>` : '')}
      ${n.road && n.road.done >= n.road.total ? line(N.road, t(N.roadDone)) : ''}
      ${n.phase === 'planning' ? '' : line(N.needs, needs.length ? needs.map((x) => `<div class="down">${x}</div>`).join('') : t(N.needNothing))}
    </dl>`;
}

/** needs-and-mood §18: what the block's builders have paid in, and how far its school and clinic keep up with its homes. */
function estateLines(e: NonNullable<BlockView['estate']>, lang: Lang): string {
  const t = tx(lang), E = S.ESTATE, gap = lang === 'zh' ? '' : ' ';
  if (!e.on && !e.fund) return `<div class="muted">${t(E.off)}</div>`;
  const rows = e.needs.filter((n) => n.asked > 0 || n.have > 0).map((n) => `<div>${t(S.FACILITY[n.service]!)}${colon(lang)}${num(n.have)} / ${num(n.asked)}${gap}${t(n.service === 'school' ? E.pupils : E.visits)}${n.busy ? ` · ${t(E.building)}` : ''}</div>`).join('');
  return `${e.on ? '' : `<div class="muted">${t(E.off)}</div>`}${rows || `<div class="muted">${t(E.waits)}</div>`}<div class="muted">${t(E.fund)} ${yuan(e.fund)}${e.plot ? ` · ${t(E.plot)}` : ''}</div>`;
}

/** zoning-and-redevelopment.md §6.1: the whole block first: what is planned, what stands there, and what fits. */
function renderBlock(v: View, b: BlockView): string {
  const t = tx(v.lang), B = S.BLOCK, zh = v.lang === 'zh', m2 = (n: number) => `${num(n)} m²`, comma = zh ? '，' : ', ';
  const floor = (x: FloorLine) => `<div>${t(x.use)} ${[x.built > 0 || !x.building ? m2(x.built) : '', x.building ? `${m2(x.building)} ${t(B.building)}` : '']
    .filter(Boolean).join(comma)}</div>`;
  const line = (label: L, body: string) => `<dt>${t(label)}</dt><dd>${body}</dd>`;
  const teller = blockLesson(v.x.state, v.ui, b.onSite.length > 0), who = teller && ADVISORS[teller];
  const here = b.here.floor.reduce((n, x) => n + x.built + x.building, 0);
  const head = `<h3>${t(b.name)}</h3><div class="muted">${num(b.hectares)} ${countUnit(b.hectares, B.hectares, v.lang)} · ${t(b.area)}</div>`, change = renderChange(v, b);
  // The density card takes the panel over, so both prices are on screen without scrolling.
  if (change.card) return head + change.card;
  return `${head}${change.orders}
    ${who ? `<div class="lesson"><b>${t(who.name)}</b><p>${t(S.T.blockLesson)}</p><button class="go" data-act="blockRead">${t(S.T.tipGotIt)}</button></div>` : ''}
    <dl class="block">
      ${line(B.plan, `${t(b.plan)}${b.density ? ` · ${zh ? `${t(b.density)}${t(B.density)}` : `${t(b.density)} ${t(B.density)}`}` : ''}`)}
      ${b.sale ? line(S.SALE.sold, b.sale.status === 'sold' ? `<div>${yuan(b.sale.yuan)} · ${formatYM(b.sale.date)} · ${t(S.SALE_MODE[b.sale.mode]!)}</div><div class="muted">${b.sale.buyer ? `${t(S.SALE.buyer)}${zh ? '：' : ': '}${t(S.BUYER[b.sale.buyer] ?? { zh: b.sale.buyer, en: b.sale.buyer })}${zh ? '。' : '. '}` : ''}${t(S.SALE.soldFixed)}</div>`
        : `<div class="down">${t(b.sale.status === 'offered' ? S.SALE.offered : S.SALE.unsold)}</div>`) : ''}
      ${b.estate ? line(S.ESTATE.title, estateLines(b.estate, v.lang)) : ''}
      ${b.park ? line(S.PARK.opened, `${num(b.park.open)} / ${num(b.park.total)} ${t(B.hectares)}`) + (b.park.open ? line(S.PARK.visitors, num(b.park.people)) : '') + line(S.PARK.upkeep, yuan(b.park.upkeep)) : ''}
      ${b.reserved && !b.onSite.length ? '' : line(B.onSite, `${b.onSite.map(floor).join('') || t(B.nothing)}${b.mismatch ? `<div class="down">${t(B.mismatch)}${zh ? '' : ' '}${t(b.mismatch)}</div>` : ''}
        ${b.prepared ? `<div class="muted">${t(B.prepared)} ${num(b.prepared.done)} / ${num(b.prepared.total)} ${t(B.hectares)}</div>` : ''}${b.settling ? `<div class="muted">${num(b.settling.hectares)} ${t(B.settlingNow)} ${formatYM(b.settling.ready)}</div>` : ''}
        ${b.estimated ? `<div class="muted">${t(B.estimated)}</div>` : ''}`)}
      ${line(b.park ? S.PARK.now : B.room, `${b.room ? `<div class="${b.room.full ? 'down' : ''}">${!b.room.limit ? t(B.noRoom) : b.room.full ? `${t(B.nearlyFull)} ${m2(b.room.left)}`
        : zh ? `${t(B.left)} ${m2(b.room.left)}` : `${m2(b.room.left)} ${t(B.left)}`}</div>` : ''}<div>${t(b.reason)}</div>${b.companyGround ? `<div class="muted">${t(B.companyGround)}</div>` : ''}${b.emptyHalls ? `<div class="muted">${t(B.emptyHalls)}${zh ? '' : ' '}${m2(b.emptyHalls)}</div>` : ''}${b.offices ? `<div class="muted">${b.offices.used >= b.offices.most ? t(b.offices.full) : `${t(b.offices.can)} ${m2(b.offices.most)}${zh ? '。' : '.'}`} ${t(b.offices.rest)}</div>` : ''}`)}
      ${here > 0 || b.here.limit !== undefined ? line(B.thisHectare, `${b.here.floor.map(floor).join('') || t(B.nothing)}
        ${b.here.limit !== undefined ? `<div class="muted">${t(B.allows)} ${m2(b.here.limit)}</div>` : ''}`) : ''}
    </dl>${change.offers}${who ? '' : `<button class="quiet" data-act="blockHelp">${t(B.help)}</button>`}`;
}

/** §4.3 there: another use for a block or a marked part of it. Both prices stand side by side, and nothing is chosen for the player. */
function renderChangeUse(v: View, o: NonNullable<View['ui']['opts']['change']>): string {
  const { x, slice } = v, t = tx(v.lang), C = S.CHANGE, zh = v.lang === 'zh', gap = zh ? '' : ' ', z = x.state.zones.find((q) => q.id === o.zone);
  if (!z) return '';
  const q = useQuote(x, o), part = o.part !== undefined, m2 = (n: number) => `${num(n)} m²`, choices = useChoices(x, z.id);
  const uses = choices.map((c) => {
    const label = t(c.housing === 'family' ? S.HOUSING_FOR.family! : S.PLANNED_FOR[c.use]!), on = o.use === c.use && o.housing === c.housing;
    return c.lock ? lockedButton(c.lock, v.lang, label) : `<button data-act="changeTo" data-use="${c.use}"${c.housing ? ` data-for="${c.housing}"` : ''} aria-pressed="${on}" class="${on ? 'sel' : ''}"
      style="border-left:6px solid rgba(${USE_COLOR[c.use]!.slice(0, 3).join(',')})">${label}${c.current ? ` · ${t(C.now)}` : ''}</button>`;
  }).join('');
  const same = sameUse(z, o.use, o.housing);
  const card = (move: boolean, p: Plan, title: L, price: string, says: string) => `<button class="choice" data-act="changeQueue" data-move="${move ? 1 : 0}" ${p.kind === 'actions' ? '' : 'disabled'}>
    <b>${t(title)}</b><strong>${price}</strong>${says}</button>`;
  const line = (s: string, bad = false) => `<span${bad ? ' class="down"' : ''}>${s}</span>`;
  let cards = '';
  if (q?.plan) cards += card(false, q.plan, same ? C.ownBlock : C.planOnly, '¥0', line(t(q.plan.kind === 'refused' ? q.plan.what : same ? C.splitDoes : C.planDoes), q.plan.kind === 'refused'));
  if (q?.move && q.quote) {
    const k = q.quote, to = k.to.slice(0, 1).map((d) => t(zoneName(x.state, slice, d.zone))).join(zh ? '、' : ', ') + (k.to.length > 1 ? `${gap}${t(C.more)}` : '');
    cards += card(true, q.move, C.move, yuan(k.yuan), k.shortM2 > 0
      ? line(`${t(C.short)} ${m2(k.shortM2)}`, true) + line(t(C.shortFix))
      : (q.tooDear ? line(t(C.tooDear), true) : '') + line(`${num(k.firms)}${gap}${t(C.firms)}${zh ? '（' : ' ('}${num(k.jobs)}${gap}${t(C.jobs)}${zh ? '）' : ') '}${t(C.goTo)}${gap}${to}${zh ? '。' : '.'}`)
        + line(`${t(C.shut)} ${num(k.closedMonths)}${gap}${t(C.months)}${zh ? '。' : '.'}`)
        + line(`${m2(k.m2)}${gap}${t(C.shops)}${zh ? '，' : ', '}${t(C.after)} ${num(k.shopMonths)}${k.queueMonths > k.shopMonths ? `${t(C.toAbout)}${num(k.queueMonths)}` : ''}${gap}${t(C.months)}${zh ? '后开门。' : '.'}`) + line(t(C.rooms)));
  }
  const demand = q && o.use === 'commercial' && z.use !== 'commercial' ? `<div class="hint use-demand">${t(C.customers)} ${m2(Math.floor(q.shops.wanted))}${zh ? '。' : '. '}${t(C.empty)}
    ${q.shops.room > 0 ? `${t(C.roomElsewhere)} ${m2(q.shops.room)}${zh ? '。' : '. '}` : ''}${(x.state.growth.officeM2 ?? 0) >= 1 ? `${t(C.offices)} ${m2(Math.floor(x.state.growth.officeM2!))}${zh ? '。' : '.'}` : ''}</div>` : '';
  const who = changeLesson(x.state, v.ui);
  if (who) return `<div class="change-use"><b>${t(zoneName(x.state, slice, z.id))}</b><div class="lesson"><b>${t(ADVISORS[who].name)}</b><p>${t(S.T.changeLesson)}</p><button class="go" data-act="changeRead">${t(S.T.tipGotIt)}</button></div></div>`;
  return `<div class="change-use${part ? ' marking' : ''}"><b>${t(zoneName(x.state, slice, z.id))}</b>
    <div class="muted">${t(C.howMuch)}</div><div class="opts"><button data-act="changeAll" class="${part ? '' : 'sel'}" aria-pressed="${!part}">${t(C.all)} · ${num(z.cellCount)} ${countUnit(z.cellCount, S.BLOCK.hectares, v.lang)}</button>
      <button data-act="changePart" class="${part ? 'sel' : ''}" aria-pressed="${part}">${t(part && q?.hectares ? C.again : C.part)}</button></div>
    ${part ? `<div class="mark">${q?.hectares ? `<b>${num(q.hectares)}${gap}${t(C.picked)}</b> ` : ''}${t(C.dragHint)}</div>` : ''}
    <div class="muted">${t(C.to)}</div><div class="opts">${uses}</div>${lockNote(choices.map((c) => c.lock), v.lang)}
    ${demand}${cards ? `<div class="choices">${cards}</div>` : ''}${q?.move && q.quote && !q.quote.shortM2 ? `<div class="hint">${t(C.slower)}${q.quote.building ? ` ${num(q.quote.building)}${gap}${t(C.stillBuilding)}` : ''}</div>` : ''}
    <button class="quiet" data-act="changeDone">${t(C.close)}</button> <button class="quiet" data-act="changeHelp">${t(C.help)}</button></div>`;
}

/** §3.4 there: keep a lot, sell it at a set price, or hold an auction. The estimate never looks like money in hand. */
function renderSale(v: View, o: NonNullable<View['ui']['opts']['sell']>): string {
  const { x, slice } = v, t = tx(v.lang), A = S.SALE, zh = v.lang === 'zh', gap = zh ? '' : ' ', stop = zh ? '。' : '.', z = x.state.zones.find((q) => q.id === o.zone);
  if (!z) return '';
  const m2 = (n: number) => `${num(n)} m²`, line = (s: string, bad = false) => `<span${bad ? ' class="down"' : ''}>${s}</span>`;
  const head = `<b>${t(zoneName(x.state, slice, z.id))}</b>`, who = saleLesson(x.state, v.ui);
  if (who) return `<div class="change-use">${head}<div class="lesson"><b>${t(ADVISORS[who].name)}</b><p>${t(S.T.saleLesson)}</p><button class="go" data-act="saleRead">${t(S.T.tipGotIt)}</button></div></div>`;
  const f = saleOffer(x, o), q = f?.quote, max = slice.params.land_sale?.max_hectares ?? 0, foot = `<button class="quiet" data-act="saleDone">${t(A.close)}</button> <button class="quiet" data-act="saleHelp">${t(A.help)}</button>`;
  if (!f?.biggest) return `<div class="change-use">${head}<div class="hint">${t(A.noLot)}</div>${foot}</div>`;
  const sizes = Array.from({ length: f.biggest }, (_, i) => i + 1).map((n) => { const on = !o.part && f.hectares === n; return `<button data-act="saleSize" data-n="${n}" aria-pressed="${on}" class="${on ? 'sel' : ''}">${num(n)} ${t(A.ha)}</button>`; }).join('');
  const none = !!q && q.fail > 0.95, about = (n: number) => compactMoney(yuan(Number(n.toPrecision(2))), v.lang);   // an estimate reads as one
  const card = (mode: string, p: Plan | undefined, title: L, price: string, says: string) => `<button class="choice" data-act="${mode === 'keep' ? 'saleDone' : 'saleQueue'}" data-mode="${mode}" ${mode === 'keep' || p?.kind === 'actions' && !(mode === 'auction' && none) ? '' : 'disabled'}>
    <b>${t(title)}</b><strong>${price}</strong>${says}</button>`;
  const no = (p: Plan | undefined) => (p?.kind === 'refused' ? p.what : undefined);
  const agreedPrice = !q ? '—' : no(f.agreed) ? (q.agreed > 0 ? `<s>${compactMoney(yuan(q.agreed), v.lang)}</s>` : '—') : compactMoney(yuan(q.agreed), v.lang);
  const auctionPrice = !q ? '—' : no(f.auction) || none ? (q.opening > 0 ? `<s>${compactMoney(yuan(q.opening), v.lang)}</s>` : '—') : q.high <= q.low ? `≈ ${about(q.high)}` : `${about(q.low)} – ${about(q.high)}`;
  const cards = !q ? '' : `<div class="choices">${card('keep', undefined, A.keep, '¥0', line(t(A.keepDoes)))}
    ${card('agreed', f.agreed, A.agreed, agreedPrice, no(f.agreed) ? line(t(no(f.agreed)!), true) : line(t(A.agreedDoes)))}
    ${card('auction', f.auction, A.auction, auctionPrice, no(f.auction) ? line(t(no(f.auction)!), true) : none ? line(t(A.noBidder), true)
      : line(t(A.estimate)) + line(`${t(A.opens)} ${compactMoney(yuan(q.opening), v.lang)}${stop}`) + (q.fail < 0.05 ? line(t(q.high >= q.purse ? A.most : A.sure)) : line(`${t(A.risk)} ${Math.round(q.fail * 100)}%${stop}`, q.fail > 0.25) + line(t(A.ifNone))))}</div>`;
  const why = !q ? '' : `<div class="muted">${t(A.why)}</div><ul class="why"><li>${t(A.wanted)} ${m2(q.wantedM2)}${zh ? '，' : ' '}${t(A.free)} ${m2(q.freeM2)}${stop}${gap}${t(q.demand >= 0.9 ? A.scarce : q.demand >= 0.35 ? A.some : A.plenty)}</li>
    <li>${t(A.around)}${gap}${Math.round(q.busy * 100)}%${stop}${gap}${t(A.aroundHint)}</li><li>${t(A.purse)}${gap}${compactMoney(yuan(q.purse), v.lang)}</li></ul>`;
  return `<div class="change-use sale${o.part ? ' marking' : ''}">${head}<div class="muted">${t(A.howBig)}</div><div class="opts">${sizes}<button data-act="saleMark" class="${o.part ? 'sel' : ''}" aria-pressed="${!!o.part}">${t(o.part?.length ? A.again : A.mark)}</button></div>
    ${o.part ? `<div class="mark">${f.hectares ? `<b>${num(f.hectares)}${gap}${t(S.CHANGE.picked)}</b> ` : ''}${t(A.dragHint)} ${num(max)} ${t(S.BLOCK.hectares)}${stop}</div>` : ''}${cards}${why}
    <div class="hint">${t(z.use === 'residential' ? A.flats : A.shops)} ${t(A.fixed)}</div>${foot}</div>`;
}

/** Whether such land would sell now, and why: the floor builders want beside the free room they already have. */
function marketLine(m: LandMarket, lang: Lang): string {
  const t = tx(lang), A = S.SALE, zh = lang === 'zh', end = zh ? '。' : '.', sep = zh ? '' : ' ';
  return `<b class="${m.buyers === 'set_price' ? 'up' : m.buyers === 'none' ? 'down' : ''}">${t(m.buyers === 'set_price' ? A.many : m.buyers === 'none' ? A.none : A.few)}${end}</b>${sep}${
    t(A.wanted)} ${num(m.wantedM2)} m²${zh ? '，' : ' '}${t(A.free)} ${num(m.freeM2)} m²${end}`;
}

/** The Budget drawer's word on land sales: what would sell now, and the blocks with a lot ready. */
function landBuyers(v: View): string {
  const s = v.x.state, t = tx(v.lang), A = S.SALE, w = { params: v.slice.params, network: v.slice.startNetwork };
  if (!s.events.unlocked.includes('land.sales') || !v.slice.params.land_sale) return '';
  const shops = landMarket(s, 'commercial', w), homes = landMarket(s, 'residential', w);
  if (!shops || !homes) return '';
  const maxHa = v.slice.params.land_sale.max_hectares;
  const ready = s.zones.flatMap((z) => {
    const m = z.use === 'commercial' ? shops : z.use === 'residential' && z.housing === 'family' ? homes : undefined;
    if (!m || m.buyers === 'none') return [];
    const lot = suggestLot(s, z, w, maxHa);
    return lot.length ? [{ z, cell: lot[0]!, n: lot.length }] : [];
  }).sort((a, b) => b.n - a.n).slice(0, 5);
  return `<h2>${t(A.buyers)}</h2><div class="buyers"><b>${t(A.forShops)}</b>${colon(v.lang)}${marketLine(shops, v.lang)}</div>
    <div class="buyers"><b>${t(A.forHomes)}</b>${colon(v.lang)}${marketLine(homes, v.lang)}</div>
    ${ready.length ? `<div class="muted">${t(A.ready)}</div><div class="opts">${ready.map(({ z, cell, n }) => `<button data-act="showLot" data-x="${cell % s.grid.width}" data-y="${Math.floor(cell / s.grid.width)}">${
      t(zoneName(s, v.slice, z.id))} · ${num(n)} ${t(A.ha)}</button>`).join('')}</div>` : ''}
    <div class="hint">${t(A.marketHint)}</div>`;
}

/** zoning-and-redevelopment.md §6.2: what the player may do here, each with its price and nothing chosen for them. */
function renderChange(v: View, b: BlockView): { orders: string; offers: string; card?: string } {
  const { x, ui } = v, t = tx(v.lang), B = S.BLOCK, D = S.DENSITY, zh = v.lang === 'zh';
  const z = x.state.zones.find((q) => q.id === b.zone);
  if (!z || z.protected || x.mode !== 'turn') return { orders: '', offers: '' };
  const price = (p: Plan) => (p.kind === 'actions' ? `${yuan(p.preview.budget + p.preview.compensation)}` : '');
  const months = (n: number) => (zh ? `${num(n)}${t(D.months)}` : `${num(n)} ${t(D.months)}`);
  const going = worksOn(x, z.id).map((w) => `<div>${t(w.label)} ${pct(w.done / Math.max(1, w.total))}${w.waiting ? ` · <span class="down">${t(S.WAITING[w.waiting] ?? { zh: w.waiting, en: w.waiting })}</span>` : ''}</div>`).join('');
  const queued = queuedFor(x, z.id);
  const listed = (going ? `<div class="block-now"><b>${t(B.underway)}</b>${going}</div>` : '')
    + (queued.length ? `<div class="block-now"><b>${t(B.thisTurn)}</b>${queued.map((q) => `<div>${t(q.label)} <button class="quiet" data-act="dequeue" data-k="${q.index}">${t(B.undo)}</button></div>`).join('')}</div>` : '');
  const offers = queued.length ? '' : groundOffers(x, z.id).map((o) => `<button class="offer" data-act="ground" data-kind="${o.kind}">${t(o.kind === 'park' ? B.layOut : o.kind === 'raise' ? B.raise : o.kind === 'firm' ? B.firm : B.prepare)}
    <span>${price(o.plan)} · ${o.ready !== undefined ? `${t(B.firmReady)} ${formatYM(o.ready)}` : months(o.plan.preview.months)}</span></button>${fillNote(o.plan.preview, v.lang)}`).join('');
  const reused = queued.some((q) => ['change_use', 'sell_land'].includes(x.queue[q.index]!.type));
  const choices = densityChoices(x, z.id), changing = reused || queued.some((q) => { const a = x.queue[q.index]!; return a.type === 'edit_zone' && a.intensity !== undefined; });
  const buttons = `<div class="block-acts">${choices.length && !changing ? `<button data-act="density">${t(D.open)}</button>` : ''}
    ${choices.length && !reused ? `<button data-act="changeOpen">${t(S.CHANGE.open)}</button>` : ''}
    ${b.estate && !queued.length ? `<button data-act="blockServices" data-on="${b.estate.on ? 0 : 1}">${t(b.estate.on ? S.ESTATE.stop : S.ESTATE.start)}</button>` : ''}
    ${b.sellable && !reused ? `<button data-act="saleOpen">${t(S.SALE.open)}</button>` : ''}
    ${reused || z.sale ? '' : `<button data-act="shapeOpen">${t(S.SHAPE.open)}</button>`}</div>${b.market && !reused ? `<div class="muted">${marketLine(b.market, v.lang)}</div>` : ''}`;
  if (ui.density && choices.length && !changing) {
    const picked = ui.density === 'open' ? undefined : ui.density, q = picked && densityQuote(x, z.id, picked);
    const tiers = choices.map((c) => (c.lock ? lockedButton(c.lock, v.lang, t(S.INTENSITY[c.tier]!))
      : `<button data-act="densityTier" data-tier="${c.tier}" ${c.current ? 'disabled' : ''} aria-pressed="${picked === c.tier}" class="${picked === c.tier ? 'sel' : ''}">${t(S.INTENSITY[c.tier]!)}${c.current ? ` · ${t(D.current)}` : ''}</button>`)).join('');
    const offer = (build: boolean, p: Plan, label: L, why: L, limit: number) => `<button class="choice" data-act="densityQueue" data-build="${build ? 1 : 0}" ${p.kind === 'actions' ? '' : 'disabled'}>
      <b>${t(label)}</b><strong>${p.kind === 'actions' ? (build ? price(p) : '¥0') : '—'}</strong>
      ${p.kind === 'refused' ? `<span class="down">${t(p.what)}</span>` : `<span>${t(why)}</span><span>${t(D.holds)} ${num(limit)} m²</span>${build && p.kind === 'actions' ? `<span>${months(p.preview.months)}</span>` : ''}`}</button>`;
    const why = !q ? D.planFree : !q.denser ? D.planLower : !b.prepared?.done ? D.planBare : q.build ? D.planFree : D.planEnough;
    const card = `<div class="density"><div class="muted">${t(D.pick)}</div><div class="opts">${tiers}</div>${lockNote(choices.map((c) => c.lock), v.lang)}
      ${q ? `<div>${t(D.holds)} ${num(q.limit.now)} m² (${t(D.current)})</div><div class="choices">${offer(false, q.plan, D.planOnly, why, q.limit.planned)}${q.build ? offer(true, q.build, D.build, D.buildDoes, q.limit.built) : ''}</div>
      <div class="hint">${t(D.nobody)}</div>` : ''}<button class="quiet" data-act="density">${t(D.close)}</button></div>`;
    return { orders: '', offers: '', card };
  }
  return { orders: listed, offers: `${offers}${buttons}` };
}

/** traffic-and-logistics §5: how full the selected road cell was last month, and who filled it. */
function trafficBlock(v: View, cell: number): string {
  const t = tx(v.lang), s = v.x.state, by = PERIODS.map((k) => cellTraffic(s, v.slice.params, cell, k));
  if (!by[0] || !by[1]) return '';
  const line = (label: L, of: (c: CellTraffic) => number | undefined) => `<tr><td>${t(label)}</td>${by.map((c) => { const n = of(c!); return `<td class="n">${n === undefined ? '' : pct(n)}</td>`; }).join('')}</tr>`;
  return `<div class="muted">${t(S.T.trafficTitle)}</div><table class="multi"><tr><td></td><td class="n">${t(S.T.trafficPeak)}</td><td class="n">${t(S.T.trafficOff)}</td></tr>
    ${line(S.T.trafficFull, (c) => c.ratio)}${by[0].crossing ? line(S.T.trafficCrossing, (c) => c.crossing?.ratio) : ''}
    ${LOADS.filter((q) => q !== 'bus' || by.some((c) => c!.byPurpose.bus > 0)).map((q) => line(S.TRIP[q]!, (c) => c.byPurpose[q] / c.capacity)).join('')}</table>
    <div class="muted">${t(S.T.trafficHint)}</div>`;
}

// ---- the briefing ----

/** A shortcut is a separate decision about an offer, not another contract. */
function openOffers({ x, slice }: View): Set<string> {
  return new Set(x.state.pendingCards.filter((c) => x.answers[c.id] === undefined
    && slice.tick.investors?.some((a) => a.id === c.card)
    && c.options.some((o) => o.startsWith('accept:'))).map((c) => c.id));
}

/** chapters.md §9: a chapter's opening page, at the top of the first briefing in it. */
function chapterPage(v: View): string {
  const { x, slice } = v, t = tx(v.lang), k = chapterIndex(x.state, slice);
  if (v.ui.chapterStart ? false : x.lastTurnStart ? chapterIndex(x.lastTurnStart, slice) === k : x.state.turn > 0) return '';
  const c = chapterLook(x.state, slice);
  const slogan = c.slogans[0]?.text;
  return `<section class="chapter-page"><small>${v.lang === 'zh' ? `第${'一二三四五六'[k]}章` : `${t(S.T.chapter)} ${k + 1}`}</small><h3>${t(c.title)}</h3>${slogan ? `<div class="chapter-slogan">${t(slogan)}</div>` : ''}<p>${t(c.page)}</p>${c.focus.length
    ? `<b>${t(S.T.chapterFocus)}</b><ul>${c.focus.map((f) => `<li>${t(f)}</li>`).join('')}</ul>` : ''}</section>`;
}

export function renderBriefing(v: View): string {
  const { x, slice } = v, s = x.state, t = tx(v.lang);
  const br = briefing(s, slice, x.lastTurnStart);
  const rows = br.rows.map((r) => `<tr><td>${t(r.label)}</td><td class="n">${r.money ? yuan(r.value) : num(r.value)}</td><td class="n">${delta(r.delta, r.money)}</td></tr>`).join('');
  const fin = finishedWork(s, x.lastTurnStart).map((f) => {
    const parts: [number, L][] = [[f.serviced, S.T.servicedCells], [f.roads, S.T.roadCells], [f.sources, S.T.sourcesPlaced],
      [f.facilities, S.T.facilitiesPlaced], [f.orders, S.T.ordersDone], [f.firms, S.T.firmsOpened]];
    return `<div>${t(f.name)}${colon(v.lang)}${parts.filter(([n]) => n > 0).map(([n, l]) => `${num(n)}${v.lang === 'zh' ? '' : ' '}${countUnit(n, l, v.lang)}`).join(v.lang === 'zh' ? '，' : ', ')}</div>`;
  }).join('') || `<div class="muted">${t(S.T.noWorkFinished)}</div>`;
  const counts = worksCounts(s);
  const failedReviewList = failedReviewsView(s, slice, x.lastTurnStart);
  const failedReviews = failedReviewList.map((r) => {
    const veto = r.veto ? `<div class="review-veto" data-review-veto="${esc(r.veto.code)}"><b>${t(S.T.vetoed)}</b>${colon(v.lang)}${t(r.veto.label)}</div>` : '';
    const missed = r.missed.length
      ? `<div class="muted">${t(S.T.missedIndicators)}</div><ul class="review-missed-list">${r.missed.map((m) =>
        `<li class="review-missed" data-indicator="${esc(m.indicator)}" data-actual="${m.actualValue}"${m.targetValue !== undefined ? ` data-target="${m.targetValue}"` : ''}>
          <b>${t(m.label)}</b>
          <span class="review-miss-values">${t(S.T.actual)} ${esc(m.actual)}${m.target !== undefined ? ` / ${t(S.T.target)} ${esc(m.target)}` : ''}</span>
          ${m.gap ? `<span class="review-miss-gap">${t(m.gap)}</span>` : ''}
        </li>`).join('')}</ul>`
      : r.detailMissing ? `<div class="muted">${t(S.T.reviewDetailMissing)}</div>`
        : r.veto ? `<div class="muted">${t(S.T.reviewVetoOnly)}</div>` : '';
    return `<article class="review-failed-card" data-review-date="${r.date}" data-veto="${r.veto ? '1' : '0'}">
      <div class="review-failed-head"><b>${esc(r.at)}</b> · ${t(S.T.score)}${colon(v.lang)}${r.score.toFixed(2)} / ${t(S.T.reviewPassMark)}${colon(v.lang)}${r.passMark.toFixed(2)}${r.veto ? ` <span class="tag">${t(S.T.vetoed)}</span>` : ''}</div>
      ${veto}${missed}
    </article>`;
  }).join('');
  const failed = failedReviewList.length ? `<section class="review-failed" data-review-failed="${failedReviewList.length}">
    <h3>${t(S.T.failedReview)}</h3>${failedReviews}${reviewCost(v)}</section>` : '';
  // R22: the last warning stays at the top until the next review, whatever lowered the province's trust
  const nextReview = reviewView(s, slice).next;
  const warning = trustView(s, slice).last && nextReview ? `<div class="err" data-last-warning="1">${t(S.T.lastWarning)}</div>` : '';
  const toDecember = (11 - (s.date % 12) + 12) % 12;
  const passMark = slice.params.review.pass_mark;
  const reviewPace = !failedReviewList.length && nextReview && toDecember <= 6 && nextReview.score < passMark && s.history.months.length >= 6
    ? (() => {
      const lagging = reviewLaggingItems(nextReview).slice(0, 2);
      const items = lagging.map((i) => `${t(i.label)} ${esc(formatReviewMetric(i, i.value))} / ${esc(formatReviewMetric(i, i.target))}`).join(' · ');
      return `<div class="warn" data-review-pace-warn="1"><b>${t(S.T.reviewPaceWarn)}</b>${colon(v.lang)}${nextReview.score.toFixed(2)} / ${passMark.toFixed(2)}${items ? `<div>${t(S.T.reviewLagging)}${colon(v.lang)}${items}</div>` : ''}
        <button data-act="drawer" data-drawer="politics">${t(S.T.reviewPaceOpen)}</button></div>`;
    })() : '';
  const work = x.lastTurnStart ? `<h3>${t(S.T.workFinished)}</h3>${fin}
    <div>${t(S.T.worksRunning)}${colon(v.lang)}${counts.running} / ${counts.stalled}
    <button data-act="drawer" data-drawer="building">${t(S.CHIP.building!)}</button></div>` : '';
  const sales = (s.landSales ?? []).filter((q) => q.status !== 'offered' && x.lastTurnStart && q.date >= x.lastTurnStart.date).map((q) => {
    const zh = v.lang === 'zh', link = `<button class="quiet" data-act="focusZone" data-zone="${q.zone}">${t(zoneName(s, slice, q.zone))}</button>`;
    const at = `${link} · ${num(q.hectares)} ${countUnit(q.hectares, S.BLOCK.hectares, v.lang)}${colon(v.lang)}`;
    return `<div${q.status === 'sold' ? '' : ' class="down"'}>${at}${q.status === 'sold' ? `<b>${yuan(q.yuan)}</b> ${t(S.SALE_MODE[q.mode]!)}${q.mode === 'auction' ? `${zh ? '，' : ', '}${num(q.bidders ?? 0)}${zh ? '' : ' '}${t(S.SALE.bidders)}` : ''}${zh ? '，' : ', '}${t(S.SALE.to)}${zh ? '是' : ' '}${t(S.BUYER[q.buyer!]!)}${zh ? '。' : '.'}` : t(S.SALE.nobody)}</div>`;
  }).join('');
  const sold = sales ? `<h3>${t(S.SALE.results)}</h3>${sales}` : '';
  const byBureaus = bureauOrders(s, x.lastTurnStart).map((o) => `<div>${t(S.BUREAU[o.bureau]!)}${colon(v.lang)}${t(areaName(s, o.area))} · ${o.grows ? `${t(S.T.enlargement)}${v.lang === 'zh' ? '' : ' '}` : ''}${v.lang === 'zh' || !o.grows ? t(S.FACILITY[BUREAU_BUILDS[o.bureau]]!) : t(S.FACILITY[BUREAU_BUILDS[o.bureau]]!).toLowerCase()} ×${num(o.count)} · ${yuan(o.yuan)}</div>`).join('');
  const bureaus = byBureaus ? `<h3>${t(S.T.bureausOrdered)}</h3>${byBureaus}` : '';
  const beat = slice.tick.events.find((e) => e.id === 'event.first_processing_contract');
  const due = beat && 'prologueTurn' in beat.trigger && s.turn === beat.trigger.prologueTurn
    && !s.events.fired.some((f) => f.id === beat.id);
  const offers = openOffers(v).size;
  const decisions = offers ? `<button data-act="decisions">${t(S.T.reviewOffers)}${countTag(v.lang, String(offers))}</button>` : '';
  const held = mostHeldBack(s, slice);
  const dip = readinessNote(s, slice, x.lastTurnStart);
  // R9 (§11.2): the news since the previous turn's start, by desk, and the timed modifiers still in force
  const news = newsView(s, slice, x.lastTurnStart).map((g) => `<div class="desk"><h4>${t(S.DESK[g.desk] ?? { zh: g.desk, en: g.desk })}</h4>${g.items.map((n) =>
    n.text ? (n.letter ? `<article class="news letter"><div class="letterhead">${t(n.name)}</div><p>${t(n.text)}</p></article>`
      : `<div class="news"><b>${t(n.name)}</b><p>${t(n.text)}</p></div>`)
      : `<div class="news headline">${t(n.name)}</div>`).join('')}</div>`).join('') || `<div class="muted">${t(S.T.noNews)}</div>`;
  const mods = modifiersView(s, slice).map((m) => {
    const factor = String(Math.round(m.factor * 1000) / 1000);
    const left = v.lang === 'zh' ? `剩余 ${num(m.quartersLeft)} 个季度` : `${num(m.quartersLeft)} ${countUnit(m.quartersLeft, S.T.quartersLeft, 'en')}`;
    return `<div>${t(m.target)} ×${factor} · ${left} · ${t(m.source)}</div>`;
  }).join('')
    || `<div class="muted">${t(S.T.noModifiers)}</div>`;
  return `${closeBtn(v.lang, 'toMap')}<h2>${t(S.T.briefing)} · ${esc(br.when)}</h2>
    <div class="modal-body">${warning}${failed}${reviewPace}${chapterPage(v)}${sold}${bureaus}${work}${due ? `<div class="hint">${t(S.T.processingDue)}</div>` : ''}${decisions}
    <h3>${t(S.T.news)}</h3>${news}<h3>${t(S.T.liveModifiers)}</h3>${mods}<table>${rows}</table>
    ${dip ? `<div class="hint">${t(dip)}</div>` : ''}${stuckNote(v)}
    <h3>${t(S.T.heldBackArea)}</h3>${held ? `<div>${t(held.name)}${colon(v.lang)}${t(constraintLabel(held.constraint))} ${parens(v.lang, `${num(held.cells)}${v.lang === 'zh' ? '' : ' '}${countUnit(held.cells, S.T.cellsHeld, v.lang)}`)}</div>`
      : `<div class="muted">${t(S.T.nothingHeld)}</div>`}</div>
    <div class="modal-foot"><button class="go" data-act="toMap">${t(S.T.toMap)}</button></div>`;
}

// ---- the decisions modal ----

export function renderDecisions(v: View): string {
  const { x, slice } = v, t = tx(v.lang);
  const cards = cardStack(x.state, slice);
  const investor = (c: (typeof cards)[number]) =>
    c.card === SHORTCUT_CARD || (slice.tick.investors ?? []).some((a) => a.id === c.card);
  const main = cards.filter((c) => !investor(c) || c.interrupting);
  const more = cards.filter((c) => investor(c) && !c.interrupting);
  const offers = openOffers(v);
  const html = (c: (typeof cards)[number]) => {
    const answered = x.answers[c.id] !== undefined;
    // R13 A2: an investor offer's site options are grouped by kind; its Decline stays in a plain row below.
    const opt = (o: (typeof c.options)[number]) => `<div class="opt"><button data-act="choose" data-card="${esc(c.id)}" data-opt="${esc(o.id)}" data-group="${c.count > 1 ? '1' : '0'}"
        class="${x.answers[c.id] === o.id ? 'sel' : ''}">${t(o.label)}</button>${o.note ? `<div class="muted">${t(o.note)}</div>` : ''}${o.badges.length ? `<ul class="badges">${o.badges.map((b) =>
        `<li>${t(b)}</li>`).join('')}</ul>` : ''}</div>`;
    const group = (title: L, list: (typeof c.options)) => list.length
      ? `<div class="opt-group"><div class="opt-group-title">${t(title)}</div><div class="opts">${list.map(opt).join('')}</div></div>` : '';
    const zoned = c.options.filter((o) => o.siteKind === 'new_factory'), inPremises = c.options.filter((o) => o.siteKind === 'existing');
    const rest = c.options.filter((o) => o.siteKind === undefined);
    // R13.1: a small multi-effect card frames each option in its own row, so chips never merge across buttons
    const framed = !(zoned.length || inPremises.length) && c.options.length <= 3 && c.options.some((o) => o.badges.length > 0);
    const options = zoned.length || inPremises.length
      ? `${group(S.T.offerZonesGroup, zoned)}${group(S.T.offerPremisesGroup, inPremises)}${rest.length ? `<div class="opts">${rest.map(opt).join('')}</div>` : ''}`
      : `<div class="opts${framed ? ' framed' : ''}">${c.options.map(opt).join('')}</div>`;
    return `<div class="card ${c.interrupting ? 'int' : ''}${answered ? ' answered' : ''}"${offers.has(c.id) ? ' data-open-offer' : ''}>
      ${c.dispatch ? `<div class="card-dispatch">${t(c.dispatch)}</div>` : ''}
      <h3>${t(c.title)}${c.count > 1 ? ` ×${c.count}` : ''}${answered ? ` <span class="tag chosen">${t(S.T.chosenApplies)}</span>` : ''}</h3>
      <div class="muted">${t(c.interrupting ? S.T.mustAnswer : S.T.optional)}${c.raised ? ` · ${t(S.T.raised)} ${c.raised}` : ''}${c.expires ? ` · ${t(S.T.expires)} ${c.expires}` : ''}${c.count > 1 ? ` · ${t(S.T.stacked)} ${c.count}` : ''}</div>
      ${c.card === 'event.deng_visit' && v.ui.chapterStart ? `<p class="desc">${t(S.T.chapter2VisitDesc)}</p>` : c.description ? `<p class="desc">${t(c.description)}</p>` : ''}
      ${c.lines.map((l) => `<div class="line">${t(l.label)}${colon(v.lang)}${t(l.value)}</div>`).join('')}
      ${options}</div>`;
  };
  const moreHtml = more.length
    ? `<details class="more"${!main.length || more.some((c) => offers.has(c.id)) ? ' open' : ''}><summary>${t(S.T.moreOffers)}${countTag(v.lang, String(more.length))}</summary>${more.map(html).join('')}</details>` : '';
  const must = unanswered(x).length;
  const foot = x.mode === 'paused'
    ? `<div class="modal-foot"><button class="go" data-act="submit" ${must ? 'disabled' : ''}>${t(S.T.confirmContinue)}</button><button data-act="closeDecisions">${t(S.T.close)}</button></div>`
    : `<div class="modal-foot">${cards.length ? `<button class="go" data-act="closeDecisions" ${must ? 'disabled' : ''}>${t(S.T.confirmClose)}</button>` : ''}<button data-act="closeDecisions">${t(S.T.close)}</button></div>`;
  return `${closeBtn(v.lang, 'closeDecisions')}<h2>${t(S.T.pendingDecisions)}</h2><div class="modal-body">${main.map(html).join('')}${moreHtml || (main.length ? '' : `<div class="muted">${t(S.T.noCards)}</div>`)}</div>
    ${foot}`;
}

// ---- the drawers ----

/** R13 B2: the order's crew line and its choices: per-cell for site formation, per front for a road or structure. */
function crewControls(v: View, w: WorkRow): string {
  const t = tx(v.lang);
  if (!w.crewDefault) return '';
  if (w.ownPace) return `<div class="muted">${t(S.T.crewOwnPace)}</div>`;
  if (w.crewReachable === 0) return `<div class="muted">${t(S.T.crewNoAccess)}</div>`;
  const base = w.crewPerCell;
  const scale = base ? `${num(base)} ${t(S.T.crewPerCell)} × ${num(w.crewReachable ?? 0)}` : t(S.T.crewPerFront);
  const opts = base
    ? [1, 2, 3, 4].map((k) => ({ crews: base * k * (w.crewReachable ?? 0), label: `${num(base * k)} ${t(S.T.crewPerCell)}` }))
    : [1, 2, 3, 4].map((k) => ({ crews: w.crewDefault * k, label: num(w.crewDefault * k) }));
  const unique = [...new Map(opts.map((o) => [o.crews, o])).values()].filter((o) => o.crews > 0 && o.crews <= w.crewMax);
  return `<div class="muted">${t(S.T.crews)}${colon(v.lang)}${num(w.crew)} / ${num(crewPool(v.x.state, v.slice.params))} · ${scale}${w.crewPending ? ` · ${t(S.T.queue)}` : ''}</div>
    <div class="opts">${unique.map((o) => `<button data-act="orderCrews" data-id="${w.id}" data-crews="${o.crews}"
      class="${w.crew === o.crews ? 'sel' : ''}" ${off(v) || w.cancelling ? 'disabled' : ''}>${o.label}</button>`).join('')}</div>`;
}

/** An order's cells one by one; more than six fold under a count by stage. */
function cellList(v: View, w: WorkRow): string {
  const t = tx(v.lang), cells = w.cells ?? [], all = cells.map((c) => `<span title="${c.x},${c.y}">${c.x},${c.y} ${t(c.stage)}</span>`).join(' · ');
  if (cells.length <= 6) return `<div class="cells">${all}</div>`;
  const stages = new Map<string, number>();
  for (const c of cells) stages.set(t(c.stage), (stages.get(t(c.stage)) ?? 0) + 1);
  return `<details class="cells" data-key="cells-${w.id}"><summary>${num(cells.length)} ${t(S.T.cells)} · ${[...stages].map(([k, n]) => `${k} ${num(n)}`).join(' · ')}</summary>${all}</details>`;
}

function drawerBuilding(v: View): string {
  const t = tx(v.lang), { x, slice } = v;
  const teamLock = gateLock(x.state, slice, 'team.contract');
  const feedback = liveFeedback(x);
  const workRows = worksView(x.state, slice, x.queue);
  const autoC = effectiveAutoCrews(x);
  const canBoost = workRows.some((w) => w.boost !== undefined);
  const crewAutoBox = `<div class="auto-box"><div class="auto-head">
      <label class="auto-toggle"><input type="checkbox" data-ui="autoCrews" ${autoC ? 'checked' : ''} ${off(v)}> ${t(S.T.autoCrewsToggle)}</label>
    </div><div class="hint">${t(S.T.autoCrewsHint)}</div>
    ${canBoost ? `<div class="opts"><button data-act="boostAllCrews" ${off(v)}>${t(S.T.boostAllCrews)}</button></div>` : ''}</div>`;
  const works = workRows.map((w) => `<div class="card"><b>#${w.id}</b> ${t(w.kind)} · ${t(w.where)}
      ${w.priority === 'high' ? `<span class="tag">${t(S.T.highPriority)}</span>` : ''}
      ${feedback.has(w.id) ? connections([feedback.get(w.id)!], v.lang) : ''}
      <div class="muted">${t(w.stage)}${w.waiting ? ` · ${t(w.waiting)}` : ''}${w.cancelling ? ` · ${t(S.T.cancelPending)}` : ''} · ${w.estate !== undefined ? `${t(S.ESTATE.paidBy)} ${yuan(w.estate)}` : `${yuan(w.spent)} / ${yuan(w.budget)} · ${t(S.T.remaining)} ${yuan(w.budget - w.spent)}`}</div>
      ${w.compensation ? `<div class="line">${t(S.T.compensation)}${colon(v.lang)}${yuan(w.compensation)}</div>` : ''}
      ${w.byClass ? `<div class="line">${t(S.T.landCover)}${colon(v.lang)}${Object.entries(w.byClass).map(([k, n]) => `${t(S.LAND_COVER[k] ?? { zh: k, en: k })} ${num(n!)}`).join(' · ')}</div>` : ''}
      ${bar(w.total ? w.done / w.total : 0)}
      ${crewControls(v, w)}
      ${w.cells ? cellList(v, w) : ''}
      ${w.gap ? `<button data-act="showGap" data-x="${w.gap.x}" data-y="${w.gap.y}" ${off(v)}>${t(S.T.showGap)}</button>` : ''}
      <button data-act="pauseOrder" data-id="${w.id}" data-paused="${w.paused ? '0' : '1'}" ${off(v) || w.cancelling ? 'disabled' : ''}>${t(w.paused ? S.T.resume : S.T.pause)}</button>
      <button data-act="cancelOrder" data-id="${w.id}" ${off(v) || w.cancelling ? 'disabled' : ''}>${t(w.cancelling ? S.T.cancelPending : S.T.cancel)}</button></div>`).join('') || `<div class="muted">${t(S.T.none)}</div>`;
  const crewHint = `<div class="muted">${t(S.T.crewHint)}</div>`;
  const projects = projectsView(x.state, slice).map((p) => `<div class="card"><b>#${p.id}</b> ${t(p.name)} · ${t(p.where)}
      <div class="muted">${t(p.stage)}${p.waiting ? ` · ${t(p.waiting)}` : ''} · ${yuan(p.spent)} / ${yuan(p.budget)}</div>${bar(p.progress)}
      <button data-act="cancel" data-id="${p.id}" ${off(v)}>${t(S.T.cancel)}</button></div>`).join('');
  return `<h2>${t(S.T.worksQueue)}</h2>${crewAutoBox}${crewHint}${works}
    ${projects ? `<h2>${t(S.T.projectsList)}</h2>${projects}` : ''}
    <h2>${t(S.T.teams)}</h2>${teamsView(x.state, slice).map((m) => `<div class="q"><span>${t(m.name)} <span class="muted">${num(m.crew)} · ${yuan(m.costPerMonth)}/${t(S.T.month)}</span></span>
      ${m.live ? `<span class="muted">${t(S.T.live)}</span>` : teamLock ? lockedButton(teamLock, v.lang, t(S.T.contract))   // R9 (§11.2)
        : `<button data-act="team" data-id="${esc(m.id)}" ${off(v)}>${t(S.T.contract)}</button>`}</div>`).join('')}`;
}

/** R11.1: the prologue readiness details, opened from the lower-right strip. */
function drawerReadiness(v: View): string {
  const { x, slice } = v, t = tx(v.lang), r = readinessView(x.state, slice, x.lastTurnStart);
  const parts: [string, number][] = [['roads', r.roads], ['land', r.servicedLand], ['power', r.waterPower]];
  const labels: Record<string, L> = { roads: S.T.readyRoads, land: S.T.readyLand, power: S.T.readyWaterPower };
  const deltaKey = { roads: 'roads', land: 'servicedLand', power: 'waterPower' } as const;
  const partDelta = (k: string) => r.delta?.[deltaKey[k as keyof typeof deltaKey]];
  const weakest = r.weakest === 'servicedLand' ? 'land' : r.weakest === 'waterPower' ? 'power' : 'roads';
  const target = `${t(S.T.readinessTarget)}${colon(v.lang)}${pct(r.targetBar)} · ${r.targetCards} ${t(S.T.readinessCards)}`;
  return `<div class="readihead"><span class="readipct">${pct(r.bar)}</span><span class="muted">· ${t(S.T.readinessForecast)} ${r.forecast}</span></div>
    <div class="bar readibar"><i style="width:${Math.round(100 * Math.max(0, Math.min(1, r.bar)))}%"></i><b class="mark" style="left:${Math.round(100 * r.targetBar)}%"></b></div>
    <div class="readitarget">${target}</div>
    <div class="readiparts">${parts.map(([k, n]) => { const d = partDelta(k); return `<div class="${k === weakest ? 'weak' : ''}"><span>${t(labels[k]!)}</span>${bar(n)}<b>${pct(n)}</b>${d === undefined || Math.abs(d) < 0.0005 ? '' : `<span class="${d > 0 ? 'up' : 'down'}">${d > 0 ? '+' : '-'}${(100 * Math.abs(d)).toFixed(1)} ${t(S.T.points)}</span>`}</div>`; }).join('')}</div>
    <div class="muted">${t(S.T.weakestPart)}${colon(v.lang)}${t(labels[weakest]!)}${r.newFirms ? ` · ${num(r.newFirms)} ${t(S.T.newFirms)}` : ''}</div>
    ${(() => { const note = readinessNote(x.state, slice, x.lastTurnStart); return note ? `<div class="hint">${t(note)}</div>` : ''; })()}
    <div class="hint">${t(S.T.readinessExplainer)}</div>`;
}

function drawerBudget(v: View): string {
  const t = tx(v.lang), tr = row(v.lang), s = v.x.state;
  const l = ledgerView(s, v.slice);
  const h = s.history, end = h.months.at(-1);
  const flows = end === undefined ? undefined : fiscalFlows(s, end - 11, end);
  const total = (xs: number[]) => xs.slice(-12).reduce((n, x) => n + x, 0);
  const m = commitments(s, v.slice, queuedBudget(v.x));
  const ft = fiscalTestView(s, v.slice), cv = creditView(s, v.slice);
  const queuedCredit = v.x.queue.reduce((n, a) => n + (a.type === 'draw_credit' ? a.amount : 0), 0);
  const creditRoom = Math.max(0, (cv?.room ?? 0) - queuedCredit);
  const creditStep = creditRoom >= 1e5 ? 1e4 : Math.max(1000, Math.floor(creditRoom / 10));
  const creditVal = creditRoom > 0 ? Math.min(creditRoom, Math.max(Math.min(creditStep, creditRoom), v.ui.creditDrawAmt ?? creditRoom)) : 0;
  const creditQuicks = creditRoom > 0 ? [...new Set([
    Math.floor(creditRoom / 4 / 1e4) * 1e4,
    Math.floor(creditRoom / 2 / 1e4) * 1e4,
    creditRoom,
  ])].filter((n) => n > 0) : [];
  // R22 (§5.6): repay early, all that is owed and affordable or a part, from the money not yet queued
  const owed = totalOwed(s), repaying = v.x.queue.reduce((n, a) => n + (a.type === 'repay_loans' ? a.amount : 0), 0);
  const most = Math.floor(Math.min(owed - repaying, m.projected));
  const repayStep = most >= 1e5 ? 1e4 : Math.max(1000, Math.floor(most / 10));
  const repayVal = most > 0 ? Math.min(most, Math.max(Math.min(repayStep, most), v.ui.repayAmt ?? most)) : 0;
  const repayQuicks = most > 0 ? [...new Set([
    Math.floor(most / 4 / 1e4) * 1e4,
    Math.floor(most / 2 / 1e4) * 1e4,
    most,
  ])].filter((n) => n > 0) : [];
  const autoRep = effectiveAutoRepay(v.x);
  const bufferYuan = Math.round(l.recurring.due * autoRep.reserveMonths);
  const autoRepayBox = `<div class="auto-box"><div class="auto-head">
      <label class="auto-toggle"><input type="checkbox" data-ui="autoRepay" ${autoRep.enabled ? 'checked' : ''} ${off(v)}> ${t(S.T.autoRepayToggle)}</label>
    </div>
    <div class="slider-row"><span>${t(S.T.autoRepayBuffer)}</span>
      <input type="range" data-ui="autoRepayMonths" min="3" max="24" step="1" value="${autoRep.reserveMonths}" ${off(v)}>
      <span class="slider-val" data-live="autoRepayMonths">${num(autoRep.reserveMonths)} · ≈ ${compactAxis(bufferYuan, v.lang, true)}</span></div>
    <div class="hint">${t(S.T.autoRepayHint)}</div></div>`;
  const repay = owed > 0 ? `<table>${tr(S.T.outstanding, yuan(owed))}</table>
    ${most > 0 ? `<div class="slider-row">
        <input type="range" data-ui="repayAmt" min="${Math.min(repayStep, most)}" max="${most}" step="${repayStep}" value="${repayVal}" ${off(v)}>
        <span class="slider-val" data-live="repayAmt">${yuan(repayVal)}</span></div>
      <div class="opts"><button data-act="repayLoan" data-amount="${repayVal}" ${off(v)}>${t(S.T.repayLoan)} ${yuan(repayVal)}</button>
        ${repayQuicks.map((n) => `<button class="quiet" data-act="repayLoan" data-amount="${n}" ${off(v)}>${n === most ? t(S.T.quickMax) : `${Math.round((100 * n) / most)}%`}</button>`).join('')}</div>` : ''}
    ${repaying > 0 ? `<div class="hint up" role="status">${t(S.T.repayQueued)}${colon(v.lang)}${yuan(repaying)}</div>` : ''}
    <div class="hint">${t(S.T.repayHint)}</div>` : '';
  // R13 B3/B4: the grant-free fiscal test and the credit line are visible during play, not only at the verdict
  const credit = !cv ? `<div class="muted">${t(S.T.unlockLater)}</div>` : `
    <table>${tr(S.T.creditRoom, yuan(cv.room))}${tr(S.T.rate, pct(cv.rate))}${tr(S.T.grace, num(cv.grace))}${tr(S.T.term, num(cv.term))}
      ${tr(S.T.creditBankShareMax, pct(cv.shareMax))}${tr(S.T.creditCeiling, `×${num(cv.ceiling)}`)}
      ${cv.open ? '' : tr(S.T.creditLine, `${t(S.T.opensAt)} ${formatYM(cv.from)}`)}</table>
    ${cv.locked ? lockedButton(cv.locked, v.lang, t(S.T.drawCredit)) + lockNote([cv.locked], v.lang)
      : creditRoom > 0 ? `<div class="slider-row">
          <input type="range" data-ui="creditDrawAmt" min="${Math.min(creditStep, creditRoom)}" max="${creditRoom}" step="${creditStep}" value="${creditVal}" ${off(v)}>
          <span class="slider-val" data-live="creditDrawAmt">${yuan(creditVal)}</span></div>
        <div class="opts"><button data-act="drawCredit" data-amount="${creditVal}" ${off(v)}>${t(S.T.drawCredit)} ${yuan(creditVal)}</button>
          ${creditQuicks.map((n) => `<button class="quiet" data-act="drawCredit" data-amount="${n}" ${off(v)}>${n === creditRoom ? t(S.T.quickMax) : `${Math.round((100 * n) / creditRoom)}%`}</button>`).join('')}</div>`
      : `<div class="muted">${t(S.T.creditNoRoom)}</div>`}
    ${queuedCredit > 0 ? `<div class="hint up" role="status">${t(S.T.creditQueued)}${colon(v.lang)}${yuan(queuedCredit)}</div>` : ''}
    <div class="hint">${t(S.T.creditHint)}</div>`;
  const totalSpendSeries = s.history.obligationsDue.map((d, i) => d + (s.history.projectSpend[i] ?? 0));
  const revSpendChart = trendChart([
    { label: S.T.revenue, values: s.history.revenue, color: '#3b7349', fill: true },
    { label: S.T.chartTotalSpend, values: totalSpendSeries, color: '#a8392b', dashed: true },
  ], v.lang, { title: S.T.chartRevenueSpend, money: true, months: s.history.months });
  const resDebtChart = trendChart([
    { label: S.T.reserve, values: s.history.reserve, color: '#2f6585', fill: true },
    { label: S.T.debt, values: s.history.debtOutstanding, color: '#9c5628', dashed: true },
  ], v.lang, { title: S.T.chartReserveDebt, money: true, months: s.history.months });
  const OB_COLORS = ['#6d5d4b', '#3c6e9c', '#b97c2e', '#5d7f5a', '#a8392b', '#7b5d8c', '#8c7a6b', '#c25740'];
  const obBar = stackedBar(l.obligations.map((o, i) => ({
    label: o.label, value: o.value, color: OB_COLORS[i % OB_COLORS.length]!,
  })), v.lang, { title: S.T.obligations, money: true });
  const fiscalTestBody = `<h2>${t(S.T.fiscalExGrant)}</h2><table>${tr(S.T.revenueLastMonth, yuan(ft.revenue))}${tr(S.T.grantOfRevenue, yuan(ft.grant))}
      ${tr(S.T.due, yuan(ft.due))}${tr(S.T.balanceExGrant, yuan(ft.exGrant))}</table>
    <h2>${t(S.T.grantSchedule)}</h2><table>${tr(S.T.grantFactor, pct(ft.grantFactor))}${tr(S.T.grantMonthly, yuan(ft.grantBase * ft.grantFactor))}
      ${ft.scheduled.map((e) => tr({ zh: e.at, en: e.at }, `×${e.factor}`)).join('')}</table>`;
  const committedBody = `<table>${tr(S.T.unspent, yuan(m.live))}${tr(S.T.queuedThisTurn, yuan(m.queued))}${tr(S.T.oneOffDue, yuan(m.oneOff))}
      ${tr(S.T.committed, yuan(m.committed))}${tr(S.T.afterCommitments, yuan(m.projected))}</table>`;
  const obligationsTable = `<table>${l.obligations.map((o) => tr(o.label, yuan(o.value))).join('')}</table>`;
  return `<div class="muted">${t(l.regime)}</div>
    <h2>${t(S.T.recurring)}</h2><table>${tr(S.T.revenue, yuan(l.recurring.revenue))}${tr(S.T.due, yuan(l.recurring.due))}
      ${tr(S.T.available, yuan(l.recurring.available))}${tr(S.T.perYear, yuan(l.recurring.perYear))}</table>
    ${revSpendChart}${resDebtChart}
    ${flows ? ledger('flows-12m', t(S.T.flows12mTitle), `<table>
      ${tr(S.T.flowsRevLessBills, yuan(total(h.revenue) - total(h.obligationsDue) + flows.arrearsDue))}
      ${tr(S.T.flowsProjGeneral, yuan(flows.projects.general))}
      ${tr(S.T.flowsProjLand, yuan(flows.projects.land))}
      ${tr(S.T.flowsProjDebt, yuan(flows.projects.debt))}
      ${tr(S.T.flowsPrincipalDue, yuan(flows.principalDue))}
      ${tr(S.T.flowsInterestDue, yuan(flows.interestDue))}
      ${tr(S.T.flowsPrepaid, yuan(flows.prepaid))}
      ${tr(S.T.flowsShortBorrow, yuan(flows.shortBorrowing))}
    </table>`) : ''}
    ${ledger('fiscal-test', t(S.T.fiscalTestLedger), fiscalTestBody)}
    <h2>${t(S.T.projectsView)}</h2><table>${tr(S.T.funds, yuan(l.projects.funds))}${tr(S.T.unspent, yuan(l.projects.unspent))}
      ${tr(S.T.available, yuan(l.projects.available))}${s.landSales?.length ? tr(S.SALE.total, yuan(s.landSales.reduce((n, q) => n + (q.status === 'sold' ? q.yuan : 0), 0))) : ''}${tr(S.T.borrowing, yuan(l.borrowing))}${tr(S.T.forex, `$${num(l.forexUsd)}`)}</table>
    ${landBuyers(v)}
    ${ledger('committed', t(S.T.committedLedger), committedBody)}
    <h2>${t(S.T.creditLine)}</h2>${credit}
    ${obBar}
    ${ledger('obligations', t(S.T.obligationsLedger), obligationsTable)}
    <h2>${t(S.T.loans)}</h2><table>${tr(S.T.debtService, yuan(ft.next12))}</table>${repay}${autoRepayBox}
    ${(() => {
      const settled = l.settledLoans ? `<div class="muted">${t(S.T.loansSettled)}${colon(v.lang)}${num(l.settledLoans)}</div>` : '';
      if (!l.loans.length) return `<div class="muted">${t(S.T.noLoans)}</div>${settled}`;
      const items = l.loans.map((n) => `<div>#${n.id} ${t(n.kind)} · ${t(S.T.outstanding)} ${yuan(n.outstanding)}
      <div class="muted">${n.next.map((e) => `${e.at}: ${yuan(e.principal)} + ${yuan(e.interest)}`).join(' · ')}</div></div>`).join('');
      return l.loans.length > 5
        ? `<details data-key="loans"><summary>${num(l.loans.length)} ${t(S.T.loansCount)} · ${t(S.T.loansShowAll)}</summary>${items}</details>${settled}`
        : items + settled;
    })()}`;
}

/** needs-and-mood §16: last month's moves between areas, and who left the city, here and in the whole city. */
function movesBlock(v: View): string {
  const t = tx(v.lang), all = v.x.state.housing, here = all.filter((m) => m.area === v.ui.area);
  const line = (label: L, of: (m: HousingMarket) => number) => `<tr><td>${t(label)}</td>${[here, all].map((ms) =>
    `<td class="n">${num(ms.reduce((n, m) => n + of(m), 0))}</td>`).join('')}</tr>`;
  return `<h2>${t(S.T.movesTitle)}</h2><table class="multi"><tr><td></td><td class="n">${t(S.T.movesHere)}</td><td class="n">${t(S.T.movesCity)}</td></tr>
    ${line(S.T.movedIn, (m) => m.movedIn ?? 0)}${line(S.T.movedOut, (m) => m.movedOut ?? 0)}
    ${line(S.T.leftNoRoom, (m) => m.leftNoRoom ?? 0)}${line(S.T.leftNoWork, (m) => m.leftNoWork ?? 0)}${
      v.slice.params.feedback ? line(S.T.leftUnhappy, (m) => m.leftUnhappy ?? 0) : ''}${
      v.slice.params.feedback?.services ? line(S.T.leftServices, (m) => m.leftServices ?? 0) : ''}</table>
    <div class="muted">${t(S.T.movesHint)}</div>`;
}

/** traffic-and-logistics §5: how long the area's people and the whole city's take to work, and how they get there. */
function commuteBlock(v: View): string {
  const t = tx(v.lang), all = v.x.state.traffic?.commute;
  if (!all) return '';
  const cols = [all.filter((c) => c.area === v.ui.area), all].map((rows) => ({ rows, n: rows.reduce((n, c) => n + c.workers, 0) }));
  const line = (label: L, of: (c: CommuteRow) => number, show: (n: number, workers: number) => string) => `<tr><td>${t(label)}</td>${cols.map(({ rows, n }) =>
    `<td class="n">${n > 0 ? show(rows.reduce((m, c) => m + of(c), 0), n) : ''}</td>`).join('')}</tr>`;
  const share = (n: number, workers: number) => pct(n / workers);
  return `<h2>${t(S.T.commuteTitle)}</h2><table class="multi"><tr><td></td><td class="n">${t(S.T.movesHere)}</td><td class="n">${t(S.T.movesCity)}</td></tr>
    ${line(S.T.commuteMinutes, (c) => c.minutes * c.workers, (n, w) => num(n / w))}${line(S.T.commuteWalk, (c) => c.by.walk, share)}${line(S.T.commuteBike, (c) => c.by.bike, share)}
    ${line(S.T.commuteRide, (c) => c.by.ride, share)}${all.some((c) => c.by.bus !== undefined) ? line(S.T.commuteBus, (c) => c.by.bus ?? 0, share) : ''}${all.some((c) => c.cutOff > 0) ? line(S.T.commuteCut, (c) => c.cutOff, (n) => num(n)) : ''}</table>${jamBlock(v)}`;
}

/** traffic-and-logistics §8: what jams cost, here and in the city. */
function jamBlock(v: View): string {
  const t = tx(v.lang), here = jamView(v.x.state, v.slice, v.ui.area), city = jamView(v.x.state, v.slice);
  if (!here || !city) return '';
  const line = (label: L, of: (j: NonNullable<ReturnType<typeof jamView>>) => string) => `<tr><td>${t(label)}</td><td class="n">${of(here)}</td><td class="n">${of(city)}</td></tr>`;
  return `<h2>${t(S.T.jamTitle)}</h2><table class="multi"><tr><td></td><td class="n">${t(S.T.movesHere)}</td><td class="n">${t(S.T.movesCity)}</td></tr>
    ${line(S.T.jamLate, (j) => j.minutes.toFixed(1))}${line(S.T.jamOutput, (j) => pct(j.output))}${line(S.T.jamGoods, (j) => pct(j.goods))}</table><div class="muted">${t(S.T.jamHint)}</div>`;
}

/** needs-and-mood §17: what people's spending, prospects and mood do to the city this month. */
function effectsBlock(v: View): string {
  const t = tx(v.lang), tr = row(v.lang), s = v.x.state, p = v.slice.params;
  const jobs = [...inducedServiceJobs(s, p).values()].reduce((a, b) => a + b, 0);
  const works = s.labour.jobs.filter((r) => r.sector === 'factory' && r.filled > 0), hands = works.reduce((n, r) => n + r.filled, 0);
  const lost = hands > 0 ? works.reduce((n, r) => n + r.filled * factoryLoss(s, p, r.area), 0) / hands : 0;
  return `<h2>${t(S.T.effectsTitle)}</h2><table>${tr(S.T.spendingJobs, num(jobs))}${tr(S.T.newcomerGain, `+${pct(newcomerGain(s, p, 'migrant_factory'))}`)}
    ${tr(S.T.moodLoss, `${lost > 0 ? '−' : ''}${pct(lost)}`)}</table><div class="muted">${t(S.T.effectsHint)}</div>`;
}

/** bureaus.md §4: what the district goes without, a button that finds a place and orders one, and the bureaus' switches. */
function servicesBlock(v: View): string {
  const t = tx(v.lang), { x } = v, area = v.ui.area!, p = v.slice.params, rows = serviceRows(x, area), W = cityWorks(x.state, v.slice);
  if (!rows.length || !W || !p.bureaus) return '';
  const lock = gateLock(x.state, v.slice, 'structure.facility'), zh = v.lang === 'zh', gap = zh ? '' : ' ';
  const body = rows.map((r) => `<tr><td>${t(S.FACILITY[r.facility]!)}</td><td class="n">${r.short >= 1 ? `<span class="${r.worthOne ? 'down' : 'muted'}">${num(r.short)}${gap}${t(S.BUREAU_SHORT[r.bureau]!)}</span>` : t(S.T.servicesFine)}${
    r.coming ? ` · ${num(r.coming)}${gap}${t(S.T.servicesComing)}` : ''}${r.short >= 1 && !r.worthOne ? ` · ${t(S.T.servicesNear)}` : ''}</td></tr>`).join('');
  const button = (r: (typeof rows)[number]) => {
    const site = siteFor(x, r.bureau, area), f = W.facilities[r.facility]!, name = zh ? t(S.FACILITY[r.facility]!) : t(S.FACILITY[r.facility]!).toLowerCase();
    if (!site) return `<div class="muted">${t(S.FACILITY[r.facility]!)}${colon(v.lang)}${t(S.T.noSite)}</div>`;
    const grows = growthAt(x, site.cell[1] * x.state.grid.width + site.cell[0]) !== undefined;
    return `<button data-act="buildHere" data-bureau="${r.bureau}" data-area="${area}" ${off(v)}>${t(grows ? S.T.enlargeHere : S.T.buildHere)}${gap}${name} · ${yuan(f.yuan * (grows ? f.grow!.cost : 1))}</button>`;
  };
  const buttons = lock ? `<div class="muted">${t(lock)}</div>` : rows.filter((r) => r.worthOne).map(button).join('');
  const b = effectiveBureaus(x), f = staffingView(x), F = S.STAFFING;
  const staffing = !p.needs?.staffing ? '' : `<div class="auto-box"><div class="auto-head"><b>${t(F.title)}</b></div>
      <div class="slider-row"><span>${t(F.share)}</span>
        <input type="range" data-ui="staffing" min="${MIN_STAFFING * 100}" max="${MAX_STAFFING * 100}" step="5" value="${Math.round(f.share * 100)}" aria-label="${esc(t(F.title))}" ${off(v)}>
        <span class="slider-val" data-live="staffing">${Math.round(f.share * 100)}%</span></div>
      <div>${t(F.serves)}${colon(v.lang)}<b>${Math.round(f.serves * 100)}%</b> · ${t(F.pay)}${colon(v.lang)}<b>${yuan(f.pay)}</b>${f.change ? ` · <b>${t(f.change < 0 ? F.saves : F.costs)} ${yuan(Math.abs(f.change))}</b>` : ''}</div>
      <div class="hint">${t(F.hint)}</div></div>`;
  const got = servicesMet(x.state, p), met = !p.feedback?.services ? '' : `<div>${t(S.T.servicesMet)}${colon(v.lang)}<b class="${got < 0.9 ? 'down' : ''}">${Math.round(got * 100)}%</b></div><div class="hint">${t(S.T.servicesMetHint)}</div>`;
  return `<h2 id="services">${t(S.T.servicesTitle)}</h2><table class="multi">${body}</table>${met}${buttons ? `<div class="opts">${buttons}</div>` : ''}${staffing}
    <div class="auto-box"><div class="auto-head"><b>${t(S.T.bureausTitle)}</b></div>
      ${rows.map((r) => `<label class="auto-toggle"><input type="checkbox" data-ui="bureau" data-bureau="${r.bureau}" ${b.on.includes(r.bureau) ? 'checked' : ''} ${off(v)}> ${t(S.BUREAU[r.bureau]!)}${zh ? '：' : ': '}${t(S.FACILITY[r.facility]!)}</label>`).join('')}
      <div class="slider-row"><span>${t(S.T.bureausReserve)}</span>
        <input type="range" data-ui="bureauReserve" min="0" max="${MAX_BUREAU_RESERVE}" step="1" value="${b.reserveMonths}" ${off(v)}>
        <span class="slider-val" data-live="bureauReserve">${num(b.reserveMonths)}</span></div>
      <div>${t(S.T.bureausKept)}${colon(v.lang)}<b>${yuan(b.reserveMonths * (x.state.history.obligationsDue.at(-1) ?? 0))}</b> · ${t(S.T.bureausNow)}${colon(v.lang)}<b>${yuan(bureauBudget(x))}</b></div>
      <div class="hint">${t(S.T.bureausHint).replace('{share}', `${Math.round(p.bureaus.income_share * 100)}%`)}</div></div>`;
}

function drawerPopulation(v: View): string {
  const t = tx(v.lang), tr = row(v.lang), s = v.x.state;
  const a = areaView(s, v.ui.area);
  const pickArea = `<select data-ui="area">${s.areas.filter((q) => q.access === 'playable').map((q) =>
    `<option value="${q.id}" ${q.id === v.ui.area ? 'selected' : ''}>${t(areaName(s, q.id))}</option>`).join('')}</select>`;
  if (!a) return pickArea;
  const h = a.housing, stages = areaLifeStages(s, v.slice.params, v.ui.area), flats = flatBeds(s, v.ui.area ?? 0, v.slice.params);
  const living = v.slice.params.living ? livingView(v.x.state, v.ui.area ?? 0) : undefined;
  const moods = v.slice.params.needs ? moodView(s, v.slice, v.ui.area) : undefined;
  const popChart = trendChart([
    { label: S.T.chartRegistered, values: s.history.registered, color: '#3b7349', fill: true },
    { label: S.T.chartMigrants, values: s.history.migrants, color: '#b97c2e', dashed: true },
  ], v.lang, { title: S.T.chartPopTrend, months: s.history.months });
  const commuteRows = s.traffic?.commute;
  const commuteModeBar = commuteRows ? (() => {
    const hereRows = commuteRows.filter((c) => c.area === v.ui.area);
    const sumBy = (k: 'walk' | 'bike' | 'ride' | 'bus') => hereRows.reduce((n, c) => n + (c.by[k] ?? 0), 0);
    return stackedBar([
      { label: S.T.commuteWalk, value: sumBy('walk'), color: '#5d7f5a' },
      { label: S.T.commuteBike, value: sumBy('bike'), color: '#3c6e9c' },
      { label: S.T.commuteRide, value: sumBy('ride'), color: '#b97c2e' },
      { label: S.T.commuteBus, value: sumBy('bus'), color: '#8f3f36' },
    ], v.lang, { title: S.T.chartCommuteMode, showPct: true });
  })() : '';
  const lifeStagesBody = `<table>${tr(S.T.adults, num(stages.adults))}${tr(S.T.pupils, num(stages.pupils))}
      ${tr(S.T.smallChildren, num(stages.smallChildren))}</table><div class="muted">${t(S.T.childrenHint)}</div>`;
  const facilitiesBody = `<table>${tr(S.T.schoolPlaces, num(a.facilities.schoolPlaces))}${tr(S.T.clinicVisits, num(a.facilities.clinicVisits))}
      ${tr(S.T.leisurePlaces, num(a.facilities.leisurePlaces))}${tr(S.T.culturePlaces, num(a.facilities.culturePlaces))}
      ${tr(S.T.policePosts, num(a.facilities.policePosts))}${tr(S.T.illegalShare, pct(a.illegalFloorShare))}</table>`;
  const commuteHtml = commuteBlock(v);
  return `${pickArea}${servicesBlock(v)}${popChart}
    <h2>${t(S.T.pops)}</h2><table class="multi"><tr><td></td><td class="n">${t(S.T.size)}</td><td class="n">${t(S.T.present)}</td></tr>
      ${a.pops.map((p) => `<tr><td>${t(p.label)}</td><td class="n">${num(p.size)}</td><td class="n">${num(p.present)}</td></tr>`).join('')}</table>
    ${living ? `<h2>${t(S.T.livingTitle)}</h2>${living.length ? `<table class="multi"><tr><td></td><td class="n">${t(S.T.livingNow)}</td><td class="n">${t(S.T.livingExpects)}</td></tr>${living.map((m) =>
      `<tr><td>${t(m.label)}</td><td class="n">${t(m.word)} ${m.level.toFixed(1)}</td><td class="n">${m.expects.toFixed(1)}</td></tr>`).join('')}</table>
      <details data-key="budgets"><summary>${t(S.T.budgetTitle)}</summary>${living.map((m) => `<table><tr><td colspan="2"><b>${t(m.label)}</b></td></tr>${
        m.month.map((x) => tr(x.label, yuan(x.perHead))).join('')}</table>`).join('')}</details>
      <div class="muted">${t(S.T.livingHint)}</div>` : `<div class="muted">${t(S.T.notJudged)}</div>`}` : ''}
    <h2>${t(S.T.needsTitle)}</h2>${moods ? `<table class="multi">${[moods.city, ...moods.groups].map((m) =>
      `<tr><td>${t(m.label)}</td><td class="n">${t(m.word)} ${pct(m.mood)}</td><td class="n">${m.worst ? t(m.worst) : ''}</td></tr>`).join('')}</table>
      <div class="muted">${t(S.T.needsHint)}</div>` : `<div class="muted">${t(S.T.notJudged)}</div>`}
    ${h ? `<h2>${t(S.T.beds)}</h2><table>${tr(S.T.localBeds, `${num(h.occupants.local)} / ${num(h.beds.local)}`)}
      ${tr(S.T.rentalBeds, `${num(h.occupants.rental)} / ${num(h.beds.rental)}`)}${tr(S.T.flats, `${num(flats.people)} / ${num(flats.beds)}`)}
      ${tr(S.T.familiesWaiting, num(s.housing.find((q) => q.area === v.ui.area)?.waiting ?? 0))}
      ${tr(S.T.organisationPosts, num(s.labour.organisations?.posts.find((q) => q.area === v.ui.area)?.posts ?? 0))}${tr(S.T.organisationsWaiting, num(s.labour.organisations?.waiting ?? 0))}${tr(S.T.crowding, h.crowding.toFixed(2))}${tr(S.T.rent, yuan(h.rent))}
      ${tr(S.T.turnedAway, num(s.housing.find((q) => q.area === v.ui.area)?.turnedAway ?? 0))}</table>` : ''}
    ${commuteModeBar}
    ${ledger('life-stages', t(S.T.lifeStagesLedger), lifeStagesBody)}
    ${commuteHtml ? ledger('commute-detail', t(S.T.commuteLedger), commuteHtml) : ''}
    ${v.slice.params.housing.rehousing ? ledger('moves', t(S.T.movesLedger), movesBlock(v)) : ''}
    ${v.slice.params.feedback ? ledger('effects', t(S.T.effectsLedger), effectsBlock(v)) : ''}
    ${ledger('facilities', t(S.T.facilitiesLedger), facilitiesBody)}${villageBlock(v)}`;
}

/** R22 (§5.8): what the last failed review is costing now, and the last warning. */
function reviewCost(v: View): string {
  const t = tx(v.lang), { x, slice } = v, trust = trustView(x.state, slice);
  const cuts = (x.state.events.modifiers ?? []).filter((m) => m.source === REVIEW_CARD && modifierLive(x.state, m));
  if (!cuts.length) return '';
  return `<div class="review-cost">${cuts.map((m) => `${t(S.MODIFIER_TARGET[m.target]!)} ×${m.factor}`).join(' · ')} → ${formatYM(Math.max(...cuts.map((m) => m.until)))}
    · ${t(S.T.provinceTrust)} ${num(trust.trust)} / 100</div>`;
}

/** village-choice §4: leave the picked area's village alone, improve it, clear it, or rehouse its tenants first. */
function villageBlock(v: View): string {
  const t = tx(v.lang), tr = row(v.lang), area = v.ui.area!, u = villageView(v.x.state, v.slice, area), x = u.live;
  const queued = v.x.queue.some((a) => a.type === 'commit_project' && a.area === area && (VILLAGE_CHOICES as readonly string[]).includes(a.template));
  const open = u.choices.filter((c) => c.enough), none = u.trial?.unplaced ?? 0;
  const effect = (c: (typeof open)[number]) => !c.clears ? t(S.T.villageImproveEffect)
    : !c.rehouse ? `${num(u.trial?.people ?? 0)}${t(S.T.villageClearEffect)}`
      : none > 0 ? `${t(S.T.villageRehouseWait)} ${num(none)}` : t(S.T.villageRehouseReady);
  const body = x ? `<div>${t(S.VILLAGE_CHOICE[x.template]!)} · ${num(x.m2 ?? 0)} m² · ${pct(x.workTotal ? x.workDone / x.workTotal : 0)}${x.waiting ? ` · ${t(S.WAITING[x.waiting]!)}` : ''}</div>
      ${x.waiting === 'rooms' ? `<div class="hint up" role="status">${t(S.T.villageNeedRooms)}${none > 0 ? ` ${t(S.T.villageRehouseWait)} ${num(none)}` : ''}</div>` : ''}`
    : queued ? `<div class="hint up" role="status">${t(S.T.upgradeQueued)}</div>`
      : open.length ? `<div class="muted">${t(S.T.villageLeave)}</div>${open.map((c) => `<div class="village-choice"><button data-act="villageProject" data-template="${c.id}" data-area="${area}" ${off(v)}>${
        t(S.VILLAGE_CHOICE[c.id]!)} · ${yuan(c.cost)}</button><div class="hint">${effect(c)}</div></div>`).join('')}`
        : `<div class="muted">${t(S.T.upgradeTooLittle)}</div>`;
  const done = u.last?.people !== undefined ? `<table>${tr(S.T.villageLostRoom, num(u.last.people))}${tr(S.T.villageMoved, num(u.last.moved ?? 0))}</table>` : '';
  return `<h2 id="village-choice">${t(S.T.villageTitle)}</h2><table>${tr(S.T.villageUncoded, `${num(u.all)} m²`)}${u.ban !== undefined ? tr(S.T.villageBan, formatYM(u.ban)) : ''}</table>${body}${done}
    <div class="hint">${t(S.T.villageHint)}</div>`;
}

function drawerEconomy(v: View): string {
  const t = tx(v.lang), tr = row(v.lang), s = v.x.state;
  const buyLock = gateLock(s, v.slice, 'power.buy');
  const bySector = new Map<string, { jobs: number; filled: number }>();
  for (const j of s.labour.jobs) { const r = bySector.get(j.sector) ?? { jobs: 0, filled: 0 }; bySector.set(j.sector, { jobs: r.jobs + j.jobs, filled: r.filled + j.filled }); }
  const posts = statePosts(s, v.slice.params);
  const statePostsBody = `<table>${tr(S.T.postsOfficials, num(posts.officials))}${tr(S.T.postsServices, num(posts.services))}${tr(S.T.postsOrganisations, num(posts.organisations))}${tr(S.T.postsOther, num(posts.other))}</table>
    <div class="hint">${t(S.T.statePostsHint)}</div>`;
  const exportsQ = s.history.exports.slice(-3).reduce((a, n) => a + n, 0);
  const exportsUsd = exportsQ / (v.slice.params.fiscal.forex.yuan_per_usd || 1);
  const areas = s.areas.filter((a) => a.access === 'playable').map((a) => areaView(s, a.id)!);
  const pw = powerView(s, v.slice);
  const maxImportKw = powerImportMaxKw(s, v.slice.params);
  const queuedBuyKw = v.x.queue.filter((a) => a.type === 'buy_power').reduce((n, a) => n + a.kw, 0);
  const remainingRoom = Math.max(0, pw.room - queuedBuyKw);
  const minBuy = Math.min(500, remainingRoom);
  const buyStep = remainingRoom <= 0 ? 0
    : remainingRoom <= 500 ? remainingRoom
      : Math.min(remainingRoom, Math.max(500, Math.round((v.ui.powerBuyKw ?? 500) / 500) * 500));
  const gapAfterQueue = Math.max(0, Math.ceil(pw.sited - (pw.local + pw.imported + pw.stations + pw.onOrder + queuedBuyKw)));
  const fillKw = gapAfterQueue > 0 && remainingRoom > 0
    ? Math.min(remainingRoom, remainingRoom < 500 ? remainingRoom : Math.ceil(gapAfterQueue / 500) * 500) : 0;
  const pi = v.slice.params.fiscal.power_import;
  const buyCostNote = buyStep > 0 ? ` · ${yuan(Math.round(buyStep * pi.yuan_per_kw_month * cityPrices(s)))}/${t(S.T.month)} · ${num(pi.lead_months)} ${t(S.BADGE.months!)}` : '';
  const autoP = effectiveAutoPower(v.x);
  // what the month end will find: this turn's own purchases are already on the line and on the bill
  const autoState = { ...s, policy: { ...s.policy, autoPower: autoP }, fiscal: { ...s.fiscal, nextId: { ...s.fiscal.nextId }, obligations: [...s.fiscal.obligations] } };
  if (queuedBuyKw > 0 && queuedBuyKw <= pw.room) buyPower(autoState, v.slice.params, { type: 'buy_power', kw: queuedBuyKw });
  const apq = autoPowerQuote(autoState, v.slice.params);
  // short of substations, not of power: an area's own plant and lines carry less than its factories need
  const undelivered = pw.areas.filter((a) => a.need > a.local + a.delivered).map((a) => a.id);
  const apStatus = apq.status === 'covered' ? (undelivered.length ? `<span class="down">${t(S.T.autoPowerUndelivered)}${undelivered.map((a) => t(areaName(s, a))).join(' · ')}</span>`
    : `<span class="up">${t(queuedBuyKw > 0 && pw.sited > pw.local + pw.imported + pw.stations + pw.onOrder ? S.T.autoPowerQueued : S.T.autoPowerCovered)}</span>`)
    : apq.status === 'buying' ? `<span class="up">${t(S.T.autoPowerBuying)} +${num(apq.buyKw)} kW</span>`
      : apq.status === 'at_cap' ? `<span class="down">${t(S.T.autoPowerAtCap)}</span>`
        : `<span class="down">${t(S.T.autoPowerBudgetCap)}</span>`;
  const sharePct = Math.round(autoP.maxBudgetShare * 100);
  const autoPowerBox = buyLock ? '' : `<div class="auto-box"><div class="auto-head">
      <label class="auto-toggle"><input type="checkbox" data-ui="autoPower" ${autoP.enabled ? 'checked' : ''} ${off(v)}> ${t(S.T.autoPowerToggle)}</label>
    </div>
    <div class="slider-row"><span>${t(S.T.autoPowerCap)}</span>
      <input type="range" data-ui="autoPowerShare" min="5" max="40" step="5" value="${sharePct}" ${off(v)}>
      <span class="slider-val" data-live="autoPowerShare">${sharePct}%${apq.budgetCapMonth > 0 ? ` · ≈ ${compactAxis(apq.budgetCapMonth, v.lang, true)}` : ''}</span></div>
    ${autoP.enabled ? `<div class="line">${apStatus}</div>` : ''}
    <div class="hint">${t(S.T.autoPowerHint)}</div></div>`;
  const gauge = powerGauge(pw, maxImportKw, v.lang, {
    local: S.T.powerLocal, imported: S.T.powerBought, stations: S.T.powerStations,
    onOrder: S.T.powerOnOrder, demand: S.T.powerSited, cap: S.T.powerLineCap,
  });
  // R13 B3: GDP by sector with the quarter's deltas, and the one-line cause of the movement
  const sectors = gdpSectorView(s), drivers = gdpDrivers(s, v.slice), comm = commercialView(s, v.slice);
  const sectorRows = sectors.map((r) => `<tr><td>${t(r.label)}${r.share !== undefined ? ` <span class="muted">${pct(r.share)}</span>` : ''}</td>
    <td class="n">${yuan(r.value)}</td><td class="n">${delta(r.delta, true)}</td></tr>`).join('');
  const gdpBar = stackedBar(sectors.filter((r) => r.share !== undefined).map((r, i) => ({
    label: r.label, value: r.value, color: ['#5d7f5a', '#3c6e9c', '#b97c2e'][i % 3]!,
  })), v.lang, { title: S.T.gdpBySector, showPct: true });
  const gdpChart = trendChart([
    { label: S.T.chartMonthlyGdp, values: s.history.gdp, color: '#3c6e9c', fill: true },
    { label: S.T.chartMonthlyExports, values: s.history.exports, color: '#3b7349', dashed: true },
  ], v.lang, { title: S.T.chartGdpExports, money: true, months: s.history.months });
  const powerDetailBody = `<table>${tr(S.T.powerLocal, num(pw.local))}${tr(S.T.powerBought, num(pw.imported))}
      ${tr(S.T.powerOnOrder, num(pw.onOrder))}${tr(S.T.powerStations, num(pw.stations))}${tr(S.T.powerSited, num(pw.sited))}${tr(S.T.powerSpare, num(pw.spare))}
      ${tr(S.T.powerUnmet, pw.unmet.length ? pw.unmet.map((a) => t(areaName(s, a))).join(' · ') : t(S.T.none))}</table>
    <h2>${t(S.T.powerByArea)}</h2><table class="multi"><tr><td></td><td class="n">${t(S.T.areaNeed)}</td><td class="n">${t(S.T.areaLocalPlant)}</td>
      <td class="n">${t(S.T.areaDelivered)}</td><td class="n">${t(S.T.areaSupplied)}</td></tr>
      ${pw.areas.map((a) => `<tr><td>${t(areaName(s, a.id))}</td><td class="n">${num(a.need)}</td><td class="n">${num(a.local)}</td>
        <td class="n">${num(a.delivered)}</td><td class="n">${pct(a.share)}</td></tr>`).join('')}</table>
    <h2>${t(S.T.stationsBuilding)}</h2>${pw.stationsBuilding.length ? pw.stationsBuilding.map((q) =>
      `<div>#${q.id} ${t(areaName(s, q.area))} · ${num(q.done)} / ${num(q.total)}${q.monthsLeft !== undefined ? ` · ${t(S.T.monthsLeft)} ${num(q.monthsLeft)}` : ''}</div>`).join('')
      : `<div class="muted">${t(S.T.none)}</div>`}
    <h2>${t(S.T.utilities)}</h2><table>${areas.map((a) => tr(a.name, `${num(a.utilities.powerCap)} kW`)).join('')}</table>`;
  const gdpDetailBody = `<h2>${t(S.T.gdpBySector)}</h2><table class="multi"><tr><td></td><td class="n">${t(S.T.value)}</td><td class="n">${t(S.T.gdpDeltaPrev)}</td></tr>
      ${sectorRows}</table>
    <h2>${t(S.T.whatMovedGdp)}</h2><table>
      ${tr(S.T.powerFactorLine, `${pct(drivers.powerFactor)}${drivers.powerFactor < 0.999 ? ` · ${t(S.T.powerThrottled)}` : ''}`)}
      ${tr(S.T.vacancies, num(drivers.vacancies))}
      ${tr(S.T.importQuota, t(S.IMPORT_QUOTA[drivers.quotaLevel] ?? { zh: drivers.quotaLevel, en: drivers.quotaLevel }))}</table>`;
  const commercialBody = `<table>
      ${tr(S.T.commercialDemand, `${comm.low ? t(S.T.low) : t(S.T.demandOk)} · ${pct(comm.level)}`)}
      ${tr(S.T.tertiaryShare, `${pct(comm.tertiaryShare)} · ${yuan(comm.tertiary)}`)}
      ${tr(S.T.tradingFirms, num(comm.trading))}${tr(S.T.forexCue, `$${num(comm.forex)}`)}
      ${tr(S.T.importQuota, t(S.IMPORT_QUOTA[comm.quota] ?? { zh: comm.quota, en: comm.quota }))}</table>
    <table>${officeRows(v)}</table>
    <div class="hint">${t(S.T.commercialUpside)}</div>`;
  return `<h2>${t(S.T.powerPool)}</h2>${gauge}
    ${pw.unmet.length ? `<div class="hint down">${t(S.T.powerUnmet)}${colon(v.lang)}${pw.unmet.map((a) => t(areaName(s, a))).join(' · ')}</div>` : ''}
    <div class="muted">${t(S.T.buyPowerHint)}</div>
    ${buyLock ? lockedButton(buyLock, v.lang, `${t(S.T.buyPower)} ${num(pw.step)} kW`) + lockNote([buyLock], v.lang)   // R9 (§11.2)
      : `${remainingRoom > 500 ? `<div class="slider-row">
          <input type="range" data-ui="powerBuyKw" min="${minBuy}" max="${remainingRoom}" step="500" value="${buyStep}" ${off(v)}>
          <span class="slider-val" data-live="powerBuyKw">${num(buyStep)} kW</span></div>` : ''}
        <div class="opts"><button data-act="buyPower" data-kw="${buyStep}" ${buyStep > 0 ? off(v) : 'disabled'}>${buyStep > 0 ? `${t(S.T.buyPower)} ${num(buyStep)} kW${buyCostNote}` : t(S.T.powerAtCap)}</button>
          ${fillKw > 0 ? `<button data-act="buyPower" data-kw="${fillKw}" ${off(v)}>${t(S.T.fillGap)}${countTag(v.lang, `${num(fillKw)} kW`)}</button>` : ''}</div>`}
    ${queuedBuyKw > 0 ? `<div class="hint up" role="status">+${num(queuedBuyKw)} kW · ${t(S.T.powerBuyQueued)}</div>` : ''}
    ${autoPowerBox}
    ${(() => {
      const squeeze = powerImportSqueeze(s, v.slice);
      return pw.imported > 0 && (squeeze.budgetCapped || squeeze.highCost) && !gateLock(s, v.slice, 'structure.power_station')
        ? `<div class="hint down" data-power-squeeze="1">${t(squeeze.hasGasTurbine ? S.T.powerImportSqueeze : S.T.powerImportSqueezeStation)}</div>` : '';
    })()}
    ${ledger('power-detail', t(S.T.powerDetailLedger), powerDetailBody)}
    <h2>${t(S.T.jobs)}</h2><table>${[...bySector].map(([k, r]) => tr(S.SECTOR[k] ?? { zh: k, en: k }, `${num(r.filled)} / ${num(r.jobs)}`)).join('')}
      ${tr(S.T.firms, String(s.firms.length))}${hallRows(v)}${tr(S.T.exports, `$${num(exportsUsd)}`)}</table>
    ${ledger('state-posts', t(S.T.statePostsTitle), statePostsBody)}
    ${gdpBar}${gdpChart}
    ${ledger('gdp-detail', t(S.T.gdpDetailLedger), gdpDetailBody)}
    ${ledger('commercial-detail', t(S.T.commercialLedger), commercialBody)}${drawerFreight(v)}`;
}

/** Exports left behind last month: how many, what stopped them and what helps. Empty when all got out. */
function stuckNote(v: View): string {
  const g = stuckGoods(v.x.state, v.slice), t = tx(v.lang);
  if (!g) return '';
  const why = [...g.gates.map((n) => `<div>${t(n)}${t(S.T.goodsGateFull)}</div>`),
    ...g.roads.map((r) => `<div>${t(areaName(v.x.state, r.area))}${t(r.widest ? S.T.goodsRoadWidest : S.T.goodsRoadNarrow)}</div>`)];
  return `<div class="hint up" role="status" data-goods-stuck="1">${num(g.tonnes)}${v.lang === 'zh' ? ' ' : ''}${t(S.T.goodsStuck)}${why.join('')}</div>`;
}

/** R8d (§5.12): each gateway's capacity and unmet tonnes, and each shipping area's weakest link. */
function drawerFreight(v: View): string {
  const fv = freightView(v.x.state, v.slice);
  if (!fv) return '';
  const t = tx(v.lang), tr = row(v.lang), s = v.x.state;
  /** A second bridge: what it adds and costs, or how far along it is. */
  const bridgeRow = (b: (typeof fv.bridges)[number]) => {
    const x = b.project, queued = v.x.queue.some((a) => a.type === 'commit_project' && a.template === b.id);
    if (x?.stage === 'done') return `<div class="muted" data-bridge="done">${t(b.name)} · ${t(S.T.bridgeOpen)}</div>`;
    if (x) return `<div data-bridge="building">${t(b.name)} · ${pct(x.workTotal ? x.workDone / x.workTotal : 0)}${x.waiting ? ` · ${t(S.WAITING[x.waiting]!)}` : ''}</div>`;
    if (queued) return `<div class="hint up" role="status">${t(S.T.bridgeQueued)}</div>`;
    return `<button data-act="villageProject" data-template="${b.id}" data-area="${b.area}" ${off(v)}>${t(b.name)} · ${yuan(b.cost)}</button>
      <div class="hint">+${num(b.adds?.in ?? 0)} / +${num(b.adds?.out ?? 0)} ${t(S.T.bridgeAdds)} · ${b.months} ${t(S.T.bridgeMonths)}</div>`;
  };
  return `<h2>${t(S.T.freight)}</h2>${stuckNote(v)}<div class="muted">${t(S.T.freightHint)}</div><table>
      ${fv.gateways.map((g) => tr({ zh: bi(g.name), en: bi(g.name) }, `${num(g.capacity.in)} / ${num(g.capacity.out)}${g.unmet.in + g.unmet.out > 0
        ? ` · ${t(S.T.freightUnmet)} ${num(g.unmet.in)} / ${num(g.unmet.out)}` : ''}${g.road ? '' : ` · ${t(S.T.gateNoRoad)}`}`)).join('')}</table>
    ${fv.bridges.map(bridgeRow).join('')}
    ${fv.areas.length && fv.hk ? ledger('freight-routes', t(S.T.freightRoutesLedger), `<div class="muted">${t(S.T.freightRoute)}${colon(v.lang)}${esc(bi(fv.hk))}</div><table>${fv.areas.map((a) =>
      tr(areaName(s, a.area), `${num(a.capacity)}${a.weakest ? ` · ${a.weakest[0]},${a.weakest[1]}` : ''}`)).join('')}</table>`) : ''}`;
}

function drawerPolitics(v: View): string {
  const t = tx(v.lang), tr = row(v.lang), { x } = v, p = x.state.policy;
  const lv = leadersView(x.state, v.slice), m = lv.mandate;
  const r = reviewView(x.state, v.slice), trust = trustView(x.state, v.slice);
  const sc = scrutinyView(x.state, v.slice), mood = migrantMood(x.state);
  const fmt = (share: boolean, n: number, indicator?: string) =>
    (share ? pct(n) : indicator === 'projects_completed' ? n.toFixed(1) : num(n));
  const next = r.next ? `<h2>${t(S.T.thisYear)}</h2><div class="muted">${t(S.T.reviewTargetsAll)}</div>
      ${reviewGauge(r.next.score, sc.passMark, v.lang, { projected: S.T.projected, passMark: S.T.reviewPassMark })}
      <table class="multi"><tr><td></td><td class="n">${t(S.T.value)}</td><td class="n">${t(S.T.target)}</td></tr>
      ${r.next.items.map((i) => `<tr><td>${t(i.label)}${bar(i.score)}</td><td class="n">${fmt(i.share, i.value, i.indicator)}</td><td class="n">${fmt(i.share, i.target, i.indicator)}</td></tr>`).join('')}</table>
      <div class="muted">${t(S.T.projectsCompletedHint)}</div>`
    : `<div class="muted">${t(S.T.noReviewLeft)}</div>`;
  // R13.1: the levers' locked buttons stay compact; one caption under each group names their opener
  const enforceLocks: (L | undefined)[] = ENFORCEMENT_LEVELS.map((n) =>
    n !== p.enforcement ? gateLock(v.x.state, v.slice, 'policy.enforcement') : undefined);
  const enforceHtml = ENFORCEMENT_LEVELS.map((n, i) => enforceLocks[i]
    ? lockedButton(enforceLocks[i]!, v.lang, t(S.ENFORCEMENT[n]!))
    : `<button data-act="enforce" data-v="${n}" class="${p.enforcement === n ? 'sel' : ''}" ${off(v)}>${t(S.ENFORCEMENT[n]!)}</button>`).join('');
  const quotaCur = p.importQuota ?? 'balanced';
  const quotaLocks: (L | undefined)[] = IMPORT_QUOTAS.map((n) =>
    n !== quotaCur ? gateLock(v.x.state, v.slice, 'policy.import_quota') : undefined);
  const quotaHtml = IMPORT_QUOTAS.map((n, i) => quotaLocks[i]
    ? lockedButton(quotaLocks[i]!, v.lang, t(S.IMPORT_QUOTA[n]!))
    : `<button data-act="quota" data-v="${n}" class="${quotaCur === n ? 'sel' : ''}" ${off(v)}>${t(S.IMPORT_QUOTA[n]!)}</button>`).join('');
  const scrutinyBody = `<h2>${t(S.T.scrutinySources)}</h2><table>${sc.drivers.map((d) =>
      tr(d.label, `${d.value >= 0 ? '+' : '−'}${Math.abs(d.value).toFixed(1)}`)).join('')}
      ${tr(S.T.margin, `${sc.total >= 0 ? '+' : '−'}${Math.abs(sc.total).toFixed(1)}`)}</table>
      <div class="muted">${t(S.T.scrutinyEventsNote)}</div>
      ${sweepActive(x.state) ? `<div class="hint down">${t(S.T.sweepInForce)}</div>` : ''}
    <h2>${t(S.T.scrutinyRiskLine)}</h2><table>${tr(S.T.riskLine, `${num(sc.threshold)} · ${num(sc.quarters)} ${t(S.T.quarters)}`)}
      ${tr(S.T.reviewPassMark, sc.passMark.toFixed(2))}</table>
    ${mood ? `<div class="line">${t(S.T.migrantsMood)}${colon(v.lang)}${pct(mood.mood)} · ${t(S.MOOD[mood.band])}</div>` : ''}`;
  const leadersBody = `<h2>${t(S.T.mandate)}</h2><div>${m.priority ? `${t(m.priority)} · ${t(m.met ? S.T.mandateMet : S.T.mandateOpen)}` : `<span class="muted">${t(S.T.noMandate)}</span>`}</div>`
    + lv.leaders.map((l) => `<div class="card"><div class="portrait">${esc([...pick(l.name, v.lang)][0] ?? '?')}</div><h3>${t(l.role)} · ${t(l.name)}</h3>
      <div class="muted">${l.traits.map(t).join(' · ')}</div>
      <table>${tr(S.T.rapport, String(Math.round(l.rapport)))}${tr(S.T.standing, String(Math.round(l.standing)))}
      ${tr(S.T.disciplineRisk, pick(l.risk, v.lang))}${tr(S.T.shortcuts, String(l.shortcuts))}</table></div>`).join('')
    + (lv.falls.length ? `<h2>${t(S.T.falls)}</h2>${lv.falls.map((f) => `<div class="muted">${f.at}${colon(v.lang)}${t(f.leader)} → ${t(f.replacedBy)}</div>`).join('')}` : '');
  const pastReviewsBody = r.held.length
    ? r.held.map((h) => `<div>${h.at}${colon(v.lang)}${h.score.toFixed(2)} ${t(h.pass ? S.T.pass : S.T.fail)}${h.vetoed ? ` · ${t(S.T.vetoed)}` : ''}</div>`).join('')
    : `<div class="muted">${t(S.T.none)}</div>`;
  return `<h2>${t(S.T.enforcement)}</h2><div class="opts">${enforceHtml}</div>${lockNote(enforceLocks, v.lang)}
    <div class="hint">${t(S.T.enforceHint)}</div><div class="hint">${t(S.T.upgradePointer)}</div>
    <h2>${t(S.T.importQuota)}</h2><div class="opts">${quotaHtml}</div>${lockNote(quotaLocks, v.lang)}
    <div class="hint">${t(S.T.quotaHint)}</div>
    <h2>${t(S.T.permits)}</h2><div class="opts">${PERMIT_REGIMES.map((n) => `<button data-act="permit" data-v="${n}" class="${p.permitRegime === n ? 'sel' : ''}" ${off(v)}>${t(S.PERMIT[n]!)}</button>`).join('')}</div>
    <div class="hint">${t(S.T.permitHint)}</div>`
    + `<h2>${t(S.T.provinceTrust)}</h2>${trust.last ? `<div class="err">${t(S.T.lastWarning)}</div>` : ''}
      <table>${tr(S.T.provinceTrust, `${num(trust.trust)} / 100`)}${tr(S.T.trustPassFail, `+${trust.pass} / −${trust.fail}`)}</table>
      <div class="hint">${t(S.T.trustRule)}</div>`
    + next
    + ledger('scrutiny-detail', t(S.T.scrutinyLedger), scrutinyBody)
    + ledger('leaders', t(S.T.leadersLedger), leadersBody)
    + ledger('past-reviews', `${t(S.T.pastReviewsLedger)}${r.held.length ? countTag(v.lang, String(r.held.length)) : ''}`, pastReviewsBody);
}

export const DRAWER_BODY: Readonly<Record<(typeof DRAWERS)[number], (v: View) => string>> = {
  building: drawerBuilding, budget: drawerBudget, population: drawerPopulation, economy: drawerEconomy, politics: drawerPolitics,
  history: (v) => renderComparison(v.x.state, v.slice, v.lang),
};
/** The open drawer, or '' when none is open. The readiness drawer is opened from the prologue strip. */
export function renderDrawer(v: View): string {
  const d = v.ui.drawer;
  if (!d) return '';
  const title = d === 'places' ? tx(v.lang)(S.PLACES.register) : d === 'readiness' ? tx(v.lang)(S.T.bar) : tx(v.lang)(S.CHIP[d]!);
  const body = d === 'places' ? drawerPlaces(v) : d === 'readiness' ? drawerReadiness(v) : DRAWER_BODY[d](v);
  return `<div class="drawer-head"><h2>${title}</h2>${closeBtn(v.lang, 'closeDrawer')}</div><div class="drawer-body">${body}</div>`;
}
export { DRAWERS };

/** The verdict screen, or undefined while the slice runs. */
export function renderVerdict(v: View): string | undefined {
  const { x, slice } = v, t = tx(v.lang), tr = row(v.lang);
  if (x.mode !== 'over') return undefined;
  const vd = verdictView(x.state, slice);
  const ended = x.state.ended?.reason;
  const grew = !!vd && (vd.growth.residents >= 1.5 || vd.growth.gdp >= 2);
  const held = reviewView(x.state, slice).held;
  const summary = vd ? `<div class="verdict-summary">
    <p>${t(grew ? S.T.verdictGrew : S.T.verdictStagnant)}</p>
    <p>${t(vd.fiscalTest.balance >= 0 ? S.T.verdictFiscalGood
      : grew && vd.ledger.debtOutstanding > 0 ? S.T.verdictFiscalBad : S.T.verdictFiscalDeficit)}</p>
    <p>${t(held.length && held.every((r) => r.pass) ? S.T.verdictReviewsGood : S.T.verdictReviewsMixed)}</p></div>` : '';
  return `${renderLangSwitch(v.lang)}<h1>${t(S.T.verdict)}</h1>
    ${ended === 'failure' || ended === 'recalled' ? `<div class="err">${t(ended === 'failure' ? S.T.failure : S.T.recalled)}</div>` : summary}
    ${vd ? `<h2>${t(S.T.growth)}</h2><table>${tr(S.T.residents, `×${vd.growth.residents.toFixed(2)}`)}${tr(S.T.gdpYear, `×${vd.growth.gdp.toFixed(2)}`)}
      ${tr(S.T.reserve, yuan(vd.ledger.reserve))}${tr(S.T.debt, yuan(vd.ledger.debtOutstanding))}${tr(S.T.arrears, yuan(vd.ledger.arrears))}
      ${tr(S.T.scrutiny, num(vd.scrutiny))}${tr(S.T.illegalShare, pct(vd.illegalShare))}
      ${tr(S.T.fiscalTest, yuan(vd.fiscalTest.balance))}${tr(S.T.debtService, yuan(vd.fiscalTest.debtService))}
      ${tr(S.T.bankShare, pct(vd.bankShare))}${tr(S.T.debtToRevenue, vd.debtToRevenue.toFixed(2))}
      ${tr(S.T.briefingLoan, yuan(vd.briefingLoan))}
      ${tr(S.T.wage, yuan(vd.wageMonth))}${tr(S.T.sheds, num(vd.shedBeds))}
      ${tr(S.T.forexBurned, `$${num(vd.forex.burnedUsd)} · $${num(vd.forex.earnedUsd)} · $${num(vd.forex.quotaUsd)}`)}</table>` : `<div class="muted">${t(S.T.ended)} · ${formatYM(x.state.date)}</div>`}
    ${vd ? (() => {
      const threshold = slice.params.climate.failure_threshold, target = illegalTargetOf(x.state, slice);
      const margin = (value: number, limit: number, points: boolean) => {
        const diff = points ? (100 * Math.abs(limit - value)).toFixed(1) : num(Math.abs(limit - value));
        if (value <= limit) return v.lang === 'zh'
          ? `未超线 · 余量 ${diff}${points ? ` ${t(S.T.points)}` : ''}`
          : `within · ${diff}${points ? ' pts' : ''} below limit`;
        return v.lang === 'zh' ? `超线 · +${diff}${points ? ` ${t(S.T.points)}` : ''}`
          : `over · +${diff}${points ? ' pts' : ''}`;
      };
      return `<h2>${t(S.T.verdictMargins)}</h2><table>
        ${tr(S.T.riskLine, num(threshold))}
        ${tr(S.T.scrutiny, `${num(vd.scrutiny)} / ${num(threshold)} · ${t(vd.scrutiny <= threshold ? S.T.within : S.T.over)}`)}
        ${tr(S.T.margin, margin(vd.scrutiny, threshold, false))}
        ${tr(S.T.illegalShare, `${pct(vd.illegalShare)} / ${pct(target)} · ${t(vd.illegalShare <= target ? S.T.within : S.T.over)}`)}
        ${tr(S.T.margin, margin(vd.illegalShare, target, true))}</table>`;
    })() : ''}
    <h2>${t(S.T.held)}</h2>${reviewView(x.state, slice).held.map((r) => `<div>${r.at}${colon(v.lang)}${r.score.toFixed(2)} ${t(r.pass ? S.T.pass : S.T.fail)}</div>`).join('')}
    <h2>${t(S.CHIP.history!)}</h2>${renderComparison(x.state, slice, v.lang)}
    <div class="opts"><button data-act="inspectMap">${t(S.T.inspectMap)}</button><button class="go" data-act="restart">${t(S.T.restart)}</button></div>`;
}

/** The hover readout for a cell (plain text): the cell, its area and zone, a site or route there, and road access. */
export function hoverText(v: Pick<View, 'x' | 'slice' | 'lang' | 'ui'>, c: { x: number; y: number; area: number }): string {
  const { x, slice, lang } = v, s = x.state, p = (l: L) => pick(l, lang);
  const z = s.zones.find((q) => q.runs.some(([y, x0, x1]) => y === c.y && c.x >= x0 && c.x <= x1));
  const area = c.area ? areaName(s, c.area) : undefined;
  let out = `${c.x},${c.y}${area ? ` · ${p(area)}` : ''}${z ? ` · ${p(zoneName(s, slice, z.id))}` : ''}`;
  // R13 B3: the Zone tool names the use the next drag will take (or the zone's own use under the pointer)
  const holder = z ? undefined : holderOf(s, c.y * s.grid.width + c.x);
  if (holder) out += ` · ${p(neighbourLabel(slice, holder.id))}`;
  if (v.ui.tool === 'zone' && !holder && !z?.owner) {
    const use = z ? z.use : v.ui.opts.use;
    out += ` · ${p(S.T.zoneTypeActive)}${colon(lang)}${p(S.LAND_USE[use] ?? { zh: use, en: use })}`;
  }
  const site = slice.startSites.find((q) => q.cell[0] === c.x && q.cell[1] === c.y);
  const label = site && distinctSiteName(site, area);
  if (label) out += ` · ${p(label)}`;
  const index = c.y * s.grid.width + c.x;
  const ground = groundLabel(s, slice, index);
  if (ground) out += ` · ${p(S.T.landCover)}${colon(lang)}${p(ground)}`;
  for (const r of slice.startNetwork.routes) if (r.cells.includes(index)) out += ` · ${bi(r.name)} · ${p(S.T.temporaryAlignment)}`;
  if (v.ui.tool === 'power' || v.ui.tool === 'station' || v.ui.tool === 'facility') return out;
  const spatial = constraintContext(s, slice).spatial;
  const road = roadOnCell(s, slice, index);
  if (road) return `${out} · ${p(road)}`;
  if (z) {
    const reach = spatial.frontage.get(index);
    out += reach ? ` · ${p(S.T.roadAccess)}${colon(lang)}${reach.depth}/${slice.startNetwork.maxFrontageDepth}` : ` · ${p(S.T.noRoadAccess)}`;
  }
  // R13 B3: an unzoned cell reads the frontage it would get, so scouting beside a road is never "no access"
  else {
    const reach = zoneFrontage(spatial.roads, [index], slice.startNetwork.maxFrontageDepth).get(index);
    out += reach ? ` · ${p(S.T.frontageIfZoned)}${colon(lang)}${p(S.T.depth)} ${reach.depth}/${slice.startNetwork.maxFrontageDepth}`
      : ` · ${p(S.T.noFrontageNear)} (${slice.startNetwork.maxFrontageDepth})`;
  }
  return out;
}
