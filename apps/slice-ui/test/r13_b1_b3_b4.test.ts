/**
 * R13 B1, B3 and B4-UI: the persistent bottleneck strip, the tool flyouts' numbers and pre-flight checks, the
 * Economy/Budget/Politics/Areas diagnostics, and the construction credit + verdict margins. Pure views and renderers;
 * no sim change, no golden run.
 */
import { describe, expect, it } from 'vitest';
import { openingProtectedCells, parseYM, type GameState, type Slice, type WorksOrder } from '@sz/sim-core';
import { loadSlice } from '../src/load.js';
import { enqueue, newSession, type Session } from '../src/controller.js';
import {
  DRAWER_BODY, initialUi, renderDrawer, renderFlyout, renderOverlaySelect, renderPreview, renderStack, renderVerdict, hoverText, type UiState, type View,
} from '../src/render.js';
import { planGesture } from '../src/tools.js';
import { bottlenecks, creditView, fiscalTestView, illegalTargetOf, readinessNote, scrutinyView } from '../src/views.js';
import * as S from '../src/strings.js';

const slice: Slice = loadSlice();
const base = newSession(slice);
const view = (x: Session = base, ui: Partial<UiState> = {}, lang: 'en' | 'zh' = 'en'): View =>
  ({ slice, x, lang, ui: { ...initialUi(slice), ...ui } });
const opened = (x: Session, ...keys: string[]): Session =>
  ({ ...x, state: { ...x.state, events: { ...x.state.events, unlocked: [...x.state.events.unlocked, ...keys] } } });
const gate = (id: string) => slice.tick.gates!.find((g) => g.gate === id)!;
const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const playable = (s: GameState, c: number) => s.areas.some((a) => a.access === 'playable' && a.cells.includes(c));
const roadsOf = (s: GameState) => new Set([...slice.startNetwork.routes.filter((r) => r.kind === 'road').flatMap((r) => r.cells), ...s.roads]);
const firm = (over: Partial<GameState['firms'][number]>): GameState['firms'][number] =>
  ({ id: 900, archetype: 'investor.hk_processing', ownership: 'hk_processing', sector: 'factory', area: 1, premises: 'existing',
    jobs: 0, floorM2: 0, dormM2: 0, powerKw: 0, waterM3Day: 0, accepted: base.state.date, opens: base.state.date,
    posted: 0, staffed: 0, output: 0, ...over }) as GameState['firms'][number];

describe('R13 B1 — the persistent city bottleneck strip', () => {
  it('stacks the readiness bar above the strip before the SEZ, and keeps the strip after it opens', () => {
    const before = renderStack(view(base));
    expect(before).toContain('class="readystrip"');
    expect(before).toContain('class="bottlenecks"');
    expect(before.indexOf('class="readystrip"')).toBeLessThan(before.indexOf('class="bottlenecks"'));
    expect(before).toContain(S.T.cityBottlenecks.en);
    const after = { ...base, state: { ...base.state, sez: { opened: base.state.date } } };
    const html = renderStack(view(after));
    expect(html).not.toContain('class="readystrip"');
    expect(html).toContain('class="bottlenecks"');
  });

  it('shows a power pill with the pool figures and opens the Economy drawer with the utility overlay', () => {
    const s = base.state;
    const state: GameState = {
      ...s,
      areas: s.areas.map((a) => ({ ...a, utilities: { ...a.utilities, powerCap: a.id === 1 ? 1000 : 0 } })),
      firms: [firm({ powerKw: 5000 })],
    };
    const list = bottlenecks(state, slice);
    const power = list.find((b) => b.id === 'power')!;
    expect(power).toBeDefined();
    expect(power.value.en).toContain('5,000 / 1,000 kW');
    expect(power.drawer).toBe('economy');
    expect(power.overlay).toBe('utilities');
    const html = renderStack(view({ ...base, state }));
    expect(html).toContain('data-act="bottleneck"');
    expect(html).toContain('data-overlay="utilities"');
  });

  it('names a stalled order’s cause, and ranks at most four pills', () => {
    const s = base.state;
    const cell = [...s.areas.find((a) => a.id === 1)!.cells].find((c) => playable(s, c) && !roadsOf(s).has(c))!;
    const order: WorksOrder = { id: 77, kind: 'road', priority: 'normal', paused: false, committed: s.date, stage: 'working',
      waiting: 'access', unitsTotal: 12, unitsDone: 0, budget: 30_000, spent: 0, path: [{ cell, units: 12 }] };
    const list = bottlenecks({ ...s, worksOrders: [order] }, slice);
    const stalled = list.find((b) => b.id === 'stalled')!;
    expect(stalled).toBeDefined();
    expect(stalled.detail.en).toContain(S.WAITING.access!.en);
    expect(list.length).toBeLessThanOrEqual(4);
  });

  it('explains an early readiness dip with the new firms that drew on the spare power margin', () => {
    const s = base.state;
    const before: GameState = { ...s, date: s.date - 3, areas: s.areas.map((a) => ({ ...a, utilities: { ...a.utilities, powerCap: 3000 } })) };
    const after: GameState = {
      ...s,
      areas: s.areas.map((a) => ({ ...a, utilities: { ...a.utilities, powerCap: 300 } })),
      firms: [firm({ powerKw: 800, opens: s.date })],
    };
    const note = readinessNote(after, slice, before);
    expect(note).toBeDefined();
    expect(note!.en).toContain(S.T.readinessDipFirms.en);
    expect(note!.en).toMatch(/%/);
    expect(renderDrawer(view({ ...base, state: after, lastTurnStart: before }, { drawer: 'readiness' })).length).toBeGreaterThan(0);
  });
});

describe('R13 B3 — tool flyouts, pre-flight and hover', () => {
  it('shows per-cell cost and build months for zones, and per-tier cost, capacity and months for roads', () => {
    const zone = renderFlyout(view(base, { tool: 'zone' }));
    expect(zone).toContain('¥18,000');
    expect(zone).toContain('$0');
    expect(zone).toContain('10,000 m²');
    expect(zone).toContain(S.T.temporaryAlignmentHint.en);
    const road = renderFlyout(view(base, { tool: 'road' }));
    expect(road).toContain('¥15,000');                       // track: 6 units at ¥2,500
    expect(road).toContain('¥30,000');                       // street
    expect(road).toContain('8,000 t/mo');
    expect(road).toContain('80,000 t/mo');
    expect(road).toContain(S.T.temporaryAlignmentHint.en);
  });

  it('shows capacity, cost and build months for substations, power stations and facilities', () => {
    const station = opened(base, gate('structure.power_station').requires);
    const st = renderFlyout(view(station, { tool: 'station' }));
    expect(st).toContain('6,000 kW');
    expect(st).toContain('¥1,500,000');
    expect(st).toContain('24');
    const power = opened(base, gate('structure.power_substation').requires);
    const sub = renderFlyout(view(power, { tool: 'power' }));
    expect(sub).toContain('2,000 kW');
    expect(sub).toContain('¥100,000');
    expect(sub).toContain('$10,000');
    const fac = opened(base, gate('structure.facility').requires);
    const f = renderFlyout(view(fac, { tool: 'facility' }));
    expect(f).toContain('600');
    expect(f).toContain('¥300,000');
    for (const [type, unit] of [['clinic', '2,500 visits a month'], ['park', '2,500 people'], ['library', '8,000 people']] as const) {
      const html = renderFlyout(view(fac, { tool: 'facility', opts: { ...view(fac, {}).ui.opts, facility: type } }));
      expect(html).toContain(unit);
      expect(html).toContain(S.T.monthlyCost.en);
      expect(html).toContain(S.FACILITY[type]!.en);
    }
  });

  it('warns before mouse-up when a zone has no cell with road access', () => {
    const s = base.state, W = s.grid.width, roads = roadsOf(s);
    const cell = (slice.tick.buildable?.cells ?? []).find((c) => playable(s, c) && !roads.has(c)
      && [...roads].every((r) => Math.abs((r % W) - (c % W)) + Math.abs(Math.floor(r / W) - Math.floor(c / W)) > slice.startNetwork.maxFrontageDepth + 2));
    expect(cell).toBeDefined();
    const cx = cell! % W, cy = Math.floor(cell! / W);
    const plan = planGesture(base, initialUi(slice).opts, { tool: 'zone', from: [cx, cy], to: [cx, cy] });
    expect(plan.kind).toBe('actions');
    if (plan.kind !== 'actions') return;
    expect(plan.preview.zone).toBeDefined();
    expect(plan.preview.zone!.roadAccess).toBe(0);
    const html = renderPreview(plan, { x: base, lang: 'en', slice });
    expect(html).toContain(S.T.noAccessWarn.en);
    expect(html).toContain('0 / 1');
  });

  it('reads prospective frontage on an unzoned cell and names the Zone tool’s use', () => {
    const s = base.state, W = s.grid.width, roads = roadsOf(s);
    const near = [...roads].map((r) => r + 1).find((c) => playable(s, c) && !roads.has(c))!;
    const text = hoverText(view(base), { x: near % W, y: Math.floor(near / W), area: 1 });
    expect(text).toContain(S.T.frontageIfZoned.en);
    const zone = hoverText(view(base, { tool: 'zone' }), { x: near % W, y: Math.floor(near / W), area: 1 });
    expect(zone).toContain(S.T.zoneTypeActive.en);
    expect(zone).toContain(S.LAND_USE.industrial!.en);
  });

  it('gives a structure hover ghost its capacity, attachment and build months before the click', () => {
    const x = opened(base, gate('structure.power_station').requires);
    const s = x.state, W = s.grid.width, roads = roadsOf(s);
    const prot = openingProtectedCells(slice.tick.landmarks);
    const cell = [...roads].map((r) => r + 1).find((c) => playable(s, c) && !roads.has(c) && !prot.has(c))!;
    const cx = cell % W, cy = Math.floor(cell / W);
    const plan = planGesture(x, initialUi(slice).opts, { tool: 'station', from: [cx, cy], to: [cx, cy] });
    expect(plan.kind).toBe('actions');
    if (plan.kind !== 'actions') return;
    expect(plan.preview.structure).toBeDefined();
    expect(plan.preview.structure!.capacity.en).toContain('6,000 kW');
    expect(plan.preview.structure!.months).toBe(slice.params.works!.structures.power_station.build_months);
    expect(plan.preview.structure!.attached).toBe(true);
    const html = renderPreview(plan, { x, lang: 'en', slice });
    expect(html).toContain(S.T.attachedRoad.en);
    expect(html).toContain('6,000 kW');
  });

  it('adds the Economy sector, power-area and commercial diagnostics', () => {
    const html = DRAWER_BODY.economy(view(base));
    expect(html).toContain(S.T.gdpBySector.en);
    for (const label of [S.GDP_SECTOR.primary!, S.GDP_SECTOR.secondary!, S.GDP_SECTOR.tertiary!, S.GDP_SECTOR.construction!]) {
      expect(html).toContain(label.en);
    }
    expect(html).toContain(S.T.whatMovedGdp.en);
    expect(html).toContain(S.T.powerByArea.en);
    expect(html).toContain(S.T.stationsBuilding.en);
    expect(html).toContain(S.T.commercialDemand.en);
    expect(html).toContain(S.T.commercialUpside.en);
  });

  it('adds the Politics scrutiny sources, risk thresholds, trade-off hints and migrants’ mood', () => {
    const html = DRAWER_BODY.politics(view(base));
    expect(html).toContain(S.T.scrutinySources.en);
    expect(html).toContain(S.T.scrutinySheds.en);
    expect(html).toContain(S.T.scrutinyQuota.en);
    expect(html).toContain(S.T.scrutinyRiskLine.en);
    expect(html).toContain(S.T.enforceHint.en);
    expect(html).toContain(S.T.permitHint.en);
    expect(html).toContain(S.T.quotaHint.en);
    expect(html).toContain(esc(S.T.migrantsMood.en));
    const sv = scrutinyView(base.state, slice);
    expect(sv.threshold).toBe(slice.params.climate.failure_threshold);
    expect(sv.quarters).toBe(slice.params.climate.failure_quarters);
  });

  it('upgrades the Areas legend into a status list while preserving focus buttons and card-only rows', () => {
    const html = renderOverlaySelect(view(base));
    expect(html).toContain('class="areastat"');
    expect(html).toContain(S.T.jobsShort.en);
    expect(html).toContain(S.T.residents.en);
    expect(html).toContain('data-act="focusArea"');
    expect(html).toContain('Shekou');
    expect(html).toContain(S.T.cardsOnly.en);
  });
});

describe('R13 B4-UI — construction credit, commercial signalling and verdict margins', () => {
  const creditState = (): Session => {
    const s = base.state, date = parseYM('1982-01');
    const state: GameState = {
      ...s, date,
      fiscal: { ...s.fiscal, regime: 'regime.contracting_1980s',
        ledger: [{ date, type: 'project', account: 'general', amount: -1_000_000, ref: 'test' },
          { date, type: 'grant', account: 'general', amount: 100_000, ref: 'grant.test' }] },
      history: { ...s.history, revenue: Array.from({ length: 12 }, () => 1_000_000), obligationsDue: Array.from({ length: 12 }, () => 600_000) },
    };
    return opened({ ...base, state }, 'finance.credit');
  };

  it('shows the construction credit room, terms and preset draw buttons once the gate opens', () => {
    const x = creditState();
    const cv = creditView(x.state, slice)!;
    expect(cv.locked).toBeUndefined();
    expect(cv.room).toBe(500_000);
    const html = DRAWER_BODY.budget(view(x));
    expect(html).toContain(S.T.creditLine.en);
    expect(html).toContain(S.T.creditRoom.en);
    expect(html).toContain('¥500,000');
    expect(html).toContain('data-act="drawCredit"');
    expect(html).toContain('data-amount="500000"');
    expect(html).toContain(S.T.creditHint.en);
  });

  it('queues a draw_credit and shows it in the queue and the drawer', () => {
    const x = enqueue(creditState(), { type: 'draw_credit', amount: 250_000 });
    const html = renderStack(view(x));
    expect(html).toContain(S.T.drawCredit.en);
    expect(html).toContain('¥250,000');
    expect(DRAWER_BODY.budget(view(x))).toContain(S.T.creditQueued.en);
  });

  it('shows the grant-free fiscal test, the grant schedule and the debt service during play', () => {
    const html = DRAWER_BODY.budget(view(creditState()));
    expect(html).toContain(S.T.fiscalExGrant.en);
    expect(html).toContain(S.T.revenueLastMonth.en);
    expect(html).toContain(S.T.balanceExGrant.en);
    expect(html).toContain(S.T.grantSchedule.en);
    expect(html).toContain(S.T.debtService.en);
    const ft = fiscalTestView(creditState().state, slice);
    expect(ft.exGrant).toBe(1_000_000 - 100_000 - 600_000);
  });

  it('shows Commercial’s unlock milestone and its tertiary/forex upside', () => {
    const locked = renderFlyout(view(base, { tool: 'zone' }));
    expect(locked).toContain(S.T.opensWith.en);
    expect(locked).toContain(gate('zone.commercial').opener.name.en);
    const open = opened(base, gate('zone.commercial').requires);
    const commercial = renderFlyout(view(open, { tool: 'zone', opts: { ...initialUi(slice).opts, use: 'commercial' } }));
    expect(commercial).toContain(S.T.commercialUpside.en);
    expect(DRAWER_BODY.economy(view(open))).toContain(S.T.commercialUpside.en);
  });

  it('shows Scrutiny and Illegal Floor pass margins on the 1984 verdict', () => {
    const state: GameState = { ...base.state, ended: { date: base.state.date, reason: 'visit' } };
    const x: Session = { ...base, mode: 'over', state };
    const html = renderVerdict(view(x))!;
    expect(html).toContain(S.T.verdictMargins.en);
    expect(html).toContain(S.T.riskLine.en);
    expect(html).toContain(S.T.margin.en);
    expect(html).toContain(`${(100 * illegalTargetOf(state, slice)).toFixed(1)}%`);
    expect(html.includes(S.T.within.en) || html.includes(S.T.over.en)).toBe(true);
  });

  it('shows every active review target with the paid-share projects definition', () => {
    const html = DRAWER_BODY.politics(view(base));
    const target = slice.tick.targets![0]!;
    expect(html).toContain(esc(S.T.reviewTargetsAll.en));
    expect(html).toContain(S.T.projectsCompletedHint.en);
    expect(S.T.projectsCompletedHint.en).toContain('trailing 12 months');
    for (const i of target.indicators) expect(html).toContain(S.INDICATOR[i.indicator]!.en);
  });
});
