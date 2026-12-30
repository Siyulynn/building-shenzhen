/**
 * Saving and loading a session (R12). A save is taken at a turn's start: the sim's own save (sim-core saveGame, the
 * state and the run's Rng) plus the UI-side choices not yet sent (card answers and queued turn actions). Loading
 * rebuilds the session from it, so End turn after a load gives exactly what it would have given before the save.
 *
 * Slots live in the browser's localStorage (three slots and an autosave); a save can also be exported to and
 * imported from a file. The wall-clock time on a slot is a label for the player only; the sim never reads it.
 */
import {
  placeFloor,
  createTickSteps, loadGame, resumeRun, saveFromJson, saveGame, saveToJson,
  type GameState, type PlayerAction, type SaveContent, type Slice,
} from '@sz/sim-core';
import { gunzipSync, gzipSync, strFromU8, strToU8 } from 'three/examples/jsm/libs/fflate.module.js';
import { modeOf, type Session } from './controller.js';
import { growthContent } from './views.js';
import { normalizeSeenTips, seedSeenTips, UNLOCK_NOTICES } from './tutorial.js';

export const UI_SAVE_FORMAT = 'sz-slice-ui-save';
export const UI_SAVE_VERSION = 2;
export const SLOTS = ['auto', '1', '2', '3'] as const;
export type SlotId = (typeof SLOTS)[number];
const KEY = 'sz-slice-saves-v1';

/** R13 C1: full guidance runs Old Liang's dialogues; low keeps him quiet and shows strip badges only. */
export type GuidanceMode = 'full' | 'low';
/** The guidance choices a save carries: the mode and what has already been shown or dismissed. */
export interface GuidanceSave {
  guidanceMode: GuidanceMode;
  seenTips: readonly string[];
  seenUnlocks: readonly string[];
  fileCopy?: FileCopy;
}

/**
 * Browser saves are lost with the browser's data, so the game asks for a file copy now and then. `last` is the turn of
 * the last exported file; no reminder shows before turn `quiet`. It travels in the save, so each run has its own.
 */
export interface FileCopy { readonly last?: number; readonly quiet: number }
const FIRST_REMINDER = 2, NEXT_REMINDER = 4;          // turns: half a year in, then once a year
export const newFileCopy = (turn: number): FileCopy => ({ quiet: turn + FIRST_REMINDER });
export const fileCopied = (turn: number): FileCopy => ({ last: turn, quiet: turn + NEXT_REMINDER });
export const remindLater = (c: FileCopy, turn: number): FileCopy => ({ ...c, quiet: turn + NEXT_REMINDER });
export const fileCopyDue = (c: FileCopy, x: Session): boolean => canSave(x) && x.state.turn >= c.quiet;
const GUIDANCE_KEY = 'sz.slice-ui.guidance';
/** The stored preference for a new game; 'full' when storage is missing or blocked. */
export function readStoredGuidanceMode(storage: () => Storage = () => localStorage): GuidanceMode {
  try { return storage().getItem(GUIDANCE_KEY) === 'low' ? 'low' : 'full'; } catch { return 'full'; }
}
export function storeGuidanceMode(mode: GuidanceMode, storage: () => Storage = () => localStorage): void {
  try { storage().setItem(GUIDANCE_KEY, mode); } catch { /* storage blocked: the choice lasts this page only */ }
}

/** The file and slot body: the sim save as its canonical JSON text, and the unsent choices. */
interface UiSave {
  format: typeof UI_SAVE_FORMAT; version: number;
  seed: number;
  sim: string;                                        // saveToJson(saveGame(state, rng, content))
  answers: Record<string, string>;
  queue: PlayerAction[];
  guidanceMode?: GuidanceMode;                        // R13 C1; absent in pre-C1 saves (version 1)
  seenTips?: string[];
  seenUnlocks?: string[];
  fileCopy?: FileCopy;                                // absent in older saves
}

/** What a slot list shows: no state, just enough to choose. */
export interface SlotInfo { slot: SlotId; date: number; turn: number; savedAt: string; contentMatches: boolean }

/** Saving is possible only at a turn's start: mid-quarter the state is not a turn boundary, and a finished run has no next turn. */
export const canSave = (x: Session): boolean => x.mode === 'turn';

export function sessionToSave(x: Session, guidance?: GuidanceSave): string {
  if (!canSave(x)) throw new Error('a game can be saved only at the start of a turn');
  const body: UiSave = {
    format: UI_SAVE_FORMAT, version: UI_SAVE_VERSION, seed: x.seed,
    sim: saveToJson(saveGame(x.state, x.rng, x.slice.content)),
    answers: { ...x.answers }, queue: [...x.queue],
    ...(guidance ? { guidanceMode: guidance.guidanceMode, seenTips: [...guidance.seenTips], seenUnlocks: [...guidance.seenUnlocks],
      ...(guidance.fileCopy ? { fileCopy: guidance.fileCopy } : {}) } : {}),
  };
  return JSON.stringify(body);
}

const sameContent = (a: SaveContent, b: SaveContent) =>
  (Object.keys(b) as (keyof SaveContent)[]).every((k) => a[k] === b[k]);

/**
 * Rebuild a session. Throws on a file that is not a slice save. A save made with other content still loads (the
 * migration handles older save versions); `contentMatches` says so, and the caller warns the player.
 */
export function sessionFromSave(slice: Slice, text: string): { session: Session; contentMatches: boolean; ui: GuidanceSave } {
  let d: UiSave;
  try { d = JSON.parse(text) as UiSave; } catch { throw new Error('not a save file'); }
  if (d?.format !== UI_SAVE_FORMAT) throw new Error('not a save file');
  if (d.version > UI_SAVE_VERSION) throw new Error(`save file version ${d.version} is newer than ${UI_SAVE_VERSION}`);
  const sim = saveFromJson(d.sim);
  const { state: saved, rng } = loadGame(sim, { events: slice.tick.events });
  // a save from before floor was recorded by hectare gets its places now, so the map and the block panel can read them
  if (slice.params.growth && slice.startNetwork) placeFloor(saved, growthContent(slice), slice.params.growth);
  const state = resumeRun(saved, slice.init.scenario);   // chapters.md §2: an older or finished first chapter plays on
  const known = new Set(state.pendingCards.map((c) => c.id));
  const answers = Object.fromEntries(Object.entries(d.answers ?? {}).filter(([id]) => known.has(id)));
  const mode = modeOf(state);
  const session: Session = { slice, steps: createTickSteps(slice.params, slice.tick), seed: d.seed, rng, state, mode,
    turnStart: state, answers, queue: d.queue ?? [] };
  // R13 C1: a pre-C1 save keeps the player's stored preference, and its already-passed beats are seeded seen
  // instead of firing in a burst on the first render.
  const legacy = !Array.isArray(d.seenTips);
  const guidanceMode: GuidanceMode = d.guidanceMode === 'low' ? 'low' : d.guidanceMode === 'full' ? 'full' : readStoredGuidanceMode();
  const seenTips = legacy ? seedSeenTips(state, slice) : normalizeSeenTips(d.seenTips ?? []);
  const seenUnlocks = Array.isArray(d.seenUnlocks)
    ? d.seenUnlocks.filter((k) => UNLOCK_NOTICES.some((n) => n.key === k))
    : UNLOCK_NOTICES.filter((n) => state.events.unlocked.includes(n.key)).map((n) => n.key);
  const fileCopy = typeof d.fileCopy?.quiet === 'number' ? d.fileCopy : newFileCopy(state.turn);
  return { session, contentMatches: sameContent(sim.header.content, slice.content), ui: { guidanceMode, seenTips, seenUnlocks, fileCopy } };
}

/** The slot table in storage. Every access is guarded: storage can be missing, full or blocked. */
interface StoredSlot { savedAt: string; date: number; turn: number; content: SaveContent; text: string }
type Table = Partial<Record<SlotId, StoredSlot>>;

/**
 * A city of the late 1980s is a 4 MB save and browsers give a page about 5 MB, so slots hold the text gzipped (about a
 * twelfth). The text itself, and an exported file, are unchanged; a slot from before this is read as it is.
 */
const PACKED = 'gz:';
const pack = (text: string) => (text.startsWith(PACKED) ? text : PACKED + btoa(strFromU8(gzipSync(strToU8(text)), true)));
const unpack = (text: string) => (text.startsWith(PACKED) ? strFromU8(gunzipSync(strToU8(atob(text.slice(PACKED.length)), true))) : text);

function readTable(storage: () => Storage): Table {
  try { return JSON.parse(storage().getItem(KEY) ?? '{}') as Table; } catch { return {}; }
}

export function listSlots(slice: Slice, storage: () => Storage = () => localStorage): SlotInfo[] {
  const t = readTable(storage);
  return SLOTS.flatMap((slot) => {
    const s = t[slot];
    return s ? [{ slot, date: s.date, turn: s.turn, savedAt: s.savedAt, contentMatches: sameContent(s.content, slice.content) }] : [];
  });
}

/** Write a slot. Returns false when storage refused it (full, blocked, private mode). */
export function writeSlot(x: Session, slot: SlotId, savedAt: string, storage: () => Storage = () => localStorage,
  guidance?: GuidanceSave): boolean {
  const text = sessionToSave(x, guidance);
  const t = readTable(storage);
  t[slot] = { savedAt, date: x.state.date, turn: x.state.turn, content: { ...x.slice.content }, text };
  for (const s of Object.values(t)) s.text = pack(s.text);
  try { storage().setItem(KEY, JSON.stringify(t)); return true; } catch { return false; }
}

export function readSlot(slot: SlotId, storage: () => Storage = () => localStorage): string | undefined {
  const text = readTable(storage)[slot]?.text;
  try { return text === undefined ? undefined : unpack(text); } catch { return undefined; }
}

export function deleteSlot(slot: SlotId, storage: () => Storage = () => localStorage): void {
  const t = readTable(storage);
  delete t[slot];
  try { storage().setItem(KEY, JSON.stringify(t)); } catch { /* nothing to do */ }
}

/** The most recent slot, for Continue. */
export function latestSlot(slice: Slice, storage: () => Storage = () => localStorage): SlotInfo | undefined {
  return [...listSlots(slice, storage)].sort((a, b) => (a.savedAt < b.savedAt ? 1 : a.savedAt > b.savedAt ? -1 : 0))[0];
}

/** A file name for an export: the game date and turn, never the wall clock. */
export const exportName = (s: GameState) => `shenzhen-${Math.floor(s.date / 12)}-${String((s.date % 12) + 1).padStart(2, '0')}-turn${s.turn + 1}.json`;

