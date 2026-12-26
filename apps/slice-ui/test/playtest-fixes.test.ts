/**
 * Regression tests for P0 & P1 bugs surfaced by the 4-cohort browser playtest.
 * Pure UI/view checks; zero sim balance or golden-run changes.
 */
import { describe, expect, it } from 'vitest';
import { cellsOfRuns, parseYM, type GameState, type Slice } from '@sz/sim-core';
import { loadSlice } from '../src/load.js';
import { enqueue, newSession, type Session } from '../src/controller.js';
import {
  DRAWER_BODY, initialUi, renderBriefing, renderDecisions, renderFlyout, type UiState, type View,
} from '../src/render.js';
import { bottlenecks, cardStack } from '../src/views.js';
import { tutorialView } from '../src/tutorial.js';
import * as S from '../src/strings.js';

const slice: Slice = loadSlice();
const base = newSession(slice);
const view = (x: Session = base, ui: Partial<UiState> = {}, lang: 'en' | 'zh' = 'en'): View =>
  ({ slice, x, lang, ui: { ...initialUi(slice), ...ui } });
const opened = (x: Session, ...keys: string[]): Session =>
  ({ ...x, state: { ...x.state, events: { ...x.state.events, unlocked: [...x.state.events.unlocked, ...keys] } } });

describe('Playtest P0/P1 UI regression fixes', () => {
  it('subtracts queued buy_power from remaining room and disables the button at ceiling', () => {
    const cap = slice.params.fiscal.power_import.max_kw;
    const x = opened({
      ...base,
      state: { ...base.state, power: { purchases: [{ kw: cap - 500, from: base.state.date }] } },
    }, slice.tick.gates!.find((g) => g.gate === 'power.buy')!.requires);
    const before = DRAWER_BODY.economy(view(x));
    expect(before).toContain('data-act="buyPower" data-kw="500"');
    expect(before).toContain('/month');
    const after = DRAWER_BODY.economy(view(enqueue(x, { type: 'buy_power', kw: 500 })));
    expect(after).toContain(S.T.powerAtCap.en);
    expect(after).toMatch(/data-act="buyPower" data-kw="0" disabled/);
  });

  it('does not show commercial copy or office stats when Industrial or Residential is selected in Zones', () => {
    const ind = renderFlyout(view(base, { tool: 'zone', details: true, opts: { ...initialUi(slice).opts, use: 'industrial' } }));
    expect(ind).not.toContain(S.T.commercialUpside.en);
    const open = opened(base, slice.tick.gates!.find((g) => g.gate === 'zone.residential')!.requires);
    const res = renderFlyout(view(open, { tool: 'zone', details: true, opts: { ...initialUi(slice).opts, use: 'residential' } }));
    expect(res).not.toContain(S.T.commercialUpside.en);
  });

  it('labels illegal-floor bottlenecks as Illegal floor / 违建风险 instead of Fiscal risk, and counts stalled projects', () => {
    const s = base.state;
    const highIllegal: GameState = {
      ...s,
      fiscal: {
        ...s.fiscal,
        projects: [{
          id: 99, template: 'project.clinic', kind: 'facility', area: 1, budget: 100_000, spent: 0,
          crew: 10, workTotal: 6, workDone: 0, crewBank: 0, priority: 'normal', committed: s.date, stage: 'stalled',
        }],
      },
      blocks: s.blocks.map((b, i) => (i === 0 ? {
        ...b,
        cohorts: [
          ...b.cohorts,
          { id: 999, archetype: 'village_rental' as const, builder: 'village_household' as const, stage: 'completed' as const, m2: 50_000, started: s.date, completed: s.date, legality: 'unpermitted' as const },
        ],
      } : b)),
    };
    const bns = bottlenecks(highIllegal, slice);
    const risk = bns.find((b) => b.id === 'fiscal')!;
    expect(risk).toBeDefined();
    expect(risk.label).toEqual(S.T.bnIllegalRisk);
    expect(risk.label.zh).not.toBe(S.T.bnFiscal.zh);
    expect(risk.detail.en).toContain(S.T.bnIllegalHint.en);
    expect(bns.find((b) => b.id === 'stalled')?.value.en).toBe('1');
  });

  it('collapses long loan lists (>5 loans) in Budget drawer behind a summary fold', () => {
    const loans = Array.from({ length: 12 }, (_, i) => ({
      id: i + 1, kind: 'project' as const, principal: 100_000, rate: 0.05,
      issued: base.state.date, schedule: [{ date: base.state.date + 3, principal: 10_000, interest: 500 }],
    }));
    const html = DRAWER_BODY.budget(view({ ...base, state: { ...base.state, fiscal: { ...base.state.fiscal, loans } } }));
    expect(html).toContain('<details data-key="loans">');
    expect(html).toContain(`12 ${S.T.loansCount.en}`);
  });

  it('suppresses scrutiny dialog at fractional zero and switches power-deficit tip at import ceiling', () => {
    const ui: UiState = { ...initialUi(slice), tutorial: false, sezReported: true };
    const frac: Session = { ...base, state: { ...base.state, climate: { ...base.state.climate, scrutiny: 0.2 } } };
    expect(tutorialView(frac, ui, slice)?.kind).not.toBe('scrutiny');
    const cap = slice.params.fiscal.power_import.max_kw;
    const atCap: GameState = {
      ...base.state,
      power: { purchases: [{ kw: cap, from: base.state.date }] },
      firms: [{
        id: 1, archetype: 'investor.hk_processing', ownership: 'hk_processing', sector: 'factory', area: 1,
        premises: 'existing', jobs: 10, floorM2: 100, dormM2: 0, powerKw: cap + 5_000, waterM3Day: 0,
        accepted: base.state.date, opens: base.state.date, posted: 10, staffed: 10, output: 100,
      }] as GameState['firms'],
    };
    const tut = tutorialView({ ...base, state: atCap }, { ...ui, scrutinySeen: true }, slice);
    expect(tut?.tip).toBe('power-deficit');
    expect(tut?.body.en).toBe(S.T.tipDeficitCeilingBody.en);
  });

  it('formats 3-decimal multipliers, singular units, natural Chinese quarters, and clickable sold lots in Briefing', () => {
    const date = parseYM('1988-04');
    const zone = { id: 28, area: 1, use: 'commercial' as const, name: { kind: 'area' as const }, runs: [[375, 388, 388]] as const, cellCount: 1 };
    const state: GameState = {
      ...base.state, date,
      zones: [zone],
      landSales: [{ zone: 28, area: 1, hectares: 1, mode: 'auction', status: 'sold', yuan: 5_000_000, date: date - 1, buyer: 'state_builder', bidders: 4 }],
      events: {
        ...base.state.events,
        modifiers: [{ source: 'news.1981q4.chenyun', target: 'wage_drift', factor: 1.004, until: date + 2 }],
      },
    };
    const prev = { ...base.state, date: date - 3 };
    const en = renderBriefing(view({ ...base, state, lastTurnStart: prev }, {}, 'en'));
    expect(en).toContain('×1.004');
    expect(en).toContain('1 quarter left');
    expect(en).toContain('1 hectare');
    expect(en).toContain('data-act="focusZone" data-zone="28"');
    const zh = renderBriefing(view({ ...base, state, lastTurnStart: prev }, {}, 'zh'));
    expect(zh).toContain('×1.004');
    expect(zh).toContain('剩余 1 个季度');
    expect(cellsOfRuns(zone.runs, state.grid).length).toBe(1);
  });

  it('fixes concessions possessive and uses Chapter II description on Deng visit when chapterStart is set', () => {
    const s: GameState = {
      ...base.state,
      pendingCards: [
        { id: 'v1', card: 'event.deng_visit', raised: base.state.date, interrupting: true, options: ['noted'] },
        { id: 'c1', card: 'event.old_concessions_response', raised: base.state.date, interrupting: false, options: ['hold_line', 'concede'] },
      ],
    };
    const ch2 = renderDecisions(view({ ...base, state: s }, { chapterStart: true }, 'zh'));
    expect(ch2).toContain(S.T.chapter2VisitDesc.zh);
    expect(ch2).not.toContain('第一章到此收尾');
    const cards = cardStack(s, slice);
    const allBadges = cards.flatMap((c) => c.options.flatMap((o) => o.badges.map((b) => b.en))).join(' ');
    expect(allBadges).not.toContain("concessions's");
  });
});
