/** main-menu-and-themes.md: the planning desk, the chapters it lists, and the look that follows the chapter. */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { formatYM } from '@sz/sim-core';
import { ROOT } from '../../cli/src/slice.js';
import {
  CHAPTER_LOOKS, DEFAULT_CHAPTER, MENU_CHAPTERS, chapterLook, readStoredTheme, resolveTheme, storeTheme, THEME_IDS,
} from '../src/chapters.js';
import { newSession } from '../src/controller.js';
import type { Lang } from '../src/lang.js';
import { loadSlice, readBundled, readLater } from '../src/load.js';
import { renderGameMenu, renderLoad, renderMainMenu, renderSettings, type MenuPrefs, type TitleView } from '../src/menu.js';
import { pageTitle } from '../src/render.js';
import { readSlot, sessionFromSave, sessionToSave, SLOTS, writeSlot, type SlotInfo } from '../src/saves.js';

const slice = loadSlice(), opening = newSession(slice, 1);
const at1984 = sessionFromSave(slice, readBundled('data/saves/shenzhen-1984-01-checkpoint.json'));
const at1988 = sessionFromSave(slice, await readLater('data/saves/shenzhen-1988-01-checkpoint.json'));
const prefs: MenuPrefs = { theme: 'auto', guidance: 'full', banner: true, time: 'day' };
const chapter = (year: string) => MENU_CHAPTERS.find((c) => c.menu.year === year)!;
const desk = (lang: Lang, o: Partial<TitleView> = {}) => renderMainMenu({ lang, slice, chapter: chapter('1979'), look: 'founding', prefs, city: opening, ...o });
const slot: SlotInfo = { slot: 'auto', savedAt: '2026-01-01', date: opening.state.date, turn: 0, contentMatches: true };
const box = (init: Record<string, string> = {}): (() => Storage) => {
  const m = new Map(Object.entries(init));
  return () => ({ getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); } }) as unknown as Storage;
};
const blocked = () => { throw new Error('blocked'); };

describe('the look', () => {
  it('follows the chapter unless one is picked', () => {
    for (const c of CHAPTER_LOOKS) expect(resolveTheme('auto', c.theme)).toBe(c.theme);
    for (const id of THEME_IDS) for (const c of CHAPTER_LOOKS) expect(resolveTheme(id, c.theme)).toBe(id);
    expect(resolveTheme('auto', chapterLook(at1988.session.state, slice).theme)).toBe('auction');
  });

  it('is remembered, and falls back to following the chapters', () => {
    const s = box();
    storeTheme('spring', s);
    expect(readStoredTheme(s)).toBe('spring');
    expect(readStoredTheme(box())).toBe('auto');
    expect(readStoredTheme(box({ 'sz.slice-ui.theme': 'neon' }))).toBe('auto');
    expect(readStoredTheme(blocked)).toBe('auto');
    expect(() => storeTheme('glass', blocked)).not.toThrow();
  });

  it('has its own block of colours for each, and a picture of each in Settings', () => {
    const css = readFileSync(join(ROOT, 'apps/slice-ui/src/chapters.css'), 'utf8'), html = renderSettings('en', { ...prefs, theme: 'glass' });
    for (const id of THEME_IDS) {
      expect(css, id).toContain(`[data-look=${id}]{`);
      expect(html, id).toContain(`data-act="theme" data-mode="${id}"`);
    }
    expect(html).toMatch(/data-mode="glass" class="sel"/);
    expect(html).toContain('Follow the Era (Default)');
  });
});

describe('the chapters on the title screen', () => {
  it('lists every chapter of the scenario, then the ones still to come', () => {
    const real = slice.init.scenario.chapters!.map((c) => c.id);
    expect(MENU_CHAPTERS.map((c) => c.id).slice(0, real.length)).toEqual(real);
    expect(MENU_CHAPTERS.slice(real.length).every((c) => c.menu.entry.kind === 'upcoming' && !c.slogan)).toBe(true);
    expect(MENU_CHAPTERS.filter((c) => c.menu.default).map((c) => c.id)).toEqual([DEFAULT_CHAPTER]);
    expect(chapter('1979')).toMatchObject({ id: DEFAULT_CHAPTER, menu: { entry: { kind: 'new' } } });
  });

  it('writes every line in both languages and cites the history', () => {
    const raw = parse(readBundled('content/slice/chapters.yaml')) as Record<'chapters' | 'upcoming_chapters', { menu: Record<string, unknown> & { claims: { id: string }[] } }[]>;
    const dir = join(ROOT, 'data/evidence/claims');
    const known = new Set(readdirSync(dir).flatMap((f) => (parse(readFileSync(join(dir, f), 'utf8')) as { id: string }[]).map((c) => c.id)));
    for (const { menu } of [...raw.chapters, ...raw.upcoming_chapters]) {
      for (const k of ['row', 'sub', 'heading', 'era', 'context', 'scope', 'start', 'place']) {
        const l = menu[k] as { zh: string; en: string };
        expect(l.zh && l.en, k).toBeTruthy();
      }
      expect(menu.claims.length).toBeGreaterThan(0);
      for (const c of menu.claims) expect(known.has(c.id), c.id).toBe(true);
    }
  });

  it('starts each later chapter from a save that stands where its label says', () => {
    for (const [year, { session, contentMatches }] of [['1984', at1984], ['1988', at1988]] as const) {
      expect(contentMatches).toBe(true);
      expect(formatYM(session.state.date)).toBe(`${year}-01`);
      expect(session.mode).toBe('turn');
    }
    expect(chapterLook(at1988.session.state, slice).id).toBe(chapter('1988').id);
  });
});

describe('saving a late city', () => {
  it('fits four 1988 cities in the 5 MB a browser gives a page', () => {
    let held = '';
    const small = (() => ({ getItem: () => held || null, setItem: (_: string, v: string) => {
      if (v.length > 5e6) throw new Error('full');
      held = v;
    } })) as unknown as () => Storage;
    for (const slot of SLOTS) expect(writeSlot(at1988.session, slot, '2026-01-01', small)).toBe(true);
    expect(readSlot('3', small)).toBe(sessionToSave(at1988.session));
  });

  it('still reads a slot written before slots were packed', () => {
    const text = sessionToSave(opening);
    expect(readSlot('1', box({ 'sz-slice-saves-v1': JSON.stringify({ 1: { savedAt: '', date: 0, turn: 0, content: {}, text } }) }))).toBe(text);
  });
});

describe('the title screen', () => {
  it('opens on the full campaign, with the 2025 view beside it and the old exercises gone', () => {
    for (const lang of ['en', 'zh'] as const) {
      const html = desk(lang);
      expect(html).toContain(`data-id="${DEFAULT_CHAPTER}" aria-pressed="true"`);
      expect(html).toContain('data-act="menuStart"');
      expect(html).toContain('data-act="menuModernVector"');
      expect(html).toContain(pageTitle(lang).split(/[:：] ?/)[1]);
      const all = html + renderLoad(lang, []) + renderGameMenu(lang, opening, []);
      for (const gone of ['menuPilot', 'menuModernRaster', 'menuCheckpoint']) expect(all).not.toContain(gone);
    }
    expect(pageTitle('zh')).toBe('特区：深圳');
    expect(pageTitle('en')).toBe('Special Zone: Shenzhen');
  });

  it('offers Continue only when there is a save, and a file otherwise', () => {
    expect(desk('en', { latest: slot })).toContain('data-act="menuLoad" data-slot="auto"');
    expect(desk('en', { latest: slot })).not.toContain('data-act="menuImport"');
    expect(desk('en')).toContain('data-act="menuImport"');
    expect(desk('en')).not.toContain('data-act="menuLoad"');
  });

  it('reads the figures from the city, and waits for one still loading', () => {
    expect(desk('en')).toContain('30,340');
    const later = { chapter: chapter('1988'), look: 'auction' } as const;
    expect(desk('en', { ...later, city: at1988.session })).toContain('Turn 37');
    expect(desk('zh', { ...later, city: at1988.session })).toContain('第37回合');
    expect(renderMainMenu({ lang: 'en', slice, prefs, ...later })).toContain('…');
  });

  it('shows a chapter still to come without letting it start', () => {
    const html = desk('en', { chapter: chapter('1992'), look: 'spring', city: at1988.session });
    expect(html).toMatch(/data-act="menuStart" disabled/);
    expect(html).not.toContain('slogan-strip');
  });

  it('hides the slogan when asked', () => {
    expect(desk('zh')).toContain('解放思想，实事求是');
    expect(desk('zh', { prefs: { ...prefs, banner: false } })).not.toContain('解放思想，实事求是');
  });
});
