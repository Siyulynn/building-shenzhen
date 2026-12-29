import { afterEach, expect, it, vi } from 'vitest';
import type { Slice } from '@sz/sim-core';
import type { Scene } from '../src/map.js';
import { TerrainBaker } from '../src/campaign-terrain-baker.js';

const scene = { state: {} } as Scene;
function setup() {
  const request = vi.fn();
  const worker = {
    postMessage: vi.fn(), terminate: vi.fn(),
    onmessage: (_: { data: unknown }) => {}, onerror: (_: Error) => {},
  };
  vi.stubGlobal('Worker', class { constructor() { return worker; } });
  vi.stubGlobal('OffscreenCanvas', class {});
  vi.stubGlobal('location', { search: '?refit=off' });
  const baker = new TerrainBaker({} as Slice, request);
  return { baker, worker, request };
}
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it('warms one scene and starts the model before the worker finishes its matching pixels', () => {
  const { baker, worker, request } = setup();
  baker.warm(scene);
  baker.warm(scene);
  const first = baker.bake(scene, [1, 2], false);
  expect(first.next().value).toBe('waiting');
  expect(worker.postMessage).toHaveBeenCalledTimes(2);
  expect(worker.postMessage.mock.calls[0]?.[0].scene).toBe(scene);
  const job = worker.postMessage.mock.calls[1]?.[0];
  expect(job.scene).toBeUndefined();
  const layout = { id: job.id, city: {}, layout: {} };
  worker.onmessage({ data: layout });
  expect(request).toHaveBeenCalledTimes(1);
  expect(first.next()).toEqual({ done: true, value: layout });
  const pixels = baker.pixels();
  expect(pixels.next().value).toBe('waiting');
  const data = { id: job.id, pixels: {} };
  worker.onmessage({ data });
  expect(request).toHaveBeenCalledTimes(2);
  expect(pixels.next()).toEqual({ done: true, value: data });
});

it('coalesces cancelled terrain requests and publishes only the latest matching board', () => {
  const { baker, worker, request } = setup();
  const first = baker.bake(scene, [1, 2], false);
  expect(first.next().value).toBe('waiting');
  const oldId = worker.postMessage.mock.calls.at(-1)?.[0].id;
  baker.cancel();
  const next = baker.bake(scene, [3, 4], true);
  expect(next.next().value).toBe('waiting');
  expect(worker.postMessage).toHaveBeenCalledTimes(2);
  worker.onmessage({ data: { id: oldId, city: 'stale' } });
  expect(request).not.toHaveBeenCalled();
  worker.onmessage({ data: { id: oldId, pixels: 'stale' } });
  expect(request).toHaveBeenCalledTimes(1);
  expect(next.next().value).toBe('waiting');
  const id = worker.postMessage.mock.calls.at(-1)?.[0].id;
  expect(worker.postMessage).toHaveBeenLastCalledWith({ id, centre: [3, 4], roles: true, refit: false });
  worker.onmessage({ data: { id: oldId, pixels: 'late' } });
  expect(first.next().done).toBe(true);
  expect(request).toHaveBeenCalledTimes(1);
  const layout = { id, city: 'fresh' }, pixels = { id, pixels: 'fresh', grid: {} };
  worker.onmessage({ data: layout });
  worker.onmessage({ data: pixels }); // pixels beat the next animation frame
  expect(next.next()).toEqual({ done: true, value: layout });
  expect(baker.pixels().next()).toEqual({ done: true, value: pixels });
  const changed = { state: {} } as Scene;
  baker.bake(changed, [3, 4], false).next();
  expect(worker.postMessage.mock.calls.at(-1)?.[0].scene).toBe(changed);
  baker.cancel();
  worker.onmessage({ data: { id: worker.postMessage.mock.calls.at(-1)?.[0].id, pixels: 'abandoned' } });
  expect(request).toHaveBeenCalledTimes(2);
  baker.dispose();
  expect(worker.terminate).toHaveBeenCalledOnce();
});

it('resumes local terrain generation if the worker fails after the layout was delivered', () => {
  const { baker, worker, request } = setup();
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  const job = baker.bake(scene, [1, 2], false);
  job.next();
  worker.onmessage({ data: { id: worker.postMessage.mock.calls.at(-1)?.[0].id, city: {} } });
  expect(job.next().done).toBe(true);
  const pixels = baker.pixels();
  expect(pixels.next().value).toBe('waiting');
  worker.onerror(new Error('no pixels'));
  expect(request).toHaveBeenCalledTimes(2);
  expect(pixels.next()).toEqual({ done: true, value: undefined });
});

it('resumes on the staged fallback after worker failure without retrying each frame', () => {
  const { baker, worker, request } = setup();
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  const job = baker.bake(scene, [1, 2], false);
  expect(job.next().value).toBe('waiting');
  worker.onerror(new Error('no worker'));
  expect(request).toHaveBeenCalledOnce();
  expect(job.next()).toEqual({ done: true, value: undefined });
  expect(baker.bake(scene, [2, 3], false).next().done).toBe(true);
  expect(worker.terminate).toHaveBeenCalledOnce();
});
