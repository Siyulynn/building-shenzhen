import { expect, it } from 'vitest';
import { PILOT } from '@sz/sim-core';
import { loadSlice } from '../src/load.js';
import { PilotController } from '../src/pilot/controller.js';

const slice = loadSlice();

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

it('shares queue and map selection, reports refusals and resumes a stalled dependency', () => {
  const c = street();
  c.dispatch({ kind: 'commit' });
  const road = c.snapshot().selected!;
  c.dispatch({ kind: 'control', command: { kind: 'pause', orderId: road } });
  c.dispatch({ kind: 'tool', tool: 'station' });
  c.dispatch({ kind: 'click', point: PILOT.stationAnchor });
  for (let i = 0; i < PILOT.stationRotation; i++) c.dispatch({ kind: 'rotate' });
  c.dispatch({ kind: 'commit' });
  const station = c.snapshot().selected!;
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
