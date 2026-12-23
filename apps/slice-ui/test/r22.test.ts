/** R22 (phase1-slice.md §11.1): the province's trust, the last warning, the recall screen, the two uses of spare money. */
import { describe, expect, it } from 'vitest';
import { principalOutstanding, type GameState, type Slice } from '@sz/sim-core';
import { loadSlice } from '../src/load.js';
import { enqueue, newSession, submit, type Session } from '../src/controller.js';
import { initialUi, renderDrawer, renderVerdict, type UiState, type View } from '../src/render.js';
import { queuedBudget } from '../src/tools.js';
import { VILLAGE_UPGRADE, trustView, upgradeView } from '../src/views.js';
import * as S from '../src/strings.js';

const slice: Slice = loadSlice(), base = newSession(slice);
const view = (x: Session, ui: Partial<UiState> = {}, lang: 'en' | 'zh' = 'en'): View => ({ slice, x, lang, ui: { ...initialUi(slice), ...ui } });
const withState = (change: (s: GameState) => void): Session => {
  const state = structuredClone(base.state); change(state); return { ...base, state };
};
const trust = (n: number) => (s: GameState) => { for (const l of s.leadership.leaders) l.standing = n; };

describe('R22: the province\'s trust', () => {
  it('warns in both languages exactly when one more failure ends the run', () => {
    const { recall_at, standing_fail } = slice.params.review;
    const safe = withState(trust(recall_at + standing_fail + 1)), last = withState(trust(recall_at + standing_fail));
    expect(trustView(safe.state, slice).last).toBe(false);
    expect(trustView(last.state, slice).last).toBe(true);
    for (const lang of ['en', 'zh'] as const) {
      expect(renderDrawer(view(last, { drawer: 'politics' }, lang))).toContain(S.T.lastWarning[lang]);
      expect(renderDrawer(view(safe, { drawer: 'politics' }, lang))).not.toContain(S.T.lastWarning[lang]);
    }
  });
  it('a recalled run goes straight to its closing screen, with no turn left to play', () => {
    let x = withState((s) => { trust(1)(s); s.reviews.held.push({ index: 0, date: s.date - 1, lightweight: true, score: 1, pass: true, caught: false, items: [] }); });
    for (let k = 0; k < 40 && x.mode !== 'over'; k++) {
      x = submit({ ...x, answers: Object.fromEntries(x.state.pendingCards.map((c) => [c.id, c.options.at(-1)!])) });
      expect(x.error).toBeFalsy();
    }
    expect(x.state.ended?.reason).toBe('recalled');
    expect(x.state.turn).toBe(4);
    expect(renderVerdict(view(x))).toContain(S.T.recalled.en);
  });
  it('the closing screen says why the run ended', () => {
    const x: Session = { ...withState((s) => { s.ended = { date: s.date, reason: 'recalled' }; }), mode: 'over' };
    expect(renderVerdict(view(x))).toContain(S.T.recalled.en);
    expect(renderVerdict(view(x))).not.toContain(S.T.failure.en);
  });
});

describe('R22: spare money', () => {
  const illegal = withState((s) => {
    const b = s.blocks.find((q) => q.area === 2)!, c = b.cohorts.find((k) => k.archetype === 'village_house' && k.m2 > 4000)!;
    c.m2 -= 4000; b.cohorts.push({ ...c, m2: 4000, legality: 'unpermitted_tolerated' });
    s.fiscal.balances.general += 5_000_000;
  });
  it('the Population panel offers an upgrade, and queueing it counts against the money left', () => {
    const u = upgradeView(illegal.state, slice, 2);
    expect(u).toMatchObject({ enough: true, cost: u.m2 * slice.params.projects[VILLAGE_UPGRADE]!.budget_per_m2! });
    expect(renderDrawer(view(illegal, { drawer: 'population', area: 2 }))).toContain('data-act="villageUpgrade"');
    const x = enqueue(illegal, { type: 'commit_project', template: VILLAGE_UPGRADE, area: 2 });
    expect(x.error).toBeFalsy();
    expect(queuedBudget(x) - queuedBudget(illegal)).toBe(u.cost);
    const after = renderDrawer(view(x, { drawer: 'population', area: 2 }));
    expect(after).toContain(S.T.upgradeQueued.en);
    expect(after).not.toContain('data-act="villageUpgrade"');
  });
  it('the Budget panel offers early repayment up to what is owed and affordable', () => {
    const x = withState((s) => {
      s.fiscal.balances.general += 9_000_000;
      s.fiscal.loans.push({ id: 7, kind: 'project', principal: 1_000_000, rate: 0.004, taken: s.date,
        schedule: [{ date: s.date + 12, principal: 1_000_000, interest: 4000 }] } as GameState['fiscal']['loans'][number]);
    });
    const html = renderDrawer(view(x, { drawer: 'budget' }));
    expect(html).toContain('data-act="repayLoan" data-amount="1000000"');
    expect(html).toContain('data-amount="500000"');
    const q = enqueue(x, { type: 'repay_loans', amount: 1_000_000 });
    expect(q.error).toBeFalsy();
    expect(renderDrawer(view(q, { drawer: 'budget' }))).not.toContain('data-act="repayLoan"');
    expect(principalOutstanding(x.state.fiscal.loans[0]!, x.state.date)).toBe(1_000_000);
  });
});
