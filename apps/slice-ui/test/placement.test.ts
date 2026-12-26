import { describe, expect, it } from 'vitest';
import { applyTurnAction } from '@sz/sim-core';
import { newSession, type Session } from '../src/controller.js';
import { loadSlice } from '../src/load.js';
import { sessionFromSave, sessionToSave } from '../src/saves.js';
import { queueFeedback, removalImpact } from '../src/placement.js';
import { removalWarning, renderPreview } from '../src/render.js';
import { PLACEMENT } from '../src/strings.js';
import { applyPlan, planGesture, type Gesture, type ToolOptions } from '../src/tools.js';

const slice = loadSlice();
const opts: ToolOptions = { use: 'industrial', planOnly: false, facility: 'school' };
const west: Gesture = { tool: 'road', from: [374, 379], to: [349, 379] };
const spur: Gesture = { tool: 'road', from: [354, 378], to: [354, 365] };
const station: Gesture = { tool: 'station', from: [353, 370], to: [353, 370] };
const built: Gesture = { tool: 'power', from: [356, 345], to: [356, 345] };

function opening(gated = false): Session {
  const x = newSession(slice);
  if (!gated) x.state.events.unlocked.push(...slice.tick.gates!.filter((g) =>
    ['structure.power_station', 'structure.power_substation', 'works.priority'].includes(g.gate)).map((g) => g.requires));
  return x;
}

function plan(x: Session, g: Gesture, options = opts) {
  const p = planGesture(x, options, g);
  if (p.kind !== 'actions') throw new Error(JSON.stringify(p));
  return p;
}

function roads() {
  const x = opening();
  const y = applyPlan(x, plan(x, west));
  return applyPlan(y, plan(y, spur));
}

describe('R15 placement feedback', () => {
  it('distinguishes a built neighbour from a legal footprint placeholder', () => {
    const x = opening();
    expect(plan(x, built).preview.structure).toMatchObject({ attached: true, attach: [356, 346] });
    const missing = plan(x, station);
    expect(missing.preview.structure).toMatchObject({ attached: false, attach: station.to });
    expect(missing.actions[0]).toMatchObject({ cell: station.to, attach: station.to });
    expect(missing.preview.placements).toMatchObject([{ source: 'missing', access: 'waiting' }]);
    for (const lang of ['zh', 'en'] as const) {
      const html = renderPreview(missing, { x, slice, lang });
      expect(html).toContain(PLACEMENT.missing[lang]);
      expect(html).toContain(PLACEMENT.generation[lang]);
      expect(html).toContain(PLACEMENT.allowed[lang]);
    }
  });

  it('chains roads and a station in one queue without promising immediate access', () => {
    const x = roads();
    const before = sessionToSave(x);
    const p = plan(x, station, { ...opts, pace: 'push' });
    expect(p.preview.structure).toMatchObject({ attached: false, attach: [354, 370], months: slice.params.works!.structures.power_station.build_months });
    expect(p.preview.placements).toMatchObject([{ source: 'queued', access: 'waiting', queueIndex: 1 }]);
    expect(queueFeedback(x).get(0)).toMatchObject([{ source: 'built', attach: [375, 379] }]);
    expect(queueFeedback(x).get(1)).toMatchObject([{ source: 'queued', attach: [354, 379] }]);
    expect(p.actions).toEqual([{ type: 'place_structure', kind: 'power_station', cell: station.to, attach: [354, 370] }]);
    expect(sessionToSave(x)).toBe(before);
    const text = sessionToSave(applyPlan(x, p)), saved = JSON.parse(text);
    const restored = sessionFromSave(slice, text).session;
    expect(queueFeedback(restored).get(2)).toEqual(p.preview.placements);
    expect(JSON.parse(saved.sim).header.version).toBe(17);
    expect(saved.queue).toEqual([
      { type: 'build_road', path: [west.from, west.to] },
      { type: 'build_road', path: [spur.from, spur.to] },
      ...p.actions,
    ]);
  });

  it('warns before either removal, retaining legal sites and identifying invalid roads', () => {
    const r = roads(), x = applyPlan(r, plan(r, station));
    expect(removalImpact(x, 0).invalid).toBe(1);
    const erase = planGesture(x, opts, { tool: 'erase', from: [354, 371], to: [354, 371] });
    const impact = removalImpact(x, 1);
    expect(erase).toMatchObject({ kind: 'dequeue', impact });
    expect(impact.lost).toEqual([2]);
    expect(impact.invalid).toBeUndefined();
    expect(removalWarning(x, impact, 'en')).toContain('353,370');
    const kept = applyPlan(x, erase);
    expect(kept.queue).toEqual([x.queue[0], x.queue[2]]);
    expect(queueFeedback(kept).get(1)).toMatchObject([{ source: 'missing', access: 'waiting' }]);
  });

  it.each([false, true])('recognises an unfinished spur (paused=%s) without treating it as built', (paused) => {
    const x = opening();
    for (const action of roads().queue) applyTurnAction(x.state, action, x.steps);
    const order = x.state.nextOrderId - 1;
    if (paused) applyTurnAction(x.state, { type: 'set_works_paused', order, paused }, x.steps);
    const p = plan(x, station);
    expect(p.preview.structure).toMatchObject({ attached: false, attach: [354, 370] });
    expect(p.actions[0]).toMatchObject({ attach: [354, 370] });
    expect(p.preview.placements).toMatchObject([{ source: 'unfinished', access: 'waiting', order, paused }]);
  });

  it('respects station and priority gates', () => {
    const x = opening(true);
    expect(planGesture(x, opts, { ...built, tool: 'station' }).kind).toBe('refused');
    x.state.events.unlocked.push(slice.tick.gates!.find((g) => g.gate === 'structure.power_substation')!.requires);
    expect(planGesture(x, { ...opts, pace: 'push' }, built).kind).toBe('refused');
  });

  it('keeps substation metadata and quotes the paced work duration', () => {
    const x = opening();
    const normal = plan(x, built);
    const p = plan(x, built, { ...opts, pace: 'push' });
    expect(p.actions[0]).toMatchObject({ kind: 'power_substation', pace: 'push' });
    expect(p.preview.structure).toEqual({ ...normal.preview.structure, months: p.preview.months });
    expect(p.preview.forexUsd).toBe(slice.params.works!.structures.power_substation.forex_usd);
    expect(renderPreview(p, { x, slice, lang: 'zh' })).toContain(PLACEMENT.delivery.zh);
  });
});
