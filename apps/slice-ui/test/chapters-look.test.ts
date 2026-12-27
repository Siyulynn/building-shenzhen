/** chapters.md §9: each chapter's look, slogan and advisors come from content and the state of the run. */
import { describe, expect, it } from 'vitest';
import { cloneState, type GameState } from '@sz/sim-core';
import { ADVISORS, CHAPTER_LOOKS, chapterLook, liangRetired, sloganOf } from '../src/chapters.js';
import { newSession, type Session } from '../src/controller.js';
import { loadSlice, readBundled, readLater } from '../src/load.js';
import { renderSettings } from '../src/menu.js';
import { initialUi, renderBriefing, renderQuarter, renderTutorial, type UiState } from '../src/render.js';
import { sessionFromSave } from '../src/saves.js';
import { TIPS, tutorialView } from '../src/tutorial.js';

const slice = loadSlice(), opening = newSession(slice, 1);
const at1984 = sessionFromSave(slice, readBundled('data/saves/shenzhen-1984-01-checkpoint.json')).session;
const at1987 = sessionFromSave(slice, await readLater('data/saves/shenzhen-1987-10-checkpoint.json')).session;
const change = (x: Session, f: (s: GameState) => void): Session => { const state = cloneState(x.state); f(state); return { ...x, state }; };
const visited = change(at1984, (s) => { s.events.fired.push({ id: 'event.deng_visit', date: s.date }); });
const ui = (o: Partial<UiState> = {}): UiState => ({ ...initialUi(slice), tutorial: false, scrutinySeen: true, sezReported: true, guidanceMode: 'full', ...o });

describe('the chapters\' look', () => {
  it('names the scenario\'s chapters, and events that exist', () => {
    expect(CHAPTER_LOOKS.map((c) => c.id)).toEqual(slice.init.scenario.chapters!.map((c) => c.id));
    const ids = new Set(slice.tick.events.map((e) => e.id));
    for (const c of CHAPTER_LOOKS) for (const x of c.slogans) if (x.after) expect(ids.has(x.after), x.after).toBe(true);
    expect(Object.keys(ADVISORS)).toEqual(['liang', 'fang', 'su']);
  });

  it('turns to the second chapter when the visit has come, not on a date', () => {
    expect(chapterLook(opening.state, slice).theme).toBe('founding');
    expect(chapterLook(at1984.state, slice).theme).toBe('founding');
    expect(chapterLook(visited.state, slice).theme).toBe('drafting');
    expect(chapterLook(at1987.state, slice).theme).toBe('drafting');
  });

  it('shows the slogan of the time, and hides it when asked', () => {
    expect([opening, at1984, visited, at1987].map((x) => sloganOf(x.state, slice)!.zh))
      .toEqual(['解放思想，实事求是', '时间就是金钱，效率就是生命', '时间就是金钱，效率就是生命', '开拓、创新、献身']);
    const bar = (banner: boolean) => renderQuarter({ slice, x: at1987, ui: ui({ banner }), lang: 'zh' });
    expect(bar(true)).toContain('开拓、创新、献身');
    expect(bar(false)).not.toContain('开拓、创新、献身');
    expect(renderSettings('en', { theme: 'auto', guidance: 'full', banner: false, time: 'day' })).toContain('data-act="slogans" data-mode="off" class="sel"');
  });

  it('opens a chapter once, on its first briefing', () => {
    const page = (x: Session) => renderBriefing({ slice, x, ui: ui(), lang: 'en' }).includes('chapter-page');
    expect(page(opening)).toBe(true);
    expect(page({ ...visited, lastTurnStart: at1984.state })).toBe(true);
    expect(page({ ...visited, lastTurnStart: visited.state })).toBe(false);
    expect(page(at1987)).toBe(false);                    // a loaded save is not a new chapter
  });
});

describe('the advisors', () => {
  it('starts the second chapter with Old Liang and keeps him out of the first', () => {
    expect(TIPS.filter((t) => t.by && t.when(at1984.state, slice))).toEqual([]);
    const tip = tutorialView(visited, ui(), slice)!;
    expect(tip).toMatchObject({ tip: 'second-chapter', by: 'liang' });
    expect(renderTutorial({ slice, x: visited, ui: ui(), lang: 'en' })).toContain('Old Liang');
    expect(tutorialView(visited, ui({ guidanceMode: 'low' }), slice)).toBeUndefined();
  });

  it('retires him half a year after the west opens, and hands his tips on', () => {
    const opened = at1987.state.joined![0]!.date;
    expect(liangRetired(change(at1987, (s) => { s.date = opened + 5; }).state)).toBe(false);
    expect(liangRetired(at1987.state)).toBe(true);
    const seen = TIPS.filter((t) => t.by).map((t) => t.id);
    const x = change(at1987, (s) => { s.reviews.held.at(-1)!.pass = false; });
    const rest = TIPS.filter((t) => !t.by && t.when(x.state, slice));
    expect(rest.length).toBeGreaterThan(0);
    expect(['fang', 'su']).toContain(tutorialView(x, ui({ seenTips: seen }), slice)!.by);
  });
});
