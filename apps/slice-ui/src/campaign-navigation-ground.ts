import { landCoverAt, type Slice } from '@sz/sim-core';
import { SHENZHEN } from '@sz/spatial';
import { noise, surfacesOf } from './campaign-ground.js';
import { wildRgb } from './campaign-horizon.js';
import { river } from './campaign-river.js';
import { landNow } from './land-now.js';
import type { Scene } from './map.js';

/** Motion backdrop only. Each bake owns its canvases so an interrupted one can be dropped. */
export function* paintNavigationGround(
  scene: Scene, slice: Slice, left: number, top: number, width: number,
): Generator<void, HTMLCanvasElement> {
  const cell = SHENZHEN.cell_m;
  const x0 = Math.floor(left / cell), z0 = Math.floor(top / cell);
  const n = Math.ceil(width / cell) + 2;
  const coarse = document.createElement('canvas');
  coarse.width = coarse.height = n;
  const brush = coarse.getContext('2d')!, image = brush.createImageData(n, n);
  const cover = landNow(scene.state, slice), { at } = surfacesOf(scene, slice);
  const { width: cols, height: rows } = scene.state.grid;
  yield;
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const x = x0 + i, z = z0 + j;
      const known = cover && x >= 0 && z >= 0 && x < cols && z < rows && landCoverAt(cover, z * cols + x);
      const [r, g, b, a = 255] = known ? at(x, z) : wildRgb(x * cell, z * cell);
      // Composite the live wash over a representative paddy colour instead of drawing plots.
      const p = a / 255, k = 4 * (j * n + i);
      image.data[k] = r * p + 172 * (1 - p);
      image.data[k + 1] = g * p + 178 * (1 - p);
      image.data[k + 2] = b * p + 101 * (1 - p);
      image.data[k + 3] = 255;
    }
    if ((j + 1) % 4 === 0) yield;
  }
  brush.putImageData(image, 0, 0);
  yield;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = Math.ceil(width / 20);
  const ctx = canvas.getContext('2d')!;
  ctx.scale(canvas.width / width, canvas.height / width);
  ctx.translate(-left, -top);
  ctx.drawImage(coarse, (x0 - .5) * cell, (z0 - .5) * cell, n * cell, n * cell);
  yield;
  // Only the water ribbon. No banks or decorative strokes across recorded water.
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#3d7888';
  const { lines } = river(noise);
  yield;
  let segments = 0;
  for (const line of lines) for (let i = 1; i < line.length; i++) {
    if (++segments % 128 === 0) yield;
    const a = line[i - 1]!, b = line[i]!;
    if (b.half < .5 || b.x < left - cell || b.z < top - cell || b.x > left + width + cell || b.z > top + width + cell) continue;
    ctx.lineWidth = 2 * b.half;
    ctx.beginPath();
    ctx.moveTo(a.x, a.z);
    ctx.lineTo(b.x, b.z);
    ctx.stroke();
  }
  return canvas;
}
