/**
 * The title screen (main-menu-and-themes.md §3: the planning desk), Load, Settings, and the in-game Game menu. Pure
 * renderers: HTML strings from the slots, the preferences and a message; main.ts wires the buttons (data-act), the
 * storage and the map behind the desk.
 */
import { formatYM, parseYM, type Slice } from '@sz/sim-core';
import { MENU_CHAPTERS, THEME_IDS, type MenuChapter, type ThemeId, type ThemePreference } from './chapters.js';
import type { TimeOfDay } from './campaign-daylight.js';
import type { Session } from './controller.js';
import { HTML_LANG, LANG_NAME, LANGS, pick, type Lang } from './lang.js';
import { compactMoney, esc } from './render.js';
import { canSave, SLOTS, type FileCopy, type GuidanceMode, type SlotId, type SlotInfo } from './saves.js';
import { MENU, T, THEMES, type L } from './strings.js';
import { chipsView, commitments, yuan } from './views.js';

/** A message under the menu: the string, an optional detail (a file name or an error), and whether it is a warning. */
export interface MenuNote { readonly what: L; readonly detail?: string; readonly warn?: boolean }
export type MenuPage = 'home' | 'load';
/** What the player has set: shared by the title screen, Settings and the Game menu. */
export interface MenuPrefs { theme: ThemePreference; guidance: GuidanceMode; banner: boolean; time: TimeOfDay }
/** The title screen: the chapter picked, the look on screen, and that chapter's opening city once it is read. */
export interface TitleView {
  lang: Lang; slice: Slice; chapter: MenuChapter; look: ThemeId; prefs: MenuPrefs;
  city?: Session; latest?: SlotInfo; note?: MenuNote;
}

const tx = (lang: Lang) => (l: L) => esc(pick(l, lang));

function note(lang: Lang, n?: MenuNote): string {
  if (!n) return '';
  return `<div class="${n.warn ? 'err' : 'muted'} menu-note" role="status">${tx(lang)(n.what)}${n.detail ? ` · ${esc(n.detail)}` : ''}</div>`;
}

const slotName = (lang: Lang, slot: SlotId) => (slot === 'auto' ? tx(lang)(MENU.auto) : `${tx(lang)(MENU.slot)} ${slot}`);
const turnName = (lang: Lang, turn: number) => `${tx(lang)(MENU.turnShort)}${turn}${tx(lang)(MENU.turnSuffix)}`;
const slotWhen = (lang: Lang, s: SlotInfo) => `${formatYM(s.date)} · ${turnName(lang, s.turn + 1)}`;

/** One row per slot: its game date, a Load button, and (in game) a Save button. */
function slotRows(lang: Lang, slots: readonly SlotInfo[], saving: boolean, allowSave: boolean): string {
  const t = tx(lang);
  return `<table class="slots">${SLOTS.map((slot) => {
    const s = slots.find((x) => x.slot === slot);
    const save = saving && slot !== 'auto'
      ? `<button data-act="menuSave" data-slot="${slot}" ${allowSave ? '' : 'disabled'}>${t(MENU.save)}</button>` : '';
    const load = s ? `<button data-act="menuLoad" data-slot="${slot}">${t(MENU.loadSlot)}</button>` : '';
    const del = s && slot !== 'auto' ? `<button class="minor" data-act="menuDelete" data-slot="${slot}" title="${t(MENU.delete)}">×</button>` : '';
    const when = s ? `${slotWhen(lang, s)}${s.contentMatches ? '' : ' <span class="err">*</span>'}` : `<span class="muted">${t(MENU.empty)}</span>`;
    return `<tr><th>${slotName(lang, slot)}</th><td>${when}</td><td class="slot-acts">${save}${load}${del}</td></tr>`;
  }).join('')}</table>`;
}

const fileRow = (lang: Lang, exporting: boolean, allowSave: boolean) => `<div class="menu-files">
  ${exporting ? `<button data-act="menuExport" ${allowSave ? '' : 'disabled'}>${tx(lang)(MENU.exportFile)}</button>` : ''}
  <button data-act="menuImport">${tx(lang)(MENU.importFile)}</button></div>`;

const modalHead = (lang: Lang, title: L, act: string) => `<header class="menu-head"><h1>${tx(lang)(title)}</h1>
  <button data-act="${act}">${tx(lang)(MENU.close)}</button></header>`;

/** The figures under a briefing. They come from the city itself, so a rebuilt save can't leave a stale number here. */
function facts(v: TitleView): string {
  const t = tx(v.lang), { init } = v.slice, kind = v.chapter.menu.entry.kind;
  const row = (label: L, value: string) => `<span>${t(label)} <b>${value}</b></span>`;
  const start = parseYM(init.scenario.start), end = formatYM(start + init.scenario.turns * init.scenario.months_per_turn - 1);
  if (kind === 'upcoming') return row(MENU.ends, end);
  const s = v.city?.state;
  const people = s && v.city ? chipsView(s, v.slice).find((c) => c.id === 'population')!.values[0] : '…';
  const money = s ? compactMoney(yuan(commitments(s, v.slice).projected), v.lang) : '…';
  const years = `${formatYM(start).slice(0, 4)}–${end.slice(0, 4)}`;
  return row(MENU.residents, esc(people)) + row(MENU.budget, esc(money)) + (kind === 'new'
    ? row(MENU.span, `${years} · ${init.scenario.turns} ${t(MENU.turns)}`)
    : row(MENU.entry, s ? turnName(v.lang, s.turn + 1) : '…'));
}

/** The title screen: letterhead, dossier, map caption, and the view-only 2025 plate. */
export function renderMainMenu(v: TitleView): string {
  const { lang, chapter: { menu: c, slogan }, prefs } = v, t = tx(lang);
  const soon = c.entry.kind === 'upcoming';
  const other = LANGS.find((l) => l !== lang)!;
  const rows = MENU_CHAPTERS.map(({ id, menu: m }) => {
    const badge = m.default ? ['def', MENU.badgeDefault] as const : m.entry.kind === 'upcoming' ? ['soon', MENU.badgeSoon] as const : ['', MENU.badgeChapter] as const;
    return `<button class="ch-row ${badge[0]}" data-act="menuChapter" data-id="${id}" aria-pressed="${id === v.chapter.id}">
      <span class="ch-year">${esc(m.year)}</span><span class="ch-name">${t(m.row)}<small>${t(m.sub)}</small></span>
      <span class="ch-badge">${t(badge[1])}</span></button>`;
  }).join('');
  return `<header id="menu-bar">
      <span class="office">${t(MENU.office)}</span>
      ${prefs.banner && slogan ? `<span class="slogan-strip">${t(slogan)}</span>` : ''}
      <span class="bar-acts">
        <button class="look-pill" data-act="settings"><i></i>${t(prefs.theme === 'auto' ? MENU.themeFollows : MENU.themeLocked)} · ${t(THEMES[v.look].name)}</button>
        <button data-act="lang" data-lang="${other}" lang="${HTML_LANG[other]}">${other === 'zh' ? '中文' : 'EN'}</button>
        <button data-act="settings">${t(MENU.settings)}</button>
      </span>
    </header>
    <aside id="dossier">
      <div class="dossier-body">
        <div class="masthead"><div class="doc-code"><span>${t(MENU.archive)}</span><span>${t(MENU.file)}</span></div>
          <h1>${pick(MENU.kicker, lang) ? `<small>${t(MENU.kicker)}</small>` : ''}${t(MENU.title)}</h1>
          <p>${t(MENU.subtitle)}</p></div>
        ${v.latest ? `<div class="resume">
          <button data-act="menuLoad" data-slot="${v.latest.slot}"><b>${t(MENU.continue)} · ${slotName(lang, v.latest.slot)}</b><small>${slotWhen(lang, v.latest)}</small></button>
          <button data-act="menuLoadPage">${t(MENU.load)}</button></div>` : ''}
        <section><h2>${t(MENU.chapters)}<small>${t(MENU.chaptersHint)}</small></h2><div class="ch-list">${rows}</div></section>
        <section class="brief"><h3>${t(c.heading)}<small>${t(c.era)}</small></h3>
          <p>${t(c.context)}</p>
          <p class="scope"><b>${t(soon ? MENU.scopeSoon : MENU.scope)}</b> ${t(c.scope)}</p>
          <div class="facts">${facts(v)}</div></section>
      </div>
      <footer>${note(lang, v.note)}
        <button class="start" data-act="menuStart" ${soon ? 'disabled' : ''}>${t(c.start)}</button>
        <div class="foot-line"><span>${t(MENU.advisors)}${t(prefs.guidance === 'full' ? MENU.advisorsFull : MENU.advisorsLow)}</span>
          ${v.latest ? '' : `<button data-act="menuImport">${t(MENU.importFile)}</button>`}
          <button data-act="settings">${t(MENU.settingsLink)}</button></div></footer>
    </aside>
    <div id="map-caption"><span>${v.city ? t(c.place) : '…'}</span><small>22°32′N · 114°07′E</small></div>
    <aside id="plate-2025">
      <div class="thumb"><span>${t(MENU.modernPill)}</span></div>
      <h4>${t(MENU.modernTitle)}<small>OSM · 3D</small></h4><p>${t(MENU.modernText)}</p>
      <button data-act="menuModernVector">${t(MENU.modernGo)}<span aria-hidden="true">↗</span></button>
    </aside>`;
}

/** Load, over the title screen: the slots and a file, nothing else. */
export const renderLoad = (lang: Lang, slots: readonly SlotInfo[], n?: MenuNote): string =>
  `${modalHead(lang, MENU.loadTitle, 'menuLoadClose')}${slotRows(lang, slots, false, false)}
    <div class="muted">${tx(lang)(MENU.autosaveNote)} ${tx(lang)(MENU.browserOnly)}</div>${fileRow(lang, false, false)}${note(lang, n)}`;

/** Settings, over the title screen or the Game menu. */
export function renderSettings(lang: Lang, p: MenuPrefs): string {
  const t = tx(lang);
  const on = (yes: boolean) => `class="${yes ? 'sel' : ''}" aria-pressed="${yes}"`;
  const group = (label: L, hint: L | undefined, body: string) =>
    `<section class="set"><h2>${t(label)}${hint ? `<small>${t(hint)}</small>` : ''}</h2>${body}</section>`;
  const cards = THEME_IDS.map((id) => `<button data-act="theme" data-mode="${id}" ${on(p.theme === id)}>
    <span class="mini" data-look="${id}" aria-hidden="true"><i class="m-bar"></i><i class="m-rail"></i><i class="m-chips"></i><i class="m-seal"></i></span>
    <b>${t(THEMES[id].name)}</b><small>${t(THEMES[id].years)}</small></button>`).join('');
  return `${modalHead(lang, MENU.settings, 'settingsClose')}
    ${group(MENU.theme, MENU.themeHint, `<button class="look-auto ${p.theme === 'auto' ? 'sel' : ''}" aria-pressed="${p.theme === 'auto'}" data-act="theme" data-mode="auto">
      <span>${t(MENU.themeAuto)}</span><span class="dots" aria-hidden="true">${THEME_IDS.map((id) => `<i data-look="${id}"></i>`).join('')}</span></button>
      <div class="looks">${cards}</div>`)}
    ${group(MENU.view, MENU.viewHint, `<div class="seg">${(['day', 'evening'] as const).map((id) =>
      `<button data-act="timeOfDay" data-mode="${id}" ${on(p.time === id)}>${t(id === 'day' ? MENU.day : MENU.evening)}</button>`).join('')}</div>`)}
    ${group(T.slogans, MENU.sloganHint, `<div class="seg"><button data-act="slogans" data-mode="on" ${on(p.banner)}>${t(MENU.show)}</button>
      <button data-act="slogans" data-mode="off" ${on(!p.banner)}>${t(MENU.hide)}</button></div>`)}
    ${group(MENU.guidance, MENU.guidanceHint, `<div class="seg"><button data-act="guidanceSet" data-mode="full" ${on(p.guidance === 'full')}>${t(MENU.advisorsFull)}</button>
      <button data-act="guidanceSet" data-mode="low" ${on(p.guidance === 'low')}>${t(MENU.advisorsLow)}</button></div>`)}
    ${group(T.language, undefined, `<div class="seg">${LANGS.map((l) =>
      `<button data-act="lang" data-lang="${l}" lang="${HTML_LANG[l]}" ${on(l === lang)}>${esc(LANG_NAME[l])}</button>`).join('')}</div>`)}`;
}

/** The in-game Game menu: save to a slot or a file, load, Settings, or leave for the title screen. */
export function renderGameMenu(lang: Lang, x: Session, slots: readonly SlotInfo[], n?: MenuNote, copy?: FileCopy): string {
  const t = tx(lang), ok = canSave(x);
  const last = copy?.last === undefined ? t(MENU.noCopy) : `${t(MENU.lastCopy)}${turnName(lang, copy.last + 1)}`;
  return `${modalHead(lang, MENU.game, 'gameMenuClose')}
    ${ok ? '' : `<div class="muted">${t(MENU.saveOnlyAtTurnStart)}</div>`}
    ${slotRows(lang, slots, true, ok)}${fileRow(lang, true, ok)}
    <div><b>${last}</b></div>
    <div class="muted">${t(MENU.autosaveNote)} ${t(MENU.browserOnly)}</div>${note(lang, n)}
    <div class="menu-foot"><button class="go" data-act="gameMenuClose">${t(MENU.resume)}</button>
    <button data-act="settings">${t(MENU.settings)}</button>
    <button data-act="menuHome" title="${t(MENU.leaveWarning)}">${t(MENU.mainMenu)}</button></div>`;
}
