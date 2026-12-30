import './bureau.css';
import './modes.css';
import './chapters.css';
import './menu.css';
import {
  chapterLook, DEFAULT_CHAPTER, isThemePreference, MENU_CHAPTERS, readStoredTheme, resolveTheme, storeBanner, storeTheme,
  type MenuChapter, type ThemePreference,
} from './chapters.js';
/// <reference types="vite/client" />
/**
 * The slice in the browser (phase1-slice.md §11.1, §11.2): a full-bleed planning map with a HUD floating over it.
 * main.ts only wires the DOM: it puts the renderers' HTML on the page, turns map gestures into the tools' plans and
 * sends them to the controller. The UI shows one language, English or Simplified Chinese (?lang=, the stored choice,
 * then English); switching it only re-renders, and place labels stay bilingual in both.
 */
import { cellIndex } from '@sz/spatial';
import { clearAnswer, dequeue, enqueue, newSession, submit, toggleChoice, type Session } from './controller.js';
import { isLang, readStoredLang, resolveLang, storeLang, withLang, type Lang } from './lang.js';
import { modernSlice } from './modern-slice.js';
import { loadSlice, readBundled, readLater } from './load.js';
import { SliceMap, type Cell, type CityBorder, type MapHandlers, type Scene } from './map.js';
import type { LiveView } from './campaign-three.js';
import { CameraKeys, zoomKey } from './campaign-keys.js';
import { resolveCityPresentation, type CityPresentation, type ResolvedPresentation } from './campaign-presentation.js';
import { daylightFor, readStoredTime, storeTime, timeOfDay, type TimeOfDay } from './campaign-daylight.js';
import { CROWD_STYLES, DEFAULT_CROWD_STYLE, type CrowdStyle } from './street-colours.js';
import { viewBar } from './view-bar.js';
import { createDraft, finishDraft, preview, removalTarget, suspendDraft, type Draft, type RemovalTarget } from './interaction.js';
import { createReview, cycleRoad, editReview, reviewPath, reviewPlan, roadChoices, undoReview, type Review } from './interaction.js';
import { RoadClicks } from './review-input.js';
import {
  hoverText, htmlLang, initialUi, pageTitle, renderBriefing, renderChips, renderCityLayerSelect, renderCityPlanningLegend, renderDecisions, renderDrawer,
  renderFlyout, renderInspector, renderOverlaySelect, renderPreview, renderQuarter, renderRail, renderReview,
  removalWarning, renderStack, renderTutorial, renderVerdict, type UiState, type View,
} from './render.js';
import { sceneOf } from './scene.js';
import { facilityReach } from './facility-reach.js';
import { densityQuote, groundOffers, useQuote } from './change-block.js';
import { saleOffer } from './sell-land.js';
import { lotPlan, markLot, markPart, BUILD_TOOLS, applyPlan, busesNow, changeLine, openLine, toggleStop, findRoadAccess, planGesture, type Plan, type Tool, type XY } from './tools.js';
import { unanswered } from './controller.js';
import { effectiveBureaus, growthAt, siteFor } from './services-view.js';
import { BLOCK_LESSON, CHANGE_LESSON, SALE_LESSON, STARTER_FROM, STARTER_TO, fillCells, saleLesson, tipOfUnlock, tutorialView, UNLOCK_NOTICES } from './tutorial.js';
import { CITY_VIEW, PLACEMENT, SALE, T } from './strings.js';
import { pick } from './lang.js';
import { removalImpact } from './placement.js';
import { NO_FILTERS, renderPlaceRows, type PlacesUi } from './places-view.js';
import { placeDirectory } from './places.js';
import { landmarkContent } from './landmark-sites.js';
import type { L } from './strings.js';
import { formatValidationError, historicalPlan, targetPlans, PLAN_IDS, powerView, worksView, yuan, num, type DrawerId, type OverlayLayer, type GroundPhoto } from './views.js';
import { renderGameMenu, renderLoad, renderMainMenu, renderSettings, type MenuNote, type MenuPage, type MenuPrefs } from './menu.js';
import {
  canSave, deleteSlot, exportName, fileCopied, latestSlot, listSlots, newFileCopy, readSlot, remindLater, sessionFromSave, sessionToSave,
  storeGuidanceMode, writeSlot, type FileCopy, type GuidanceMode, type GuidanceSave, type SlotId,
} from './saves.js';
import { MENU } from './strings.js';
import modernGroundUrl from '../public/city-2025/game-ground.json?url';
import modernSaveUrl from '../public/city-2025/game-save.json?url';
import { BUREAUS, type Bureau, type CellRuns, MAX_BUREAU_RESERVE, MAX_STAFFING, MIN_STAFFING, cellsOfRuns, MAX_LINE_FLEET, playableAreaOf, powerImportMaxKw } from '@sz/sim-core';
import type { HousingFor, Intensity, LandUse, RoadClass, Slice } from '@sz/sim-core';

const CHECKPOINT_PATH: Readonly<Record<string, string>> = {   // chapters.md §8
  1984: 'data/saves/shenzhen-1984-01-checkpoint.json', 1988: 'data/saves/shenzhen-1988-01-checkpoint.json',
  1992: 'data/saves/shenzhen-1992-01-checkpoint.json',
};
const CHECKPOINT_1984_FOCUS: XY = [387, 379];   // Luohu–Shennan–Shenzhenxu core
const BACKDROP_CORE: XY = [382, 377];            // between Shangbu and Luohu

const $ = (id: string) => document.getElementById(id)!;

const played = loadSlice();
let slice = played;                                   // the 2025 city stands on its own ground (city-2025.md §6)
const cityBorder = JSON.parse(readBundled('data/starts/slice_city_border.json')) as CityBorder;
const seed = Number(new URLSearchParams(location.search).get('seed') ?? 1) || 1;
let lang: Lang = resolveLang(location.search, readStoredLang());
storeLang(lang);                                   // a ?lang visit is remembered too
let x: Session = newSession(played, seed);
const ground = JSON.parse(readBundled('data/reference/ground_1987.json')) as GroundPhoto;
const plans = [historicalPlan(readBundled('data/starts/slice_historical_zones.json'), x.state.grid.width),
  ...targetPlans(readBundled('data/reference/target_plans.json'), x.state.grid.width)];
/** The plan on the map: the player's pick, or the chapter's own (chapters.md §11). */
const planNow = () => plans.find((p) => p?.id === (ui.planId ?? chapterLook(x.state, slice).plan)) ?? undefined;
const ui: UiState = initialUi(slice);
let draft: Draft | null = null;
let editor: Review | null = null;
let fixedScene: Scene | null = null;
let shownQuote: string | undefined;
let changedQuote = false;
const clicks = new RoadClicks();
let heldRemoval: RemovalTarget | null = null;
let city: LiveView | undefined;
let inCity = false, opening = false, unavailable = false;
const crowdParam = new URLSearchParams(location.search).get('crowd');
let crowdStyle: CrowdStyle = (CROWD_STYLES as readonly string[]).includes(crowdParam ?? '')
  ? (crowdParam as CrowdStyle) : DEFAULT_CROWD_STYLE;
let generation = 0;
const activeMap = () => inCity && city ? city : map;
const focusCell = (): XY | null => editor?.points.at(-1) ?? draft?.gesture.to ?? (ui.selected && [ui.selected.x, ui.selected.y]);
let hoverCell: { x: number; y: number } | null = null;   // R13 B3: the cell under the pointer
let hoverPlan: Plan | null = null;                       // R13 B3: a structure's ghost preview, before the click
let cursor = { x: 0, y: 0 };
let briefingShown = false, decisionsShown = false;  // reset a modal's scroll only when it opens
let lastDrawer: DrawerId | null = null;             // R13 A2: keep the drawer's scroll while the same drawer stays open
let lastPresentation: ResolvedPresentation | undefined;
let prevSelectedKey: string | null = null;
let focusedTip: string | undefined;
let tutorialFocusStep = -1;                        // centre the starter block once when its step opens
// R12: the title screen opens first; the Game menu saves and loads in play
let menu: MenuPage | null = 'home';
let gameMenu = false;
let autosaved: Session | undefined;                 // what the autosave slot holds, while it is this run's
let menuNote: MenuNote | undefined;
let settings = false;                              // over the title screen or the Game menu
let look: ThemePreference = readStoredTheme();
let time: TimeOfDay = readStoredTime();
// main-menu-and-themes.md §3: the chapter picked on the desk, and each chapter's opening city for the map behind it.
// These cities are only looked at; starting or continuing loads its own session.
let picked: MenuChapter = MENU_CHAPTERS.find((c) => c.id === DEFAULT_CHAPTER)!;
const backdrops = new Map<string, Session>();
const backdropsAsked = new Set<string>();          // read once each, even when one fails
let backdropShown: string | null = null;

const siteAt = (c: { x: number; y: number }) => slice.startSites.find((s) => s.cell[0] === c.x && s.cell[1] === c.y);
const view = (): View => ({ slice, x, ui, lang, historical: planNow(), placesHeld: !!draft || !!editor,
  selectedSite: ui.selected ? siteAt(ui.selected) : undefined });
/** Tools that work on one block, opened from its panel. */
const OWN_PANEL = (t: Tool) => t === 'shape' || t === 'change' || t === 'sell';
const isBuildTool = (t: Tool) => BUILD_TOOLS.includes(t);
/** R13 B3: the single-click structure tools get a hover ghost and a pre-click card. */
const isStructureTool = (t: Tool) => t === 'power' || t === 'station' || t === 'facility';

/** R13 B3: recompute the hover plan/ghost from the current tool, state and pointer cell. */
function updateGhost(): void {
  const on = isStructureTool(ui.tool) && x.mode === 'turn' && !ui.briefing && !ui.decisions && !ui.drawer && hoverCell !== null;
  if (!on || !hoverCell || draft || editor) { hoverPlan = null; activeMap().setGhost(null); return; }
  hoverPlan = planGesture(x, ui.opts, { tool: ui.tool, from: [hoverCell.x, hoverCell.y], to: [hoverCell.x, hoverCell.y] });
  const placement = hoverPlan.kind === 'actions' ? hoverPlan.preview.placements?.[0] : undefined;
  const attach = placement?.source === 'missing' ? undefined : placement?.attach;
  const cell = cellIndex(hoverCell.x, hoverCell.y, x.state.grid);
  const reach = ui.tool === 'facility' ? facilityReach(x, ui.opts.facility, cell) : undefined;
  activeMap().setGhost({ cell, ok: hoverPlan.kind === 'actions', ...(attach ? { attach } : {}), ...(reach ? { reach } : {}) });
}

function removeQueued(index: number, impact = removalImpact(x, index)): void {
  const warning = removalWarning(x, impact, lang);
  if (!warning || window.confirm(`${warning}\n\n${PLACEMENT.confirm[lang]}`)) x = dequeue(x, index);
}

function commit(p: Plan): void {
  draft = null;
  if (p.kind === 'dequeue') removeQueued(p.index, p.impact);
  else x = applyPlan(x, p);
  render();
}

function clearBuildRefusal(): void {
  if (!x.error || (ui.tool !== 'road' && ui.tool !== 'station')) return;
  const { error: _error, ...rest } = x;
  x = rest;
}

/** A gesture that marks nothing new: its first cell again. */
const markedGesture = (part: CellRuns) => { const at: XY = [part[0]![1], part[0]![0]]; return { tool: 'change' as const, from: at, to: at }; };
const zoneAt = (c: { x: number; y: number }) => x.state.zones.find((z) => z.runs.some(([y, a, b]) => y === c.y && c.x >= a && c.x <= b))?.id;
const cleared = (y: Session): Session => { const { error: _error, ...rest } = y; return rest; };
function gesture(from: Cell, to: Cell, done: boolean): void {
  if (draft?.suspended || opening || editor) return;
  if (!draft) clearBuildRefusal();
  delete ui.accessStart;
  if (ui.tool === 'bus') {                               // a click puts a stop on the nearest road, or takes it away
    if (!done) return;
    const stops = toggleStop(x, ui.opts.stops ?? [], [to.x, to.y]);
    if (stops) ui.opts.stops = stops;
    x = stops ? cleared(x) : { ...x, error: { what: T.busNoRoad } };
    render();
    return;
  }
  if (ui.tool === 'change' && done && ui.opts.change) {   // a drag marks a part; nothing is ordered until a card is chosen
    draft = null;
    const m = markPart(x, ui.opts.change.zone, ui.opts.change.part ?? [], [from.x, from.y], [to.x, to.y]);
    x = 'what' in m ? { ...x, error: { what: m.what } } : cleared(x);
    if ('runs' in m) ui.opts.change = { ...ui.opts.change, part: m.runs };
    render();
    return;
  }
  if (ui.tool === 'sell' && done && ui.opts.sell) {       // the same for a lot to sell
    draft = null;
    if (ui.opts.sell.part) {
      const m = markLot(x, ui.opts.sell.zone, ui.opts.sell.part, [from.x, from.y], [to.x, to.y]);
      x = 'what' in m ? { ...x, error: { what: m.what } } : cleared(x);
      if ('runs' in m) ui.opts.sell = { ...ui.opts.sell, part: m.runs };
    }
    render();
    return;
  }
  draft = createDraft(ui.tool, [from.x, from.y], [to.x, to.y]);
  if (done) commit(preview(x, ui.opts, draft));
  else render();
}

function setEditor(next: Review | null): void {
  editor = next;
  ui.reviewMode = !!next;
  shownQuote = undefined;
  changedQuote = false;
  clicks.clear();
  fixedScene = null;
}

function reviewCommand(action: string): void {
  if (!editor || opening || menu || gameMenu || ui.decisions || ui.briefing || ui.drawer) return;
  activeMap().cancelDrag();
  clicks.clear();
  if (action === 'reviewCancel') setEditor(null);
  else if (action === 'reviewUndo') setEditor(undoReview(editor));
  else if (action === 'reviewCycle') {
    const next = cycleRoad(x, editor);
    if (next === editor) return;
    setEditor(next);
  }
  else if (action === 'reviewQueue' && editor.points.length) {
    // Compare the complete action, price and access evidence, never the cursor.
    const checked = reviewPlan(x, ui.opts, editor);
    if (checked.kind === 'actions' && JSON.stringify(checked) === shownQuote) {
      x = applyPlan(x, checked);
      setEditor(createReview(editor.tool));
    }
  }
  render();
}

/** Reuse the fixed scene and quote. A mouse move only changes the rubber band. */
function showTentative(cell: Cell | null): void {
  if (!editor || !fixedScene?.review) return;
  const end = editor.points.at(-1);
  const at: XY | null = cell && [cell.x, cell.y];
  const hoverPath = !at || (end && end[0] === at[0] && end[1] === at[1]) ? []
    : end && editor.tool === 'road' ? reviewPath([end, at]) : [at];
  activeMap().setScene({ ...fixedScene, review: { ...fixedScene.review, hoverPath } });
}

/** Close the briefing; a card that must be answered (the opening one on Turn 1, R7) then opens by itself (§11.2). */
function leaveBriefing(): void {
  ui.briefing = false;
  // R11.1: with the guide on, point at the Pending decisions button instead of opening it for the player.
  if (unanswered(x).length && !ui.tutorial) { ui.decisions = true; ui.drawer = null; }
}

const handlers: MapHandlers = {
  interrupt: () => clicks.clear(),
  point: (c, sample) => {
    if (!editor || opening || menu || gameMenu || ui.decisions || ui.briefing || ui.drawer || x.mode !== 'turn') return;
    const at: XY = [c.x, c.y];
    if (editor.tool === 'road' && clicks.confirm(at, sample)) return reviewCommand('reviewQueue');
    const next = editReview(x, editor, at);
    if (next !== editor) {
      clearBuildRefusal();
      delete ui.accessStart;
      editor = next;
      shownQuote = undefined;
      changedQuote = false;
      render();
    }
  },
  hover: (c, client, away) => {
    cursor = client;
    const note = $('hover'), far = !!away && x.mode === 'turn' && (!!editor || isBuildTool(ui.tool));
    if (far) {
      note.style.setProperty('--x', client.x + 'px');
      note.style.setProperty('--y', client.y + 'px');
      note.textContent = pick(CITY_VIEW.centreToBuild, lang);
    } else if (note.classList.contains('away')) note.textContent = '';
    note.classList.toggle('away', far);
    const moved = hoverCell?.x !== c?.x || hoverCell?.y !== c?.y;
    hoverCell = c ? { x: c.x, y: c.y } : null;
    if (editor && !moved) return;
    if (!far) note.textContent = c ? hoverText(view(), c) : '';
    if (editor) { showTentative(c); return; }
    updateGhost();
    placePreview();
  },
  click: (c) => {
    if (draft?.suspended || opening || editor) return;
    if (ui.briefing) { leaveBriefing(); render(); return; }   // the first click on the map closes the briefing
    if (isBuildTool(ui.tool) && x.mode === 'turn') { gesture(c, c, true); return; }
    if (!ui.selected || zoneAt(ui.selected) !== zoneAt(c)) delete ui.density;
    ui.selected = { x: c.x, y: c.y };
    if (c.area) ui.area = c.area;
    render();
  },
  drag: (from, to, done) => {
    if (ui.briefing) leaveBriefing();
    if (x.mode !== 'turn') return;
    gesture(from, to, done);
  },
  cancel: () => {
    if (draft && !draft.suspended) { draft = null; render(); }
  },
};
const map = new SliceMap($('map') as HTMLCanvasElement, slice, x.state, cityBorder, handlers);

function suspendInput(): void {
  clicks.clear();
  if (draft && !draft.suspended) {
    heldRemoval = removalTarget(x, preview(x, ui.opts, draft));
    draft = suspendDraft(draft);
  }
  activeMap().cancelDrag();
  activeMap().setGhost(null);
  hoverCell = null; hoverPlan = null; $('hover').textContent = ''; $('hover').classList.remove('away');
}

function activate(three: boolean): void {
  inCity = three;
  $('map').hidden = three;
  $('city').hidden = !three;
  map.setActive(!three);
  city?.setActive(three);
}

function resetViews(failure = false): void {
  generation++; opening = false; unavailable = failure;
  if (!failure) { draft = null; heldRemoval = null; setEditor(null); ui.tool = 'select'; }
  suspendInput();
  activate(false);
  city?.dispose();
  city = undefined;
  // A lost WebGL context cannot be reused until the browser restores it.
  const canvas = $('city');
  canvas.replaceWith(canvas.cloneNode(false));
}

async function switchView(): Promise<void> {
  if (menu || gameMenu || ui.decisions || (ui.briefing && x.mode === 'turn') || $('verdict').style.display === 'flex') return;
  if (opening) { generation++; opening = false; render(); return; }
  const rawFocus = focusCell() ?? map.centre();
  // When switching from zoomed-out Whole city view with nothing selected, centre on the basin instead of empty water.
  const focus: XY | null = rawFocus && (focusCell() || playableAreaOf(x.state, cellIndex(Math.round(rawFocus[0]), Math.round(rawFocus[1]), x.state.grid)) !== 0)
    ? rawFocus : BACKDROP_CORE;
  suspendInput();
  if (inCity) { activate(false); render(); return; }
  if (!city && focus) {
    const token = ++generation;
    opening = true;
    render();
    const failed = () => {
      if (token !== generation) return;
      resetViews(true);
      render();
    };
    try {
      const { createLiveView } = await import('./campaign-three.js');
      if (token !== generation) return;
      const view = createLiveView($('city') as HTMLCanvasElement, slice, handlers, focus, failed, crowdStyle, daylightFor(time, x.state));
      if (token !== generation) { view.dispose(); return; }
      city = view;
      opening = false; unavailable = false;
    } catch (e) {
      console.warn('Campaign 3D', e);
      failed();
      return;
    }
  } else if (city && focus) {
    city.jump(focus);
  }
  activate(true);
  render();
}

/** The register, from the bar or from a square's list. `id` is the row to show, whatever the filters say. */
function openPlaces(id?: string): void {
  const { focus: _focus, from: _from, gone: _gone, ...filters } = ui.places;
  ui.places = !id || !ui.selected ? filters : { ...filters, focus: id, from: { ...ui.selected, scroll: $('inspector').scrollTop, id } };
  ui.drawer = 'places'; ui.briefing = false; ui.decisions = false;
  render();
  const row = id && document.querySelector<HTMLElement>(`#placeRows [data-place="${CSS.escape(id)}"]`);
  if (row) { row.scrollIntoView({ block: 'nearest' }); row.querySelector('button')?.focus({ preventScroll: true }); }
  else document.querySelector<HTMLElement>('[data-ui="placeQuery"]')?.focus();
}
/** Put the square's panel back the way it was, with its list open on one place. */
function showPlaceIn(at: { x: number; y: number }, id: string, scroll?: number): void {
  ui.drawer = null;
  ui.selected = { x: at.x, y: at.y };
  render();
  const panel = $('inspector'), fold = panel.querySelector<HTMLDetailsElement>('details[data-key=places]');
  if (fold) fold.open = true;
  const link = panel.querySelector<HTMLElement>(`[data-act="placeRegister"][data-id="${CSS.escape(id)}"]`);
  if (scroll !== undefined) panel.scrollTop = scroll;
  link?.focus({ preventScroll: scroll !== undefined });
}
function closePlaces(): void {
  const from = ui.places.from;
  if (from) showPlaceIn(from, from.id, from.scroll);
  else { ui.drawer = null; render(); document.querySelector<HTMLElement>('#overlay [data-drawer="places"]')?.focus({ preventScroll: true }); }
}
/** Go to a named place. It is looked up again first: the row may be older than the city. */
function locatePlace(id: string): void {
  if (draft || editor) return;
  const p = placeDirectory(x.state, slice).byId.get(id), W = x.state.grid.width;
  if (!p) {
    const known = ['standing', 'earned', 'public', 'hosted'] as const;
    const name = known.flatMap((k) => landmarkContent[k] as readonly { id: string; name: L }[]).find((e) => e.id === id)?.name;
    ui.places = { ...ui.places, gone: name ?? { zh: id, en: id } };
    delete ui.places.focus;
    render();
    return;
  }
  const at = { x: p.cell % W, y: Math.floor(p.cell / W) };
  ui.tool = 'select';
  delete ui.density;
  if (inCity) city!.jump([at.x, at.y]);
  else map.centerOn([[at.x, at.y]], innerWidth / 2, innerHeight / 2, 0);   // the zoom stays as it was
  showPlaceIn(at, id);
}

function locate(at: XY): void {
  if (inCity) city!.jump(at);
  else map.centerOn([at], innerWidth / 2, innerHeight / 2, 18);
}

/** R11.1: the guide is a movable card; drag its header. The rest of the panel stays clickable. */
function bindTutorialDrag(): void {
  const el = $('tutorial');
  function place(left: number, top: number) {
    el.classList.add('dragged');
    Object.assign(el.style, {
      right: 'auto', bottom: 'auto',
      left: Math.max(6, Math.min(left, innerWidth - el.offsetWidth - 6)) + 'px',
      top: Math.max(6, Math.min(top, innerHeight - el.offsetHeight - 6)) + 'px',
    });
  }
  const clamp = () => { if (el.style.left && el.offsetWidth) place(el.offsetLeft, el.offsetTop); };
  new ResizeObserver(clamp).observe(el);
  window.addEventListener('resize', clamp);
  el.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || e.button !== 0 || !(e.target as HTMLElement).closest('.tuthead')) return;
    if ((e.target as HTMLElement).closest('button')) return;   // R13 C1: the mode switch is not a drag handle
    e.preventDefault();
    const r = el.getBoundingClientRect(), sx = e.clientX, sy = e.clientY;
    el.setPointerCapture(e.pointerId);
    const move = (ev: PointerEvent) => {
      if (ev.pointerId === e.pointerId) place(r.left + ev.clientX - sx, r.top + ev.clientY - sy);
    };
    const up = (ev: PointerEvent) => {
      if (ev.pointerId !== e.pointerId) return;
      el.removeEventListener('lostpointercapture', up);
      el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up);
      try { el.releasePointerCapture(ev.pointerId); } catch { /* ignore */ }
    };
    el.addEventListener('lostpointercapture', up);
    el.addEventListener('pointermove', move); el.addEventListener('pointerup', up);
  });
}
bindTutorialDrag();

function placePreview(plan: Plan | null = null): void {
  const el = $('preview');
  const active = draft?.suspended ? null : plan ?? hoverPlan;
  if (draft && !draft.suspended && !plan) return; // don't recalculate a drag on every sub-cell move
  if (!active || active.kind === 'none') { el.style.display = 'none'; return; }
  el.innerHTML = renderPreview(active, { x, lang, slice });
  el.style.display = 'block';
  // R11.2: clamp the preview to the window and put it above/left near the bottom-right stack.
  const w = el.offsetWidth || 240, h = el.offsetHeight || 120;
  const left = cursor.x + 16 + w > innerWidth - 8 ? cursor.x - w - 16 : cursor.x + 16;
  const top = cursor.y + 16 + h > innerHeight - 8 ? cursor.y - h - 16 : cursor.y + 16;
  el.style.left = `${Math.max(8, Math.min(innerWidth - w - 8, left))}px`;
  el.style.top = `${Math.max(8, Math.min(innerHeight - h - 8, top))}px`;
}

/** Switch the language: store it, rewrite ?lang in place (keeping ?seed), re-render. The session is untouched. */
function setLang(next: Lang): void {
  lang = next;
  storeLang(next);
  try { history.replaceState(history.state, '', `${location.pathname}${withLang(location.search, next)}${location.hash}`); } catch { /* ignore */ }
  render();
}

const show = (id: string, html: string) => { const el = $(id); el.innerHTML = html; el.style.display = html ? '' : 'none'; };

/** R11.1: one pulsing outline on the control the current tutorial step names. */
function applyTutorialFocus(target?: string): void {
  document.querySelectorAll('.tut-focus').forEach((el) => el.classList.remove('tut-focus'));
  if (target) document.querySelectorAll(target).forEach((el) => el.classList.add('tut-focus'));
}

/** The chips can wrap on resize without the game requesting another render. */
function fitSidePanels(): void {
  const bottom = Math.round($('chips').getBoundingClientRect().top - 8);
  document.documentElement.style.setProperty('--panel-bottom', `${Math.max(180, bottom)}px`);
}
window.addEventListener('resize', fitSidePanels);

const prefs = (): MenuPrefs => ({ theme: look, guidance: ui.guidanceMode, banner: ui.banner, time });

/** The city behind the desk: the picked chapter's opening save, or a new game's town. */
const backdropKey = (c: MenuChapter) => (c.menu.entry.kind === 'checkpoint' ? c.menu.entry.checkpoint : c.menu.backdrop ?? 'new');
async function readBackdrop(key: string): Promise<void> {
  if (backdropsAsked.has(key)) return;
  backdropsAsked.add(key);
  try {
    backdrops.set(key, sessionFromSave(played, await readLater(CHECKPOINT_PATH[key]!)).session);
  } catch (error) {
    console.error(error);
    menuNote = { what: MENU.checkpointError, warn: true };
  }
  if (menu) render();
}

/** Put the core of the basin in the clear part of the window, between the dossier and the right edge. */
function frameBackdrop(): void {
  const left = innerWidth > 760 ? $('dossier').getBoundingClientRect().right : 0;
  map.frame('basin');
  map.centerOn([BACKDROP_CORE], (left + innerWidth) / 2, innerHeight * .5, 13);
}
window.addEventListener('resize', () => { if (menu && backdropShown) frameBackdrop(); });

/** The last city fades out over the next one. */
function fadeBackdrop(): void {
  const from = $('map') as HTMLCanvasElement, fade = $('menuFade') as HTMLCanvasElement;
  fade.width = from.width; fade.height = from.height;
  fade.getContext('2d')!.drawImage(from, 0, 0);
  fade.classList.remove('go');
  fade.style.opacity = '1';
  requestAnimationFrame(() => requestAnimationFrame(() => { fade.classList.add('go'); fade.style.opacity = '0'; }));
}

/** The title screen: the planning desk over the picked chapter's city. The session in play is never touched here. */
function renderTitle(): void {
  document.body.classList.add('at-menu');
  document.body.classList.remove('modern-city');
  document.documentElement.lang = htmlLang(lang);
  const theme = resolveTheme(look, picked.theme), key = backdropKey(picked);
  document.documentElement.dataset.chapter = theme;
  document.title = pageTitle(lang);
  if (key === 'new' && !backdrops.has(key)) backdrops.set(key, newSession(played, seed));
  const city = backdrops.get(key), latest = latestSlot(slice);
  $('mainmenuBody').innerHTML = renderMainMenu({ lang, slice, chapter: picked, look: theme, prefs: prefs(),
    ...(city ? { city } : {}), ...(latest ? { latest } : {}), ...(menuNote && menu === 'home' ? { note: menuNote } : {}) });
  $('mainmenu').style.display = 'block';
  if (!city) { void readBackdrop(key); return; }
  if (backdropShown === key) return;
  if (backdropShown) fadeBackdrop();
  backdropShown = key;
  standOn(played); map.subject = 'city'; map.analytic = false;
  map.setDrawMode(false); map.setPointMode(false); map.setZoneMode(false); map.setGhost(null);
  map.setScene(sceneOf(city, slice, { layer: 'land_use', guide: false, ground, plan: null, selected: null }));
  frameBackdrop();
}

/** Bring the lot on offer into view, clear of its panel. */
function showLot(): void {
  const lot = ui.opts.sell && saleOffer(x, ui.opts.sell), W = x.state.grid.width;
  if (lot?.runs.length && !inCity) map.centerOn(cellsOfRuns(lot.runs, x.state.grid).map((c) => [c % W, Math.floor(c / W)] as const), innerWidth * 0.68, innerHeight * 0.42, 16);
}
function render(): void {
  if (menu) { keepFocus(() => { renderTitle(); renderMenus(); }); return; }
  document.body.classList.remove('at-menu');
  standOn(x.slice);
  document.body.classList.toggle('modern-city', map.modern);
  backdropShown = null;
  if (editor && x.mode !== 'turn') setEditor(null);
  if (x.mode !== 'turn' && isBuildTool(ui.tool)) ui.tool = 'select';   // tools are off mid-quarter and after the end
  if (x.mode === 'paused' && unanswered(x).length) { ui.decisions = true; ui.drawer = null; }
  // R13 A2: a modal owns the screen; #drawer is never visible behind #briefing or #decisions
  if (ui.decisions || (ui.briefing && x.mode === 'turn')) ui.drawer = null;
  const v = view();
  const tut = !editor && x.mode === 'turn' && !ui.briefing && !ui.decisions && !ui.drawer ? tutorialView(x, ui, slice) : undefined;
  if (tut) ui.tutorialStep = tut.step;                                  // action steps advance from the state
  document.documentElement.lang = htmlLang(lang);
  document.documentElement.dataset.chapter = resolveTheme(look, map.modern ? 'glass' : chapterLook(x.state, slice).theme);
  document.title = pageTitle(lang);
  show('quarter', renderQuarter(v));
  const fixed = editor?.points.length ? editor : null;
  const plan = fixed ? reviewPlan(x, ui.opts, fixed)
    : draft && (draft.suspended ? finishDraft(x, ui.opts, draft, heldRemoval) : preview(x, ui.opts, draft));
  if (fixed) {
    const quote = JSON.stringify(plan);
    if (shownQuote !== undefined && shownQuote !== quote) changedQuote = true;
    shownQuote = quote;
  }
  const review = draft?.suspended && plan ? renderPreview(plan, v) : null;
  const presentation = resolveCityPresentation({
    preference: ui.cityView,
    layer: ui.layer,
    tool: ui.tool,
    turnMode: x.mode === 'turn',
    draftTool: draft?.gesture.tool ?? null,
    reviewTool: editor?.tool ?? null,
    tutorial: tut ?? null,
    inspectorLayer: ui.inspectorLayer ?? null,
  });
  lastPresentation = presentation;
  const buildingNow = !draft?.suspended && !opening && isBuildTool(ui.tool) && x.mode === 'turn';
  const selKey = ui.selected ? `${ui.selected.x},${ui.selected.y}` : null;
  const newlySelected = selKey !== null && selKey !== prevSelectedKey;
  prevSelectedKey = selKey;
  const inspectorOpen = !!(fixed && plan) || (review === null && !editor && !OWN_PANEL(ui.tool) && (ui.selected !== null || ui.accessStart !== undefined));
  const activeEl = document.activeElement as HTMLElement | null;
  const overlayFocused = activeEl?.closest<HTMLElement>('#overlay [data-act], #overlay [data-ui]')
    ? sameControl(activeEl)
    : activeEl?.closest('#overlay details.atlas-key > summary') ? '#overlay details.atlas-key > summary' : '';
  const keyWasOpen = !!$('overlay').querySelector('details.atlas-key')?.hasAttribute('open');
  const layerSelect = inCity
    ? renderCityLayerSelect(presentation.layer, presentation.showZones, ui.cityView, lang, presentation.forced)
    : undefined;
  const planningLegend = inCity && presentation.mode === 'planning'
    ? renderCityPlanningLegend(presentation.layer, presentation.showZones, buildingNow, lang, x.state)
    : undefined;
  show('overlay', viewBar(lang, inCity, opening, unavailable, focusCell(), review, !!x.state.traffic, crowdStyle, {
    modern: map.modern,
    placesOpen: ui.drawer === 'places',
    presentation,
    layerSelect,
    planningLegend,
    showHint: !ui.cityHintSeen && !inspectorOpen,
  }) + (inCity || review !== null || fixed ? '' : renderOverlaySelect(v)));
  if (keyWasOpen && !newlySelected) $('overlay').querySelector('details.atlas-key')?.setAttribute('open', '');
  if (newlySelected) $('overlay').querySelector('details')?.removeAttribute('open');
  if (overlayFocused) document.querySelector<HTMLElement>(overlayFocused)?.focus({ preventScroll: true });
  // A held draft takes visual priority, without changing the player's selection.
  const focused = document.activeElement?.closest<HTMLElement>('#inspector [data-act]')?.dataset.act;
  const cellOpen = $('inspector').querySelector<HTMLDetailsElement>('details[data-key=cell]')?.open;
  const placesOpen = !newlySelected && $('inspector').querySelector<HTMLDetailsElement>('details[data-key=places]')?.open;
  show('inspector', fixed && plan ? renderReview(plan, v, {
    tool: fixed.tool, points: fixed.points, ...(fixed.attach ? { attach: fixed.attach } : {}),
    choices: fixed.tool === 'station' ? roadChoices(x, fixed.points[0]!).length : 0, changed: changedQuote,
  }) : review === null && !editor && !OWN_PANEL(ui.tool) ? renderInspector(v) : '');   // these tools need the map its panel would cover
  const cellFold = $('inspector').querySelector<HTMLDetailsElement>('details[data-key=cell]');
  if (cellFold && cellOpen) cellFold.open = true;
  const placesFold = $('inspector').querySelector<HTMLDetailsElement>('details[data-key=places]');
  if (placesFold && placesOpen) placesFold.open = true;
  if (focused && fixed) $('inspector').querySelector<HTMLButtonElement>(`[data-act="${focused}"]`)?.focus({ preventScroll: true });
  const held = document.activeElement?.closest<HTMLElement>('#drawer, #flyout') ? sameControl(document.activeElement as HTMLElement) : '';
  show('rail', renderRail(v));
  show('flyout', review !== null || fixed || ui.tool === 'select' || ui.drawer ? '' : renderFlyout(v));
  if (inCity) {
    const guide = $('flyout').querySelector<HTMLInputElement>('[data-ui="guide"]');
    if (guide) {
      guide.disabled = true;
      guide.parentElement?.append(lang === 'zh' ? '（仅二维）' : ' (2D only)');
    }
  }
  show('chips', renderChips(v));
  fitSidePanels();
  show('stack', renderStack(v));
  $('signals').append($('indicators'));
  const drawerBody = $('drawer').querySelector<HTMLElement>('.drawer-body');
  const prevDrawerScroll = ui.drawer && ui.drawer === lastDrawer ? drawerBody?.scrollTop : undefined;
  const openFolds = ui.drawer === lastDrawer ? Array.from($('drawer').querySelectorAll<HTMLDetailsElement>('details[data-key][open]')).map((d) => d.dataset.key) : [];
  show('drawer', renderDrawer(v));
  $('drawer').querySelectorAll<HTMLDetailsElement>('details[data-key]').forEach((d) => { if (openFolds.includes(d.dataset.key)) d.open = true; });
  if (ui.drawer && prevDrawerScroll !== undefined) {
    const nextBody = $('drawer').querySelector<HTMLElement>('.drawer-body');
    if (nextBody) nextBody.scrollTop = prevDrawerScroll;
  }
  if (held) document.querySelector<HTMLElement>(held)?.focus({ preventScroll: true });   // a slider keeps the keyboard while it is moved
  lastDrawer = ui.drawer;
  show('tutorial', tut && !ui.selected && review === null ? renderTutorial(v) : '');
  applyTutorialFocus(tut?.target);
  // R13: keep the open card's fold and scroll position across a re-render (an answer must not jump the list)
  const decisionsEl = $('decisions');
  const prevMore = decisionsEl.querySelector<HTMLDetailsElement>('details.more')?.open;
  const prevScroll = decisionsEl.querySelector<HTMLElement>('.modal-body')?.scrollTop;
  show('decisions', ui.decisions ? renderDecisions(v) : '');
  const briefingOn = ui.briefing && x.mode === 'turn' && !ui.decisions;
  show('briefing', briefingOn ? renderBriefing(v) : '');
  if (briefingOn && !briefingShown) { const b = $('briefing').querySelector<HTMLElement>('.modal-body'); if (b) b.scrollTop = 0; }
  if (ui.decisions && !decisionsShown) {
    const body = decisionsEl.querySelector<HTMLElement>('.modal-body');
    if (body) body.scrollTop = 0;
    if (briefingShown && !unanswered(x).length) {
      decisionsEl.querySelector<HTMLElement>('[data-open-offer]')?.scrollIntoView({ block: 'start' });
    }
  }
  else if (ui.decisions && decisionsShown) {
    const body = $('decisions').querySelector<HTMLElement>('.modal-body');
    const more = $('decisions').querySelector<HTMLDetailsElement>('details.more');
    if (more && prevMore !== undefined) more.open = prevMore;
    if (body && prevScroll !== undefined) body.scrollTop = prevScroll;
  }
  briefingShown = briefingOn; decisionsShown = ui.decisions;
  $('dim').style.display = briefingOn || ui.decisions ? 'block' : 'none';
  const tutCells = (tut?.tip === BLOCK_LESSON && ui.selected ? undefined : tut?.cells)?.map(([tx, ty]) => cellIndex(tx, ty, x.state.grid)) ?? null;
  // the part of a block marked for another use stays lit while its cards are open
  const marked = ui.tool === 'change' && ui.opts.change?.part?.length ? planGesture(x, { ...ui.opts }, markedGesture(ui.opts.change.part)) : null;
  const lot = ui.tool === 'sell' && ui.opts.sell && !saleLesson(x.state, ui) ? saleOffer(x, ui.opts.sell) : undefined, onOffer = lot?.runs.length ? lotPlan(x, ui.opts.sell!.zone, lot.runs) : null;
  const lit = lot?.runs.length ? { cells: cellsOfRuns(lot.runs, x.state.grid), label: SALE.thisLot } : ui.tool === 'sell' ? null
    : tutCells ? { cells: tutCells, label: tut?.cellLabel ?? T.startHere } : null;
  const sceneLayer = inCity ? presentation.layer : ui.layer;
  const scene: Scene = sceneOf(x, slice, { layer: sceneLayer, guide: ui.guide, historical: planNow(), ground, plan: plan ?? marked ?? onOffer,
    ...(ui.tool === 'bus' || sceneLayer === 'traffic' ? { buses: ui.tool === 'bus' ? ui.opts.stops ?? [] : [] } : {}),
    selected: ui.accessStart || (review === null && !editor) ? ui.selected : null, suggestion: ui.accessStart,
    ...(editor ? { review: { points: editor.points, path: editor.tool === 'road' ? reviewPath(editor.points) : editor.points,
      hoverPath: [], ...(editor.attach ? { attach: editor.attach } : {}) } } : {}),
    previewCells: draft ? [cellIndex(...draft.gesture.to, x.state.grid)] : undefined,
    tutorial: lit && { cells: lit.cells, label: pick(lit.label, lang) } });
  // the finished city shows its own colours in 3D, with no planning paint on the ground
  if (map.modern && inCity && ui.layer === 'land_use') { scene.overlay = null; scene.zones = new Uint8ClampedArray(scene.zones.length); }
  map.subject = ui.subject ?? 'city';
  map.analytic = ui.layer !== 'land_use' && ui.layer !== 'plan_1984';
  const adapter = activeMap();
  fixedScene = editor ? scene : null;
  if (inCity && city) {
    city.setPresentation({ mode: presentation.mode, showZones: presentation.showZones });
    city.setDaylight(daylightFor(time, x.state));
  }
  adapter.setScene(scene);
  if (!canSteer()) dropCameraKeys();
  adapter.setPointMode(!!editor);
  adapter.setDrawMode(buildingNow);
  adapter.setZoneMode((ui.tool === 'zone' || OWN_PANEL(ui.tool)) && x.mode === 'turn');
  if (draft?.suspended || opening || fixed) {
    document.querySelectorAll<HTMLButtonElement | HTMLSelectElement | HTMLInputElement>(
      '#rail button, #flyout button, #flyout select, #flyout input, [data-act="submit"], [data-act="showGap"], [data-act="tutorialBlock"]',
    ).forEach(el => el.disabled = true);
  }
  updateGhost();                                       // R13 B3: the structure ghost follows the tool and state
  if (tut?.step === 3 && tutorialFocusStep !== 3) {
    if (inCity) locate(STARTER_FROM);
    else map.centerOn(tut.cells ?? [], innerWidth * .5, innerHeight * .42, 30);
    tutorialFocusStep = 3;
  }
  else if (tut?.step !== 3) tutorialFocusStep = -1;
  // the factories, orchard or land this lesson outlines may lie under its own panel or off the map: bring them into view, once
  if ((tut?.tip === 'convert' || tut?.tip === 'land-sale' || tut?.tip === 'parks') && tut.cells?.length && focusedTip !== tut.tip) {
    if (inCity) locate(tut.cells[0]!);
    else map.centerOn(tut.cells, innerWidth * .42, innerHeight * .42, 12);
  }
  focusedTip = tut?.tip;
  placePreview(editor ? null : plan);
  const verdict = renderVerdict(v);
  if (verdict === undefined || gameMenu || ui.inspectVerdict) $('verdict').style.display = 'none';
  else { $('verdictBody').innerHTML = verdict; $('verdict').style.display = 'flex'; }
  keepFocus(renderMenus);
}

/** The sheets over everything else: Load, the Game menu and Settings. */
function renderMenus(): void {
  const slots = listSlots(slice);
  const sheet = (id: string, html: string | false) => {
    $(id).style.display = html ? 'flex' : 'none';
    if (html) $(`${id}Body`).innerHTML = html;
  };
  if (!menu) $('mainmenu').style.display = 'none';
  sheet('loadmenu', menu === 'load' && renderLoad(lang, slots, menuNote));
  sheet('gamemenu', gameMenu && !menu && renderGameMenu(lang, x, slots, menuNote, ui.fileCopy));
  sheet('settings', settings && (!!menu || gameMenu) && renderSettings(lang, prefs()));
}

/** The menus are drawn afresh on every change: give the keyboard back the button it was on, and the scroll its place. */
function keepFocus(draw: () => void): void {
  const at = document.activeElement as HTMLElement | null;
  const box = at?.closest('#mainmenu, .menu-modal'), same = box && at?.dataset.act ? sameControl(at) : '', scroll = document.querySelector('.dossier-body')?.scrollTop ?? 0;
  draw();
  document.querySelector('.dossier-body')?.scrollTo(0, scroll);
  if (same) document.querySelector<HTMLElement>(same)?.focus({ preventScroll: true });
}

/** A selector for the same control after its panel is drawn again; empty for one without a name of its own. */
function sameControl(at: HTMLElement): string {
  const box = at.closest('[id]:not(input):not(button)');
  if (!box || !(at.dataset.act || at.dataset.ui)) return '';
  return `#${box.id} ${Object.entries(at.dataset).map(([k, v]) => `[data-${k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}="${CSS.escape(v ?? '')}"]`).join('')}`;
}

/** R13 C1: switch guidance without touching the run; the choice is stored as the default for new games. */
function setGuidance(mode: GuidanceMode): void {
  ui.guidanceMode = mode;
  if (mode === 'low') {
    // switching mid-run should not dump every past unlock at once: only features opening from now on get a badge
    const seen = new Set(ui.seenUnlocks);
    for (const n of UNLOCK_NOTICES) if (x.state.events.unlocked.includes(n.key)) seen.add(n.key);
    ui.seenUnlocks = [...seen];
  }
  storeGuidanceMode(mode);
}

/** The guidance state a save carries: the mode and what has already been shown or dismissed. */
const guidanceSave = (): GuidanceSave => ({ guidanceMode: ui.guidanceMode, seenTips: ui.seenTips, seenUnlocks: ui.seenUnlocks, fileCopy: ui.fileCopy });

/** Mark one one-time dialogue seen, so no reload or mode switch repeats it. */
function markTip(id: string): void {
  if (!ui.seenTips.includes(id)) ui.seenTips = [...ui.seenTips, id];
}

/** Start a fresh UI over session `next`: a new game opens with the guide, a loaded one without it. */
function adopt(next: Session, fresh: boolean, g?: GuidanceSave): void {
  resetViews();
  x = next;
  autosaved = undefined;
  ui.fileCopy = g?.fileCopy ?? newFileCopy(x.state.turn);
  ui.chapterStart = false;
  standOn(x.slice);
  map.frame('basin');
  ui.layer = 'land_use'; ui.subject = 'city'; ui.cityView = 'city'; ui.inspectorLayer = null; ui.guide = false; ui.planId = undefined;
  $('tutorial').removeAttribute('style');
  $('tutorial').classList.remove('dragged');
  const loadedOver = !fresh && x.mode === 'over';
  ui.briefing = !loadedOver;
  const at1984 = !fresh && x.state.turn >= 20;             // a built city opens on its core
  ui.selected = at1984 ? { x: CHECKPOINT_1984_FOCUS[0], y: CHECKPOINT_1984_FOCUS[1] } : null;
  ui.drawer = null;
  ui.places = NO_FILTERS;
  ui.inspectVerdict = loadedOver;
  if (fresh) {
    ui.seenTips = []; ui.seenUnlocks = [];                  // one-time guidance restarts with the run
    ui.tutorial = ui.guidanceMode === 'full';
  } else {
    if (g) { ui.guidanceMode = g.guidanceMode; ui.seenTips = [...g.seenTips]; ui.seenUnlocks = [...g.seenUnlocks]; }
    ui.tutorial = false;
  }
  ui.tutorialStep = 0;
  ui.scrutinySeen = !fresh && x.state.climate.scrutiny > 0;
  ui.sezReported = !fresh && x.state.sez.opened !== undefined;
  briefingShown = false; decisionsShown = false; tutorialFocusStep = -1;
}

/** Load save text from a slot or a file; a failure stays on the open menu with its reason. */
function loadText(text: string | undefined, source: string): void {
  if (text === undefined) { menuNote = { what: MENU.badFile, detail: source, warn: true }; return; }
  try {
    const { session, contentMatches, ui: saveUi } = sessionFromSave(played, text);
    adopt(session, false, saveUi);
    menu = null; gameMenu = false;
    menuNote = contentMatches ? undefined : { what: MENU.otherContent, warn: true };
    if (!contentMatches) gameMenu = true;            // show the warning once, in the Game menu
  } catch (e) {
    menuNote = { what: MENU.badFile, detail: e instanceof Error ? e.message : String(e), warn: true };
  }
}

/** Open the 2025 city in the game's own style, in 3D at `focus`. */
async function openModern100m(focus: XY): Promise<void> {
  const prevGuidance = ui.guidanceMode;
  try {
    const [save, land] = await Promise.all([modernSaveUrl, modernGroundUrl].map(async (url) => {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.text();
    }));
    const { session } = sessionFromSave(played, save!), ground = modernSlice(played, JSON.parse(land!));
    adopt({ ...session, slice: ground }, false);
    menu = null; gameMenu = false; menuNote = undefined;
    ui.guidanceMode = prevGuidance;
    const { width, height } = x.state.grid;
    ui.selected = { x: Math.max(0, Math.min(width - 1, focus[0])), y: Math.max(0, Math.min(height - 1, focus[1])) };
    render();
    locate([ui.selected.x, ui.selected.y]);
    await switchView();
    ui.selected = null;                        // the whole view, with no panel over it
    render();
  } catch (error) {
    console.error(error);
    menuNote = { what: MENU.modernError, detail: error instanceof Error ? error.message : String(error), warn: true };
    render();
  }
}

/** Every view reads the ground through `slice`, so changing it swaps the land under the map. */
function standOn(next: Slice): void {
  if (slice === next) return;
  slice = next;
  map.stand(next, next !== played);
}

/** Autosave at each new turn's start; quietly skipped when storage refuses it. */
function autosave(): void {
  if (canSave(x) && writeSlot(x, 'auto', new Date().toISOString(), undefined, guidanceSave())) autosaved = x;
}

/** Record an export or a "Later". The autosave of this turn learns it too, without the choices made since. */
function setFileCopy(copy: FileCopy): void {
  ui.fileCopy = copy;
  if (autosaved?.turnStart !== x.turnStart) return;
  const at = listSlots(slice).find((s) => s.slot === 'auto')?.savedAt;     // its time stays, so Continue still picks the newest save
  if (at) writeSlot(autosaved, 'auto', at, undefined, guidanceSave());
}

function exportSave(): void {
  if (!canSave(x)) { menuNote = { what: MENU.saveOnlyAtTurnStart, warn: true }; return; }
  setFileCopy(fileCopied(x.state.turn));
  const url = URL.createObjectURL(new Blob([sessionToSave(x, guidanceSave())], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url; a.download = exportName(x.state);
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
  menuNote = { what: MENU.copySaved, detail: a.download };
}

($('importFile') as HTMLInputElement).addEventListener('change', async (e) => {
  const input = e.target as HTMLInputElement, file = input.files?.[0];
  input.value = '';
  if (!file) return;
  loadText(await file.text(), file.name);
  render();
});

const act = (a: Parameters<typeof enqueue>[1]) => { x = enqueue(x, a); render(); };

document.addEventListener('click', (e) => {
  const t = (e.target as HTMLElement).closest<HTMLElement>('[data-act]');
  if (!t) return;
  const d = t.dataset;
  clicks.clear();
  delete ui.toast;
  if (!['quickMode', 'reviewMode', 'switchView', 'jump', 'lang'].includes(d.act!)) delete ui.accessStart;
  switch (d.act) {
    case 'findRoadAccess': {
      if (draft || editor?.points.length || (ui.tool !== 'road' && ui.tool !== 'station')) return;
      clearBuildRefusal();
      ui.accessStart = findRoadAccess(x, ui.opts, ui.tool, ui.selected ? [ui.selected.x, ui.selected.y] : STARTER_FROM) ?? null;
      if (ui.accessStart) {
        const [x, y] = ui.accessStart.start;
        ui.selected = { x, y };
        locate(ui.accessStart.start);
      }
      break;
    }
    case 'reviewMode':
      clearBuildRefusal();
      if (!draft && (ui.tool === 'road' || ui.tool === 'station')) setEditor(createReview(ui.tool));
      break;
    case 'quickMode': clearBuildRefusal(); setEditor(null); break;
    case 'reviewQueue': case 'reviewUndo': case 'reviewCancel': case 'reviewCycle':
      reviewCommand(d.act); return;
    case 'switchView': void switchView(); return;
    case 'cityView': {
      const next = d.view as CityPresentation | undefined;
      if (next !== 'city' && next !== 'planning') return;
      // A forced view never overwrites the player's saved 3D preference when its active button is clicked.
      if (lastPresentation?.forced) return;
      ui.cityView = next;
      ui.cityHintSeen = true;
      // Choosing City closes optional analysis overlays; Planning keeps the selected planning layer.
      if (next === 'city') { ui.layer = 'land_use'; ui.subject = 'city'; }
      break;
    }
    case 'dismissCityHint': ui.cityHintSeen = true; break;
    case 'crowdStyle': {
      const next = d.style;
      if (next && (CROWD_STYLES as readonly string[]).includes(next)) {
        crowdStyle = next as CrowdStyle;
        city?.setCrowdStyle(crowdStyle);
        const keyWasOpen = $('overlay').querySelector('details.atlas-key')?.hasAttribute('open');
        render();
        if (keyWasOpen) $('overlay').querySelector('details.atlas-key')?.setAttribute('open', '');
      }
      return;
    }
    case 'jump': {
      const focus = focusCell();
      if (focus) locate(focus);
      return;
    }
    case 'finishDraft':
      if (draft?.suspended) commit(finishDraft(x, ui.opts, draft, heldRemoval));
      return;
    case 'cancelDraft': draft = null; break;
    // R12: menus
    case 'menuModernVector': {
      t.setAttribute('disabled', '');
      const initialCell = !menu ? (focusCell() ?? undefined) : undefined;
      void import('./city-2025/view.js').then(({ openCity2025 }) => {
        if (t.isConnected) openCity2025({
          lang,
          ...(initialCell ? { initialCell } : {}),
          onLang: setLang,
          onCompare100m: (cell) => { void openModern100m(cell); },
        });
      }).catch((error) => {
        console.error(error);
        menuNote = { what: MENU.modernError, warn: true };
        render();
      }).finally(() => t.removeAttribute('disabled'));
      return;
    }
    case 'menuChapter': picked = MENU_CHAPTERS.find((c) => c.id === d.id) ?? picked; menuNote = undefined; break;
    case 'menuStart': {
      const entry = picked.menu.entry;
      if (entry.kind === 'new') { adopt(newSession(played, seed), true); menu = null; menuNote = undefined; break; }
      if (entry.kind === 'upcoming') return;
      const path = CHECKPOINT_PATH[entry.checkpoint]!;
      t.setAttribute('disabled', '');
      void readLater(path).then((text) => {
        loadText(text, path);
        ui.chapterStart = !menu && chapterLook(x.state, slice).id === picked.id;
      }).catch((error) => {
        console.error(error);
        menuNote = { what: MENU.checkpointError, warn: true };
      }).finally(render);
      return;
    }
    case 'menuLoadPage': menu = 'load'; menuNote = undefined; break;
    case 'menuLoadClose': menu = 'home'; menuNote = undefined; break;
    case 'menuHome': resetViews(); menu = 'home'; gameMenu = false; menuNote = undefined; break;
    case 'settings': settings = true; break;
    case 'settingsClose': settings = false; break;
    case 'theme': if (isThemePreference(d.mode)) { look = d.mode; storeTheme(look); } break;
    case 'timeOfDay': time = timeOfDay(d.mode); storeTime(time); city?.setDaylight(daylightFor(time, x.state)); break;
    case 'menuLoad': {
      const before = x;
      loadText(readSlot(d.slot as SlotId), d.slot ?? '');
      if (d.slot === 'auto' && x !== before) autosaved = x;
      break;
    }
    case 'menuDelete': deleteSlot(d.slot as SlotId); menuNote = undefined; break;
    case 'menuSave':
      menuNote = !canSave(x) ? { what: MENU.saveOnlyAtTurnStart, warn: true }
        : writeSlot(x, d.slot as SlotId, new Date().toISOString(), undefined, guidanceSave()) ? { what: MENU.savedHere, detail: `${pickSlot(d.slot)}` }
        : { what: MENU.storageFull, warn: true };
      break;
    case 'menuExport': exportSave(); break;
    case 'copyExport': exportSave(); ui.toast = MENU.copySaved; menuNote = undefined; break;
    case 'copyLater': setFileCopy(remindLater(ui.fileCopy, x.state.turn)); break;
    case 'menuImport': ($('importFile') as HTMLInputElement).click(); return;
    case 'gameMenu':
      if (opening) { generation++; opening = false; }
      gameMenu = true; menuNote = undefined; break;
    case 'gameMenuClose': gameMenu = false; menuNote = undefined; break;
    case 'lang': if (isLang(d.lang) && d.lang !== lang) setLang(d.lang); return;
    case 'tool':
      // R11.1: choosing a tool is also how a player leaves the briefing or the decisions modal;
      // the tool switch was happening behind the open modal, so the click looked dead.
      setEditor(null);
      ui.tool = d.tool as Tool; draft = null; ui.drawer = null;
      if (inCity && isBuildTool(ui.tool)) ui.cityHintSeen = true;
      clearBuildRefusal();
      delete ui.opts.pace;                                 // R13: Push/All-out never leaks across tools
      ui.briefing = false; ui.decisions = false;
      if (!inCity && isBuildTool(ui.tool) && x.mode === 'turn') map.ensureBuildView();   // R11.1: open at a buildable scale
      break;
    case 'showGap': {
      setEditor(null);
      const gx = Number(d.x), gy = Number(d.y);
      ui.tool = 'road'; draft = null; ui.drawer = null; ui.decisions = false; ui.briefing = false;
      clearBuildRefusal();
      if (inCity) { locate([gx, gy]); break; }
      map.ensureBuildView();
      map.centerOn([[gx, gy]], innerWidth * 0.66, innerHeight * 0.56, 12);
      break;
    }
    case 'showLot': {
      const at: [number, number] = [Number(d.x), Number(d.y)];
      ui.tool = 'select'; draft = null; ui.drawer = null; ui.selected = { x: at[0], y: at[1] };
      if (inCity) { locate(at); break; }
      map.ensureBuildView();
      map.centerOn([at], innerWidth * 0.5, innerHeight * 0.5, 12);
      break;
    }
    case 'mapFitOld': map.frame('old'); return;
    case 'mapFitBasin': map.frame('basin'); return;
    case 'mapExample': map.frame('example'); return;
    case 'mapSubject':
      ui.subject = d.id as UiState['subject']; ui.layer = 'land_use'; break;
    case 'mapPlan': ui.guide = !ui.guide; break;
    case 'planYear': ui.planId = PLAN_IDS.find((id) => id === d.id); ui.guide = true; break;
    case 'mapGround': ui.layer = ui.layer === 'ground_1987' ? 'land_use' : 'ground_1987'; break;
    case 'dockGuide': $('tutorial').removeAttribute('style'); $('tutorial').classList.remove('dragged'); break;
    case 'mapFitPlayable': map.fitPlayable(); return;
    case 'mapFitAll': map.fitAll(); return;
    case 'mapZoomIn': activeMap().zoomBy(1.25, true); return;
    case 'mapZoomOut': activeMap().zoomBy(1 / 1.25, true); return;
    case 'focusZone': {
      const z = x.state.zones.find((q) => q.id === Number(d.zone));
      if (!z) break;
      const cells = cellsOfRuns(z.runs, x.state.grid), W = x.state.grid.width;
      if (!cells.length) break;
      ui.briefing = false; ui.decisions = false; ui.drawer = null;
      const first = cells[0]!;
      ui.selected = { x: first % W, y: Math.floor(first / W) };
      if (inCity) locate([ui.selected.x, ui.selected.y]);
      else map.centerOn(cells.map((c) => [c % W, Math.floor(c / W)] as const), innerWidth * 0.5, innerHeight * 0.45, 16);
      break;
    }
    case 'focusArea':
      ui.selected = null;                       // R11.2: do not leave a stale inspector on another area
      map.focusArea(Number(d.id));
      break;
    case 'use': ui.opts.use = d.use as LandUse; break;
    // zoning-and-redevelopment.md §6.2: a block's own changes, from its panel
    case 'density': if (ui.density) delete ui.density; else ui.density = 'open'; break;
    case 'densityTier': ui.density = d.tier as Intensity; break;
    case 'densityQueue': case 'ground': {
      const zone = ui.selected && zoneAt(ui.selected);
      if (!zone) break;
      const q = d.kind ? undefined : ui.density && ui.density !== 'open' ? densityQuote(x, zone, ui.density) : undefined;
      const plan = d.kind ? groundOffers(x, zone).find((o) => o.kind === d.kind)?.plan : d.build === '1' ? q?.build : q?.plan;
      if (plan) x = applyPlan(cleared(x), plan);
      delete ui.density;
      break;
    }
    case 'blockServices': {   // needs-and-mood §18: the block's own school and clinic, on or off
      const zone = ui.selected && zoneAt(ui.selected);
      if (zone) x = enqueue(cleared(x), { type: 'edit_zone', zone, services: d.on === '1' });
      break;
    }
    case 'shapeOpen': {
      const zone = ui.selected && zoneAt(ui.selected);
      if (zone) { setEditor(null); draft = null; ui.drawer = null; delete ui.density; ui.tool = 'shape'; ui.opts.shape = { zone, mode: 'add' }; }
      break;
    }
    case 'changeOpen': {
      const zone = ui.selected && zoneAt(ui.selected);
      if (zone) { setEditor(null); draft = null; ui.drawer = null; delete ui.density; ui.tool = 'change'; ui.opts.change = { zone }; }
      break;
    }
    case 'changeTo': if (ui.opts.change) { const { housing: _h, ...rest } = ui.opts.change; ui.opts.change = { ...rest, use: d.use as LandUse, ...(d.for ? { housing: d.for as HousingFor } : {}) }; } break;
    case 'changeAll': if (ui.opts.change) { const { part: _part, ...rest } = ui.opts.change; ui.opts.change = rest; } break;
    case 'changePart':
      if (ui.opts.change) {
        ui.opts.change = { ...ui.opts.change, part: [] };
        const z = x.state.zones.find((q) => q.id === ui.opts.change!.zone), W = x.state.grid.width;
        if (z && !inCity) map.centerOn(cellsOfRuns(z.runs, x.state.grid).map((c) => [c % W, Math.floor(c / W)] as const), innerWidth * 0.68, innerHeight * 0.44, 15);
      }
      break;
    case 'changeQueue': {
      const q = ui.opts.change && useQuote(x, ui.opts.change), plan = d.move === '1' ? q?.move : q?.plan;
      if (plan) x = applyPlan(cleared(x), plan);
      ui.tool = 'select';
      delete ui.opts.change;
      break;
    }
    case 'changeDone': ui.tool = 'select'; delete ui.opts.change; break;
    case 'saleOpen': {
      const zone = ui.selected && zoneAt(ui.selected);
      if (zone) { setEditor(null); draft = null; ui.drawer = null; delete ui.density; ui.tool = 'sell'; ui.opts.sell = { zone }; showLot(); }
      break;
    }
    case 'saleSize': if (ui.opts.sell) ui.opts.sell = { zone: ui.opts.sell.zone, size: Number(d.n) }; showLot(); break;
    case 'saleMark':
      if (ui.opts.sell) {
        ui.opts.sell = { zone: ui.opts.sell.zone, part: [] };
        const z = x.state.zones.find((q) => q.id === ui.opts.sell!.zone), W = x.state.grid.width;
        if (z && !inCity) map.centerOn(cellsOfRuns(z.runs, x.state.grid).map((c) => [c % W, Math.floor(c / W)] as const), innerWidth * 0.68, innerHeight * 0.44, 15);
      }
      break;
    case 'saleQueue': {
      const o = ui.opts.sell && saleOffer(x, ui.opts.sell), plan = d.mode === 'agreed' ? o?.agreed : o?.auction;
      if (plan) x = applyPlan(cleared(x), plan);
      ui.tool = 'select';
      delete ui.opts.sell;
      break;
    }
    case 'saleDone': ui.tool = 'select'; delete ui.opts.sell; break;
    case 'saleHelp': ui.saleHelp = true; break;
    case 'saleRead': ui.saleHelp = false; markTip(SALE_LESSON); break;
    case 'shapeMode': if (ui.opts.shape) ui.opts.shape = { ...ui.opts.shape, mode: d.mode as 'add' | 'trim' }; break;
    case 'shapeDone': ui.tool = 'select'; delete ui.opts.shape; break;
    case 'busNewFleet': ui.opts.fleet = Math.max(1, Math.min(MAX_LINE_FLEET, (ui.opts.fleet ?? 3) + Number(d.d))); break;
    case 'busClear': delete ui.opts.stops; break;
    case 'busOpen': {
      const plan = openLine(cleared(x), ui.opts.stops ?? [], ui.opts.fleet ?? 3);
      x = applyPlan(cleared(x), plan);
      if (plan.kind === 'actions') delete ui.opts.stops;
      break;
    }
    case 'busFleet': {
      const line = busesNow(x).lines.find((l) => l.id === Number(d.line));
      if (line) x = changeLine(cleared(x), line.id, { fleet: line.fleet + Number(d.d) });
      break;
    }
    case 'busMatch': {
      const line = busesNow(x).lines.find((l) => l.id === Number(d.line));
      const fleet = Math.max(1, Math.min(MAX_LINE_FLEET, Number(d.fleet)));
      if (line) x = changeLine(cleared(x), line.id, { fleet });
      break;
    }
    case 'buildHere': {
      // bureaus.md §4: the search the bureaus use picks the cell; the order joins the queue and the map shows where
      const order = siteFor(x, d.bureau as Bureau, Number(d.area));
      if (!order) { ui.toast = T.noSite; break; }
      const y = enqueue(cleared(x), order);
      if (y.queue.length === x.queue.length) { x = y; break; }
      x = y;
      ui.selected = { x: order.cell[0], y: order.cell[1] };
      ui.toast = T.autoSited;
      locate(order.cell);
      break;
    }
    case 'enlarge': {
      const g = growthAt(x, Number(d.cell));
      if (g) x = enqueue(cleared(x), g.order);
      break;
    }
    case 'boostAllCrews': {
      const rows = worksView(x.state, slice, x.queue);
      let next = x;
      let boosted = 0;
      for (const w of rows) {
        if (w.boost === undefined) continue;
        next = { ...next, queue: next.queue.filter((a) => !(a.type === 'set_works_crews' && a.order === w.id)) };
        next = enqueue(next, { type: 'set_works_crews', order: w.id, crews: w.boost });
        boosted++;
      }
      x = next;
      if (boosted > 0) ui.toast = T.boostAllQueued;
      break;
    }
    case 'busActive': x = changeLine(cleared(x), Number(d.line), { active: d.on === '1' }); break;
    case 'busRemove': x = changeLine(cleared(x), Number(d.line), 'remove'); break;
    case 'roadClass': ui.opts.roadClass = d.cls as RoadClass; break;
    case 'stationKind': ui.opts.stationKind = d.kind === 'gas_turbine' ? 'gas_turbine' : 'power_station'; break;
    case 'intensity': ui.opts.intensity = d.tier as Intensity; break;
    case 'housingFor': ui.opts.housing = d.for as HousingFor; break;
    case 'pace': if (d.pace === 'normal') delete ui.opts.pace; else ui.opts.pace = d.pace as 'push' | 'all_out'; break;   // R9 (§5.6)
    case 'drawer':
      // R13 A2: a locked must-answer modal owns the screen; opening a drawer closes the briefing and decisions
      if (ui.decisions && unanswered(x).length) return;
      if (d.drawer === 'places') { if (ui.drawer === 'places') closePlaces(); else openPlaces(); return; }
      ui.drawer = ui.drawer === d.drawer ? null : d.drawer as DrawerId;
      if (ui.drawer !== null) { ui.briefing = false; ui.decisions = false; }
      break;
    case 'closeDrawer': if (ui.drawer === 'places') { closePlaces(); return; } ui.drawer = null; break;
    case 'placeRegister': if (!(ui.decisions && unanswered(x).length)) openPlaces(d.id); return;
    case 'placeLocate': locatePlace(d.id!); return;
    case 'placesBack': closePlaces(); return;
    case 'placesClear':
      ui.places = { ...NO_FILTERS, ...(ui.places.from ? { from: ui.places.from } : {}) };
      render();
      document.querySelector<HTMLElement>('[data-ui="placeQuery"]')?.focus();
      return;
    case 'bottleneck': {
      // R13 B1: a sick pill opens its drawer and, when it has one, its overlay at the same time
      if (ui.decisions && unanswered(x).length) return;
      if (d.overlay) selectLayer(d.overlay as OverlayLayer);
      if (d.area) ui.area = Number(d.area);
      ui.drawer = (d.drawer as DrawerId | undefined) ?? null;
      ui.decisions = false; ui.briefing = false;
      break;
    }
    case 'decisions': ui.decisions = !ui.decisions; ui.briefing = false; if (ui.decisions) ui.drawer = null; break;
    case 'closeDecisions': ui.decisions = false; break;
    case 'briefing': ui.briefing = true; ui.decisions = false; ui.drawer = null; break;
    case 'toMap': leaveBriefing(); break;
    case 'inspectMap': ui.inspectVerdict = true; ui.drawer = null; ui.decisions = false; ui.briefing = false; break;
    case 'showVerdict': ui.inspectVerdict = false; break;
    case 'unselect': ui.selected = null; delete ui.density; if (OWN_PANEL(ui.tool)) ui.tool = 'select'; break;
    case 'tutorialNext': ui.tutorial = true; ui.tutorialStep = 1; break;
    case 'tutorialBlock':
      x = applyPlan(x, planGesture(x, ui.opts, { tool: 'zone', from: STARTER_FROM, to: STARTER_TO }));
      break;
    case 'tutorialDone': ui.tutorial = false; break;
    case 'scrutinyDone': ui.scrutinySeen = true; break;
    case 'sezDone': ui.sezReported = true; break;
    // R13 C1: the live guidance switch, the dialogue's dismiss/helper actions and the low-guidance badges
    case 'guidance': setGuidance(ui.guidanceMode === 'full' ? 'low' : 'full'); break;
    case 'guidanceSet': if (d.mode === 'full' || d.mode === 'low') setGuidance(d.mode); break;
    case 'slogans': ui.banner = d.mode === 'on'; storeBanner(ui.banner); break;
    case 'tipDone': if (d.tip) markTip(d.tip); break;
    case 'blockHelp': ui.blockHelp = true; break;
    case 'changeHelp': ui.changeHelp = true; break;
    case 'changeRead': ui.changeHelp = false; markTip(CHANGE_LESSON); break;
    case 'blockRead': ui.blockHelp = false; markTip(BLOCK_LESSON); break;
    case 'tipDrawer':
      if (d.tip) markTip(d.tip);
      ui.drawer = (d.drawer as DrawerId | undefined) ?? null;
      ui.briefing = false; ui.decisions = false;
      break;
    case 'dismissUnlock': {
      const key = d.key!;
      if (!ui.seenUnlocks.includes(key)) ui.seenUnlocks = [...ui.seenUnlocks, key];
      const tip = tipOfUnlock(key);
      if (tip) markTip(tip);                       // switching back to full must not repeat it
      break;
    }
    case 'unlock': {
      const key = d.key!;
      if (!ui.seenUnlocks.includes(key)) ui.seenUnlocks = [...ui.seenUnlocks, key];
      const tip = tipOfUnlock(key);
      if (tip) markTip(tip);
      ui.decisions = false; ui.briefing = false;
      if (d.tool === 'zone' && d.overlay === 'land_cover') {
        ui.drawer = null;
        setEditor(null);
        ui.tool = 'zone'; draft = null;
        clearBuildRefusal();
        selectLayer('land_cover');
        ui.toast = T.unlockFillToast;
        const cells = d.fill === 'wetland' || d.fill === 'sea' ? fillCells(d.fill)(x.state, slice) : [];
        if (cells.length) {
          if (inCity) locate(cells[0]!);
          else { map.ensureBuildView(); map.centerOn(cells.slice(0, 24), innerWidth * 0.5, innerHeight * 0.5, 12); }
        } else if (!inCity && x.mode === 'turn') map.ensureBuildView();
        break;
      }
      ui.drawer = (d.drawer as DrawerId | undefined) ?? null;
      break;
    }
    case 'choose':
      // R13: a single-option card ("Noted") stays chosen on a repeated click; only a real choice toggles off
      x = toggleChoice(x, d.card!, d.opt!, d.group === '1');
      break;
    case 'clearAnswer': x = clearAnswer(x, (d.ids ?? '').split(',').filter(Boolean)); break;
    case 'dequeue': removeQueued(Number(d.k)); break;
    case 'submit': {
      const before = x.turnStart;
      x = submit(x);
      if (x.turnStart !== before) ui.chapterStart = false;
      if (x.turnStart !== before && x.mode === 'turn') { ui.briefing = true; ui.decisions = false; ui.drawer = null; autosave(); }
      if (x.mode === 'paused') { ui.decisions = true; ui.drawer = null; }
      if (x.mode === 'over') { ui.decisions = false; ui.drawer = null; }                   // R22: only the closing screen
      break;
    }
    case 'enforce': return act({ type: 'set_enforcement', level: d.v as never });
    case 'quota': return act({ type: 'set_import_quota', level: d.v as never });   // R10d (§5.13)
    case 'permit': return act({ type: 'set_permit_regime', regime: d.v as never });
    case 'cancel': return act({ type: 'cancel_project', project: Number(d.id) });
    case 'team': return act({ type: 'contract_team', team: d.id!, mode: 'pool' });
    case 'buyPower': {
      const kw = Number(d.kw);
      const pw = powerView(x.state, slice);
      const queuedBuyKw = x.queue.filter((a) => a.type === 'buy_power').reduce((n, a) => n + a.kw, 0);
      const remainingRoom = Math.max(0, pw.room - queuedBuyKw);
      if (kw <= 0 || kw > remainingRoom) {
        const max = powerImportMaxKw(x.state, slice.params);
        x = { ...x, error: { what: formatValidationError(x.state, 'power_import_cap', { max, used: max - remainingRoom }) } };
        break;
      }
      ui.toast = { zh: `+${kw} kW · ${T.powerBuyQueued.zh}`, en: `+${kw} kW · ${T.powerBuyQueued.en}` };
      return act({ type: 'buy_power', kw });
    }
    case 'drawCredit': {
      const amount = Number(d.amount);
      ui.toast = { zh: `+¥${amount.toLocaleString('en-US')} · ${T.creditQueued.zh}`, en: `+¥${amount.toLocaleString('en-US')} · ${T.creditQueued.en}` };
      return act({ type: 'draw_credit', amount });
    }
    case 'repayLoan': return act({ type: 'repay_loans', amount: Number(d.amount) });   // R22 (§5.6)
    case 'villageProject': return act({ type: 'commit_project', template: d.template!, area: Number(d.area) });
    case 'villageOpen':
      ui.area = Number(d.area); ui.drawer = 'population';
      render();
      document.getElementById('village-choice')?.scrollIntoView({ block: 'start' });
      return;
    case 'pauseOrder': return act({ type: 'set_works_paused', order: Number(d.id), paused: d.paused === '1' });
    case 'orderCrews': {
      // R13 B2: one allocation per order in the queue; a second click replaces the first instead of stacking
      const order = Number(d.id), crews = Number(d.crews);
      x = { ...x, queue: x.queue.filter((a) => !(a.type === 'set_works_crews' && a.order === order)) };
      return act({ type: 'set_works_crews', order, crews });
    }
    case 'cancelOrder': return act({ type: 'cancel_works', order: Number(d.id) });
    case 'restart':
      adopt(newSession(played, x.seed), true);
      break;
  }
  render();
});
function selectLayer(layer: OverlayLayer) {
  ui.layer = layer;
  ui.subject = ['areas','occupancy','illegal','mood','service_gap'].includes(layer) || layer.startsWith('gap_') ? 'area'
    : ['network','traffic','utilities','held','demand'].includes(layer) ? 'net'
    : ['land_cover','buildable'].includes(layer) ? 'land' : 'city';
}

document.addEventListener('input', (e) => {
  const t = e.target as HTMLInputElement;
  const k = t.dataset.ui;
  if (k === 'placeQuery') {
    // Only the rows change, so a Chinese input method can keep composing in the box.
    const { focus: _focus, gone: _gone, ...rest } = ui.places;
    ui.places = { ...rest, query: t.value };
    $('placeRows').innerHTML = renderPlaceRows(view());
    return;
  }
  if (!k || t.type !== 'range') return;
  const readout = document.querySelector<HTMLElement>(`[data-live="${k}"]`);
  if (!readout) return;
  const v = Number(t.value);
  if (k === 'powerBuyKw') readout.textContent = `${num(v)} kW`;
  else if (k === 'creditDrawAmt' || k === 'repayAmt') readout.textContent = yuan(v);
  else if (k === 'autoPowerShare') readout.textContent = `${v}%`;
  else if (k === 'staffing') readout.textContent = `${num(v)}%`;
  else if (k === 'autoRepayMonths' || k === 'bureauReserve') readout.textContent = `${num(v)}`;
});

document.addEventListener('change', (e) => {
  const t = e.target as HTMLInputElement & HTMLSelectElement;
  switch (t.dataset.ui) {
    case 'layer': {
      selectLayer(t.value as OverlayLayer);
      break;
    }
    case 'placeArea': case 'placeKind': {
      const { focus: _focus, gone: _gone, area, kind, ...rest } = ui.places, next: PlacesUi = { ...rest };
      const a = t.dataset.ui === 'placeArea' ? (t.value === '' ? undefined : Number(t.value)) : area, q = t.dataset.ui === 'placeKind' ? t.value : kind;
      if (a !== undefined) next.area = a;
      if (q) next.kind = q;
      ui.places = next;
      break;
    }
    case 'facility': ui.opts.facility = t.value; break;
    case 'planOnly': ui.opts.planOnly = t.checked; break;
    case 'services': if (t.checked) delete ui.opts.noServices; else ui.opts.noServices = true; break;   // needs-and-mood §18
    case 'guide':
      ui.guide = t.checked;
      break;
    case 'details': ui.details = t.checked; break;
    case 'area': ui.area = Number(t.value); break;
    case 'powerBuyKw': ui.powerBuyKw = Number(t.value); break;
    case 'creditDrawAmt': ui.creditDrawAmt = Number(t.value); break;
    case 'repayAmt': ui.repayAmt = Number(t.value); break;
    case 'busNewFleet': ui.opts.fleet = Math.max(1, Math.min(MAX_LINE_FLEET, Number(t.value))); break;
    case 'busFleet': {
      const lineId = Number(t.dataset.line), fleet = Math.max(1, Math.min(MAX_LINE_FLEET, Number(t.value)));
      x = changeLine(cleared(x), lineId, { fleet });
      break;
    }
    case 'autoPower': {
      const prev = x.queue.filter((a) => a.type === 'set_auto_power').at(-1);
      const share = (prev && prev.type === 'set_auto_power' ? prev.maxBudgetShare : undefined)
        ?? x.state.policy.autoPower?.maxBudgetShare ?? 0.15;
      x = { ...x, queue: x.queue.filter((a) => a.type !== 'set_auto_power') };
      x = enqueue(x, { type: 'set_auto_power', enabled: t.checked, maxBudgetShare: share });
      break;
    }
    case 'autoPowerShare': {
      const share = Math.max(0.05, Math.min(0.4, Number(t.value) / 100));
      const prev = x.queue.filter((a) => a.type === 'set_auto_power').at(-1);
      const enabled = (prev && prev.type === 'set_auto_power' ? prev.enabled : undefined)
        ?? x.state.policy.autoPower?.enabled ?? false;
      x = { ...x, queue: x.queue.filter((a) => a.type !== 'set_auto_power') };
      x = enqueue(x, { type: 'set_auto_power', enabled, maxBudgetShare: share });
      break;
    }
    case 'autoRepay': {
      const prev = x.queue.filter((a) => a.type === 'set_auto_repay').at(-1);
      const months = (prev && prev.type === 'set_auto_repay' ? prev.reserveMonths : undefined)
        ?? x.state.policy.autoRepay?.reserveMonths ?? 6;
      x = { ...x, queue: x.queue.filter((a) => a.type !== 'set_auto_repay') };
      x = enqueue(x, { type: 'set_auto_repay', enabled: t.checked, reserveMonths: months });
      break;
    }
    case 'autoRepayMonths': {
      const months = Math.max(3, Math.min(24, Math.round(Number(t.value))));
      const prev = x.queue.filter((a) => a.type === 'set_auto_repay').at(-1);
      const enabled = (prev && prev.type === 'set_auto_repay' ? prev.enabled : undefined)
        ?? x.state.policy.autoRepay?.enabled ?? false;
      x = { ...x, queue: x.queue.filter((a) => a.type !== 'set_auto_repay') };
      x = enqueue(x, { type: 'set_auto_repay', enabled, reserveMonths: months });
      break;
    }
    case 'staffing': {
      const share = Math.max(MIN_STAFFING, Math.min(MAX_STAFFING, Math.round(Number(t.value)) / 100));
      x = { ...x, queue: x.queue.filter((a) => a.type !== 'set_staffing') };
      if (share !== (x.state.policy.staffing ?? 1)) x = enqueue(x, { type: 'set_staffing', share });
      break;
    }
    case 'bureau': case 'bureauReserve': {
      const cur = effectiveBureaus(x), b = t.dataset.bureau as Bureau;
      const on = t.dataset.ui === 'bureau' ? BUREAUS.filter((k) => (k === b ? t.checked : cur.on.includes(k))) : cur.on;
      const reserveMonths = t.dataset.ui === 'bureau' ? cur.reserveMonths : Math.max(0, Math.min(MAX_BUREAU_RESERVE, Math.round(Number(t.value))));
      x = { ...x, queue: x.queue.filter((a) => a.type !== 'set_bureaus') };
      x = enqueue(x, { type: 'set_bureaus', on, reserveMonths });
      break;
    }
    case 'autoCrews': {
      x = { ...x, queue: x.queue.filter((a) => a.type !== 'set_auto_crews') };
      x = enqueue(x, { type: 'set_auto_crews', enabled: t.checked });
      break;
    }
    default: return;
  }
  render();
});
const cameraKeys = new CameraKeys();
/** The keyboard moves the 3D camera only while nothing covers the map. */
const canSteer = () => inCity && !!city && !opening && !menu && !gameMenu && !settings && !ui.decisions && !ui.briefing && !ui.drawer
  && $('verdict').style.display !== 'flex';
function steerCity(): void { city?.steer(...cameraKeys.way); }
function dropCameraKeys(): void { cameraKeys.clear(); steerCity(); }
window.addEventListener('blur', dropCameraKeys);
document.addEventListener('visibilitychange', () => { if (document.hidden) dropCameraKeys(); });
document.addEventListener('keyup', (e) => { if (cameraKeys.lift(e)) steerCity(); });
document.addEventListener('keydown', (e) => {
  if (canSteer() && !e.altKey && !e.ctrlKey && !e.metaKey && !e.isComposing
    && !(e.target as HTMLElement).closest?.('input, textarea, select, [contenteditable]')) {
    const zoom = zoomKey(e);
    if (zoom) { e.preventDefault(); city!.zoomBy(zoom, true); return; }
    if (cameraKeys.press(e)) { e.preventDefault(); steerCity(); return; }
  }
  if (editor && !menu && !gameMenu && !ui.decisions && !ui.briefing && !ui.drawer) {
    const target = e.target as HTMLElement;
    if (e.repeat || e.isComposing || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey ||
        target.closest?.('input, textarea, select, [contenteditable]')) return;
    const key = e.key.toLowerCase();
    const action = key === 'escape' ? 'reviewCancel' : key === 'backspace' ? 'reviewUndo'
      : key === 'r' && editor.tool === 'station' ? 'reviewCycle'
      : key === 'enter' && !target.closest?.('button, a, summary') ? 'reviewQueue' : null;
    if (action) { e.preventDefault(); reviewCommand(action); return; }
  }
  if (e.key.toLowerCase() === 'v' && !e.altKey && !e.ctrlKey && !e.metaKey && !e.repeat && !e.isComposing
    && !(e.target as HTMLElement).closest?.('input, textarea, select, [contenteditable]')) {
    void switchView();
    return;
  }
  if (e.key !== 'Escape') return;
  if (settings) { settings = false; render(); return; }
  if (menu) { if (menu === 'load') { menu = 'home'; menuNote = undefined; render(); } return; }
  if (gameMenu) { gameMenu = false; menuNote = undefined; render(); return; }
  if (draft || activeMap().isDragging()) { draft = null; activeMap().cancelDrag(); render(); return; }
  // R13 C1: Escape dismisses Old Liang's one-time dialogue cleanly, marking it seen (only when it is the visible panel)
  if (x.mode === 'turn' && !ui.decisions && !ui.briefing && !ui.drawer) {
    const guide = tutorialView(x, ui, slice);
    if (!ui.selected && guide?.tip) { markTip(guide.tip); render(); return; }
  }
  if (ui.decisions) {
    if (!unanswered(x).length) ui.decisions = false;
    else return;                                         // R13: a must-answer modal locks the Escape key
  }
  else if (OWN_PANEL(ui.tool)) ui.tool = 'select';
  else if (ui.drawer === 'places') { closePlaces(); return; }
  else if (ui.drawer) ui.drawer = null;
  else if (ui.briefing) leaveBriefing();
  else if (ui.selected) { ui.selected = null; delete ui.accessStart; }
  else ui.tool = 'select';
  render();
});

const pickSlot = (slot?: string) => (slot === 'auto' ? (lang === 'zh' ? MENU.auto.zh : MENU.auto.en) : `${lang === 'zh' ? MENU.slot.zh : MENU.slot.en} ${slot ?? ''}`);

render();
