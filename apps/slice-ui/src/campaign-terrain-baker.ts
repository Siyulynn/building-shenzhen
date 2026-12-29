import type { Slice } from '@sz/sim-core';
import type { Scene } from './map.js';
import type { XY } from './tools.js';
import type { BakeRequest, BakedBoard } from './campaign-terrain.worker.js';

/** One in-flight bake per view. Only the latest camera can consume its reply.
 * A newer request waits for the worker without queuing intermediate positions. */
export class TerrainBaker {
  private worker?: Worker;
  private sent?: Scene['state'];
  private busy = false;
  private waiting = false;
  private result?: BakedBoard;
  private disabled = typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined';

  constructor(private slice: Slice, private request: () => void) {}

  warm() {
    if (this.disabled || this.worker) return;
    try {
      const worker = this.worker = new Worker(new URL('./campaign-terrain.worker.ts', import.meta.url), { type: 'module' });
      worker.onmessage = ({ data }: MessageEvent<BakedBoard>) => {
        this.busy = false;
        if (this.waiting) { this.result = data; this.request(); }
      };
      worker.onerror = error => this.fallback(error);
      worker.onmessageerror = error => this.fallback(error);
      worker.postMessage({ slice: this.slice });
    } catch (error) { this.fallback(error); }
  }

  *bake(scene: Scene, centre: XY, roles: boolean): Generator<'waiting', BakedBoard | undefined> {
    this.warm();
    while (this.busy) { this.waiting = true; yield 'waiting'; }
    if (!this.worker) return;
    const job: BakeRequest = { centre, roles, refit: new URLSearchParams(location.search).get('refit') !== 'off' };
    if (this.sent !== scene.state) job.scene = scene;
    try { this.worker.postMessage(job); }
    catch (error) { this.fallback(error); return; }
    this.sent = scene.state;
    this.result = undefined;
    this.busy = this.waiting = true;
    while (this.busy) yield 'waiting';
    const ready = this.result;
    this.cancel();
    return ready;
  }

  cancel() {
    this.waiting = false;
    this.result = undefined;
  }

  private fallback(error: unknown) {
    console.warn('Using staged terrain bake', error);
    const resume = this.waiting;
    this.dispose();
    if (resume) this.request();
  }

  dispose() {
    this.cancel();
    this.worker?.terminate();
    this.disabled = true;
    this.worker = this.sent = undefined;
    this.busy = false;
  }
}
