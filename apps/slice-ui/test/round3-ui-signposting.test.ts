/**
 * Round 3 playtest UI/UX fixes and Chapter III player signposting.
 * Pure UI/view checks: zero sim balance changes and zero golden-run movement.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  buyPower, cloneState, fillableNow, parseYM, REVIEW_CARD, suggestLot, type Slice,
} from '@sz/sim-core';
import { loadSlice, readLater } from '../src/load.js';
import { sessionFromSave } from '../src/saves.js';
import { newSession, type Session } from '../src/controller.js';
import {
  DRAWER_BODY, initialUi, renderBriefing, renderDecisions, renderLayerDetail, renderOverlaySelect,
  renderPreview, renderStack, type UiState, type View,
} from '../src/render.js';
import { guidanceTip } from '../src/tutorial.js';
import { bottlenecks, FILL_COVER_COLOR, overlayRgba, powerImportSqueeze } from '../src/views.js';
import * as S from '../src/strings.js';

const slice: Slice = loadSlice();
const base = newSession(slice);
const view = (x: Session = base, ui: Partial<UiState> = {}, lang: 'en' | 'zh' = 'en'): View =>
  ({ slice, x, lang, ui: { ...initialUi(slice), ...ui } });
const opened = (x: Session, ...keys: string[]): Session =>
  ({ ...x, state: { ...x.state, events: { ...x.state.events, unlocked: [...x.state.events.unlocked, ...keys] } } });

describe('Round 3 CSS layout fixes', () => {
  it('clears horizontal centering transform on #hover so bottom-left hover text never clips off-screen', () => {
    const css = readFileSync(join(import.meta.dirname, '../src/bureau.css'), 'utf8');
    expect(css).toMatch(/#hover\{[^}]*transform:none/);
  });

  it('keeps Key panel clear of the bottom-right seal/stack and lifts #locations above #inspector', () => {
    const css = readFileSync(join(import.meta.dirname, '../src/modes.css'), 'utf8');
    expect(css).toMatch(/#overlay \.atlas-key section \{[^}]*var\(--seal\)/s);
    expect(css).toMatch(/#overlay #locations \{[^}]*z-index:\s*6/s);
  });
});

describe('Round 3 P1 UI fixes — land sales, reclamation overlay and unlock actions', () => {
  it('lists only blocks with a real suggestLot() lot under Budget land buyers', async () => {
    const start1988 = sessionFromSave(slice, await readLater('data/saves/shenzhen-1988-01-checkpoint.json')).session;
    const s = cloneState(start1988.state);
    if (!s.events.unlocked.includes('land.sales')) s.events.unlocked.push('land.sales');
    const x: Session = { ...base, state: s };
    const html = DRAWER_BODY.budget(view(x));
    const w = { params: slice.params, network: slice.startNetwork };
    const maxHa = slice.params.land_sale!.max_hectares;
    const shown = [...html.matchAll(/data-act="showLot" data-x="(\d+)" data-y="(\d+)"/g)];
    for (const m of shown) {
      const cell = Number(m[2]) * s.grid.width + Number(m[1]);
      const z = s.zones.find((q) => q.runs.some(([y, x0, x1]) => y === Number(m[2]) && Number(m[1]) >= x0 && Number(m[1]) <= x1));
      expect(z, `cell ${cell} belongs to a zone`).toBeDefined();
      expect(suggestLot(s, z!, w, maxHa).length, `zone #${z!.id} has a valid suggestLot`).toBeGreaterThan(0);
    }
  });

  it('highlights reclaimable wetland/sea cells on Land cover overlay and updates the legend once unlocked', () => {
    const lc = slice.tick.landcover!;
    const x = opened(base, 'tools.fill', 'tools.fill_sea');
    const wetlandCell = [...(lc.fill?.kinds.entries() ?? [])].find(([, k]) => k === 'wetland')?.[0];
    const seaCell = [...(lc.fill?.kinds.entries() ?? [])].find(([, k]) => k === 'sea')?.[0];
    expect(wetlandCell).toBeDefined();
    expect(seaCell).toBeDefined();
    expect(fillableNow(x.state, lc, wetlandCell!)).toBe('wetland');
    expect(fillableNow(x.state, lc, seaCell!)).toBe('sea');

    const px = overlayRgba(x.state, slice, 'land_cover');
    expect([...px.slice(wetlandCell! * 4, wetlandCell! * 4 + 4)]).toEqual([...FILL_COVER_COLOR.wetland]);
    expect([...px.slice(seaCell! * 4, seaCell! * 4 + 4)]).toEqual([...FILL_COVER_COLOR.sea]);

    const overlayHtml = renderOverlaySelect(view(x, { layer: 'land_cover' }));
    expect(overlayHtml).toContain(S.LAND_COVER.wetland!.en);
    expect(overlayHtml).toContain(S.LAND_COVER.sea!.en);
    const detailZh = renderLayerDetail('land_cover', 'zh', x.state);
    expect(detailZh).toContain(S.LAND_COVER.wetland!.zh);
    expect(detailZh).toContain(S.LAND_COVER.sea!.zh);
  });

  it('routes low-guidance reclamation unlock badges to the Zones tool and Land cover overlay', () => {
    const x = opened(base, 'tools.fill', 'tools.fill_sea');
    const html = renderStack(view(x, { guidanceMode: 'low' }));
    expect(html).toContain('data-key="tools.fill"');
    expect(html).toContain('data-tool="zone"');
    expect(html).toContain('data-overlay="land_cover"');
    expect(html).toContain('data-fill="wetland"');
    expect(html).toContain('data-fill="sea"');
  });
});

describe('Round 3 P2 copy, preview and Chinese punctuation polish', () => {
  it('uses singular "1 cell formed" in the briefing and ends OCT refusals with a period', () => {
    const before = cloneState(base.state);
    const after = cloneState(base.state);
    // add exactly 1 newly serviced cell in area 1
    const c = after.areas.find((a) => a.id === 1)!.cells[0]!;
    const cx = c % after.grid.width, cy = Math.floor(c / after.grid.width);
    after.servicedLand = [...after.servicedLand, [cy, cx, cx]];
    const html = renderBriefing(view({ ...base, state: after, lastTurnStart: before }));
    expect(html).toContain('1 cell formed');
    expect(html).not.toContain('1 cells formed');
    expect(S.NEIGHBOUR.refused.en.endsWith('.')).toBe(true);
    expect(S.NEIGHBOUR.refused.zh.endsWith('。')).toBe(true);
    expect(S.VALIDATION_ERROR.held_by_neighbour!.en.endsWith('.')).toBe(true);
    expect(S.VALIDATION_ERROR.held_by_neighbour!.zh.endsWith('。')).toBe(true);
  });

  it('adds a combined Total cost row when both site cost and compensation apply, and warns on unconnected structures', () => {
    const zoneHtml = renderPreview({
      kind: 'actions',
      actions: [],
      preview: { cells: 4, bridges: 0, budget: 72_000, forexUsd: 0, compensation: 12_000, units: 0, crewPerMonth: 0, months: 3, orders: 0, byClass: {} },
    }, { x: base, lang: 'en', slice });
    expect(zoneHtml).toContain(S.T.previewTotal.en);
    expect(zoneHtml).toContain('¥84,000');

    const stationHtml = renderPreview({
      kind: 'actions',
      actions: [{ type: 'place_structure', kind: 'gas_turbine', cell: [380, 380], attach: [380, 380] }],
      preview: {
        cells: 1, bridges: 0, budget: 5_000_000, forexUsd: 500_000, compensation: 0, units: 1, crewPerMonth: 0, months: 12, orders: 1, byClass: {},
        structure: { capacity: { zh: '10,000 kW', en: '10,000 kW' }, months: 12, attached: false },
        placements: [{ kind: 'structure', start: [380, 380], attach: [380, 380], source: 'missing', access: 'waiting' }],
      },
    }, { x: base, lang: 'en', slice });
    expect(stationHtml).toContain(S.T.unconnectedWarn.en);
  });

  it('uses full-width Chinese parentheses on review cards and drawer counters', () => {
    const s = cloneState(base.state);
    s.pendingCards = [{
      id: 'rev-1', card: REVIEW_CARD, raisedAt: s.date, interrupting: true, options: ['ack'],
      payload: { review: { index: 0, date: s.date, lightweight: false, score: 1, pass: true, caught: false, items: [] } },
    }];
    const html = renderDecisions(view({ ...base, state: s }, {}, 'zh'));
    expect(html).toContain('1.00（通过）');
    expect(html).not.toContain('1.00 (通过)');
  });
});

describe('Chapter III player signposting — power import squeeze & mid-year review pace', () => {
  it('surfaces power-import budget squeeze in bottlenecks, Economy drawer, and Director Fang tip', () => {
    const s = cloneState(base.state);
    const gateReq = (id: string) => slice.tick.gates!.find((g) => g.gate === id)?.requires;
    const reqs = [gateReq('structure.power_station'), gateReq('structure.gas_turbine'), 'power.purchase', 'power.substations']
      .filter((k): k is string => !!k);
    s.events.unlocked = [...new Set([...s.events.unlocked, ...reqs])];
    s.policy.autoPower = { enabled: true, maxBudgetShare: 0.25 };
    s.history.revenue = [50_000, 50_000, 50_000];
    // buy enough imported power that monthly power_import cost exceeds the 25% cap while still short of demand
    buyPower(s, slice.params, { type: 'buy_power', kw: 2000 });
    s.firms = [{
      id: 901, archetype: 'investor.hk_processing', ownership: 'hk_processing', sector: 'factory', area: 1, premises: 'existing',
      jobs: 200, floorM2: 4000, dormM2: 0, powerKw: 15_000, waterM3Day: 0, accepted: s.date, opens: s.date,
      posted: 200, staffed: 200, output: 1000,
    }];
    // mark power as arrived so pw.imported > 0
    s.date += 3;
    const sq = powerImportSqueeze(s, slice);
    expect(sq.budgetCapped || sq.highCost).toBe(true);

    const bn = bottlenecks(s, slice).find((b) => b.id === 'power');
    expect(bn).toBeDefined();
    expect(bn!.detail.en).toMatch(/build stations/i);

    const econEn = DRAWER_BODY.economy(view({ ...base, state: s }, {}, 'en'));
    expect(econEn).toContain('data-power-squeeze="1"');
    expect(econEn).toContain(sq.hasGasTurbine ? S.T.powerImportSqueeze.en : S.T.powerImportSqueezeStation.en);

    const econZh = DRAWER_BODY.economy(view({ ...base, state: s }, {}, 'zh'));
    expect(econZh).toContain('data-power-squeeze="1"');
    expect(econZh).toContain(sq.hasGasTurbine ? S.T.powerImportSqueeze.zh : S.T.powerImportSqueezeStation.zh);

    // Director Fang tip fires once after earlier tips are seen
    const seen = ['wenjindu-road', 'power-unlock', 'power-deficit', 'credit', 'corps', 'parks'];
    const tip = guidanceTip(s, seen, slice);
    expect(tip?.id).toBe('power-import-cost');
    expect(tip?.by).toBe('fang');
  });

  it('warns mid-year when projected annual review score trails pass mark and names the worst lagging indicator', async () => {
    const start1988 = sessionFromSave(slice, await readLater('data/saves/shenzhen-1988-01-checkpoint.json')).session;
    const s = cloneState(start1988.state);
    // Set date to July 1988 (5 months before December: toDecember = 5 <= 6)
    s.date = parseYM('1988-07');
    // Force a clearly lagging review pace by zeroing completed projects and exports
    s.history.months = [s.date - 6, s.date - 5, s.date - 4, s.date - 3, s.date - 2, s.date - 1];
    s.history.exports = [0, 0, 0, 0, 0, 0];
    s.history.revenue = [100_000, 100_000, 100_000, 100_000, 100_000, 100_000];
    s.history.obligationsDue = [200_000, 200_000, 200_000, 200_000, 200_000, 200_000];
    s.fiscal.projects = [];

    const bn = bottlenecks(s, slice).find((b) => b.id === 'review');
    expect(bn).toBeDefined();
    expect(bn!.drawer).toBe('politics');
    expect(bn!.detail.en).toContain('/');

    const brEn = renderBriefing(view({ ...base, state: s }, {}, 'en'));
    expect(brEn).toContain('data-review-pace-warn="1"');
    expect(brEn).toContain(S.T.reviewPaceWarn.en);
    expect(brEn).toContain(S.T.reviewPaceOpen.en);

    const brZh = renderBriefing(view({ ...base, state: s }, {}, 'zh'));
    expect(brZh).toContain('data-review-pace-warn="1"');
    expect(brZh).toContain(S.T.reviewPaceWarn.zh);
    expect(brZh).toContain(S.T.reviewPaceOpen.zh);
  });
});
