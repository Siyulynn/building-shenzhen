/**
 * Track 3 UI regression tests: auto-buy power, auto-repay debt, auto-assign idle crews,
 * range sliders, bus demand matching, inline SVG charts/gauges, and foldable ledger details.
 */
import { describe, expect, it } from 'vitest';
import { type GameState, type Slice } from '@sz/sim-core';
import { loadSlice } from '../src/load.js';
import { enqueue, newSession, type Session } from '../src/controller.js';
import { DRAWER_BODY, initialUi, renderFlyout, type UiState, type View } from '../src/render.js';
import { actionLabel } from '../src/views.js';
import * as S from '../src/strings.js';

const slice: Slice = loadSlice();
const base = newSession(slice);
const view = (x: Session = base, ui: Partial<UiState> = {}, lang: 'en' | 'zh' = 'en'): View =>
  ({ slice, x, lang, ui: { ...initialUi(slice), ...ui } });
const opened = (x: Session, ...keys: string[]): Session =>
  ({ ...x, state: { ...x.state, events: { ...x.state.events, unlocked: [...x.state.events.unlocked, ...keys] } } });

describe('Track 3 — QoL automation, sliders, charts & foldable ledgers', () => {
  it('renders power gauge, manual kW slider, Fill gap, auto-buy power controls, and folded ledgers in Economy', () => {
    const powerKey = slice.tick.gates!.find((g) => g.gate === 'power.buy')!.requires;
    const s = base.state;
    const deficitState: GameState = {
      ...s,
      history: { ...s.history, months: [23748, 23749, 23750], gdp: [1e6, 1.2e6, 1.5e6], exports: [2e5, 3e5, 4e5], revenue: [5e5, 6e5, 7e5] },
      firms: [{
        id: 1, archetype: 'investor.hk_processing', ownership: 'hk_processing', sector: 'factory', area: 1,
        premises: 'existing', jobs: 100, floorM2: 1000, dormM2: 0, powerKw: 4000, waterM3Day: 0,
        accepted: s.date, opens: s.date, posted: 100, staffed: 100, output: 1e5,
      }] as GameState['firms'],
    };
    const x = enqueue(opened({ ...base, state: deficitState }, powerKey), { type: 'set_auto_power', enabled: true, maxBudgetShare: 0.25 });
    const html = DRAWER_BODY.economy(view(x));
    expect(html).toContain('class="chart-box power-gauge"');
    expect(html).toContain('data-ui="powerBuyKw"');
    expect(html).toContain(S.T.fillGap.en);
    expect(html).toContain('data-ui="autoPower" checked');
    expect(html).toContain('data-ui="autoPowerShare"');
    expect(html).toContain('<svg class="chart-svg"');
    expect(html).toContain('<details class="ledger" data-key="power-detail">');
    expect(html).toContain('<details class="ledger" data-key="gdp-detail">');
    expect(html).toContain('<details class="ledger" data-key="commercial-detail">');
  });

  it('renders Budget SVG trend charts, obligations stacked bar, repay/credit sliders, auto-repay, and folded ledgers', () => {
    const s = base.state;
    const richState: GameState = {
      ...s,
      fiscal: {
        ...s.fiscal,
        balances: { ...s.fiscal.balances, general: 5_000_000 },
        loans: [{
          id: 1, kind: 'project', principal: 1_000_000, rate: 0.005, taken: s.date - 3,
          schedule: [{ date: s.date + 1, principal: 500_000, interest: 5_000 }, { date: s.date + 2, principal: 500_000, interest: 2_500 }],
        }],
      },
      history: {
        ...s.history,
        months: [23748, 23749, 23750],
        revenue: [400_000, 500_000, 600_000],
        obligationsDue: [200_000, 220_000, 250_000],
        projectSpend: [100_000, 150_000, 200_000],
        reserve: [1_000_000, 1_200_000, 1_500_000],
        debtOutstanding: [1_000_000, 1_000_000, 1_000_000],
      },
    };
    const x = enqueue({ ...base, state: richState }, { type: 'set_auto_repay', enabled: true, reserveMonths: 9 });
    const html = DRAWER_BODY.budget(view(x));
    expect(html).toContain(S.T.chartRevenueSpend.en);
    expect(html).toContain(S.T.chartReserveDebt.en);
    expect(html).toContain('class="sbar"');
    expect(html).toContain('data-ui="repayAmt"');
    expect(html).toContain('data-ui="autoRepay" checked');
    expect(html).toContain('data-ui="autoRepayMonths"');
    expect(html).toContain('<details class="ledger" data-key="fiscal-test">');
    expect(html).toContain('<details class="ledger" data-key="committed">');
    expect(html).toContain('<details class="ledger" data-key="obligations">');
  });

  it('renders Building crew automation box, Population charts/ledgers, Politics review gauge/ledgers, and Bus sliders/match', () => {
    const xCrews = enqueue(base, { type: 'set_auto_crews', enabled: true });
    const bld = DRAWER_BODY.building(view(xCrews));
    expect(bld).toContain('data-ui="autoCrews" checked');

    const s = base.state;
    const popState: GameState = {
      ...s,
      history: { ...s.history, months: [23748, 23749], registered: [50_000, 52_000], migrants: [5_000, 12_000] },
    };
    const pop = DRAWER_BODY.population(view({ ...base, state: popState }));
    expect(pop).toContain(S.T.chartPopTrend.en);
    expect(pop).toContain('<details class="ledger" data-key="life-stages">');
    expect(pop).toContain('<details class="ledger" data-key="facilities">');

    const pol = DRAWER_BODY.politics(view(base));
    expect(pol).toContain('class="chart-box review-gauge"');
    expect(pol).toContain('<details class="ledger" data-key="scrutiny-detail">');
    expect(pol).toContain('<details class="ledger" data-key="leaders">');
    expect(pol).toContain('<details class="ledger" data-key="past-reviews">');

    const busState: GameState = {
      ...s,
      buses: { nextId: 2, spare: 0, lines: [{ id: 1, name: { zh: '1路', en: 'Line 1' }, stops: [100, 101], fleet: 4, active: true }] },
      traffic: {
        ...s.traffic!,
        buses: [{ line: 1, riders: 1000, refused: 400, full: 0.96, runs: [6, 4], wait: [10, 15], fares: 1200, severed: false }],
      },
    };
    const busHtml = renderFlyout(view({ ...base, state: busState }, { tool: 'bus' }));
    expect(busHtml).toContain('data-ui="busNewFleet"');
    expect(busHtml).toContain('data-ui="busFleet"');
    expect(busHtml).toContain('data-act="busMatch"');
    expect(busHtml).toContain(S.T.busMatchDemand.en);
  });

  it('produces clean bilingual queue labels for all three standing automation actions', () => {
    const q = [
      { type: 'set_auto_power' as const, enabled: true, maxBudgetShare: 0.2 },
      { type: 'set_auto_repay' as const, enabled: true, reserveMonths: 8 },
      { type: 'set_auto_crews' as const, enabled: false },
    ];
    for (let i = 0; i < q.length; i++) {
      const l = actionLabel(base.state, slice, q, i);
      expect(l.en.length).toBeGreaterThan(3);
      expect(l.zh.length).toBeGreaterThan(3);
      expect(/[A-Za-z]{2,}/.test(l.zh.replace(/kW|GDP|USD/g, ''))).toBe(false);
    }
  });
});
