import { expect, it } from 'vitest';
import { PILOT, loadPilot } from '@sz/sim-core';
import type { Pair } from '@sz/spatial';
import { loadSlice } from '../src/load.js';
import { PilotController } from '../src/pilot/controller.js';

const slice = loadSlice();

function mouse(c: PilotController) {
  const frame = Symbol();
  return (point: Pair, time: number, x = 100, camera = frame) =>
    c.dispatch({ kind: 'click', point, pointer: { time, pixel: [x, 50], frame: camera } });
}

it('confirms a new endpoint at the explicit price, without an extra leg or order', () => {
  const c = new PilotController(slice), click = mouse(c);
  click(PILOT.gateway, 0, 20);
  click(PILOT.roadEnd, 100);
  expect(c.snapshot().preview).toMatchObject({ ok: true, cost: 120000 });
  click(PILOT.roadEnd, 200);
  const explicit = street();
  explicit.dispatch({ kind: 'commit' });
  expect(c.snapshot()).toEqual(explicit.snapshot());
  expect(c.snapshot().view.queue).toMatchObject([{ budget: 120000 }]);
});

it('requires a quick pair at one pixel in one framing, even on a fixed marker', () => {
  const c = street(), click = mouse(c);
  click(PILOT.roadEnd, 0);
  click(PILOT.roadEnd, 900);
  click(PILOT.roadEnd, 950, 101);
  const zoomed = Symbol();
  click(PILOT.roadEnd, 1000, 101, zoomed);
  expect(c.snapshot()).toMatchObject({ points: [PILOT.gateway, PILOT.roadEnd], view: { queue: [] } });
  click(PILOT.roadEnd, 1100, 101, zoomed);
  expect(c.snapshot()).toMatchObject({ tool: 'inspect', points: [], view: { queue: [{ budget: 120000 }] } });
});

it('keeps blocked drafts editable and reuses the original axis snap on retry', () => {
  const c = new PilotController(slice), click = mouse(c);
  click(PILOT.gateway, 0);
  click(PILOT.gateway, 50);
  expect(c.snapshot()).toMatchObject({ points: [PILOT.gateway], view: { queue: [] }, refusal: 'too_short' });
  click([0, 0], 100);
  click([0, 0], 150);
  expect(c.snapshot()).toMatchObject({ points: [PILOT.gateway, [0, 0]], view: { queue: [] }, preview: { ok: false } });
  c.dispatch({ kind: 'undo' });
  click([39005, 37200], 200);
  click([39005, 37200], 250);
  expect(c.snapshot().view.edges).toMatchObject([{ a: PILOT.gateway, b: [39000, 37200] }]);
});

function street() {
  const controller = new PilotController(slice);
  controller.dispatch({ kind: 'click', point: [39003.2, 37502] });
  controller.dispatch({ kind: 'click', point: [39005, 37103] });
  expect(controller.snapshot()).toMatchObject({
    points: [PILOT.gateway, PILOT.roadEnd], canCommit: true, preview: { ok: true, length: 400 },
  });
  return controller;
}

it('keeps fixed vertices through hover, leave and undo, and never commits the cursor', () => {
  const c = new PilotController(slice);
  c.dispatch({ kind: 'move', point: [39007, 37500] });
  expect(c.snapshot()).toMatchObject({ guide: 'node', points: [], canCommit: false });
  c.dispatch({ kind: 'click', point: PILOT.gateway });
  c.dispatch({ kind: 'move', point: [38994, 37200.5] });
  expect(c.snapshot()).toMatchObject({
    guide: 'axis', points: [PILOT.gateway], preview: { points: [PILOT.gateway, [39000, 37201]] },
  });
  c.dispatch({ kind: 'commit' });
  expect(c.snapshot().view.queue).toHaveLength(0);
  c.dispatch({ kind: 'click', point: PILOT.roadEnd });
  c.dispatch({ kind: 'move', point: [39100, 37105] });
  expect(c.snapshot().preview).toMatchObject({ points: [PILOT.gateway, PILOT.roadEnd, [39100, 37100]] });
  c.dispatch({ kind: 'leave' });
  expect(c.snapshot().preview).toMatchObject({ length: 400 });
  c.dispatch({ kind: 'undo' });
  expect(c.snapshot().points).toEqual([PILOT.gateway]);
  c.dispatch({ kind: 'click', point: PILOT.roadEnd });
  c.dispatch({ kind: 'move', point: [39100, 37105] });
  c.dispatch({ kind: 'commit' });
  expect(c.snapshot().view.edges).toMatchObject([{ a: PILOT.gateway, b: PILOT.roadEnd }]);
  expect(c.snapshot().points).toEqual([]);
});

it('pins the cursor side, rotates in place, and only attaches close to the road', () => {
  const c = street();
  c.dispatch({ kind: 'commit' });
  const road = c.snapshot().selected!;
  c.dispatch({ kind: 'tool', tool: 'station' });
  c.dispatch({ kind: 'click', point: [39030, 37200.2] });
  c.dispatch({ kind: 'rotate' }); // a west-side fit must not pull the draft through the road
  expect(c.snapshot()).toMatchObject({ guide: 'rotate', pinned: true, canCommit: false });
  c.dispatch({ kind: 'move', point: [38974, 37300] });
  c.dispatch({ kind: 'rotate' });
  c.dispatch({ kind: 'rotate' });
  c.dispatch({ kind: 'leave' });
  expect(c.snapshot()).toMatchObject({
    guide: 'attached', canCommit: true, rotation: 3,
    preview: { anchor: PILOT.stationAnchor, entrance: [39006, 37200], dependency: road },
  });
  c.dispatch({ kind: 'click', point: [39200, 37200] });
  expect(c.snapshot()).toMatchObject({ guide: 'nearer', canCommit: false, preview: { anchor: [39200, 37200] } });
  c.dispatch({ kind: 'undo' });
  c.dispatch({ kind: 'move', point: PILOT.stationAnchor });
  expect(c.snapshot()).toMatchObject({ preview: { ok: true }, pinned: false, canCommit: false });
  c.dispatch({ kind: 'commit' });
  expect(c.snapshot().view.stations).toHaveLength(0);
});

function pausedStreetWithStation() {
  const c = street();
  c.dispatch({ kind: 'commit' });
  const road = c.snapshot().selected!;
  c.dispatch({ kind: 'control', command: { kind: 'pause', orderId: road } });
  c.dispatch({ kind: 'tool', tool: 'station' });
  c.dispatch({ kind: 'click', point: PILOT.stationAnchor });
  for (let i = 0; i < PILOT.stationRotation; i++) c.dispatch({ kind: 'rotate' });
  c.dispatch({ kind: 'commit' });
  const station = c.snapshot().selected!;
  return { c, road, station };
}

it('shares queue and map selection, reports refusals and resumes a stalled dependency', () => {
  const { c, road, station } = pausedStreetWithStation();
  expect(c.location(station)).toEqual(PILOT.stationAnchor);
  c.dispatch({ kind: 'control', command: { kind: 'cancel', orderId: road } });
  expect(c.snapshot().refusal).toBe('has_dependents');
  c.dispatch({ kind: 'advance', months: 1 });
  expect(c.snapshot().view.queue.find(o => o.id === station)?.unitsDone).toBe(0);
  c.dispatch({ kind: 'tool', tool: 'inspect' });
  c.dispatch({ kind: 'click', point: c.location(road)! });
  expect(c.snapshot().selected).toBe(road);
  c.dispatch({ kind: 'click', point: [39040, 37220] });
  expect(c.snapshot().selected).toBe(station);
  c.dispatch({ kind: 'select', orderId: road });
  expect(c.snapshot().selected).toBe(road);
  c.dispatch({ kind: 'control', command: { kind: 'resume', orderId: road } });
  c.dispatch({ kind: 'advance', months: 60 });
  expect(c.snapshot().view.power.deliveredKw).toBe(PILOT.demandKw);
});

it('resumes month 8 without the draft and delivers after 23 working months without rebilling', () => {
  const { c, road, station } = pausedStreetWithStation();
  c.dispatch({ kind: 'advance', months: 3 });
  c.dispatch({ kind: 'control', command: { kind: 'resume', orderId: road } });
  c.dispatch({ kind: 'advance', months: 3 });
  c.dispatch({ kind: 'control', command: { kind: 'gateway', online: false } });
  c.dispatch({ kind: 'advance', months: 2 });
  const stalled = c.snapshot().view;
  expect(stalled).toMatchObject({ month: 8, general: 2817500 });
  expect(stalled.queue.find(o => o.id === station)).toMatchObject({ waiting: 'access', unitsDone: 30, spent: 62500 });

  const committed = c.save();
  c.dispatch({ kind: 'tool', tool: 'station' });
  c.dispatch({ kind: 'click', point: PILOT.stationAnchor });
  c.dispatch({ kind: 'commit' }); // occupied footprint
  const text = c.save();
  expect(text).toBe(committed);
  expect(c.snapshot()).toMatchObject({ pinned: true, selected: station, rotation: PILOT.stationRotation });
  expect(c.snapshot().refusal).toBeDefined();

  const resumed = new PilotController(slice, loadPilot(slice, text));
  expect(resumed.snapshot()).toEqual({ ...new PilotController(slice).snapshot(), view: stalled });
  resumed.dispatch({ kind: 'control', command: { kind: 'gateway', online: true } });
  resumed.dispatch({ kind: 'advance', months: 22 });
  expect(resumed.snapshot().view.power.deliveredKw).toBe(0);
  resumed.dispatch({ kind: 'advance', months: 1 });
  const done = resumed.snapshot().view;
  expect(done).toMatchObject({ month: 31, general: 1380000, power: { deliveredKw: 1200 } });
  expect(done.queue.find(o => o.id === road)?.spent).toBe(120000);
  expect(done.queue.find(o => o.id === station)?.spent).toBe(1500000);
});
