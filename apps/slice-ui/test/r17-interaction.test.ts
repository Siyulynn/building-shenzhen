import { afterEach, expect, it, vi } from 'vitest';
import { pickWorld, SHENZHEN } from '@sz/spatial';
import { choose, newSession, outgoing, submit, type Session } from '../src/controller.js';
import { createDraft, finishDraft, preview, removalTarget, suspendDraft, type Draft } from '../src/interaction.js';
import { loadSlice } from '../src/load.js';
import { SliceMap, type MapHandlers } from '../src/map.js';
import { removalWarning } from '../src/render.js';
import { drawReview, sceneOf } from '../src/scene.js';
import { applyPlan, planGesture, type ToolOptions } from '../src/tools.js';
import { areaAt } from '../src/views.js';

const slice = loadSlice();
const opts: ToolOptions = { use: 'industrial', planOnly: false, facility: 'school' };
const road = createDraft('road', [374, 379], [349, 379]);

afterEach(() => { vi.unstubAllGlobals(); });

/** Exercise real Canvas input and cell picking without painting or loading terrain. */
function canvasInput(x: Session, handlers: MapHandlers) {
  const windowEvents = new EventTarget();
  vi.stubGlobal('addEventListener', windowEvents.addEventListener.bind(windowEvents));
  vi.stubGlobal('innerWidth', 1200);
  vi.stubGlobal('innerHeight', 800);
  vi.stubGlobal('devicePixelRatio', 2);
  vi.stubGlobal('requestAnimationFrame', vi.fn());
  vi.stubGlobal('fetch', async () => ({ json: async () => ({}) }));
  vi.stubGlobal('ImageData', class {});
  let captured: number | null = null;
  const canvas = Object.assign(new EventTarget(), {
    width: 300, height: 150, getContext: () => ({ putImageData() {} }),
    classList: { add() {}, remove() {}, toggle() {} },
    setPointerCapture(id: number) { captured = id; },
    hasPointerCapture(id: number) { return captured === id; },
    releasePointerCapture(id: number) {
      if (captured !== id) return;
      captured = null;
      send('lostpointercapture', id);
    },
  });
  vi.stubGlobal('document', { createElement: () => ({ getContext: canvas.getContext }) });
  const map = new SliceMap(canvas as unknown as HTMLCanvasElement, slice, x.state,
    { source: '', reference: '', rings: [] }, handlers);
  map.setScene(sceneOf(x, slice, { layer: 'areas', guide: false, selected: null, plan: null }));
  map.setDrawMode(true);
  map.centerOn([road.gesture.from], 600, 400, 16);
  function send(type: string, pointerId = 1, offsetX = 600) {
    canvas.dispatchEvent(Object.assign(new Event(type), {
      pointerId, pointerType: 'mouse', button: 0, buttons: type === 'pointerup' ? 0 : 1,
      offsetX, clientX: offsetX, offsetY: 400, clientY: 400, deltaY: 200,
    }));
  }
  return { map, send, canvas, windowEvents };
}

it('fixes only same-cell releases under four CSS pixels and ages the frame only on interruption or camera change', () => {
  const x = newSession(slice);
  const h = { hover: vi.fn(), click: vi.fn(), drag: vi.fn(), point: vi.fn(), interrupt: vi.fn() };
  const { map, send, windowEvents } = canvasInput(x, h);
  map.setPointMode(true);
  send('pointerdown');
  expect(h.point).not.toHaveBeenCalled();
  send('pointerup', 1, 603);
  expect(h.point).toHaveBeenCalledWith(expect.objectContaining({ x: 374, y: 379 }),
    expect.objectContaining({ x: 603, y: 400, pointerType: 'mouse' }));
  const frame = h.point.mock.calls[0]![1].frame;
  map.setScene(sceneOf(x, slice, { layer: 'areas', guide: false, selected: null, plan: null }));
  map.setPointMode(true);
  send('pointerdown'); send('pointerup');
  expect(h.point.mock.calls[1]![1].frame).toBe(frame);
  send('pointerdown'); send('pointermove', 1, 604); send('pointerup');
  send('pointerdown', 1, 600 + map.cellPx / 2 - 1);
  send('pointerup', 1, 600 + map.cellPx / 2 + 1);
  send('pointerdown'); send('pointercancel'); send('pointerup');
  send('pointerdown'); map.setActive(false); map.setActive(true); send('pointerup');
  send('pointerdown'); map.zoomBy(1.2); send('pointerup');
  expect(h.point).toHaveBeenCalledTimes(2);
  expect(h.interrupt).toHaveBeenCalled();
  send('pointerdown'); send('pointerup');
  expect(h.point.mock.calls[2]![1].frame).not.toBe(frame);
  windowEvents.dispatchEvent(new Event('resize'));
  send('pointerdown'); send('pointerup');
  expect(h.point.mock.calls[3]![1].frame).not.toBe(h.point.mock.calls[2]![1].frame);
  expect(h.drag).not.toHaveBeenCalled();
  expect(h.click).not.toHaveBeenCalled();
});

it('shows actual split work in preview and queue, the full refusal and an independent one-cell hover', () => {
  const x = newSession(slice);
  const row = 379 * x.state.grid.width;
  x.state.roads.push(row + 370);
  const from = [367, 379] as const, to = [374, 379] as const;
  const plan = planGesture(x, opts, { tool: 'road', from, to });
  const ui = { layer: 'areas' as const, guide: false, selected: null, plan };
  const review = { points: [from, to], path: [from, to], hoverPath: [] };
  const sc = sceneOf(x, slice, { ...ui, review });
  expect(sc.review?.stripped).toEqual([row + 370]);
  expect(sc.preview?.cells).toHaveLength(7);
  expect(sc.preview?.cells).not.toContain(row + 370);
  expect(sceneOf(applyPlan(x, plan), slice, { ...ui, plan: null }).queued).toEqual(sc.preview?.cells);
  const path = [from, to, [373, 379] as const];
  const refused = sceneOf(x, slice, { ...ui, review: { ...review, points: path, path },
    plan: planGesture(x, opts, { tool: 'road', from, to: [373, 379], path }) });
  expect(refused.preview?.cells).toHaveLength(9);
  expect(refused.preview?.ok).toBe(false);
  expect(refused.review?.blocker).toBe(row + 373);
  const line = vi.fn();
  drawReview(x.state, { ...sc.review!, hoverPath: [[353, 370]] }, line);
  expect(line).toHaveBeenCalledWith(expect.arrayContaining([370.5]), expect.arrayContaining([370.5]),
    expect.any(Number), expect.any(String));
});

it('matches uninterrupted release and both switch directions at the Canvas and world pick boundary', () => {
  function run(origin: 'canvas' | 'world', switchView: boolean) {
    let x = newSession(slice);
    for (const c of x.state.pendingCards) x = choose(x, c.id, c.options[0]);
    const before = x.rng.save();
    const ends: Draft[] = [];
    const handlers: MapHandlers = {
      hover() {}, click: vi.fn(),
      drag(a, b, done) {
        const d = createDraft('road', [a.x, a.y], [b.x, b.y]);
        if (done) ends.push(d);
        else active = d;
      },
    };
    let active!: Draft;
    const { map, send } = canvasInput(x, handlers);
    map.setActive(origin === 'canvas');
    const world = (east: number) => {
      const hit = pickWorld([east, 37900], x.state.grid, SHENZHEN.cell_m)!;
      return { ...hit, area: areaAt(x.state, hit.index) };
    };
    if (origin === 'canvas') {
      send('pointerdown');
      send('pointermove', 1, 600 - 25 * map.cellPx);
    } else handlers.drag(world(37400), world(34900), false);
    expect(active).toEqual(road);
    const shown = preview(x, opts, active);
    expect(shown.kind).toBe('actions');
    if (switchView) {
      active = suspendDraft(active);
      map.setActive(origin === 'world');
      send('pointermove');
      send('pointerup');
      expect(ends).toHaveLength(0);
      expect(suspendDraft(active)).toEqual({ ...road, suspended: true });
      expect(preview(x, opts, active)).toEqual(shown);
      ends.push(active); // Explicit Finish in the destination view.
    } else if (origin === 'canvas') {
      send('pointerup', 1, 600 - 25 * map.cellPx);
      send('pointerup');
    } else handlers.drag(world(37400), world(34900), true);
    expect(ends).toHaveLength(1);
    expect(x.queue).toHaveLength(0);
    const plan = finishDraft(x, opts, ends[0]!, removalTarget(x, shown));
    expect(plan).toEqual(shown);
    expect(x.rng.save()).toEqual(before);
    const queued = applyPlan(x, plan);
    expect(queued.queue).toHaveLength(1);
    const next = submit(queued);
    expect(next.error).toBeUndefined();
    expect(next.state.nextOrderId).toBeGreaterThan(x.state.nextOrderId);
    return { shown, queue: queued.queue, outgoing: outgoing(queued), state: JSON.stringify(next.state), rng: next.rng.save() };
  }
  const direct = run('canvas', false);
  expect(run('world', false)).toEqual(direct);
  expect(run('canvas', true)).toEqual(direct);
  expect(run('world', true)).toEqual(direct);
});

it('invalidates capture before release, ignores stale input, and preserves camera across hidden resize', () => {
  const h = { hover: vi.fn(), click: vi.fn(), drag: vi.fn(), cancel: vi.fn() };
  const { map, send, canvas, windowEvents } = canvasInput(newSession(slice), h);
  const zoom = map.cellPx;
  send('pointerdown');
  send('pointerdown', 2);
  send('pointermove', 2, 400);
  send('pointerup', 2);
  send('pointercancel', 2);
  expect(map.isDragging()).toBe(true);
  map.setActive(false);
  expect(map.isDragging()).toBe(false);
  send('pointerdown');
  send('wheel');
  vi.stubGlobal('innerWidth', 1400);
  vi.stubGlobal('devicePixelRatio', 1);
  windowEvents.dispatchEvent(new Event('resize'));
  map.setActive(true);
  send('pointermove', 1, 400);
  send('pointerup');
  send('pointercancel');
  expect(map.cellPx).toBe(zoom);
  expect(h.hover).not.toHaveBeenCalled();
  expect(h.click).not.toHaveBeenCalled();
  expect(h.drag).toHaveBeenCalledTimes(1);
  expect(h.cancel).not.toHaveBeenCalled();
  send('pointerdown', 1, 700);
  expect(h.drag.mock.calls[1]).toEqual(h.drag.mock.calls[0]);
  send('lostpointercapture'); // old loss while the new capture is held
  expect(map.isDragging()).toBe(true);
  send('pointercancel');
  send('pointerup');
  expect(h.cancel).toHaveBeenCalledTimes(1);
  send('pointerdown');
  canvas.releasePointerCapture(1);
  expect(h.cancel).toHaveBeenCalledTimes(2);
  expect(map.isDragging()).toBe(false);
  expect(h.drag).toHaveBeenCalledTimes(3);
});

it('revalidates options, queue, removal identity and fresh access warnings at Finish', () => {
  const x = newSession(slice);
  x.state.events.unlocked.push(...slice.tick.gates!.filter(g =>
    ['structure.power_station', 'works.priority'].includes(g.gate)).map(g => g.requires));
  const pushed = finishDraft(x, { ...opts, pace: 'push' }, suspendDraft(road), null);
  expect(pushed).toMatchObject({ kind: 'actions', actions: [{ pace: 'push' }] });
  const west = applyPlan(x, preview(x, opts, road));
  const roads = applyPlan(west, planGesture(west, opts, { tool: 'road', from: [354, 378], to: [354, 365] }));
  const erase = suspendDraft(createDraft('erase', [354, 371], [354, 371]));
  const target = removalTarget(roads, preview(roads, opts, erase));
  expect(target?.index).toBe(1);
  const station = suspendDraft(createDraft('station', [353, 370], [353, 370]));
  expect(preview(x, opts, station)).toMatchObject({ preview: { placements: [{ source: 'missing' }] } });
  const attached = finishDraft(roads, opts, station, null);
  expect(attached).toMatchObject({ preview: { placements: [{ source: 'queued' }] } });
  const queued = applyPlan(roads, attached);
  const plan = finishDraft(queued, opts, erase, target);
  if (plan.kind !== 'dequeue' || !plan.impact) throw new Error('Missing removal impact');
  expect(removalWarning(queued, plan.impact, 'en')).toContain('353,370');
  expect(queued.queue).toHaveLength(3);
  for (const queue of [west.queue, structuredClone(roads.queue), roads.queue.slice(1)]) {
    const stale = finishDraft({ ...roads, queue }, opts, erase, target);
    expect(stale.kind).toBe('refused');
    expect(applyPlan({ ...roads, queue }, stale).queue).toBe(queue);
  }
  expect(finishDraft(roads, opts, erase, null).kind).toBe('refused');
});
