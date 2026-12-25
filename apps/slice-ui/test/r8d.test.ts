/** R8d (phase1-slice.md §5.12, §11.2): the road tier in the flyout, and the freight table in the Economy drawer. */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { GameState, Slice } from '@sz/sim-core';
import { loadSlice } from '../src/load.js';
import { sessionFromSave } from '../src/saves.js';
import { newSession, type Session } from '../src/controller.js';
import { initialUi, renderBriefing, renderDrawer, renderFlyout, type View } from '../src/render.js';
import { planGesture } from '../src/tools.js';
import { freightView, stuckGoods } from '../src/views.js';

/** R9 (§5.8): without the tool gates, so these map-tool checks can use every tool from Turn 1. */
const loaded: Slice = loadSlice();
const slice: Slice = { ...loaded, tick: { ...loaded.tick, gates: undefined } };
const view = (x: Session, lang: 'en' | 'zh'): View => ({ slice, x, ui: initialUi(slice), lang });

describe('R8d the road tier and the freight table', () => {
  it('offers the tiers in the road flyout, and a drag along a start road with avenue chosen is an upgrade', () => {
    const x = newSession(slice);
    const fly = renderFlyout({ ...view(x, 'en'), ui: { ...initialUi(slice), tool: 'road' } });
    for (const c of ['track', 'street', 'avenue']) expect(fly).toContain(`data-cls="${c}"`);
    const opts = { use: 'industrial' as const, planOnly: false, facility: 'school' };
    const plan = planGesture(x, { ...opts, roadClass: 'avenue' }, { tool: 'road', from: [353, 346], to: [356, 346] });
    expect(plan.kind).toBe('actions');
    if (plan.kind === 'actions') expect(plan.actions).toEqual([{ type: 'build_road', path: [[353, 346], [356, 346]], class: 'avenue' }]);
    // a street over the street adds nothing
    expect(planGesture(x, opts, { tool: 'road', from: [353, 346], to: [356, 346] }).kind).toBe('refused');
  });

  it('lists the four gateways, bilingual in both languages, with their capacities', () => {
    const x = newSession(slice);
    const fv = freightView(x.state, slice)!;
    expect(fv.gateways.map((g) => g.id)).toEqual(['gateway.luohu', 'gateway.wenjindu', 'gateway.shenzhen_station', 'gateway.guangshen_road']);
    for (const lang of ['en', 'zh'] as const) {
      const d = renderDrawer({ ...view(x, lang), ui: { ...initialUi(slice), drawer: 'economy' } });
      expect(d).toContain('罗湖口岸 Luohu crossing');
      expect(d).toContain('30,000 / 90,000');
    }
  });
});

describe('exports left behind (traffic-and-logistics §8)', () => {
  const save = readFileSync(new URL('../../../data/saves/shenzhen-1984-01-checkpoint.json', import.meta.url), 'utf8');
  const base: GameState = sessionFromSave(slice, save).session.state;
  const stuck: GameState = { ...base, history: { ...base.history, freightUnmet: { ...base.history.freightUnmet, 'gateway.luohu:out': [1234] } } };
  /** The same city with every road, or the crossing, able to carry less. */
  const tight = (road: number, gate: number): Slice => {
    const p = slice.params, r = p.works!.roads!, cut = (c: { capacity_t_month: number; units_per_cell: number }) => ({ ...c, capacity_t_month: Math.min(c.capacity_t_month, road) });
    return { ...slice, params: { ...p, works: { ...p.works!, roads: { ...r, classes: { track: cut(r.classes.track), street: cut(r.classes.street), avenue: cut(r.classes.avenue) } } } },
      tick: { ...slice.tick, gateways: slice.tick.gateways!.map((g) => ({ ...g, capacity: { ...g.capacity, out: Math.min(g.capacity.out, gate) } })) } };
  };

  it('says nothing while all goods get out', () => {
    expect(stuckGoods({ ...base, history: { ...base.history, freightUnmet: { 'gateway.luohu:out': [900, 0] } } }, slice)).toBeUndefined();
  });
  it('blames the road when the road is full, and the crossing when the crossing is', () => {
    const road = stuckGoods(stuck, tight(100, 1e9))!, gate = stuckGoods(stuck, tight(1e9, 100))!;
    expect(road).toMatchObject({ tonnes: 1234, gates: [] });
    expect(road.roads.length).toBeGreaterThan(0);
    expect(gate.gates.map((g) => g.en)).toEqual(['Luohu crossing']);
    expect(gate.roads).toEqual([]);
  });
  it('tells the player in the briefing and the Economy drawer, in both languages', () => {
    const s = tight(100, 1e9), x: Session = { ...newSession(slice), state: stuck };
    for (const [lang, text] of [['en', '1,234 tonnes of exports did not get out'], ['zh', '1,234 吨出口货物上月没运出去']] as const) {
      const v: View = { slice: s, x, ui: { ...initialUi(slice), drawer: 'economy' }, lang };
      expect(renderBriefing(v)).toContain(text);
      expect(renderDrawer(v)).toContain(text);
    }
  });
});
