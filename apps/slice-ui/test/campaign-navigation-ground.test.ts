import { afterEach, expect, it, vi } from 'vitest';
import type { Slice } from '@sz/sim-core';
import type { Scene } from '../src/map.js';
import { NavigationBackdrop } from '../src/campaign-horizon.js';

vi.mock('../src/campaign-navigation-ground.js', () => ({
  *paintNavigationGround() {
    yield;
    return { width: 720, height: 720 };
  },
}));

const scene = { state: {} } as Scene;
const focus = [392, 378] as const;

function setup() {
  let id = 0, now = 0;
  const frames = new Map<number, FrameRequestCallback>();
  vi.stubGlobal('requestAnimationFrame', (fn: FrameRequestCallback) => { frames.set(++id, fn); return id; });
  vi.stubGlobal('cancelAnimationFrame', (key: number) => frames.delete(key));
  vi.spyOn(performance, 'now').mockImplementation(() => now += 3);
  function tick() {
    for (const [key, fn] of [...frames]) { frames.delete(key); fn(now); }
  }
  const ground = new NavigationBackdrop({ tick: {} } as Slice);
  const upload = vi.fn();
  return { ground, upload, frames, tick, finish() { for (let i = 0; i < 10 && frames.size; i++) tick(); expect(frames.size).toBe(0); } };
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it('publishes only complete ground and reuses one texture across nearby moves', () => {
  const { ground, upload, finish, tick, frames } = setup();
  ground.prepare(scene, focus, () => true, upload);
  tick();
  expect(ground.mesh.material.map).toBeNull();
  expect(upload).not.toHaveBeenCalled();
  finish();
  const { geometry, material } = ground.mesh;
  expect(material.map?.image).toMatchObject({ width: 720, height: 720 });
  expect(material.depthWrite).toBe(false);
  expect(ground.mesh.visible).toBe(false);
  expect(geometry.index!.count / 3).toBe(2592);
  expect(geometry.getAttribute('uv').count).toBe(37 * 37);
  const dispose = vi.spyOn(material.map!, 'dispose');
  ground.ensure(scene, [412, 358]);
  ground.prepare(scene, [412, 358], () => true, upload);
  expect(frames.size).toBe(0);
  expect(ground.mesh.geometry).toBe(geometry);
  expect(upload).toHaveBeenCalledTimes(1);
  // The 20-cell threshold schedules a fresh cache at rest. Motion can
  // keep using the old map until a screen corner actually escapes it.
  ground.ensure(scene, [413, 378], bounds => {
    expect(bounds.max.x - bounds.min.x).toBe(14400);
    return true;
  });
  expect(ground.mesh.material).toBe(material);
  ground.ensure(scene, [413, 378], () => false);
  expect(dispose).toHaveBeenCalledTimes(1);
  expect(ground.mesh.material.map).toBeNull();
  expect(ground.mesh.geometry.getAttribute('color')).toBeDefined();
  ground.dispose();
  expect(dispose).toHaveBeenCalledTimes(1);
});

it('drops interrupted work before upload and retires cached ground when state changes', () => {
  const { ground, upload, tick, finish, frames } = setup();
  let stationary = true;
  ground.prepare(scene, focus, () => stationary, upload);
  tick();
  stationary = false;
  finish();
  ground.ensure(scene, focus);
  expect(upload).not.toHaveBeenCalled();
  ground.prepare(scene, focus, () => true, upload);
  finish();
  const dispose = vi.spyOn(ground.mesh.material.map!, 'dispose');
  const changed = { state: {} } as Scene;
  ground.ensure(changed, focus);
  expect(dispose).toHaveBeenCalledTimes(1);
  expect(ground.mesh.material.map).toBeNull();
  ground.prepare(changed, focus, () => true, upload);
  tick();
  ground.dispose();
  expect(frames.size).toBe(0);
  expect(upload).toHaveBeenCalledTimes(1);
});

it('retains a working fallback if texture upload fails', () => {
  const { ground, finish } = setup();
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  const released = vi.fn();
  ground.prepare(scene, focus, () => true, mesh => {
    mesh.material.map!.addEventListener('dispose', released);
    throw Error('upload unavailable');
  });
  finish();
  expect(released).toHaveBeenCalledOnce();
  ground.ensure(scene, focus);
  expect(ground.mesh.geometry.getAttribute('color')).toBeDefined();
  ground.dispose();
});
