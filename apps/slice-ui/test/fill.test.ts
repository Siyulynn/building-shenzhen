/** land-reclamation.md §5: what the player reads before, during and after filling wetland. */
import { beforeAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { cloneState, runsOfCells, type GameState } from '@sz/sim-core';
import { loadSlice } from '../../cli/src/slice.js';
import { blockView } from '../src/block-view.js';
import { groundOffers } from '../src/change-block.js';
import type { Session } from '../src/controller.js';
import { groundLabel } from '../src/land-now.js';
import { hoverText, initialUi, renderInspector } from '../src/render.js';
import { sessionFromSave } from '../src/saves.js';
import * as S from '../src/strings.js';
import { applyPlan, planGesture, zonePreflight } from '../src/tools.js';
import { TIPS } from '../src/tutorial.js';
import { cellConstraint, inspectorView, isBuildable } from '../src/views.js';

const slice = loadSlice(), W = 931, lc = slice.tick.landcover!, Y = 407, XS = [329, 330, 331, 332], CELLS = XS.map((x) => Y * W + x);
let locked: Session, open: Session;
const change = (x: Session, f: (s: GameState) => void): Session => { const state = cloneState(x.state); f(state); return { ...x, state }; };
beforeAll(() => {
  locked = { ...sessionFromSave(slice, readFileSync(new URL('../../../data/saves/shenzhen-1988-01-checkpoint.json', import.meta.url), 'utf8')).session, mode: 'turn' };
  locked = change(locked, (s) => { s.pendingCards = []; });
  open = change(locked, (s) => { s.events.unlocked.push('tools.fill'); });
});
const drag = (x: Session) => planGesture(x, { ...initialUi(slice).opts, use: 'residential' }, { tool: 'zone', from: [XS[0]!, Y], to: [XS.at(-1)!, Y] });
const settled = (x: Session, months = 5) => {
  const z = applyPlan(x, drag(x));
  return change(x, (s) => {
    const a = z.queue.find((q) => q.type === 'create_zone')!;
    if (a.type !== 'create_zone') throw new Error('no zone');
    s.zones.push({ ...s.zones[0]!, id: s.nextZoneId++, area: 10, use: 'residential', runs: a.runs, cellCount: CELLS.length, protected: undefined, sale: undefined } as never);
    s.filled = [...CELLS];
    s.settling = CELLS.map((cell) => ({ cell, kind: 'wetland' as const, ready: s.date + months }));
  });
};

describe('before filling', () => {
  it('reads as water until filling opens, then as wetland to fill', () => {
    expect(groundLabel(locked.state, slice, CELLS[0]!)).toBe(S.LAND_COVER.water);
    expect(cellConstraint(locked.state, slice, CELLS[0]!).rung).toBe('unbuildable');
    expect(groundLabel(open.state, slice, CELLS[0]!)).toBe(S.LAND_COVER.wetland);
    expect(cellConstraint(open.state, slice, CELLS[0]!).rung).toBe('unzoned');
    expect([isBuildable(slice, CELLS[0]!, locked.state), isBuildable(slice, CELLS[0]!, open.state)]).toEqual([false, true]);
    expect(zonePreflight(open, runsOfCells(CELLS, W)).formable).toBe(4);
    expect(zonePreflight(locked, runsOfCells(CELLS, W)).formable).toBe(0);
  });

  it('prices the fill, the wait and the reserve before the order', () => {
    const plan = drag(open);
    expect(plan.kind === 'actions' && plan.preview.fill).toEqual({ cells: 4, reserve: 0, settle: 6 });
    const wet = planGesture(open, { ...initialUi(slice).opts, use: 'residential' }, { tool: 'zone', from: [317, 416], to: [320, 416] });
    expect(wet.kind === 'actions' && wet.preview.fill?.reserve).toBe(4);
  });

  it('teaches it once, with the wetland outlined, until something is filled', () => {
    const tip = TIPS.find((t) => t.id === 'fill')!;
    expect([tip.when(locked.state, slice), tip.when(open.state, slice), tip.when(settled(open).state, slice)]).toEqual([false, true, false]);
    expect(tip.cells!(open.state, slice)).toHaveLength([...lc.fill!.kinds.values()].filter((k) => k === 'wetland').length);
    const sea = TIPS.find((t) => t.id === 'fill-sea')!, later = change(open, (s) => { s.events.unlocked.push('tools.fill_sea'); });
    expect([sea.when(open.state, slice), sea.when(later.state, slice)]).toEqual([false, true]);
    expect(groundLabel(later.state, slice, 389 * W + 227)).toBe(S.LAND_COVER.sea);
  });
});

describe('new ground', () => {
  it('shows what is settling, until when, and what firming costs', () => {
    const x = settled(open), id = x.state.zones.at(-1)!.id, v = blockView(x.state, slice, CELLS[0]!)!;
    expect(v.settling).toEqual({ hectares: 4, ready: x.state.date + 5 });
    expect(v.reason).toBe(S.BLOCK.settling);
    expect(cellConstraint(x.state, slice, CELLS[0]!).rung).toBe('settling');
    expect(inspectorView(x.state, slice, XS[0]!, Y).landCover).toBe(S.LAND_COVER.filled);
    const offers = groundOffers(x, id);
    expect(offers.map((o) => [o.kind, o.ready])).toEqual([['firm', x.state.date + 2]]);
    expect(offers[0]!.plan.preview.compensation).toBeGreaterThan(100_000);
    const html = renderInspector({ slice, x, lang: 'en', ui: { ...initialUi(slice), selected: { x: XS[0]!, y: Y } } });
    expect(html).toContain(S.BLOCK.firm.en);
    expect(html).toContain('1988-06');
    expect(hoverText({ x, slice, lang: 'en', ui: initialUi(slice) }, { x: XS[0]!, y: Y, area: 10 })).toContain(S.LAND_COVER.filled!.en);
    expect(groundOffers(settled(open, 2), id)).toEqual([]);
  });
});
