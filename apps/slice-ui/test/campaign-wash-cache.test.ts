import { expect, it } from 'vitest';
import type { Slice } from '@sz/sim-core';
import type { Scene } from '../src/map.js';
import { boardWash, copyWashCell, rememberWash } from '../src/campaign-ground.js';

function raster(width: number, height: number) {
  return { width, height, data: new Uint8ClampedArray(4 * width * height) } as ImageData;
}

it('copies the matching world cell across shifted boards with different strides', () => {
  const image = raster(60, 40), next = raster(40, 60);
  const old = { image, left: 150, top: 250 };
  for (let i = 0; i < image.data.length; i++) image.data[i] = i % 251;
  expect(copyWashCell(old, next, 250, 150, 350, 250)).toBe(true);
  for (let row = 0; row < 20; row++) {
    const src = 4 * (row * 60 + 40), dst = 4 * ((row + 20) * 40 + 20);
    expect(next.data.slice(dst, dst + 80)).toEqual(image.data.slice(src, src + 80));
  }
  expect(next.data.slice(0, 40 * 20 * 4).some(Boolean)).toBe(false);
  expect(copyWashCell(old, next, 250, 150, 350, 150)).toBe(false);
  expect(copyWashCell(old, next, 250, 150, 351, 250)).toBe(false);
});

it('retains only the last wash of a matching snapshot and content slice', () => {
  const scene = { state: {} } as Scene, slice = {} as Slice;
  const entry = { left: 0, top: 0, image: raster(20, 20) };
  rememberWash(scene, slice, entry);
  expect(boardWash(scene, slice)).toBe(entry);
  expect(boardWash(scene, {} as Slice)).toBeUndefined();
  expect(boardWash({ state: {} } as Scene, slice)).toBeUndefined();
});
