/**
 * How a chapter looks and who speaks in it (chapters.md §9): content/slice/chapters.yaml, checked against the scenario.
 * The page reads it; the sim never does. The chapter in force comes from the turn and the events fired, never a year.
 */
import { parse } from 'yaml';
import { parseYM, type GameState, type Slice, type YM } from '@sz/sim-core';
import { readBundled } from './load.js';
import type { L } from './strings.js';

/** The plans the map can draw, one per chapter (chapters.md §11). Exported here and re-exported from views.ts. */
export const PLAN_IDS = ['plan_1984', 'plan_1987', 'plan_1992'] as const;
export type PlanId = (typeof PLAN_IDS)[number];

export type AdvisorId = 'liang' | 'fang' | 'su';
export interface Advisor { id: AdvisorId; name: L; role: L; later_role?: { after: string; role: L } }
interface Slogan { text: L; after?: string; from?: YM }
/** Chapter-keyed presentation override for a recurring or emergent event (tutorials-dialogues-and-events.md §4). */
export interface EventVariant {
  readonly dispatch?: L;
  readonly name?: L;
  readonly description?: L;
  readonly options?: Readonly<Record<string, L>>;
}

/** The looks, each a block of custom properties in chapters.css (main-menu-and-themes.md §6). */
export const THEME_IDS = ['founding', 'drafting', 'auction', 'spring', 'glass'] as const;
export type ThemeId = (typeof THEME_IDS)[number];
/** 'auto' follows the chapter; a ThemeId keeps that look in every chapter. */
export type ThemePreference = 'auto' | ThemeId;
const isTheme = (v: unknown): v is ThemeId => (THEME_IDS as readonly unknown[]).includes(v);

/** How a chapter is started from the title screen; `checkpoint` names a bundled save (main.ts CHECKPOINT_PATH). */
export type ChapterEntry = { kind: 'new' } | { kind: 'checkpoint'; checkpoint: string } | { kind: 'upcoming' };
/** A chapter's entry on the title screen (main-menu-and-themes.md §4): history in `context`, the game's part in `scope`. */
export interface ChapterMenu {
  year: string; default?: boolean; entry: ChapterEntry; backdrop?: string;
  row: L; sub: L; heading: L; era: L; context: L; scope: L; start: L; place: L;
}
export interface ChapterLook {
  id: string; theme: ThemeId; title: L; page: L; focus: readonly L[]; slogans: readonly Slogan[]; menu?: ChapterMenu;
  plan: PlanId;                                // the plan the map draws in this chapter (§11)
  stationery?: L;                              // period memo/dispatch letterhead for the advisor card
}
/** One line of the title screen's chapter list, playable or not. */
export interface MenuChapter { id: string; theme: ThemeId; menu: ChapterMenu; slogan?: L }
export type EventVariantMap = Readonly<Record<string, Readonly<Record<string, EventVariant>>>>;

export function compileLooks(raw: string): {
  chapters: readonly ChapterLook[]; menu: readonly MenuChapter[]; advisors: Readonly<Record<AdvisorId, Advisor>>;
  eventVariants: EventVariantMap;
} {
  const d = parse(raw) as {
    chapters: (Omit<ChapterLook, 'slogans'> & { slogans: { text: L; after?: string; from?: string }[] })[];
    upcoming_chapters?: MenuChapter[]; advisors: Advisor[];
    event_variants?: EventVariantMap;
  };
  for (const c of [...d.chapters, ...d.upcoming_chapters ?? []]) if (!isTheme(c.theme)) throw new Error(`${c.id}: no look called ${String(c.theme)}`);
  for (const c of d.chapters) if (!PLAN_IDS.includes(c.plan)) throw new Error(`${c.id}: no plan called ${String(c.plan)}`);
  return {
    chapters: d.chapters.map((c) => ({ ...c, focus: c.focus ?? [],
      slogans: c.slogans.map(({ from, ...s }) => ({ ...s, ...(from ? { from: parseYM(from) } : {}) })) })),
    menu: [
      ...d.chapters.flatMap(({ id, theme, menu, slogans }) => (menu ? [{ id, theme, menu, slogan: slogans[0]?.text }] : [])),
      ...d.upcoming_chapters ?? [],
    ],
    advisors: Object.fromEntries(d.advisors.map((a) => [a.id, a])) as Record<AdvisorId, Advisor>,
    eventVariants: d.event_variants ?? {},
  };
}
const LOOKS = compileLooks(readBundled('content/slice/chapters.yaml'));
export const CHAPTER_LOOKS = LOOKS.chapters;
export const ADVISORS = LOOKS.advisors;
export const EVENT_VARIANTS = LOOKS.eventVariants;
/** The title screen's chapters in order, and the one it opens on. */
export const MENU_CHAPTERS = LOOKS.menu;
export const DEFAULT_CHAPTER = (MENU_CHAPTERS.find((c) => c.menu.default) ?? MENU_CHAPTERS[0]!).id;

/** An advisor's office now: `later_role` holds once its event has fired, as when the city government replaced the Revolutionary Committee. */
export function advisorRole(id: AdvisorId, s: GameState): L {
  const { role, later_role: next } = ADVISORS[id];
  return next && s.events.fired.some((f) => f.id === next.after) ? next.role : role;
}

/** Chapter-keyed UI presentation override for a recurring or emergent event, if defined in chapters.yaml. */
export function eventVariant(s: GameState, slice: Slice, eventId: string): EventVariant | undefined {
  const byChapter = EVENT_VARIANTS[eventId];
  if (!byChapter) return undefined;
  return byChapter[chapterLook(s, slice).id];
}

/** Which chapter a state is in, from 0: a chapter is over once its closing event has fired or its turns are played. */
export function chapterIndex(s: GameState, slice: Slice): number {
  const list = slice.init.scenario.chapters ?? [];
  const k = list.findIndex((c) => s.turn < c.turns && !(c.ends_with && s.events.fired.some((f) => f.id === c.ends_with)));
  return k < 0 ? Math.max(0, list.length - 1) : k;
}
export function chapterLook(s: GameState, slice: Slice): ChapterLook {
  const id = slice.init.scenario.chapters?.[chapterIndex(s, slice)]?.id;
  return CHAPTER_LOOKS.find((c) => c.id === id) ?? CHAPTER_LOOKS[0]!;
}

/** The slogan on the strip: the chapter's last one whose event has fired or whose month has come. */
export const sloganOf = (s: GameState, slice: Slice): L | undefined => chapterLook(s, slice).slogans.filter((x) =>
  (x.after === undefined || s.events.fired.some((f) => f.id === x.after)) && (x.from === undefined || s.date >= x.from)).at(-1)?.text;

const HANDOVER_MONTHS = 6;               // after the western land opens: a design choice, not history
/** Old Liang steps back half a year after the city's first new land opens. */
export const liangRetired = (s: GameState): boolean => !!s.joined?.length && s.date >= s.joined[0]!.date + HANDOVER_MONTHS;

const BANNER_KEY = 'sz.slice-ui.slogans';
export function readStoredBanner(storage: () => Storage = () => localStorage): boolean {
  try { return storage().getItem(BANNER_KEY) !== 'off'; } catch { return true; }
}
export function storeBanner(on: boolean, storage: () => Storage = () => localStorage): void {
  try { storage().setItem(BANNER_KEY, on ? 'on' : 'off'); } catch { /* storage blocked: the choice lasts this page only */ }
}

const THEME_KEY = 'sz.slice-ui.theme';
export function readStoredTheme(storage: () => Storage = () => localStorage): ThemePreference {
  try { const v = storage().getItem(THEME_KEY); return isTheme(v) ? v : 'auto'; } catch { return 'auto'; }
}
export function storeTheme(pref: ThemePreference, storage: () => Storage = () => localStorage): void {
  try { storage().setItem(THEME_KEY, pref); } catch { /* storage blocked: the choice lasts this page only */ }
}
export const resolveTheme = (pref: ThemePreference, chapterTheme: ThemeId): ThemeId => (pref === 'auto' ? chapterTheme : pref);
export const isThemePreference = (v: unknown): v is ThemePreference => v === 'auto' || isTheme(v);
