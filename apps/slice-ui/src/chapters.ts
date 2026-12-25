/**
 * How a chapter looks and who speaks in it (chapters.md §9): content/slice/chapters.yaml, checked against the scenario.
 * The page reads it; the sim never does. The chapter in force comes from the turn and the events fired, never a year.
 */
import { parse } from 'yaml';
import { parseYM, type GameState, type Slice, type YM } from '@sz/sim-core';
import { readBundled } from './load.js';
import type { L } from './strings.js';

export type AdvisorId = 'liang' | 'fang' | 'su';
export interface Advisor { id: AdvisorId; name: L; role: L }
interface Slogan { text: L; after?: string; from?: YM }
export interface ChapterLook { id: string; theme: string; title: L; page: L; focus: readonly L[]; slogans: readonly Slogan[] }

export function compileLooks(raw: string): { chapters: readonly ChapterLook[]; advisors: Readonly<Record<AdvisorId, Advisor>> } {
  const d = parse(raw) as { chapters: (Omit<ChapterLook, 'slogans'> & { slogans: { text: L; after?: string; from?: string }[] })[]; advisors: Advisor[] };
  return {
    chapters: d.chapters.map((c) => ({ ...c, focus: c.focus ?? [],
      slogans: c.slogans.map(({ from, ...s }) => ({ ...s, ...(from ? { from: parseYM(from) } : {}) })) })),
    advisors: Object.fromEntries(d.advisors.map((a) => [a.id, a])) as Record<AdvisorId, Advisor>,
  };
}
const LOOKS = compileLooks(readBundled('content/slice/chapters.yaml'));
export const CHAPTER_LOOKS = LOOKS.chapters;
export const ADVISORS = LOOKS.advisors;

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
