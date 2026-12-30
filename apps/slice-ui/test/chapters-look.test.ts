/** chapters.md §9: each chapter's look, slogan and advisors come from content and the state of the run. */
import { describe, expect, it } from 'vitest';
import { cloneState, type GameState } from '@sz/sim-core';
import { ADVISORS, advisorRole, CHAPTER_LOOKS, chapterLook, EVENT_VARIANTS, eventVariant, liangRetired, sloganOf } from '../src/chapters.js';
import { newSession, type Session } from '../src/controller.js';
import { loadSlice, readBundled, readLater } from '../src/load.js';
import { renderSettings } from '../src/menu.js';
import { initialUi, renderBriefing, renderDecisions, renderQuarter, renderTutorial, type UiState } from '../src/render.js';
import { sessionFromSave } from '../src/saves.js';
import { guidanceTip, seedSeenTips, TIPS, tutorialView } from '../src/tutorial.js';
import { cardView } from '../src/views.js';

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

/** Overseas Chinese Town with its plan answered, with or without the public road. */
const octAnswered = (s: GameState, publicRoad?: number[]) => {
  s.neighbours = [{ id: 'oct', joined: s.date, runs: [], starts: s.date, streets: [], bank: { land: 0, street: 0, factories: 0, homes: 0 }, ...(publicRoad ? { publicRoad } : {}) }];
};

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

  it('uses unified webp portraits, moves Old Liang to the Municipal office with the city government, and shows stationery', () => {
    expect(advisorRole('liang', opening.state).zh).toBe('市革委会办公室');
    const zoneOpen = change(opening, (s) => { s.sez.opened = s.date; });
    expect(advisorRole('liang', zoneOpen.state).zh).toBe('市革委会办公室');
    expect(advisorRole('liang', at1984.state).zh).toBe('市政府办公室');
    const htmlLiang = renderTutorial({ slice, x: visited, ui: ui(), lang: 'zh' });
    expect(htmlLiang).toContain('laoliang.webp');
    expect(htmlLiang).toContain('市政府办公室');
    expect(htmlLiang).toContain('tutbar');
    const htmlFang = renderTutorial({ slice, x: change(visited, (s) => { s.turn = 37; }), ui: ui({ seenTips: ['second-chapter'] }), lang: 'en' });
    expect(htmlFang).toContain('fang.webp');
    expect(htmlFang).toContain('Director Fang');
    const htmlSu = renderTutorial({ slice, x: change(visited, (s) => { octAnswered(s); }),
      ui: ui({ seenTips: ['second-chapter', 'dearer', 'west-open'] }), lang: 'en' });
    expect(htmlSu).toContain('su.webp');
    expect(htmlSu).toContain('Engineer Su');
  });

  it('fires the new PR 67-72 and Chapter 3 state-driven beats once and seeds them historically', () => {
    const estates = change(opening, (s) => { s.events.unlocked.push('industry.estates'); });
    expect(guidanceTip(estates.state, [], slice)?.id).toBe('factory-estates');
    expect(seedSeenTips(estates.state, slice)).toContain('factory-estates');

    const ch3 = change(visited, (s) => { s.turn = 37; });
    expect(guidanceTip(ch3.state, ['second-chapter'], slice)?.id).toBe('third-chapter');
    expect(seedSeenTips(ch3.state, slice)).toContain('third-chapter');

    const viaduct = change(visited, (s) => { s.events.fired.push({ id: 'news.1987q4.rail_viaduct', date: s.date }); });
    expect(guidanceTip(viaduct.state, ['second-chapter', 'dearer', 'west-open', 'oct-neighbour'], slice)?.id).toBe('rail-viaduct');
  });
});

describe('Overseas Chinese Town advice', () => {
  const body = (x: Session) => { const b = TIPS.find((t) => t.id === 'oct-neighbour')!.body; return typeof b === 'function' ? b(x.state, slice) : b; };
  it('waits for the answer to its plan, and promises speed only for the public road', () => {
    const tip = TIPS.find((t) => t.id === 'oct-neighbour')!;
    const asked = change(visited, (s) => { s.events.fired.push({ id: 'event.oct_plan', date: s.date }); });
    expect(tip.when(asked.state, slice)).toBe(false);
    const drawn = change(asked, (s) => octAnswered(s)), road = change(asked, (s) => octAnswered(s, [1, 2]));
    expect(tip.when(drawn.state, slice)).toBe(true);
    expect(body(drawn).en).toContain('will not hurry them');
    expect(body(road).en).toContain('they build faster');
  });
});

describe('era-evolving generic events', () => {
  it('references only valid events and chapters, and shifts copy across chapters 1 to 3', () => {
    const eventIds = new Set(slice.tick.events.map((e) => e.id));
    const chapterIds = new Set(CHAPTER_LOOKS.map((c) => c.id));
    for (const [evId, byCh] of Object.entries(EVENT_VARIANTS)) {
      expect(eventIds.has(evId), evId).toBe(true);
      // Without a card there is nowhere to show the text.
      expect(slice.tick.events.find((e) => e.id === evId)!.card, evId).toBeDefined();
      for (const chId of Object.keys(byCh)) expect(chapterIds.has(chId), `${evId}:${chId}`).toBe(true);
    }

    const ch3 = change(visited, (s) => { s.turn = 37; });
    const b1 = eventVariant(opening.state, slice, 'event.budget')!;
    const b2 = eventVariant(visited.state, slice, 'event.budget')!;
    const b3 = eventVariant(ch3.state, slice, 'event.budget')!;
    expect(b1.name!.zh).not.toBe(b2.name!.zh);
    expect(b2.name!.zh).not.toBe(b3.name!.zh);
    expect(b3.description!.en).not.toContain('Budget drawer');
    expect(b3.description!.zh).not.toContain('预算抽屉');

    const card = { id: 'budget@test', card: 'event.budget', options: ['noted'], interrupting: false, raisedAt: ch3.state.date };
    const cv = cardView(ch3.state, slice, card);
    expect(cv.title.zh).toBe(b3.name!.zh);
    expect(cv.dispatch?.zh).toBe(b3.dispatch!.zh);
    const decHtml = renderDecisions({ slice, x: change(ch3, (s) => { s.pendingCards.push(card); }), ui: ui(), lang: 'zh' });
    expect(decHtml).toContain('card-dispatch');
    expect(decHtml).toContain(b3.name!.zh);
  });
});
