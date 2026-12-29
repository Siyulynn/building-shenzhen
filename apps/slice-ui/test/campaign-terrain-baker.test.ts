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

it('coalesces cancelled terrain requests and publishes only the latest matching board', () => {
  const { baker, worker, request } = setup();
  const first = baker.bake(scene, [1, 2], false);
  expect(first.next().value).toBe('waiting');
  baker.cancel();
  const next = baker.bake(scene, [3, 4], true);
  expect(next.next().value).toBe('waiting');
  expect(worker.postMessage).toHaveBeenCalledTimes(2); // slice and first target
  worker.onmessage({ data: 'stale' });
  expect(request).toHaveBeenCalledTimes(1);
  expect(next.next().value).toBe('waiting');
  expect(worker.postMessage).toHaveBeenLastCalledWith({ centre: [3, 4], roles: true, refit: false });
  worker.onmessage({ data: 'fresh' });
  expect(next.next()).toEqual({ done: true, value: 'fresh' });
  const changed = { state: {} } as Scene;
  baker.bake(changed, [3, 4], true).next();
  expect(worker.postMessage.mock.calls.at(-1)?.[0].scene).toBe(changed);
  baker.cancel();
  worker.onmessage({ data: 'abandoned' });
  expect(request).toHaveBeenCalledTimes(2);
  baker.dispose();
  expect(worker.terminate).toHaveBeenCalledOnce();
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
