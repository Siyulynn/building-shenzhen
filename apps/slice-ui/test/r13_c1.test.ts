/**
 * R13 C1: Old Liang's one-time dialogues, the live full/low guidance switch and its persistence.
 * Everything here is UI-only: the sim state is read, never changed, and no golden run moves.
 */
import { describe, expect, it } from 'vitest';
import type { GameState, Slice, WorksOrder } from '@sz/sim-core';
import { loadSlice } from '../src/load.js';
import { newSession, type Session } from '../src/controller.js';
import { initialUi, renderQuarter, renderStack, renderTutorial, type UiState, type View } from '../src/render.js';
import { renderGameMenu, renderMainMenu } from '../src/menu.js';
import {
  readSlot, readStoredGuidanceMode, sessionFromSave, sessionToSave, storeGuidanceMode, UI_SAVE_VERSION, writeSlot,
} from '../src/saves.js';
import { guidanceTip, normalizeSeenTips, pendingUnlocks, tipOfUnlock, tutorialView } from '../src/tutorial.js';
import * as S from '../src/strings.js';

const slice: Slice = loadSlice();
const base = newSession(slice);
const view = (x: Session = base, ui: Partial<UiState> = {}, lang: 'en' | 'zh' = 'en'): View =>
  ({ slice, x, lang, ui: { ...initialUi(slice), ...ui } });
const opened = (x: Session, ...keys: string[]): Session =>
  ({ ...x, state: { ...x.state, events: { ...x.state.events, unlocked: [...x.state.events.unlocked, ...keys] } } });
/** A session past the older, separate prologue panels, so only the R13 C1 tips can answer. */
const postPrologue = (): UiState => ({ ...initialUi(slice), tutorial: false, scrutinySeen: true, sezReported: true });

const playable = (s: GameState, c: number) => s.areas.some((a) => a.access === 'playable' && a.cells.includes(c));
const roadsOf = (s: GameState) => new Set([...slice.startNetwork.routes.filter((r) => r.kind === 'road').flatMap((r) => r.cells), ...s.roads]);
const firm = (over: Partial<GameState['firms'][number]>): GameState['firms'][number] =>
  ({ id: 900, archetype: 'investor.hk_processing', ownership: 'hk_processing', sector: 'factory', area: 1, premises: 'existing',
    jobs: 0, floorM2: 0, dormM2: 0, powerKw: 0, waterM3Day: 0, accepted: base.state.date, opens: base.state.date,
    posted: 0, staffed: 0, output: 0, ...over }) as GameState['firms'][number];

/** A state with a genuine power deficit: more installed demand than the pool. */
function powerDeficit(): Session {
  const s = base.state;
  const state: GameState = {
    ...s,
    areas: s.areas.map((a) => ({ ...a, utilities: { ...a.utilities, powerCap: a.id === 1 ? 1000 : 0 } })),
    firms: [firm({ powerKw: 5000 })],
  };
  return { ...base, state };
}
/** A state with one live order stalled for lack of road access. */
function stalledWorks(): Session {
  const s = base.state;
  const cell = [...s.areas.find((a) => a.id === 1)!.cells].find((c) => playable(s, c) && !roadsOf(s).has(c))!;
  const order: WorksOrder = { id: 77, kind: 'road', priority: 'normal', paused: false, committed: s.date, stage: 'working',
    waiting: 'access', unitsTotal: 12, unitsDone: 0, budget: 30_000, spent: 0, path: [{ cell, units: 12 }] };
  return { ...base, state: { ...s, worksOrders: [order] } };
}
/** A state where a review has already failed (a state record, not a calendar test). */
function failedReview(): Session {
  const s = base.state;
  const held = [{ index: 0, date: s.date, lightweight: false, score: 0.4, pass: false, caught: false, items: [] }];
  return { ...base, state: { ...s, reviews: { ...s.reviews, held } } };
}

/** A Storage in memory; the tests never touch a real browser store. */
function memory(): () => Storage {
  const m = new Map<string, string>();
  const s = {
    get length() { return m.size; }, clear: () => m.clear(), key: (i: number) => [...m.keys()][i] ?? null,
    getItem: (k: string) => m.get(k) ?? null, removeItem: (k: string) => { m.delete(k); },
    setItem: (k: string, v: string) => { m.set(k, v); },
  } as Storage;
  return () => s;
}

describe('R13 C1 — the guidance switch', () => {
  it('defaults to full guidance, with the stored preference defaulting to full too', () => {
    const ui = initialUi(slice);
    expect(ui.guidanceMode).toBe('full');
    expect(ui.seenTips).toEqual([]);
    expect(ui.seenUnlocks).toEqual([]);
    const store = memory();
    expect(readStoredGuidanceMode(store)).toBe('full');
    storeGuidanceMode('low', store);
    expect(readStoredGuidanceMode(store)).toBe('low');
  });

  it('shows the live toggle on the quarter plate, the title screen and the Game menu', () => {
    const full = renderQuarter(view());
    expect(full).toContain('data-act="guidance"');
    expect(full).toContain(S.T.guidanceFull.en);
    const low = renderQuarter(view(base, { guidanceMode: 'low' }));
    expect(low).toContain(S.T.guidanceLow.en);
    expect(low).toContain(S.T.guidanceLowTitle.en);

    const menu = renderMainMenu('en', 'home', [], undefined, undefined, 'low');
    expect(menu).toContain('data-act="guidanceSet"');
    expect(menu).toContain(S.T.guidanceFullOption.en);
    expect(menu).toContain(S.T.guidanceLowOption.en);
    expect(menu).toMatch(/data-mode="low" class="sel"/);
    const zh = renderMainMenu('zh', 'home', [], undefined, undefined, 'full');
    expect(zh).toContain(S.T.guidanceFullOption.zh);
    expect(zh).not.toContain('Old Liang');

    const gm = renderGameMenu('en', base, [], undefined, 'full');
    expect(gm).toContain('data-act="guidanceSet"');
    expect(gm).toMatch(/data-mode="full" class="sel"/);
  });

  it('switches live: low hides Old Liang, full brings the unseen tip back', () => {
    const x = opened(base, 'tools.corps');
    const full = postPrologue();
    expect(tutorialView(x, full, slice)?.tip).toBe('corps');
    const low: UiState = { ...full, guidanceMode: 'low' };
    expect(tutorialView(x, low, slice)).toBeUndefined();
    // switching back re-enables the dialogue until it is actually dismissed
    expect(tutorialView(x, { ...full, seenTips: ['corps'] }, slice)).toBeUndefined();
    // and a later, different beat still arrives
    const later = opened(x, 'intensity.high');
    expect(tutorialView(later, { ...full, seenTips: ['corps'] }, slice)?.tip).toBe('intensity');
  });

  it('renders the dialogue with a helper button and the switch, not the old dead-end skip', () => {
    const x = opened(base, 'tools.corps');
    const ui = postPrologue();
    const tut = tutorialView(x, ui, slice)!;
    expect(tut.tip).toBe('corps');
    expect(tut.action).toBe('tip');
    expect(tut.helper).toBe('population');
    const html = renderTutorial(view(x, ui));
    expect(html).toContain(S.T.tipGotIt.en);
    expect(html).toContain('data-act="tipDrawer"');
    expect(html).toContain('data-drawer="population"');
    expect(html).toContain('data-tip="corps"');
    expect(html).toContain('data-act="guidance"');
    expect(html).not.toContain('tutorialSkip');
    expect(html).toContain(S.T.tutorialSpeaker.en);
  });
});

describe('R13 C1 — one-time, state-driven dialogues', () => {
  it('fires each major beat once and records it in seenTips', () => {
    const cases: [string, Session][] = [
      ['corps', opened(base, 'tools.corps')],
      ['power-unlock', opened(base, 'power.substations')],
      ['power-deficit', powerDeficit()],
      ['stalled', stalledWorks()],
      ['credit', opened(base, 'finance.credit')],
      ['quota', opened(base, 'tools.import_quota')],
      ['intensity', opened(base, 'intensity.high')],
      ['review', failedReview()],
    ];
    for (const [id, x] of cases) {
      expect(guidanceTip(x.state, [], slice)?.id, id).toBe(id);
      expect(guidanceTip(x.state, [id], slice), id).toBeUndefined();
      expect(normalizeSeenTips([id, 'not-a-tip'])).toEqual([id]);
    }
  });

  it('surfaces each beat through the dialogue view, one at a time', () => {
    const ui = postPrologue();
    for (const [id, x] of [['corps', opened(base, 'tools.corps')], ['stalled', stalledWorks()],
      ['review', failedReview()]] as [string, Session][]) {
      const tut = tutorialView(x, ui, slice)!;
      expect(tut.tip).toBe(id);
      expect(tut.title).toBeDefined();
      expect(tut.body.zh.length).toBeGreaterThan(0);
      expect(tut.body.en.length).toBeGreaterThan(0);
    }
  });

  it('fires the SEZ result even while the opening guide is still running, and introduces the new tools', () => {
    const state: GameState = { ...base.state, sez: { opened: base.state.date, waveCards: 3 } };
    const x: Session = { ...base, state };
    const tut = tutorialView(x, { ...initialUi(slice), tutorial: true }, slice)!;
    expect(tut.kind).toBe('sez');
    expect(tut.helper).toBe('economy');
    expect(tut.body.en).toContain('Commercial zones');
    expect(tut.body.en).toContain('construction credit');
    expect(tut.body.en).toContain('bottleneck strip');
    // once reported it never fires again; the opening step simply resumes
    const after = tutorialView(x, { ...initialUi(slice), tutorial: true, sezReported: true }, slice)!;
    expect(after.kind).toBeUndefined();
    expect(after.tip).toBeUndefined();
    // and low guidance suppresses it entirely
    expect(tutorialView(x, { ...initialUi(slice), tutorial: true, guidanceMode: 'low' }, slice)).toBeUndefined();
  });

  it('points the scrutiny panel at Politics and its thresholds', () => {
    const state: GameState = { ...base.state, climate: { ...base.state.climate, scrutiny: 4 } };
    const x: Session = { ...base, state };
    const ui: UiState = { ...initialUi(slice), tutorial: false };
    const tut = tutorialView(x, ui, slice)!;
    expect(tut.kind).toBe('scrutiny');
    expect(tut.helper).toBe('politics');
    expect(tut.body.en).toContain('stepping stone');
    expect(tut.body.en).toContain('Politics');
  });
});

describe('R13 C1 — low guidance and the unlock strip', () => {
  it('renders compact dismissible unlock badges above the bottleneck strip, and only in low guidance', () => {
    const x = opened(base, 'tools.corps', 'power.substations');
    const low: UiState = { ...postPrologue(), guidanceMode: 'low' };
    expect(pendingUnlocks(x.state, []).map((n) => n.key)).toEqual(['tools.corps', 'power.substations']);
    expect(tipOfUnlock('tools.corps')).toBe('corps');
    expect(tipOfUnlock('power.substations')).toBe('power-unlock');
    expect(tipOfUnlock('investors.sez')).toBeUndefined();
    const html = renderStack(view(x, low));
    expect(html).toContain('class="unlocks"');
    expect(html).toContain(S.T.unlockCorps.en);
    expect(html).toContain('data-act="dismissUnlock"');
    expect(html).toContain('data-key="tools.corps"');
    expect(html).toContain('class="bottlenecks"');
    expect(html.indexOf('class="unlocks"')).toBeLessThan(html.indexOf('class="bottlenecks"'));
    // a dismissed key disappears; full guidance shows no badges at all
    expect(renderStack(view(x, { ...low, seenUnlocks: ['tools.corps'] }))).not.toContain(S.T.unlockCorps.en);
    expect(renderStack(view(x, { ...postPrologue(), guidanceMode: 'full' }))).not.toContain('class="unlocks"');
  });

  it('shows no Old Liang dialogue in low guidance, even when a beat is due', () => {
    const x = opened(base, 'tools.corps', 'intensity.high');
    expect(tutorialView(x, { ...postPrologue(), guidanceMode: 'low' }, slice)).toBeUndefined();
    expect(renderTutorial(view(x, { ...postPrologue(), guidanceMode: 'low' }))).toBe('');
  });
});

describe('R13 C1 — persistence and pre-C1 saves', () => {
  const guidance = { guidanceMode: 'low' as const, seenTips: ['corps'], seenUnlocks: ['tools.corps'] };
  const x = opened(base, 'tools.corps');

  it('round-trips mode, seen tips and dismissed badges through a save', () => {
    const text = sessionToSave(x, guidance);
    expect(JSON.parse(text).version).toBe(UI_SAVE_VERSION);
    const back = sessionFromSave(slice, text);
    expect(back.ui).toEqual(guidance);
  });

  it('keeps them in a slot as well as in a file', () => {
    const store = memory();
    expect(writeSlot(x, '1', 'now', store, guidance)).toBe(true);
    const back = sessionFromSave(slice, readSlot('1', store)!);
    expect(back.ui.guidanceMode).toBe('low');
    expect(back.ui.seenTips).toEqual(['corps']);
    expect(back.ui.seenUnlocks).toEqual(['tools.corps']);
  });

  it('loads a pre-C1 save without spamming passed beats, seeding only the transitions already behind it', () => {
    const legacy = opened(base, 'tools.corps', 'finance.credit', 'tools.import_quota', 'intensity.high');
    const d = JSON.parse(sessionToSave(legacy)) as Record<string, unknown>;
    delete d.guidanceMode; delete d.seenTips; delete d.seenUnlocks; d.version = 1;
    const back = sessionFromSave(slice, JSON.stringify(d));
    expect(back.ui.guidanceMode).toBe('full');
    expect(back.ui.seenTips).toEqual(['corps', 'credit', 'quota', 'intensity']);
    // live warnings are not seeded: they are still actionable
    expect(back.ui.seenTips).not.toContain('power-deficit');
    expect(back.ui.seenTips).not.toContain('stalled');
    expect(back.ui.seenTips).not.toContain('review');
    expect(back.ui.seenUnlocks).toEqual(expect.arrayContaining(['tools.corps', 'finance.credit', 'tools.import_quota', 'intensity.high']));
    // no transition dialogue fires on the first render
    expect(tutorialView(back.session, { ...initialUi(slice), ...back.ui, tutorial: false, scrutinySeen: true, sezReported: true }, slice)).toBeUndefined();
  });
});
