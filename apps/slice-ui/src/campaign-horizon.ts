import * as T from 'three';
import { landCoverAt, type Slice } from '@sz/sim-core';
import { SHENZHEN } from '@sz/spatial';
import type { XY } from './tools.js';
import { noise } from './campaign-ground.js';
import { LIVE_RADIUS } from './live-city.js';
import { seaOrLake, steepness, surface } from './campaign-relief.js';

const size = SHENZHEN.cell_m, reach = 36;       // cells from the centre to the far edge
const plain = new T.Color('#a3ab86'), slope = new T.Color('#64854f'), water = new T.Color('#4a7f90');
const farm = new T.Color('#a3b066'), crop = new T.Color('#c4b372'), wood = new T.Color('#527046');

/** Ground with no land-cover record: scrub that darkens on the slopes, or open water. */
export function wild(x: number, z: number) {
  return '#' + tone(x, z, new T.Color()).getHexString();
}

function tone(x: number, z: number, out: T.Color) {
  if (seaOrLake(Math.round(x / size), Math.round(z / size))) return out.copy(water);
  return out.copy(plain).lerp(slope, T.MathUtils.smoothstep(steepness(x, z), .06, .34));
}

/** Distant land around the detailed board: one coarse mesh, no pick, no houses, no ink. */
export class Horizon {
  readonly mesh = new T.Mesh(new T.BufferGeometry(), new T.MeshLambertMaterial({ vertexColors: true }));
  /** Conservative terrain elevation span [yMin, yMax] over the surrounding ring and board. */
  yRange: readonly [number, number] = [0, 0];
  constructor(private slice: Slice) { this.mesh.frustumCulled = false; }

  surround([cx, cz]: XY) {
    const cover = this.slice.tick.landcover, { width, height } = SHENZHEN;
    const n = 2 * reach + 2, positions: number[] = [], colors: number[] = [], index: number[] = [];
    const color = new T.Color();
    let yMin = Infinity, yMax = -Infinity;
    // Vertices sit on cell corners, so the hole matches the board's edge exactly.
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const col = cx - reach + i, row = cz - reach + j, x = (col - .5) * size, z = (row - .5) * size;
      const buried = Math.max(Math.abs(col - .5 - cx), Math.abs(row - .5 - cz)) < LIVE_RADIUS;
      const y = surface(x, z);
      if (y < yMin) yMin = y;
      if (y > yMax) yMax = y;
      positions.push(x, y - (buried ? 6 : 0), z);
      const kind = cover && col >= 0 && row >= 0 && col < width && row < height ? landCoverAt(cover, row * width + col) : undefined;
      if (kind === 'water') color.copy(water);
      else if (kind) color.copy(farm).lerp(crop, noise(col, row) ** 3).lerp(wood, kind === 'hill' ? .9 : kind === 'upland' ? .35 : 0);
      else tone(x, z, color);
      if (kind !== 'water') color.multiplyScalar(.9 + .16 * noise(row, col));
      colors.push(color.r, color.g, color.b);
    }
    this.yRange = Number.isFinite(yMin) ? [yMin - 12, yMax + 12] : [0, 0];
    for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) {
      // Keep one buried ring under the board's edge to close hairline gaps.
      if (Math.max(Math.abs(i - reach), Math.abs(j - reach)) < LIVE_RADIUS) continue;
      const a = j * n + i;
      index.push(a, a + n, a + 1, a + 1, a + n, a + n + 1);
    }
    this.mesh.geometry.dispose();
    const g = this.mesh.geometry = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
    g.setIndex(index);
    g.computeVertexNormals();
  }

  dispose() {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
}
