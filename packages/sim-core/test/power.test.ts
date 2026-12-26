/**
 * R8c's tests (phase1-slice.md §5.5, §5.6): one city power pool. Local plant, purchases that arrive after their lead
 * time, and finished power stations make the pool; substations deliver it along the roads; when the areas can take
 * more than the pool holds, it is shared pro rata. Water is not an active constraint.
 */
import { describe, expect, it } from 'vitest';
import {
  Rng, aggressive, historical, parseYM, applyTurnAction, cloneState, createInitialState, createTickSteps, firstOption, importedKw, obligationDue, placedSupply,
  playQuarters, poolShares, post, powerImportMaxKw, powerPool, runMonths, step, utilityShares, electricityMonthly,
  type GameState, type PlayerAction,
} from '../src/index.js';
import { fullSlice, initial, params, slice, UNGATED } from './fixtures.js';
import { checkInvariants, checkLedger } from './invariants.js';

const STEPS = createTickSteps(params, UNGATED);
const I = params.fiscal.power_import;
const ST = params.works!.structures.power_station;
const apply = (s: GameState, a: PlayerAction) => applyTurnAction(s, a, STEPS);
const isOpen = (f: GameState['firms'][number], t: number) => f.opens !== undefined && f.opens <= t;
const growth = { network: slice.startNetwork, buildable: UNGATED.buildable! };
const funded = () => { const s = initial(); post(s, 'grant', 'general', 5_000_000, 'test.fund'); return s; };

describe('R8c the pool shares', () => {
  it('gives an area its local plant plus its delivery, and shares a short pool pro rata to what each area can take', () => {
    const s = initial();
    for (const a of s.areas) a.utilities.powerCap = 0;
    s.areas.find((a) => a.id === 7)!.utilities.powerCap = 400;
    s.areas.find((a) => a.id === 1)!.utilities.powerCap = 1100;
    const need = new Map([[7, 1000], [1, 500], [2, 0]]);
    // the pool (1500 kW) covers the takes (400 + 500): area 7 is short of delivery, area 1 is whole, area 2 has no need
    expect(poolShares(s, need)).toEqual(new Map([[7, 0.4], [1, 1], [2, 1]]));
    // a substation's delivery raises only the area it reaches
    expect(poolShares(s, need, new Map([[7, { power: 600 }]]))).toEqual(new Map([[7, 1], [1, 1], [2, 1]]));
    // the takes (1000 + 500) exceed a pool of 750: each area gets half of what it could take
    expect(poolShares(s, need, new Map([[7, { power: 600 }]]), 750)).toEqual(new Map([[7, 0.5], [1, 0.5], [2, 1]]));
  });

  it('never lets water block a firm', () => {
    const rec = playQuarters(createInitialState(slice.init), new Rng(1), STEPS, aggressive(params, UNGATED), 12);
    const s = cloneState(rec.final);
    expect(s.firms.some((f) => isOpen(f, s.date))).toBe(true);
    const before = utilityShares(s, placedSupply(s, growth, (f) => isOpen(f, s.date)));
    for (const a of s.areas) a.utilities.waterCap = 0;
    expect(utilityShares(s, placedSupply(s, growth, (f) => isOpen(f, s.date)))).toEqual(before);
  });
});

describe('R8c buy_power', () => {
  it('joins the pool after its lead time and owes one monthly service line from then, with no works order', () => {
    const s = initial();
    const pool = powerPool(s).total;
    const r = step(s, [{ type: 'buy_power', kw: 1000 }], new Rng(1), STEPS);
    let t = r.state;
    expect(t.worksOrders).toEqual([]);
    expect(importedKw(t)).toEqual({ arrived: 0, pending: 1000 });
    expect(powerPool(t).total).toBe(pool);
    expect(t.fiscal.obligations).toEqual([expect.objectContaining({ kind: 'service', index: 'prices', baseWage: 1,
      perMonth: Math.round(1000 * I.yuan_per_kw_month), from: s.date + I.lead_months, createdBy: 'power_import' })]);
    t = runMonths(t, I.lead_months - 1, new Rng(1), firstOption, STEPS);
    expect(powerPool(t).imported).toBe(1000);
    expect(importedKw(t).pending).toBe(0);
  });

  it('refuses past the line limit, counting power still on order, and a bad amount', () => {
    const s = initial();
    apply(s, { type: 'buy_power', kw: I.max_kw - 100 });
    expect(() => apply(s, { type: 'buy_power', kw: 200 })).toThrow(/at most/);
    apply(s, { type: 'buy_power', kw: 100, area: 7 });          // an old action's area is ignored
    expect(importedKw(s).pending).toBe(I.max_kw);
    expect(() => apply(initial(), { type: 'buy_power', kw: 0 })).toThrow(/kw/);
    expect(() => apply(initial(), { type: 'buy_power', kw: 1.5 })).toThrow(/kw/);
  });
});

describe('R8c structures', () => {
  it('no longer orders a water source or a one-quarter power source', () => {
    const s = funded();
    expect(() => apply(s, { type: 'place_structure', kind: 'water_source', cell: [356, 345], attach: [356, 346] })).toThrow(/no longer built/);
    expect(() => apply(s, { type: 'place_structure', kind: 'power_source', cell: [356, 345], attach: [356, 346] })).toThrow(/no longer built/);
  });

  it('builds a power station at its own pace, and adds it to the pool only when it is finished', () => {
    let s = funded();
    const pool = powerPool(s).total;
    const first: PlayerAction[] = [{ type: 'place_structure', kind: 'power_station', cell: [356, 345], attach: [356, 346], priority: 'high' }];
    const rng = new Rng(3);
    const pace = Math.ceil(ST.units / ST.build_months);
    let prev = 0;
    for (let m = 0; m < ST.build_months + 2; m++) {
      const r = step(s, [...firstOption(s, s.pendingCards), ...(m === 0 ? first : [])], rng, STEPS);
      if (r.status !== 'advanced') throw new Error(r.status);
      checkInvariants(s, r.state, r.events);
      checkLedger(s, r.state);
      s = r.state;
      const o = s.worksOrders[0]!;
      expect(o.unitsDone - prev).toBeLessThanOrEqual(pace);
      prev = o.unitsDone;
      expect(powerPool(s).stations).toBe(o.stage === 'done' ? ST.capacity : 0);
    }
    expect(s.worksOrders[0]!.stage).toBe('done');
    expect(powerPool(s).total).toBe(pool + ST.capacity);
  });
});

describe('R8c power binds', () => {
  // the historical plan's factories outgrow its power, as the zone's did from 1984 (phase1.power.shortage.1984_1990)
  const STEPS = createTickSteps(fullSlice.params, fullSlice.tick), growth = { network: fullSlice.startNetwork, buildable: fullSlice.tick.buildable! };
  const rec = playQuarters(createInitialState(fullSlice.init), new Rng(1), STEPS, historical(fullSlice.params, fullSlice.tick), 26);
  const s0 = rec.quarterEnds.find((s) => s.date === parseYM('1984-10'))!;

  it('leaves the historical city short in the autumn of 1984', () => {
    const shares = utilityShares(s0, placedSupply(s0, growth, (f) => isOpen(f, s0.date)));
    expect(Math.min(...shares.values())).toBeLessThan(0.95);
  });

  it('a counterfactual with power to spare posts more jobs over the next quarter', () => {
    const rich = cloneState(s0);
    rich.power = { purchases: [...(rich.power?.purchases ?? []), { kw: 1_000_000, from: rich.date }] };
    const posts = (s: GameState) => {
      let n = 0;
      for (let m = 0; m < 3; m++) { s = runMonths(s, 1, new Rng(9 + m), firstOption, STEPS); n += s.firms.reduce((k, f) => k + f.posted, 0); }
      return n;
    };
    expect(posts(rich)).toBeGreaterThan(posts(cloneState(s0)));
  });
});

describe('R9.2 the electricity series', () => {
  it('records a month-aligned kWh series, grows it, and equals the pure function at the last month', () => {
    const rec = playQuarters(createInitialState(slice.init), new Rng(1), STEPS, aggressive(params, UNGATED), 12);
    const s = rec.final;
    expect(s.history.electricity).toHaveLength(s.history.months.length);
    expect(s.history.electricity.every((x) => x > 0)).toBe(true);
    expect(s.history.electricity.at(-1)!).toBeGreaterThan(s.history.electricity[0]!);
    expect(s.history.electricity.at(-1)!).toBeCloseTo(electricityMonthly(s, params), 6);
  });

  it('holds the base load (households and base jobs) with no firm open', () => {
    const s = initial();
    expect(s.firms).toEqual([]);
    expect(electricityMonthly(s, params)).toBeGreaterThan(0);
  });
});

describe('late-80s power tiers and gas-turbine peaking plant', () => {
  it('raises the power-import ceiling as grid-expansion keys unlock and indexes buy_power to city prices', () => {
    const s = initial();
    expect(powerImportMaxKw(s, params)).toBe(I.max_kw);
    s.events.unlocked.push('power.grid_220kv');
    expect(powerImportMaxKw(s, params)).toBe(14000);
    s.events.unlocked.push('power.shajiao_b');
    expect(powerImportMaxKw(s, params)).toBe(28000);
    s.events.unlocked.push('power.grid_1990');
    expect(powerImportMaxKw(s, params)).toBe(64000);
    apply(s, { type: 'buy_power', kw: 10000 });
    expect(importedKw(s).pending).toBe(10000);
    const ob = s.fiscal.obligations.find((o) => o.createdBy === 'power_import')!;
    s.labour.jobValue = 2.5;
    expect(obligationDue(ob, s)).toBe(Math.round(10000 * I.yuan_per_kw_month * 2.5));
  });

  it('builds a gas-turbine peaking plant faster, charges forex up front, and adds pool capacity plus indexed fuel', () => {
    const GT = params.works!.structures.gas_turbine!;
    let s = funded();
    post(s, 'retention', 'forex', GT.forex_usd ?? 0, 'test.fx');
    const fxBefore = s.fiscal.balances.forex;
    const pool = powerPool(s).total;
    const first: PlayerAction[] = [{ type: 'place_structure', kind: 'gas_turbine', cell: [356, 345], attach: [356, 346], priority: 'high' }];
    const rng = new Rng(5);
    for (let m = 0; m < GT.build_months + 2; m++) {
      const r = step(s, [...firstOption(s, s.pendingCards), ...(m === 0 ? first : [])], rng, STEPS);
      if (r.status !== 'advanced') throw new Error(r.status);
      checkInvariants(s, r.state, r.events);
      checkLedger(s, r.state);
      s = r.state;
      if (m === 0) expect(s.fiscal.balances.forex).toBeLessThanOrEqual(fxBefore - (GT.forex_usd ?? 0));
    }
    expect(s.worksOrders[0]!.stage).toBe('done');
    expect(powerPool(s).stations).toBe(GT.capacity);
    expect(powerPool(s).total).toBe(pool + GT.capacity);
    expect(s.fiscal.obligations).toContainEqual(expect.objectContaining({
      kind: 'service', index: 'prices', createdBy: `works.${s.worksOrders[0]!.id}`,
    }));
  });
});
