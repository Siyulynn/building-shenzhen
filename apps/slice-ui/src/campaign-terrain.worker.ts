import type { Slice } from '@sz/sim-core';
import type { Scene } from './map.js';
import type { XY } from './tools.js';
import { deriveLiveCity, type LiveCity } from './live-city.js';
import { frontageLayout } from './campaign-aprons.js';
import { bakeBoard } from './campaign-ground.js';
import type { SurfaceGrid } from './campaign-surfaces.js';

export interface BakeRequest { scene?: Scene; centre: XY; roles: boolean; refit: boolean }
export interface BakedBoard { city: LiveCity; layout: ReturnType<typeof frontageLayout>; pixels: ImageData; grid?: SurfaceGrid }

let slice: Slice, scene: Scene;
self.onmessage = ({ data }: MessageEvent<BakeRequest | { slice: Slice }>) => {
  if ('slice' in data) { slice = data.slice; return; }
  if (data.scene) scene = data.scene;
  const city = deriveLiveCity(scene, slice, data.centre, undefined, data.refit);
  const { canvas, grid } = bakeBoard(scene, slice, city, data.roles);
  const pixels = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height);
  const result: BakedBoard = { city, layout: frontageLayout(scene, slice, city), pixels, grid };
  self.postMessage(result, { transfer: [pixels.data.buffer, ...(grid ? [grid.data.buffer] : [])] });
};
