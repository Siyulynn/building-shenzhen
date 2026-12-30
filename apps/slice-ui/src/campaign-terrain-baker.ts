import { boardWash } from './campaign-ground.js';
import type { Slice } from '@sz/sim-core';
import type { Scene } from './map.js';
import type { XY } from './tools.js';
import type { BakeRequest, BakedBoard, BoardLayout } from './campaign-terrain.worker.js';

/** One in-flight bake per view. A newer target waits for the worker without
 * queuing intermediate cameras. Only its own layout and pixels can be paired. */
export class TerrainBaker {
  private worker?: Worker;
  private sent?: Scene['state'];
  private generation = 0;
  private busy?: number;
  private waiting = false;
  private early?: BoardLayout;
  private result?: BakedBoard;
  private disabled = typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined';

  constructor(private slice: Slice, private request: () => void) {}

  /** Start loading modules alongside the first frame. Send the snapshot only
   * after the first paint, when its exact wash samples are available. */
  load() {
    if (this.disabled || this.worker) return;
    try {
      const worker = this.worker = new Worker(new URL('./campaign-terrain.worker.ts', import.meta.url), { type: 'module' });
      worker.onmessage = ({ data }: MessageEvent<BoardLayout | BakedBoard>) => {
        if (data.id !== this.busy) return;
        if ('city' in data) {
          if (data.id !== this.generation) return;
          this.early = data;
        } else {
          // Even a cancelled bake releases the slot for the newest waiting target.
          this.busy = undefined;
          if (data.id === this.generation) this.result = data;
        }
        if (this.waiting) { this.waiting = false; this.request(); }
      };
      worker.onerror = error => this.fallback(error);
      worker.onmessageerror = error => this.fallback(error);
    } catch (error) { this.fallback(error); }
  }

  warm(scene: Scene) {
    this.load();
    if (!this.worker || this.sent || this.busy !== undefined) return;
    try {
      this.worker.postMessage({ slice: this.slice, scene, wash: boardWash(scene, this.slice) });
      this.sent = scene.state;
    } catch (error) { this.fallback(error); }
  }

  *bake(scene: Scene, centre: XY, roles: boolean): Generator<'waiting', BoardLayout | undefined> {
    this.warm(scene);
    this.cancel();
    const id = this.generation;
    while (this.busy !== undefined && id === this.generation) { this.waiting = true; yield 'waiting'; }
    if (!this.worker || id !== this.generation) return;
    const job: BakeRequest = { id, centre, roles, refit: new URLSearchParams(location.search).get('refit') !== 'off' };
    if (this.sent !== scene.state) job.scene = scene;
    try { this.worker.postMessage(job); }
    catch (error) { this.fallback(error); return; }
    this.sent = scene.state;
    this.busy = id;
    while (id === this.generation && !this.early) { this.waiting = true; yield 'waiting'; }
    if (id !== this.generation) return;
    const ready = this.early;
    this.early = undefined;
    return ready;
  }

  *pixels(): Generator<'waiting', BakedBoard | undefined> {
    const id = this.generation;
    while (id === this.generation && this.busy === id) { this.waiting = true; yield 'waiting'; }
    if (id !== this.generation) return;
    const ready = this.result;
    this.result = undefined;
    return ready;
  }

  cancel() {
    this.generation++;
    this.waiting = false;
    this.early = this.result = undefined;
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
    this.worker = this.sent = this.busy = undefined;
  }
}
