/** R12: saving and loading a session (src/saves.ts). */
import { describe, expect, it } from 'vitest';
import { formatYM, policyNamed, saveGame, saveToJson, type GameState } from '@sz/sim-core';
import { loadFirstChapter, loadSlice, readBundled, readLater } from '../src/load.js';
import { cardView, newsView } from '../src/views.js';
import { choose, enqueue, newSession, submit, unanswered, type Session } from '../src/controller.js';
import { deriveLiveCity } from '../src/live-city.js';
import { sceneOf } from '../src/scene.js';
import {
  canSave, deleteSlot, exportName, fileCopied, fileCopyDue, latestSlot, listSlots, newFileCopy, readSlot, remindLater, sessionFromSave, sessionToSave, writeSlot,
} from '../src/saves.js';

const slice = loadFirstChapter(), full = loadSlice();
const policy = policyNamed('historical_prologue', slice.params, 1, slice.tick);

/** Give the policy's answers and actions for the current pending cards, without submitting. */
function prepare(x: Session): Session {
  for (const a of policy(x.state, x.state.pendingCards)) {
    if (a.type === 'answer_card') x = choose(x, a.instance, a.option);
    else if (x.mode === 'turn') x = enqueue(x, a);
  }
  return x;
}
/** Play to the end from x, the policy deciding. */
function finish(x: Session): Session {
  for (let guard = 0; x.mode !== 'over' && guard < 200; guard++) x = submit(prepare(x));
  return x;
}
/** Play until the start of turn `turn`, with its choices made but not sent. */
function playTo(turn: number): Session {
  let x = newSession(slice, 1);
  for (let guard = 0; guard < 200 && !(x.mode === 'turn' && x.state.turn === turn); guard++) x = submit(prepare(x));
  return prepare(x);
}
const simText = (s: GameState, x: Session) => saveToJson(saveGame(s, x.rng, slice.content));

/** A Storage in memory, optionally full. */
function memory(full = false): () => Storage {
  const m = new Map<string, string>();
  const s = {
    get length() { return m.size; }, clear: () => m.clear(), key: (i: number) => [...m.keys()][i] ?? null,
    getItem: (k: string) => m.get(k) ?? null, removeItem: (k: string) => { m.delete(k); },
    setItem: (k: string, v: string) => { if (full) throw new Error('QuotaExceededError'); m.set(k, v); },
  } as Storage;
  return () => s;
}

describe('R12 save and load', () => {
  it('round-trips a new game exactly', () => {
    const x = newSession(slice, 1);
    const { session, contentMatches } = sessionFromSave(slice, sessionToSave(x));
    expect(contentMatches).toBe(true);
    expect(simText(session.state, session)).toBe(simText(x.state, x));
    expect(session.mode).toBe('turn');
    expect(session.seed).toBe(1);
  });

  it('a game loaded mid-run plays on exactly as the original, unsent choices included', () => {
    const x = playTo(6);
    expect(x.queue.length + Object.keys(x.answers).length).toBeGreaterThan(0);
    const text = sessionToSave(x);
    const loaded = sessionFromSave(slice, text).session;
    expect(loaded.queue).toEqual(x.queue);
    expect(loaded.answers).toEqual(x.answers);
    const a = finish(submit(x)), b = finish(submit(loaded));
    expect(a.mode).toBe('over');
    expect(simText(b.state, b)).toBe(simText(a.state, a));
  }, 30_000);

  it('refuses to save mid-quarter or after the end, and refuses a file that is not a save', () => {
    const over = finish(newSession(slice, 1));
    expect(canSave(over)).toBe(false);
    expect(() => sessionToSave(over)).toThrow(/start of a turn/);
    expect(() => sessionFromSave(slice, 'not json')).toThrow(/not a save file/);
    expect(() => sessionFromSave(slice, '{"format":"other"}')).toThrow(/not a save file/);
  }, 30_000);

  it('flags a save made with other content', () => {
    const x = newSession(slice, 1);
    const d = JSON.parse(sessionToSave(x)) as { sim: string };
    const sim = JSON.parse(d.sim) as { header: { content: Record<string, string> } };
    sim.header.content.params_sha256 = 'other';
    const text = JSON.stringify({ ...d, sim: JSON.stringify(sim) });
    expect(sessionFromSave(slice, text).contentMatches).toBe(false);
  });

  it('keeps slots in storage, lists them newest first, and survives a full storage', () => {
    const store = memory();
    const x = newSession(slice, 1), y = playTo(2);
    expect(writeSlot(x, '1', '2026-01-01T10:00:00Z', store)).toBe(true);
    expect(writeSlot(y, 'auto', '2026-01-01T11:00:00Z', store)).toBe(true);
    expect(listSlots(slice, store).map((s) => s.slot)).toEqual(['auto', '1']);
    expect(latestSlot(slice, store)?.slot).toBe('auto');
    expect(listSlots(slice, store).find((s) => s.slot === 'auto')?.turn).toBe(2);
    const back = sessionFromSave(slice, readSlot('1', store)!).session;
    expect(simText(back.state, back)).toBe(simText(x.state, x));
    deleteSlot('1', store);
    expect(readSlot('1', store)).toBeUndefined();
    expect(writeSlot(x, '2', 'now', memory(true))).toBe(false);
    expect(listSlots(slice, memory(true))).toEqual([]);
  });

  it('a run saved when the slice ended with the visit plays on (chapters.md §2)', () => {
    let x = playTo(20);
    for (const c of x.state.pendingCards) if (x.answers[c.id] === undefined) x = choose(x, c.id, c.options[0]);
    const open = sessionFromSave(full, sessionToSave(x)).session;
    expect(open.state.scenario).toMatchObject({ turns: 52 });
    expect(open.state.scenario.endsWith).toBeUndefined();
    let y = submit(open);
    expect(y.error).toBeUndefined();
    expect(y.state.ended).toBeUndefined();
    const visit = y.state.pendingCards.find((c) => c.card === 'event.deng_visit')!;
    expect(cardView(y.state, full, visit).lines.length).toBeGreaterThan(4);
    for (const c of y.state.pendingCards) y = choose(y, c.id, c.options[0]);
    y = submit(y);
    expect(y.mode).toBe('turn');
    expect(formatYM(y.state.date)).toBe('1984-04');
  }, 30_000);

  it('asks for a file copy after two turns, then a year after each export or "Later", and keeps that in the save', () => {
    const x = newSession(slice, 1);
    const at = (turn: number): Session => ({ ...x, state: { ...x.state, turn } });
    const start = newFileCopy(0);
    expect([0, 1, 2].map((n) => fileCopyDue(start, at(n)))).toEqual([false, false, true]);
    expect(fileCopyDue(start, { ...at(2), mode: 'over' })).toBe(false);
    const copied = fileCopied(2);
    expect([2, 5, 6].map((n) => fileCopyDue(copied, at(n)))).toEqual([false, false, true]);
    expect(remindLater(copied, 6)).toEqual({ last: 2, quiet: 10 });
    const guidance = { guidanceMode: 'full' as const, seenTips: [], seenUnlocks: [] };
    expect(sessionFromSave(slice, sessionToSave(x, { ...guidance, fileCopy: copied })).ui.fileCopy).toEqual(copied);
    expect(sessionFromSave(slice, sessionToSave(x, guidance)).ui.fileCopy).toEqual(start);   // a save from before this
  });

  it('names an export by the game date and turn', () => {
    expect(exportName(newSession(slice, 1).state)).toBe('shenzhen-1979-01-turn1.json');
  });

  it('loads the bundled 1984-01 checkpoint directly and derives live 3D city plots', () => {
    const text = readBundled('data/saves/shenzhen-1984-01-checkpoint.json');
    const { session, contentMatches } = sessionFromSave(full, text);
    expect(contentMatches).toBe(true);
    expect(formatYM(session.state.date)).toBe('1984-01');
    expect(session.mode).toBe('turn');                    // chapters.md §2: it plays on
    expect(session.state.zones.find((z) => z.use === 'park')).toMatchObject({ use: 'park', cellCount: 24 });
    expect(session.state.zones.find((z) => z.use === 'civic')).toMatchObject({ protected: true, cellCount: 20 });
    const sc = sceneOf(session, slice, { layer: 'areas', guide: false, selected: { x: 387, y: 379 }, plan: null });
    expect(deriveLiveCity(sc, slice, [387, 379]).plots.length).toBeGreaterThan(50);
    expect(deriveLiveCity(sc, slice, [360, 378]).plots.length).toBeGreaterThan(50);
  });

  it('loads the October 1987 checkpoint with its last quarter to play and the western land open', async () => {
    const { session, contentMatches } = sessionFromSave(full, await readLater('data/saves/shenzhen-1987-10-checkpoint.json'));
    expect(contentMatches).toBe(true);
    expect(formatYM(session.state.date)).toBe('1987-10');
    expect(session.mode).toBe('turn');
    expect(session.state.areas.filter((a) => a.access === 'playable')).toHaveLength(9);
    expect(newsView(session.state, slice).flatMap((g) => g.items).filter((n) => n.letter)).toEqual([]);   // not 1979's letters
    // play on: the auction's card, then the verdict on 1987 with the next chapter's first quarter
    let x = session;
    const seen: string[] = [];
    let verdict = 0;
    for (let k = 0; k < 6 && !seen.includes('event.second_chapter_close'); k += 1) {
      for (const c of unanswered(x)) {
        seen.push(c.card);
        if (c.card === 'event.second_chapter_close') verdict = cardView(x.state, full, c).lines.length;
        x = choose(x, c.id, c.options[0]);
      }
      x = submit(x);
    }
    expect(x.error).toBeUndefined();
    expect(x.mode).toBe('turn');
    expect(seen).toContain('event.land_auction');
    expect(verdict).toBeGreaterThan(4);                  // the city's record so far, as at the visit
    expect(x.state.reviews.held).toHaveLength(9);
    expect(formatYM(x.state.date)).toBe('1988-04');
  });
});
