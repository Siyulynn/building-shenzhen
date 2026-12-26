/** zoning-and-redevelopment.md §3.4 as the player meets it: the lesson, the three cards, a lot marked by hand and the result. */
import { beforeAll, describe, expect, it } from 'vitest';
import { addServicedLand, cellsOfRuns, cloneState, saleCells, suggestLot, type GameState } from '@sz/sim-core';
import { loadSlice, play } from '../../cli/src/slice.js';
import { cityContent } from '../src/change-block.js';
import { newSession, type Session } from '../src/controller.js';
import { initialUi, renderBriefing, renderFlyout, renderInspector, type UiState, type View } from '../src/render.js';
import { saleOffer } from '../src/sell-land.js';
import { applyPlan, markLot } from '../src/tools.js';
import { guidanceTip, normalizeSeenTips, SALE_LESSON, TIPS } from '../src/tutorial.js';
import * as S from '../src/strings.js';

const slice = loadSlice();
let base: Session, shops: number, homes: number;
beforeAll(() => {
  const state = play(slice, { policy: 'historical_prologue', seed: 1, quarters: 36 }).final;
  base = { ...newSession(slice), state };
  const w = cityContent(slice);
  // the script leaves no homes to sell by then: make its housing land ready in full, as a player could
  for (const z of state.zones) if (z.use === 'residential') addServicedLand(state, z.runs);
  const most = (use: string) => state.zones.filter((z) => z.use === use)
    .sort((a, b) => suggestLot(state, b, w, 2).length - suggestLot(state, a, w, 2).length || saleCells(state, b, w).length - saleCells(state, a, w).length)[0]!.id;
  shops = most('commercial'); homes = most('residential');
}, 120_000);
const having = (change: (s: GameState) => void): Session => { const state = cloneState(base.state); change(state); return { ...base, state }; };
const view = (x: Session, zone: number, over: Partial<UiState> = {}, lang: 'en' | 'zh' = 'en'): View => {
  const c = cellsOfRuns(x.state.zones.find((z) => z.id === zone)!.runs, x.state.grid)[0]!, W = x.state.grid.width;
  return { slice, x, lang, ui: { ...initialUi(slice), tool: 'sell', opts: { ...initialUi(slice).opts, sell: { zone } }, seenTips: [SALE_LESSON], selected: { x: c % W, y: Math.floor(c / W) }, ...over } };
};

describe('selling land', () => {
  it('offers the button only once the auction has opened land sales', () => {
    expect(renderInspector(view(base, shops))).toContain('data-act="saleOpen"');
    const before = having((s) => { s.events.unlocked = s.events.unlocked.filter((k) => k !== 'land.sales'); });
    expect(renderInspector(view(before, shops))).not.toContain('data-act="saleOpen"');
  });

  it('teaches once, again on request, and remembers it in a save', () => {
    expect(renderFlyout(view(base, shops, { seenTips: [] }))).toContain(S.T.saleLesson.en);
    expect(renderFlyout(view(base, shops))).not.toContain(S.T.saleLesson.en);
    expect(renderFlyout(view(base, shops, { saleHelp: true }))).toContain(S.T.saleLesson.en);
    expect(normalizeSeenTips([SALE_LESSON, 'nonsense'])).toEqual([SALE_LESSON]);
  });

  it('points at land somebody would buy, until the first sale', () => {
    const others = TIPS.map((t) => t.id).filter((id) => id !== 'land-sale');
    expect(guidanceTip(base.state, others, slice)?.id).toBe('land-sale');
    const sold = having((s) => { s.landSales = [{ id: 1, zone: shops, mode: 'agreed', status: 'sold', date: s.date, hectares: 1, start: 1, yuan: 1 }]; });
    expect(guidanceTip(sold.state, others, slice)).toBeUndefined();
  });

  it('lays keep, agree and auction side by side, and calls the auction figure an estimate', () => {
    for (const lang of ['en', 'zh'] as const) {
      const html = renderFlyout(view(base, shops, {}, lang));
      for (const mode of ['keep', 'agreed', 'auction']) expect(html).toContain(`data-mode="${mode}"`);
      expect(html).toContain(S.SALE.estimate[lang]);
      expect(html).not.toMatch(/undefined|NaN/);
    }
  });

  it('switches both sales off where nobody would buy', () => {
    const html = renderFlyout(view(base, homes));
    expect(html).toContain(S.SALE.noBidder.en);
    expect(html.match(/data-mode="(agreed|auction)" disabled/g)).toHaveLength(2);
  });

  it('queues the lot shown, and the next lot finds less money among buyers', () => {
    const first = saleOffer(base, { zone: shops, size: 2 })!;
    expect(first.hectares).toBe(2);
    const x = applyPlan(base, first.agreed!);
    expect(x.queue).toMatchObject([{ type: 'sell_land', zone: shops, mode: 'agreed' }]);
    expect(renderInspector(view(x, shops))).not.toContain('data-act="saleOpen"');
    expect(saleOffer(x, { zone: shops, size: 1 })!.quote!.purse).toBeLessThan(first.quote!.purse);
  });

  it('takes a lot marked by hand, up to five hectares of land that can be sold', () => {
    const W = base.state.grid.width, z = base.state.zones.find((q) => q.id === homes)!, free = saleCells(base.state, z, cityContent(slice));
    const at = (c: number): [number, number] => [c % W, Math.floor(c / W)];
    const one = markLot(base, homes, [], at(free[0]!), at(free[0]!));
    expect('runs' in one && cellsOfRuns(one.runs, base.state.grid)).toEqual([free[0]]);
    const all = free.map(at), xs = all.map((p) => p[0]), ys = all.map((p) => p[1]);
    expect(markLot(base, homes, [], [Math.min(...xs), Math.min(...ys)], [Math.max(...xs), Math.max(...ys)])).toEqual({ what: S.VALIDATION_ERROR.lot_too_big });
    expect(markLot(base, homes, [], [0, 0], [1, 1])).toEqual({ what: S.SALE.notHere });
  });

  it('reports a sale and an auction nobody came to in the briefing and on the block', () => {
    const x: Session = { ...having((s) => {
      s.zones.find((z) => z.id === shops)!.sale = 'sold';
      s.landSales = [{ id: 1, zone: shops, mode: 'auction', status: 'sold', date: s.date, hectares: 1, start: 1_900_000, yuan: 5_000_000, bidders: 3, buyer: 'joint_venture' },
        { id: 2, zone: homes, mode: 'auction', status: 'unsold', date: s.date, hectares: 1, start: 1_900_000, yuan: 0, bidders: 0 }];
      s.zones.find((z) => z.id === homes)!.unsold = s.date;
    }), lastTurnStart: base.state };
    const html = renderBriefing(view(x, shops));
    expect(html).toContain('¥5,000,000');
    expect(html).toContain('nobody bid.');
    const block = renderInspector(view(x, shops));
    expect(block).toContain('This land is sold');
    for (const act of ['saleOpen', 'changeOpen', 'shapeOpen', 'densityOpen']) expect(block).not.toContain(`data-act="${act}"`);
    expect(renderInspector(view(x, homes))).toContain(S.SALE.unsold.en);
  });
});
