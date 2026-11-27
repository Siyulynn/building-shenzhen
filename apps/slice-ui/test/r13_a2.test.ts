/**
 * R13 Phase A2 regression tests: the drawer's sticky header and scrolling, the Politics drawer's above-the-fold
 * levers, the modal CSS guards, and an investor offer's sites grouped and named by district.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { sizeOffer, type CardInstance, type GameState, type Slice } from '@sz/sim-core';
import { loadSlice } from '../src/load.js';
import { newSession, type Session } from '../src/controller.js';
import { DRAWER_BODY, DRAWERS, esc, initialUi, renderDecisions, renderDrawer, type UiState, type View } from '../src/render.js';
import { areaName, cardView } from '../src/views.js';
import type { Lang } from '../src/lang.js';
import * as S from '../src/strings.js';

const slice: Slice = loadSlice();
const base = newSession(slice);
const view = (x: Session = base, ui: Partial<UiState> = {}, lang: Lang = 'en'): View =>
  ({ slice, x, lang, ui: { ...initialUi(slice), ...ui } });
const text = (l: { zh: string; en: string }, lang: Lang) => esc(lang === 'zh' ? l.zh : l.en);

const zone = (s: GameState, id = 1): GameState['zones'][number] => ({
  id, use: 'industrial', runs: [[375, 386, 386], [375, 387, 387], [376, 386, 387]], cellCount: 4, area: 1,
  created: s.date, servicedShare: 1, name: { kind: 'generic' },
});
const offer = (jobs: number) => ({ ...sizeOffer(slice.params, 'investor.hk_processing', 'hk_processing', jobs) });

describe('R13 A2 — the drawer header and scrolling', () => {
  it('wraps every drawer in a drawer-head (with its close button) and a drawer-body', () => {
    for (const d of [...DRAWERS, 'readiness'] as const) {
      const html = renderDrawer(view(base, { drawer: d }));
      const head = html.indexOf('<div class="drawer-head">');
      const body = html.indexOf('<div class="drawer-body">');
      expect(head, d).toBeGreaterThanOrEqual(0);
      expect(body, d).toBeGreaterThan(head);
      expect(html.slice(head, body), d).toContain('data-act="closeDrawer"');
      expect(html.slice(head, body), d).toContain('<h2>');
      // every drawer still renders a body: the head is the only part outside it
      expect(html.slice(body), d).not.toContain('data-act="closeDrawer"');
    }
    expect(renderDrawer(view(base))).toBe('');
    for (const d of DRAWERS) expect(DRAWER_BODY[d](view(base)), d).not.toContain('drawer-head');
  });
});

describe('R13 A2 — Politics: levers and the review above the fold', () => {
  for (const lang of ['en', 'zh'] as const) {
    it(`puts enforcement, import approval, permits and this year's review before the mandate and leaders (${lang})`, () => {
      const html = renderDrawer(view(base, { drawer: 'politics' }, lang));
      const order = [S.T.enforcement, S.T.importQuota, S.T.permits, S.T.thisYear, S.T.mandate] as const;
      let last = -1;
      for (const label of order) {
        const at = html.indexOf(text(label, lang));
        expect(at, label.en).toBeGreaterThan(last);
        last = at;
      }
      // the levers themselves and the review table read above the leader cards
      for (const act of ['data-act="enforce"', 'data-act="quota"', 'data-act="permit"']) {
        expect(html.indexOf(act), act).toBeGreaterThan(0);
        expect(html.indexOf(act), act).toBeLessThan(html.indexOf('class="portrait"'));
      }
      expect(html.indexOf(text(S.T.thisYear, lang))).toBeLessThan(html.indexOf('class="portrait"'));
      // R13.1: a locked lever names its opener in the tooltip and once in a compact caption under the group
      expect(html).toContain('class="locknote"');
      expect(html).toContain('title="');
      expect(html).toContain(S.T.opensWith[lang]);
    });
  }
});

describe('R13 A2 — CSS guards for the layout, clipping and scrolling', () => {
  const css = readFileSync('apps/slice-ui/index.html', 'utf8');
  const rule = (head: string) => {
    const start = css.indexOf(head);
    expect(start, head).toBeGreaterThanOrEqual(0);
    const end = css.indexOf('}', start);
    return css.slice(start, end + 1);
  };

  it('contains the drawer body overscroll and the modal height cap', () => {
    expect(css).toContain('overscroll-behavior: contain');
    expect(rule('#dim')).toContain('pointer-events: auto');
    expect(css).toContain('max-height: min(82vh, calc(100vh - 48px))');
    expect(rule('.drawer-body')).toContain('overflow-y: auto');
    expect(css).toMatch(/#drawer \{[^}]*flex-direction: column/);
  });

  it('stacks an option and wraps its badges instead of overlapping the next element', () => {
    expect(rule('.opt {')).toContain('flex-direction: column');
    expect(rule('.opt > button')).toContain('white-space: normal');
    expect(rule('.badges li')).toContain('overflow-wrap: anywhere');
    expect(rule('.badges li')).toContain('white-space: normal');
    expect(css).toMatch(/\n    \.opts \{[^}]*flex-wrap: wrap/);
  });
});

describe('R13 A2 — investor offers name and group their sites', () => {
  const s = base.state;
  const card: CardInstance = { id: 'offer@test', card: 'investor.hk_processing',
    options: ['accept:zone:1', 'accept:premises:1', 'accept:premises:2', 'decline'], interrupting: false,
    raisedAt: s.date, payload: { offer: offer(100) } };
  const state: GameState = { ...s, zones: [zone(s)], pendingCards: [card] };
  const x: Session = { ...base, state };

  it('attaches each site\'s kind and district, and its note opens with the district', () => {
    const c = cardView(state, slice, card);
    const of = (id: string) => c.options.find((o) => o.id === id)!;
    expect(of('accept:zone:1').siteKind).toBe('new_factory');
    expect(of('accept:zone:1').siteArea).toEqual(areaName(state, 1));
    for (const [id, area] of [['accept:premises:1', 1], ['accept:premises:2', 2]] as const) {
      expect(of(id).siteKind, id).toBe('existing');
      expect(of(id).siteArea, id).toEqual(areaName(state, area));
    }
    expect(of('accept:premises:1').siteArea).not.toEqual(of('accept:premises:2').siteArea);
    expect(of('decline').siteKind).toBeUndefined();
    // each option's label and note name its own district, so two premises options never read alike
    for (const [id, area] of [['accept:premises:1', 1], ['accept:premises:2', 2]] as const) {
      const where = areaName(state, area);
      expect(of(id).label.en, id).toContain(where.en);
      expect(of(id).note!.en, id).toContain(where.en);
      expect(of(id).note!.en, id).not.toContain(areaName(state, area === 1 ? 2 : 1).en);
    }
    expect(of('accept:zone:1').note!.en).toContain(of('accept:zone:1').siteArea!.en);
    // the R11.1 note contract is unchanged: months, power and beds, never the offer figures
    expect(of('accept:premises:1').note!.en).toContain(S.T.opensIn.en);
    for (const id of ['accept:premises:1', 'accept:premises:2', 'accept:zone:1']) {
      expect(of(id).note!.en, id).not.toContain(S.T.perYearOutput.en);
      expect(of(id).note!.en, id).not.toContain(S.T.cash.en);
    }
  });

  it('groups new factory sites and existing premises under their own titles, with Decline below', () => {
    for (const lang of ['en', 'zh'] as const) {
      const html = renderDecisions(view(x, { decisions: true }, lang));
      const zones = html.indexOf(text(S.T.offerZonesGroup, lang));
      const premises = html.indexOf(text(S.T.offerPremisesGroup, lang));
      expect(zones, lang).toBeGreaterThanOrEqual(0);
      expect(premises, lang).toBeGreaterThan(zones);
      const zoneBtn = html.indexOf('data-opt="accept:zone:1"');
      const p1 = html.indexOf('data-opt="accept:premises:1"');
      const p2 = html.indexOf('data-opt="accept:premises:2"');
      const decline = html.indexOf('data-opt="decline"');
      expect(zoneBtn).toBeGreaterThan(zones);
      expect(zoneBtn).toBeLessThan(premises);
      expect(p1).toBeGreaterThan(premises);
      expect(p2).toBeGreaterThan(p1);
      // Decline is its own plain row, after both site groups and outside them
      expect(decline).toBeGreaterThan(p2);
      expect(html.slice(premises, decline)).toContain('</div></div>');
      expect(html.slice(zones, premises)).toContain('opt-group-title');
      expect(html.split('opt-group-title')).toHaveLength(3);        // exactly the two group titles
    }
  });

  it('leaves a card without site options in one plain .opts row', () => {
    const plain: CardInstance = { id: 'c_typhoon', card: 'event.typhoon', options: ['repair', 'defer'], interrupting: false };
    const html = renderDecisions(view({ ...base, state: { ...s, pendingCards: [plain] } }, { decisions: true }));
    expect(html).toContain('data-opt="repair"');
    expect(html).not.toContain('opt-group-title');
  });
});

describe('R13 A2 — a modal owns the screen', () => {
  it('resets and never renders #drawer while the briefing or decisions are open', () => {
    const src = readFileSync('apps/slice-ui/src/main.ts', 'utf8');
    expect(src).toContain('if (ui.decisions || (ui.briefing && x.mode === \'turn\')) ui.drawer = null;');
    expect(src).toContain('if (ui.decisions && unanswered(x).length) return;');
    expect(src).toMatch(/if \(ui\.drawer !== null\) \{ ui\.briefing = false; ui\.decisions = false; \}/);
    expect(src).toContain('ui.briefing = true; ui.decisions = false; ui.drawer = null;');
  });
});
