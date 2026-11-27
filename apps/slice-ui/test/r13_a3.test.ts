/** R13 Phase A3 regression tests: localized validation errors, action labels, exportsQ USD, targetsMet, and cellConstraint/mostHeldBack. */
import { describe, expect, it } from 'vitest';
import { SimValidationError, createInitialState, runsOfCells, type GameState, type PlayerAction, type Slice } from '@sz/sim-core';
import { loadSlice } from '../src/load.js';
import { enqueue, newSession, simError, type Session } from '../src/controller.js';
import { DRAWER_BODY, errorText, initialUi, renderStack, type View } from '../src/render.js';
import * as S from '../src/strings.js';
import { planGesture } from '../src/tools.js';
import { actionLabel, cellConstraint, formatValidationError, mostHeldBack, num, targetsMet } from '../src/views.js';

const slice: Slice = loadSlice();
const view = (x: Session, lang: 'en' | 'zh' = 'en', toast?: S.L): View => ({
  slice, x, ui: { ...initialUi(slice), ...(toast ? { toast } : {}) }, lang,
});
const opened = (x: Session, ...keys: string[]): Session =>
  ({ ...x, state: { ...x.state, events: { ...x.state.events, unlocked: [...x.state.events.unlocked, ...keys] } } });
const opener = (gate: string) => slice.tick.gates!.find((g) => g.gate === gate)!;

describe('R13 A3 — Structured localized validation errors (no raw cell IDs)', () => {
  it('formats placing a structure on a road cell in EN and ZH without raw cell NNNNNN IDs', () => {
    const base = opened(newSession(slice), opener('structure.power_substation').requires);
    const s = base.state, W = s.grid.width;
    // Pick a playable cell that is on a start road
    const roadCell = slice.startNetwork.routes
      .filter((r) => r.kind === 'road')
      .flatMap((r) => r.cells)
      .find((c) => s.areas.some((a) => a.access === 'playable' && a.cells.includes(c)))!;
    const rx = roadCell % W, ry = Math.floor(roadCell / W);
    const plan = planGesture(base, initialUi(slice).opts, { tool: 'power', from: [rx, ry], to: [rx, ry] });
    expect(plan.kind).toBe('refused');
    if (plan.kind !== 'refused') return;
    expect(plan.detail).toBeUndefined();
    for (const lang of ['en', 'zh'] as const) {
      const msg = plan.what[lang];
      expect(msg).not.toMatch(/cell \d{4,}/i);
      expect(msg).toContain(`(${rx},${ry})`);
      expect(msg).toContain(S.VALIDATION_ERROR.cell_is_road[lang]);
    }
  });

  it('localizes off-map and empty-zone refusals and keeps plain Error fallback in simError()', () => {
    const x = newSession(slice);
    const off = planGesture(x, initialUi(slice).opts, { tool: 'road', from: [-1, -1], to: [0, 0] });
    expect(off.kind).toBe('refused');
    if (off.kind === 'refused') {
      expect(off.what).toEqual(S.T.offMap);
      expect(off.detail).toBeUndefined();
    }

    const structured = simError(new SimValidationError('road_needs_connection', 'a new road must start or end next to a road'), x.state);
    expect(structured.what).toEqual(S.VALIDATION_ERROR.road_needs_connection);
    expect(structured.detail).toBeUndefined();
    expect(errorText(structured, 'zh')).toBe(S.VALIDATION_ERROR.road_needs_connection.zh);

    // Plain non-SimValidationError preserves T.error + detail (required by lang.test.ts)
    const plain = simError(new Error('unexpected failure'), x.state);
    expect(plain.what).toBe(S.T.error);
    expect(plain.detail).toBe('unexpected failure');

    // Forex metadata formatting
    const fx = formatValidationError(x.state, 'structure_needs_forex', { need: 300_000, have: 50_000 });
    expect(fx.en).toContain('300,000 / 50,000 USD');
    expect(fx.zh).toContain(S.VALIDATION_ERROR.structure_needs_forex.zh);
  });
});

describe('R13 A3 — Missing action labels, buy_power feedback & ZH copy polish', () => {
  it('labels buy_power and draw_credit in EN/ZH and fixes ZH spacing on works controls and ACCEPT_ZONE', () => {
    const s = createInitialState(slice.init);
    const withOrder: GameState = {
      ...s,
      worksOrders: [{
        id: 18, kind: 'structure', priority: 'normal', paused: false, committed: s.date, stage: 'working',
        unitsTotal: 160, unitsDone: 0, budget: 300_000, spent: 0,
        placement: { kind: 'facility', facility: 'school', cell: 100, attach: 101, capacity: 400 },
      }],
    };
    const queue: PlayerAction[] = [
      { type: 'buy_power', kw: 500 },
      { type: 'draw_credit', amount: 250_000 },
      { type: 'set_works_crews', order: 18, crews: 160 },
    ];
    const buy = actionLabel(withOrder, slice, queue, 0);
    expect(buy.en).toBe(`${S.T.buyPower.en} 500 kW`);
    expect(buy.zh).toBe(`${S.T.buyPower.zh} 500 kW`);

    const credit = actionLabel(withOrder, slice, queue, 1);
    expect(credit.en).toContain('Draw construction credit');
    expect(credit.en).toContain('¥250,000');
    expect(credit.zh).toContain('提取建设信贷');
    expect(credit.zh).toContain('¥250,000');

    const crews = actionLabel(withOrder, slice, queue, 2);
    expect(crews.zh).toBe('施工队 · 设施 #18：160');

    expect(S.ACCEPT_ZONE.zh).toContain('：');
    expect(S.CHIP_STAT.turnedAway!.zh).toBe('缺住房');
    expect(S.T.presentNonlocal.zh).toBe('在地外来人口');
  });

  it('shows immediate queued buy_power feedback in drawerEconomy and toast in renderStack', () => {
    let x = opened(newSession(slice), opener('power.buy').requires);
    x = enqueue(x, { type: 'buy_power', kw: 500 });
    for (const lang of ['en', 'zh'] as const) {
      const econ = DRAWER_BODY.economy(view(x, lang));
      expect(econ).toContain('+500 kW');
      expect(econ).toContain(S.T.powerBuyQueued[lang]);
      const stack = renderStack(view(x, lang, S.T.powerBuyQueued));
      expect(stack).toContain('class="toast"');
      expect(stack).toContain(S.T.powerBuyQueued[lang]);
    }
  });
});

describe('R13 A3 — Display & scoring fixes (exportsQ USD, targetsMet)', () => {
  it('divides exportsQ by yuan_per_usd before formatting $ in drawerEconomy', () => {
    const x = newSession(slice);
    const rate = slice.params.fiscal.forex.yuan_per_usd;
    expect(rate).toBeGreaterThan(1);
    // 3 months totaling ¥300,000 in exports => USD = 300,000 / rate
    const rawYuan = 300_000;
    const expectedUsd = `$${num(rawYuan / rate)}`;
    const wrongYuanAsUsd = `$${num(rawYuan)}`;
    const s: GameState = {
      ...x.state,
      history: { ...x.state.history, exports: [100_000, 100_000, 100_000] },
    };
    const html = DRAWER_BODY.economy(view({ ...x, state: s }, 'en'));
    expect(html).toContain(expectedUsd);
    expect(html).not.toContain(wrongYuanAsUsd);
  });

  it('counts inverted lower-is-better targets (order_check) via i.score >= 1 in targetsMet()', () => {
    const base = createInitialState(slice.init);
    // Find the first scheduled review target that includes order_check (inverted: lower illegalShare is better)
    const idx = slice.tick.targets!.findIndex((t) => t.indicators.some((i) => i.indicator === 'order_check'));
    expect(idx).toBeGreaterThanOrEqual(0);
    const dummyHeld = Array.from({ length: idx }, (_, k) => ({ date: base.date + k, score: 1, pass: true, vetoed: false, items: [] }));
    // Low illegal share (0% <= target 10% => order_check score = 1, even though value < target!)
    const cleanState: GameState = {
      ...base,
      reviews: { ...base.reviews, held: dummyHeld },
      blocks: base.blocks.map((b) => ({
        ...b,
        cohorts: b.cohorts.map((c) => ({ ...c, legality: 'permitted' as const })),
      })),
    };
    // High illegal share (100% > target 10% => order_check score < 1, even though value >= target!)
    const messyState: GameState = {
      ...base,
      reviews: { ...base.reviews, held: dummyHeld },
      blocks: base.blocks.map((b) => ({
        ...b,
        cohorts: b.cohorts.map((c) => ({ ...c, legality: 'unpermitted' as const })),
      })),
    };
    const cleanMet = targetsMet(cleanState, slice);
    const messyMet = targetsMet(messyState, slice);
    expect(cleanMet.met).toBeGreaterThan(messyMet.met);
  });
});

describe('R13 A3 — cellConstraint() and mostHeldBack() bottleneck accuracy', () => {
  it('never flags reserve zones, built/queued road cells, or structure cells inside a zone as not_queued', () => {
    const s = createInitialState(slice.init);
    const W = s.grid.width;
    // Find 4 distinct playable buildable cells
    const playableBuildable = slice.tick.buildable!.cells.filter((c) =>
      s.areas.some((a) => a.access === 'playable' && a.cells.includes(c)));
    const [cReserve, cBuiltRoad, cQueuedRoad, cStruct] = playableBuildable.slice(0, 4) as [number, number, number, number];
    const testState: GameState = {
      ...s,
      roads: [...s.roads, cBuiltRoad],
      structures: [
        ...s.structures,
        { id: 991, kind: 'power_substation', cell: cStruct, attach: cBuiltRoad, capacity: 1000, placed: s.date },
      ],
      worksOrders: [
        ...s.worksOrders,
        {
          id: 992, kind: 'road', priority: 'normal', paused: false, committed: s.date, stage: 'working',
          unitsTotal: 12, unitsDone: 0, budget: 50_000, spent: 0,
          path: [{ cell: cQueuedRoad, units: 12, bridge: false }],
        },
      ],
      zones: [
        { id: 1, use: 'reserve', runs: runsOfCells([cReserve], W), cellCount: 1, area: 1, created: s.date, name: { kind: 'generic' } },
        {
          id: 2, use: 'industrial',
          runs: runsOfCells([cBuiltRoad, cQueuedRoad, cStruct].sort((a, b) => a - b), W),
          cellCount: 3, area: 1, created: s.date, name: { kind: 'generic' },
        },
      ],
    };
    expect(cellConstraint(testState, slice, cReserve).rung).toBe('active');
    expect(cellConstraint(testState, slice, cBuiltRoad).rung).toBe('active');
    expect(cellConstraint(testState, slice, cQueuedRoad).rung).toBe('active');
    expect(cellConstraint(testState, slice, cStruct).rung).toBe('active');
    expect(mostHeldBack(testState, slice)).toBeUndefined();
  });

  it('prioritizes active no_frontage bottleneck over 1 isolated not_queued cell in mostHeldBack()', () => {
    const s = createInitialState(slice.init);
    const W = s.grid.width;
    const playableBuildable = slice.tick.buildable!.cells.filter((c) =>
      s.areas.some((a) => a.access === 'playable' && a.cells.includes(c)));
    // Find one cell with road frontage (to leave not_queued) and one far from any road (no_frontage)
    const roadSet = new Set([...slice.startNetwork.routes.filter((r) => r.kind === 'road').flatMap((r) => r.cells), ...s.roads]);
    const nearRoad = playableBuildable.find((c) => !roadSet.has(c) && (roadSet.has(c - 1) || roadSet.has(c + 1) || roadSet.has(c - W) || roadSet.has(c + W)))!;
    const farFromRoad = playableBuildable.find((c) => {
      const cx = c % W, cy = Math.floor(c / W);
      for (const r of roadSet) {
        if (Math.abs((r % W) - cx) + Math.abs(Math.floor(r / W) - cy) <= slice.startNetwork.maxFrontageDepth + 2) return false;
      }
      return true;
    })!;
    const testState: GameState = {
      ...s,
      servicedLand: runsOfCells([farFromRoad], W),
      zones: [
        { id: 1, use: 'industrial', runs: runsOfCells([nearRoad], W), cellCount: 1, area: 1, created: s.date, name: { kind: 'generic' } },
        { id: 2, use: 'industrial', runs: runsOfCells([farFromRoad], W), cellCount: 1, area: 1, created: s.date, name: { kind: 'generic' } },
      ],
    };
    expect(cellConstraint(testState, slice, nearRoad).rung).toBe('not_queued');
    expect(cellConstraint(testState, slice, farFromRoad).rung).toBe('no_frontage');
    const held = mostHeldBack(testState, slice);
    expect(held).toBeDefined();
    expect(held!.constraint.rung).toBe('no_frontage');
  });
});
