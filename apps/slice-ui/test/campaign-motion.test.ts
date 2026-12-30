import { expect, it } from 'vitest';
import { SHENZHEN } from '@sz/spatial';
import { StreetClock } from '../src/campaign-crowd.js';
import { surface, lookAt } from '../src/campaign-relief.js';
import { CampaignCamera, cameraPhase, CameraPan } from '../src/campaign-three.js';

it('holds the same hillside under the pointer and flushes the last position before paint or release', () => {
  const view = new CampaignCamera([440, 335], surface, lookAt);
  view.resize(1280, 720);
  const original = view.camera.position.clone();
  const drag = new CameraPan(view, [640, 360]);
  drag.move([800, 390]);
  drag.move([710, 382]);
  expect(view.camera.position).toEqual(original);
  drag.flush(SHENZHEN);
  const direct = new CampaignCamera([440, 335], surface, lookAt);
  direct.resize(1280, 720);
  direct.pan([640, 360], [710, 382], SHENZHEN);
  expect(view.camera.position).toEqual(direct.camera.position);
  expect(view.camera.position.distanceTo(original)).toBeGreaterThan(10);
  drag.move([640, 360]);
  drag.flush(SHENZHEN);
  expect(view.camera.position.distanceTo(original)).toBeLessThan(.1);
  expect(drag.moved).toBe(true); // a return to the origin cannot trigger a click
});

it('keeps click jitter stationary and reverses immediately at the map edge', () => {
  const view = new CampaignCamera([0, 0]);
  view.resize(1280, 720);
  const original = view.camera.position.clone();
  const drag = new CameraPan(view, [640, 360]);
  drag.move([643, 360]);
  drag.flush(SHENZHEN);
  expect(drag.moved).toBe(false);
  expect(view.camera.position).toEqual(original);
  drag.move([1200, 360]);
  drag.flush(SHENZHEN);
  const edge = view.camera.position.clone();
  drag.move([1180, 360]);
  drag.flush(SHENZHEN);
  expect(view.camera.position.distanceTo(edge)).toBeGreaterThan(10);
});

it('excludes navigation gaps from street time without reviving a slow computer', () => {
  const clock = new StreetClock();
  clock.step(0);
  clock.suspend();
  clock.step(800);
  expect(clock.seconds).toBe(0);
  for (let i = 1; i <= 20; i++) clock.step(800 + 200 * i);
  expect(clock.still).toBe(true);
  clock.suspend();
  expect(clock.still).toBe(true);
});

it('fills in a drag that rests, and never rebuilds in one go for a change of ink', () => {
  const at = { current: true, exact: false, quiet: false, settling: false };
  const moved = { moved: true }, pressed = { moved: false };
  expect(cameraPhase(at)).toBe('exact'); // a still camera
  expect(cameraPhase({ ...at, pan: moved })).toBe('preview');
  expect(cameraPhase({ ...at, quiet: true })).toBe('preview');
  // The button is still down, but the hand has stopped.
  expect(cameraPhase({ ...at, settling: true, pan: moved })).toBe('settle');
  expect(cameraPhase({ ...at, settling: true })).toBe('settle');
  expect(cameraPhase({ ...at, settling: true, pan: pressed })).toBe('hold');
  // Another month or a change of light cannot reuse the staged city.
  for (const s of [{ current: false }, { exact: true }]) {
    expect(cameraPhase({ ...at, settling: true, ...s })).toBe('exact');
    expect(cameraPhase({ ...at, quiet: true, ...s })).toBe('exact');
  }
});
