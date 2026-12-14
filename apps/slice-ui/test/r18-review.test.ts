import { expect, it } from 'vitest';
import { landCoverAt } from '@sz/sim-core';
import { enqueue, newSession, type Session } from '../src/controller.js';
import { createReview, cycleRoad, editReview, reviewPath, reviewPlan, roadChoices, undoReview } from '../src/interaction.js';
import { loadSlice } from '../src/load.js';
import { queueFeedback, roadSupport } from '../src/placement.js';
import { applyPlan, planGesture, type ToolOptions, type XY } from '../src/tools.js';

const slice = loadSlice();
const unlocked = { ...slice, tick: { ...slice.tick, gates: undefined } };
const opts: ToolOptions = { use: 'industrial', planOnly: false, facility: 'school' };
const pin: XY = [353, 370];
const road = (x: Session, ...points: XY[]) =>
  points.reduce((r, cell) => editReview(x, r, cell), createReview('road'));

it('quotes one cell and preserves collinear picks, corners and refused retraces until undone', () => {
  const x = newSession(unlocked);
  const a: XY = [374, 379], b: XY = [370, 379], c: XY = [354, 370];
  const first = road(x, a);
  expect(reviewPlan(x, opts, first)).toMatchObject({ kind: 'actions', actions: [{ type: 'build_road', path: [a] }] });
  expect(reviewPlan(x, opts, undoReview(first))).toEqual({ kind: 'none' });
  const bent = road(x, a, b, c, [353, 370]);
  const path = [a, b, [354, 379], c, [353, 370]];
  expect(reviewPath(bent.points)).toEqual(path);
  expect(editReview(x, bent, [353, 370])).toBe(bent);
  const retraced = editReview(x, bent, c);
  expect(reviewPlan(x, opts, retraced).kind).toBe('refused');
  expect(reviewPlan(x, opts, undoReview(retraced))).toMatchObject({ kind: 'actions', actions: [{ type: 'build_road', path }] });
  expect(x.queue).toEqual([]);
});

it('prices the entire reversed, split route and keeps bridge evidence with its oriented order', () => {
  const cover = unlocked.tick.landcover!;
  const classOf = cover.classOf.slice();
  const x = newSession({ ...unlocked, tick: { ...unlocked.tick, landcover: { ...cover, classOf } } });
  const row = x.state.grid.width * 379;
  x.state.roads.push(row + 370);
  classOf[row + 369] = classOf[classOf.findIndex((_, i) => landCoverAt(cover, i) === 'water')]!;
  const from: XY = [367, 379], to: XY = [374, 379];
  const options = { ...opts, pace: 'push' as const };
  const draft = road(x, from, to);
  const plan = reviewPlan(x, options, draft);
  expect(plan).toEqual(planGesture(x, options, { tool: 'road', from, to }));
  expect(plan).toMatchObject({ kind: 'actions', preview: { cells: 7, orders: 2, placements: [
    { start: [369, 379], bridges: expect.arrayContaining([[369, 379]]), path: [[369, 379], [368, 379], from] },
    { start: [371, 379] },
  ] } });
  if (plan.kind === 'actions') expect(queueFeedback(applyPlan(x, plan)).get(0)).toEqual(plan.preview.placements);
  expect(reviewPlan({ ...x, mode: 'paused' }, opts, draft).kind).toBe('refused');
});

it('identifies start-road upgrades and honours the class gate', () => {
  const x = newSession(unlocked);
  const draft = road(x, [355, 346], [358, 346]);
  const options = { ...opts, roadClass: 'avenue' as const };
  expect(reviewPlan(x, options, draft)).toMatchObject({ kind: 'actions', preview: { placements: [
    { access: 'upgrade', upgrades: [[355, 346], [356, 346], [357, 346], [358, 346]] },
  ] } });
  expect(reviewPlan(newSession(slice), options, draft).kind).toBe('refused');
});

it('cycles clockwise from lowest index, undoes pin and cycle, and refuses stale explicit support', () => {
  const base = newSession(unlocked);
  base.state.roads.push(370 * base.state.grid.width + 352);
  const west = enqueue(base, { type: 'build_road', path: [[374, 379], [349, 379]] });
  const x = enqueue(west, { type: 'build_road', path: [[354, 378], [354, 365]] });
  const initial = editReview(x, createReview('station'), pin);
  expect(initial.attach).toEqual([352, 370]);
  expect(roadChoices(x, pin)).toEqual([[354, 370], [352, 370]]);
  expect(roadSupport(x, [354, 370])).toEqual({ source: 'queued', queueIndex: 1 });
  const chosen = cycleRoad(x, initial);
  expect(undoReview(editReview(x, chosen, [353, 371]))).toEqual(chosen);
  expect(undoReview(chosen)).toEqual(initial);
  expect(cycleRoad(x, chosen).attach).toEqual(initial.attach);
  const plan = reviewPlan(x, { ...opts, pace: 'push' }, chosen);
  expect(plan).toMatchObject({ kind: 'actions', preview: { placements: [{ source: 'queued', effective: [352, 370] }] } });
  if (plan.kind === 'actions') expect(plan.actions).toEqual([
    { type: 'place_structure', kind: 'power_station', cell: pin, attach: [354, 370] },
  ]);
  expect(reviewPlan(west, opts, chosen).kind).toBe('refused');
  expect(editReview(west, chosen, pin).attach).toEqual(initial.attach);
  expect(cycleRoad(west, initial)).toBe(initial);
});

it('keeps the footprint placeholder without roads and checks the station gate', () => {
  const x = newSession(unlocked);
  const draft = editReview(x, createReview('station'), pin);
  expect(cycleRoad(x, draft)).toBe(draft);
  expect(reviewPlan(x, opts, draft)).toMatchObject({ kind: 'actions', preview: { placements: [{ source: 'missing', attach: pin }] } });
  expect(reviewPlan(newSession(slice), opts, draft).kind).toBe('refused');
});
