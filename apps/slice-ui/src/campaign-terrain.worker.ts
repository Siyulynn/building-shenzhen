import type { Slice } from '@sz/sim-core';
import type { Scene } from './map.js';
import type { XY } from './tools.js';
import { deriveLiveCity, type LiveCity } from './live-city.js';
import { frontageLayout } from './campaign-aprons.js';
import { bakeBoard, rememberWash, type WashSamples } from './campaign-ground.js';
import type { SurfaceGrid } from './campaign-surfaces.js';

export interface BakeRequest { id: number; scene?: Scene; centre: XY; roles: boolean; refit: boolean }
export interface BoardLayout { id: number; city: LiveCity; layout: ReturnType<typeof frontageLayout> }
export interface BakedBoard { id: number; pixels: ImageData; grid?: SurfaceGrid }

let slice: Slice, scene: Scene;
self.onmessage = ({ data }: MessageEvent<BakeRequest | { slice: Slice; scene?: Scene; wash?: WashSamples }>) => {
  if (data.scene) scene = data.scene;
  if ('slice' in data) {
    slice = data.slice;
    if (data.scene && data.wash) rememberWash(data.scene, slice, data.wash);
    return;
  }
  const city = deriveLiveCity(scene, slice, data.centre, undefined, data.refit);
  // Keep the plots and the layout's references to them in the same structured clone.
  // The view can start its model while this worker draws the matching ground.
  const early: BoardLayout = { id: data.id, city, layout: frontageLayout(scene, slice, city) };
  self.postMessage(early);
  const { canvas, grid } = bakeBoard(scene, slice, city, data.roles);
  const pixels = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height);
  const result: BakedBoard = { id: data.id, pixels, grid };
  self.postMessage(result, { transfer: [pixels.data.buffer, ...(grid ? [grid.data.buffer] : [])] });
};
