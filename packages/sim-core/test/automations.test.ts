/**
 * Track 3 standing automations: auto-buy power (with budget share & ceiling cap), auto-repay surplus debt
 * (above a recurring-spending reserve buffer), and auto-assign idle crews to active works orders.
 */
import { describe, expect, it } from 'vitest';
import {
  Rng, applyTurnAction, autoPowerQuote, cloneState, createTickSteps, importedKw,
  loadGame, moneyForProjects, post, powerImportMaxKw, powerPool, saveGame, step,
  takeConstructionLoan, totalOwed, type GameState,
} from '../src/index.js';
import { initial, params, slice, UNGATED } from './fixtures.js';
import { checkInvariants, checkLedger } from './invariants.js';

const STEPS = createTickSteps(params, UNGATED);
const GATED = createTickSteps(params, slice.tick);

const fakeFirm = (s: GameState, powerKw: number): GameState['firms'][number] => ({
  id: 901, archetype: 'investor.hk_processing', ownership: 'hk_processing', sector: 'factory', area: 1,
  premises: 'existing', jobs: 100, floorM2: 1000, dormM2: 0, powerKw, waterM3Day: 0,
  accepted: s.date, opens: s.date, posted: 100, staffed: 100, output: 100_000,
});

describe('Track 3 standing automations', () => {
  it('auto-buys imported power up to the budget share and import line ceiling, and respects power.buy gate', () => {
    const gated = initial();
    expect(() => applyTurnAction(gated, { type: 'set_auto_power', enabled: true, maxBudgetShare: 0.2 }, GATED)).toThrow(/locked/);
    // Disabling is always permitted even while locked
    applyTurnAction(gated, { type: 'set_auto_power', enabled: false }, GATED);
    expect(gated.policy.autoPower?.enabled).toBe(false);

    const s = initial();
    s.firms.push(fakeFirm(s, powerPool(s).total + 2_200));
    // Give strong monthly revenue history so 20% budget cap allows buying
    s.history.revenue.push(2_000_000, 2_000_000, 2_000_000);
    const r = step(s, [{ type: 'set_auto_power', enabled: true, maxBudgetShare: 0.2 }], new Rng(1), STEPS);
    expect(r.status).toBe('advanced');
    if (r.status !== 'advanced') return;
    expect(importedKw(r.state).pending).toBe(2_500); // 2,200 rounded up to 500 kW step
    expect(r.events.some((e) => e.kind === 'auto_power_bought')).toBe(true);
    checkLedger(s, r.state);

    // Budget cap blocks purchase when budget share is very tight
    const tight = initial();
    tight.firms.push(fakeFirm(tight, powerPool(tight).total + 3_000));
    tight.history.revenue.push(10_000, 10_000, 10_000);
    applyTurnAction(tight, { type: 'set_auto_power', enabled: true, maxBudgetShare: 0.05 }, STEPS);
    const q = autoPowerQuote(tight, params);
    expect(q.status).toBe('budget_capped');
    expect(q.buyKw).toBe(0);

    // Ceiling cap stops at powerImportMaxKw
    const nearCap = initial();
    const maxKw = powerImportMaxKw(nearCap, params);
    nearCap.power.purchases.push({ kw: maxKw - 500, from: nearCap.date });
    nearCap.firms.push(fakeFirm(nearCap, powerPool(nearCap).total + 4_000));
    nearCap.history.revenue.push(10_000_000, 10_000_000, 10_000_000);
    const rCap = step(nearCap, [{ type: 'set_auto_power', enabled: true, maxBudgetShare: 0.5 }], new Rng(1), STEPS);
    expect(rCap.status).toBe('advanced');
    if (rCap.status !== 'advanced') return;
    expect(importedKw(rCap.state).arrived + importedKw(rCap.state).pending).toBe(maxKw);
  });

  it('auto-repays loans only from unallocated project funds above the reserve buffer', () => {
    const s = initial();
    takeConstructionLoan(s, 500_000, { rateMonth: 0.005, graceMonths: 0, termMonths: 24 }, 'line');
    post(s, 'grant', 'general', 2_000_000, 'test.surplus');
    const owedBefore = totalOwed(s);
    expect(owedBefore).toBe(500_000);

    const r = step(s, [{ type: 'set_auto_repay', enabled: true, reserveMonths: 3 }], new Rng(1), STEPS);
    expect(r.status).toBe('advanced');
    if (r.status !== 'advanced') return;
    expect(totalOwed(r.state)).toBeLessThan(owedBefore);
    expect(r.events.some((e) => e.kind === 'auto_repaid')).toBe(true);
    expect(moneyForProjects(r.state, params)).toBeGreaterThanOrEqual(0);
    checkLedger(s, r.state);

    // With a huge reserve buffer, nothing is repaid early
    const cautious = initial();
    takeConstructionLoan(cautious, 500_000, { rateMonth: 0.005, graceMonths: 0, termMonths: 24 }, 'line');
    post(cautious, 'grant', 'general', 600_000, 'test.small');
    const rKeep = step(cautious, [{ type: 'set_auto_repay', enabled: true, reserveMonths: 24 }], new Rng(1), STEPS);
    expect(rKeep.status).toBe('advanced');
    if (rKeep.status !== 'advanced') return;
    expect(rKeep.events.some((e) => e.kind === 'auto_repaid')).toBe(false);
  });

  it('auto-assigns idle pool crews to active works orders without breaking determinism or invariants', () => {
    const base = initial();
    post(base, 'grant', 'general', 5_000_000, 'test.fund');
    base.crew.push({ team: 'team.test', crew: 200, from: base.date });
    // Build a long road attached to a start road
    const roadCell = slice.startNetwork.routes.find((r) => r.kind === 'road')!.cells[0]!;
    const W = base.grid.width;
    const rx = roadCell % W, ry = Math.floor(roadCell / W);
    const roads = new Set(slice.startNetwork.routes.filter((r) => r.kind === 'road').flatMap((r) => r.cells));
    const dirs: [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    let path: [number, number][] | undefined;
    for (const [dx, dy] of dirs) {
      const pts: [number, number][] = [[rx + dx, ry + dy], [rx + dx * 4, ry + dy * 4]];
      const cells = [1, 2, 3, 4].map((k) => (ry + dy * k) * W + (rx + dx * k));
      if (cells.every((c) => !roads.has(c) && base.areas.some((a) => a.access === 'playable' && a.cells.includes(c)))) {
        path = pts;
        break;
      }
    }
    expect(path).toBeDefined();

    const offState = cloneState(base);
    applyTurnAction(offState, { type: 'build_road', path: path!, class: 'avenue' }, STEPS);
    const onState = cloneState(base);
    applyTurnAction(onState, { type: 'build_road', path: path!, class: 'avenue' }, STEPS);
    applyTurnAction(onState, { type: 'set_auto_crews', enabled: true }, STEPS);

    const rOff = step(offState, [], new Rng(1), STEPS);
    const rOn = step(onState, [], new Rng(1), STEPS);
    expect(rOff.status).toBe('advanced');
    expect(rOn.status).toBe('advanced');
    if (rOff.status !== 'advanced' || rOn.status !== 'advanced') return;
    const doneOff = rOff.state.worksOrders[0]!.unitsDone;
    const doneOn = rOn.state.worksOrders[0]!.unitsDone;
    expect(doneOn).toBeGreaterThan(doneOff);
    checkInvariants(onState, rOn.state, rOn.events);
    checkLedger(onState, rOn.state);
  });

  it('never builds a power station faster than its own schedule', () => {
    const run = (auto: boolean) => {
      const s = initial();
      post(s, 'grant', 'general', 20_000_000, 'test.fund');
      s.fiscal.balances.forex += 1_000_000;
      s.crew.push({ team: 'team.test', crew: 2_000, from: s.date });
      const roads = new Set(slice.startNetwork.routes.filter((r) => r.kind === 'road').flatMap((r) => r.cells)), W = s.grid.width;
      for (const attach of roads) for (const cell of [attach + 1, attach - 1, attach + W, attach - W]) {
        const t = cloneState(s);
        try { applyTurnAction(t, { type: 'place_structure', kind: 'power_station', cell: [cell % W, Math.floor(cell / W)], attach: [attach % W, Math.floor(attach / W)] }, STEPS); } catch { continue; }
        applyTurnAction(t, { type: 'set_auto_crews', enabled: auto }, STEPS);
        const r = step(t, [], new Rng(1), STEPS);
        if (r.status === 'advanced') return r.state.worksOrders[0]!.unitsDone;
      }
      throw new Error('no site for a station');
    };
    const own = run(false);
    expect(own).toBeGreaterThan(0);
    expect(run(true)).toBe(own);
  });

  it('persists all three standing policies cleanly through saveGame/loadGame', () => {
    const s = initial();
    applyTurnAction(s, { type: 'set_auto_power', enabled: true, maxBudgetShare: 0.25 }, STEPS);
    applyTurnAction(s, { type: 'set_auto_repay', enabled: true, reserveMonths: 9 }, STEPS);
    applyTurnAction(s, { type: 'set_auto_crews', enabled: true }, STEPS);
    const saved = saveGame(s, new Rng(1), slice.content);
    const loaded = loadGame(saved);
    expect(loaded.state.policy.autoPower).toEqual({ enabled: true, maxBudgetShare: 0.25 });
    expect(loaded.state.policy.autoRepay).toEqual({ enabled: true, reserveMonths: 9 });
    expect(loaded.state.policy.autoCrews).toBe(true);
  });
});
