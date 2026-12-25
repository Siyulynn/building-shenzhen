/** R20 UI follow-up: failed annual reviews at the top of the next briefing, in both languages, with old-save fallbacks. */
import { describe, expect, it } from 'vitest';
import { formatYM, type GameState } from '@sz/sim-core';
import { newSession, type Session } from '../src/controller.js';
import { loadFirstChapter } from '../src/load.js';
import { initialUi, renderBriefing, type View } from '../src/render.js';
import * as S from '../src/strings.js';
import { failedReviewsView } from '../src/views.js';

const slice = loadFirstChapter();
const base = newSession(slice);
type Held = GameState['reviews']['held'][number];
const targetIndex = slice.tick.targets!.length - 1;
const target = slice.tick.targets![targetIndex]!;

function failedRecord(over: Partial<Held> = {}): Held {
  return {
    index: targetIndex, date: base.state.date + 1, lightweight: false, score: 0.42, pass: false, caught: false,
    items: [
      { indicator: 'exports_usd', value: 60_000_000, score: 0.3 },
      { indicator: 'forex_earned_usd', value: 8_600_000, score: 1 },
      { indicator: 'foreign_firm_jobs', value: 12_000, score: 0.2 },
      { indicator: 'projects_completed', value: 1.5, score: 0.375 },
      { indicator: 'order_check', value: 0.18, score: 0.8 },
    ],
    ...over,
  };
}
const passedItems: Held['items'] = target.indicators.map((i) => ({ indicator: i.indicator, value: i.target, score: 1 }));

function nextSession(held: Held[], prior: Held[] = []): Session {
  const state: GameState = { ...base.state, date: base.state.date + 1, reviews: { ...base.state.reviews, held } };
  const before: GameState = { ...state, date: base.state.date, reviews: { ...state.reviews, held: prior } };
  return { ...base, state, lastTurnStart: before };
}
const view = (x: Session, lang: 'en' | 'zh'): View => ({ slice, x, ui: initialUi(slice), lang });

describe('R20 failed annual review recap in the briefing', () => {
  it('opens the next briefing with the failed review, localized missed indicators, amounts and gaps', () => {
    const x = nextSession([failedRecord()]);
    for (const lang of ['en', 'zh'] as const) {
      const html = renderBriefing(view(x, lang));
      expect(html).toContain('<div class="modal-body"><section class="review-failed" data-review-failed="1">');
      expect(html.indexOf('class="review-failed"')).toBeLessThan(html.indexOf(S.T.workFinished[lang]));
      expect(html.indexOf('class="review-failed"')).toBeLessThan(html.indexOf(S.T.news[lang]));
      expect(html).toContain(S.T.failedReview[lang]);
      expect(html).toContain(`data-review-date="${base.state.date + 1}"`);
      expect(html).toContain(`${formatYM(base.state.date + 1)}`);
      expect(html).toContain('data-veto="0"');
      expect(html).toContain(S.INDICATOR.exports_usd![lang]);
      expect(html).toContain(S.INDICATOR.foreign_firm_jobs![lang]);
      expect(html).toContain(S.INDICATOR.projects_completed![lang]);
      expect(html).toContain(S.INDICATOR.order_check![lang]);
      expect(html).not.toContain(S.INDICATOR.forex_earned_usd![lang]);       // scored 1: met, so not listed
      if (lang === 'en') {
        expect(html).toContain('data-indicator="exports_usd" data-actual="60000000" data-target="94000000"');
        expect(html).toContain('Actual $60,000,000 / Target $94,000,000');
        expect(html).toContain('Shortfall $34,000,000');
        expect(html).toContain('Actual 12,000 / Target 28,500');
        expect(html).toContain('Shortfall 16,500');
        expect(html).toContain('Actual 1.5 / Target 4.0');
        expect(html).toContain('Shortfall 2.5');
        expect(html).toContain('data-indicator="order_check" data-actual="0.18" data-target="0.1"');
        expect(html).toContain('Actual 18.0% / Target 10.0%');
        expect(html).toContain('Over by 8.0 pts');
        expect(html).not.toContain('Shortfall 8.0');
      } else {
        expect(html).toContain('实际 $60,000,000 / 目标 $94,000,000');
        expect(html).toContain('缺口 $34,000,000');
        expect(html).toContain('实际 12,000 / 目标 28,500');
        expect(html).toContain('缺口 16,500');
        expect(html).toContain('实际 1.5 / 目标 4.0');
        expect(html).toContain('缺口 2.5');
        expect(html).toContain('实际 18.0% / 目标 10.0%');
        expect(html).toContain('超出 8.0 个百分点');
        expect(html).not.toContain('缺口 8.0');
      }
    }
  });

  it('distinguishes a veto from missed indicators, including a veto-only failure', () => {
    const vetoOnly = failedRecord({ score: 0.95, vetoed: 'sweep_caught', items: passedItems });
    const x = nextSession([vetoOnly]);
    for (const lang of ['en', 'zh'] as const) {
      const html = renderBriefing(view(x, lang));
      expect(html).toContain('data-veto="1"');
      expect(html).toContain('data-review-veto="sweep_caught"');
      expect(html).toContain(S.VETO_REASON.sweep_caught![lang]);
      expect(html).toContain(S.T.reviewVetoOnly[lang]);
      expect(html).not.toContain('review-missed-list');
      expect(html).toContain(S.T.vetoed[lang]);
    }
    const both = failedRecord({ vetoed: 'order_check' });
    const html = renderBriefing(view(nextSession([both]), 'en'));
    expect(html).toContain('data-review-veto="order_check"');
    expect(html).toContain(S.VETO_REASON.order_check!.en);
    expect(html).toContain('class="review-missed"');
    expect(html).not.toContain(S.T.reviewVetoOnly.en);
  });

  it('handles old saves without item detail or a target index, and legacy boolean vetoes', () => {
    const old = {
      date: base.state.date, score: 0.2, pass: false, lightweight: false, caught: false, vetoed: 'leader_corruption',
    } as unknown as Held;
    const x = nextSession([old]);
    for (const lang of ['en', 'zh'] as const) {
      const html = renderBriefing(view(x, lang));
      expect(html).toContain('data-review-failed="1"');
      expect(html).toContain(S.T.failedReview[lang]);
      expect(html).toContain(S.VETO_REASON.leader_corruption![lang].replaceAll("'", '&#39;'));
      expect(html).toContain(S.T.reviewDetailMissing[lang]);
      expect(html).not.toContain('review-missed-list');
    }
    const legacy = { ...old, vetoed: true } as unknown as Held;
    const legacyHtml = renderBriefing(view(nextSession([legacy]), 'en'));
    expect(legacyHtml).toContain('data-review-veto="other"');
    expect(legacyHtml).toContain(S.T.vetoReasonOther.en);
  });

  it('does not repeat the recap on later briefings, and makes the loaded-save fallback expire', () => {
    const record = failedRecord();
    const x = nextSession([record]);
    expect(failedReviewsView(x.state, slice, x.lastTurnStart)).toHaveLength(1);
    expect(failedReviewsView(x.state, slice)).toHaveLength(1);          // a save loaded at the next turn's start
    const laterState: GameState = { ...x.state, date: x.state.date + 3 };
    expect(failedReviewsView(laterState, slice)).toEqual([]);
    const later: Session = { ...x, state: laterState, lastTurnStart: x.state };
    expect(renderBriefing(view(later, 'en'))).not.toContain('class="review-failed"');
    const passed = failedRecord({ pass: true, score: 1, items: passedItems });
    expect(renderBriefing(view(nextSession([passed]), 'en'))).not.toContain('class="review-failed"');
  });
});
