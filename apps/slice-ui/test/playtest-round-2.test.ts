/** The second playtest round's fixes: what a drawer says must match what the city will do. */
import { describe, expect, it } from 'vitest';
import { landMarket, landQuote, saleCells, type GameState, type Slice } from '@sz/sim-core';
import { readFileSync } from 'node:fs';
import { loadSlice } from '../src/load.js';
import { against, type ComparisonRow } from '../src/comparison.js';
import { enqueue, newSession, type Session } from '../src/controller.js';
import { compactMoney, DRAWER_BODY, initialUi, type UiState, type View } from '../src/render.js';
import { sessionFromSave } from '../src/saves.js';
import { ledgerView, worksView, yuan } from '../src/views.js';
import * as S from '../src/strings.js';

const slice: Slice = loadSlice(), base = newSession(slice);
const view = (x: Session, lang: 'en' | 'zh' = 'en', ui: Partial<UiState> = {}): View => ({ slice, x, lang, ui: { ...initialUi(slice), ...ui } });
const at1988 = sessionFromSave(slice, readFileSync('data/saves/shenzhen-1988-01-checkpoint.json', 'utf8')).session;
const powerKey = slice.tick.gates!.find((g) => g.gate === 'power.buy')!.requires;

/** A county whose factories need `powerKw`, with the revenue to buy it. */
const short = (powerKw: number): Session => {
  const s = base.state;
  return { ...base, state: { ...s, events: { ...s.events, unlocked: [...s.events.unlocked, powerKey] },
    history: { ...s.history, months: [23748, 23749, 23750], gdp: [1e6, 1e6, 1e6], exports: [2e5, 2e5, 2e5], revenue: [5e6, 5e6, 5e6] },
    firms: [{ id: 1, archetype: 'investor.hk_processing', ownership: 'hk_processing', sector: 'factory', area: 1, premises: 'existing', jobs: 100, floorM2: 1000,
      dormM2: 0, powerKw, waterM3Day: 0, accepted: s.date, opens: s.date, posted: 100, staffed: 100, output: 1e5 }] as GameState['firms'] } };
};

describe('auto-buy power status', () => {
  const on = (x: Session) => enqueue(x, { type: 'set_auto_power', enabled: true, maxBudgetShare: 0.4 });
  it('counts what this turn already buys', () => {
    const x = on(short(4000)), before = DRAWER_BODY.economy(view(x));
    expect(before).toContain(S.T.autoPowerBuying.en);
    const after = DRAWER_BODY.economy(view(enqueue(x, { type: 'buy_power', kw: 4000 })));
    expect(after).not.toContain(S.T.autoPowerBuying.en);
  });
  it('leaves the session as it was', () => {
    const x = enqueue(on(short(4000)), { type: 'buy_power', kw: 4000 }), was = JSON.stringify(x.state);
    DRAWER_BODY.economy(view(x));
    expect(JSON.stringify(x.state)).toBe(was);
  });
});

describe('charts and money', () => {
  it('names monthly yuan as monthly yuan', () => {
    for (const lang of ['en', 'zh'] as const) {
      const html = DRAWER_BODY.economy(view(at1988, lang)), at = html.indexOf(S.T.chartGdpExports[lang]), chart = html.slice(at, html.indexOf('</svg>', at));
      expect(at).toBeGreaterThan(0);
      expect(chart).toContain(S.T.chartMonthlyExports[lang]);
      expect(chart).not.toContain('USD');
      expect(chart).not.toContain('美元');
    }
  });
  it('puts the minus before the yuan sign, in full and in short', () => {
    expect(yuan(-1435)).toBe('−¥1,435');
    expect(yuan(-0.2)).toBe('¥0');
    expect(compactMoney(yuan(-1_435_000), 'en')).toBe('−¥1.435M');
    expect(compactMoney(yuan(-14_350), 'zh')).toBe('−¥1.435万');
  });
  it('calls two figures that read the same level', () => {
    const row = (you: number, shenzhen: number, unit: ComparisonRow['unit'] = 'yuan') => ({ unit, digits: 0, now: { year: 1988, you, shenzhen } });
    expect(against(row(294.6, 295.4), 'shenzhen')).toBe(0);
    expect(against(row(294, 295.4), 'shenzhen')).toBe(-1);
    expect(against(row(0.854, 0.846, 'share'), 'shenzhen')).toBe(0);
    expect(against(row(1, 2), 'nation')).toBeUndefined();
  });
});

describe('loans', () => {
  it('lists only what is still owed, and counts the rest apart', () => {
    const owed = { id: 1, kind: 'project', principal: 1000, rate: 0, taken: base.state.date, schedule: [{ date: base.state.date + 1, principal: 1000, interest: 0 }] };
    const s = { ...base.state, fiscal: { ...base.state.fiscal, loans: [owed, { ...owed, id: 2, prepaid: 1000, schedule: [] }] } } as GameState;
    const l = ledgerView(s, slice);
    expect(l.loans.map((q) => q.id)).toEqual([1]);
    expect(l.settledLoans).toBe(1);
  });
});

describe('crews', () => {
  const order = (over: object) => ({ id: 1, kind: 'structure', unitsDone: 0, unitsTotal: 100, spent: 0, budget: 100, stage: 'working', paused: false, priority: 'normal',
    committed: base.state.date, placement: { kind: 'power_substation', cell: 5, attach: 6 }, ...over });
  const row = (over: object) => worksView({ ...base.state, worksOrders: [order(over)] } as unknown as GameState, slice)[0]!;
  it('boosts only work that more crews would speed up', () => {
    expect(row({}).boost).toBeGreaterThan(row({}).crewDefault);
    expect(row({ paused: true }).boost).toBeUndefined();
    expect(row({ waiting: 'access' }).boost).toBeUndefined();
    expect(row({ placement: { kind: 'power_station', cell: 5, attach: 6 } }).boost).toBeUndefined();
    expect(row({ placement: { kind: 'gas_turbine', cell: 5, attach: 6 } }).boost).toBeUndefined();
  });
});

describe('land buyers', () => {
  it('says before any land is prepared what the sale panel will say after', () => {
    const s = at1988.state, w = { params: slice.params, network: slice.startNetwork };
    let checked = 0;
    for (const z of s.zones) {
      if (z.use !== 'commercial' && !(z.use === 'residential' && z.housing === 'family')) continue;
      const cells = saleCells(s, z, w).slice(0, 1);
      if (!cells.length) continue;
      const m = landMarket(s, z.use as 'commercial' | 'residential', w)!, q = landQuote(s, z.id, cells, w)!;
      if (q.held === 'purse') continue;
      expect(m.wantedM2).toBe(q.wantedM2);
      expect(m.buyers === 'set_price').toBe(q.buyer);
      checked++;
    }
    expect(checked).toBeGreaterThan(0);
    expect(DRAWER_BODY.budget(view(at1988))).toContain(S.SALE.buyers.en);
    expect(DRAWER_BODY.budget(view(base))).not.toContain(S.SALE.buyers.en);
  });
});
