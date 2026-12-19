import * as T from 'three';
import { landCoverAt, type LandCoverClass, type Slice } from '@sz/sim-core';
import { cellCentrePlan, cellFromIndex, planToWorld, SHENZHEN, type Pair } from '@sz/spatial';
import type { LiveCity, LivePlot } from './live-city.js';
import type { Scene } from './map.js';

type Brush = CanvasRenderingContext2D;
const size = SHENZHEN.cell_m;

// Scenery is keyed in absolute coordinates, including parcels crossing the window edge.
export function noise(x: number, z: number) {
  let v = Math.imul(x, 374761393) + Math.imul(z, 668265263);
  v = Math.imul(v ^ v >>> 13, 1274126177);
  return ((v ^ v >>> 16) >>> 0) / 4294967296;
}

function stroke(ctx: Brush, color: string, width: number) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

// Shared corners keep the earthen bunds continuous through changes in crop and row direction.
export function corner(i: number, j: number): Pair {
  return [i * 56 + 18 * noise(i, j) + 34 * Math.sin(j * .34 + i * .15),
    j * 33 + 11 * noise(j, i) + 25 * Math.sin(i * .49 - j * .13)];
}

const harvest = ['#afba67', '#c9b874', '#d6c586', '#a7ae5a', '#b9bd72', '#bca46a'];
const green = ['#829c56', '#94af64', '#769655', '#a5b86c', '#779f7a', '#8eab72'];

function paddies(ctx: Brush, left: number, top: number, w: number, h: number) {
  ctx.fillStyle = '#717640';
  ctx.fillRect(left, top, w, h);
  for (let j = Math.floor(top / 33) - 3; j <= (top + h) / 33 + 2; j++) {
    for (let i = Math.floor(left / 56) - 3; i <= (left + w) / 56 + 2; i++) {
      const a = corner(i, j), b = corner(i + 1, j), c = corner(i + 1, j + 1), d = corner(i, j + 1);
      const block = noise(Math.floor(i / 3), Math.floor(j / 4));
      const seed = noise(i, -j), flooded = seed < .11;
      const palette = block + noise(-i, j) > 1 ? harvest : green;
      ctx.beginPath();
      for (const p of [a, b, c, d]) ctx.lineTo(...p);
      ctx.closePath();
      const tint = ctx.createLinearGradient(...a, ...c);
      tint.addColorStop(0, flooded ? '#91b39b' : palette[Math.floor(seed * palette.length)]!);
      tint.addColorStop(1, flooded ? '#648f81' : palette[Math.floor(noise(j, -i) * palette.length)]!);
      ctx.fillStyle = tint;
      ctx.fill();
      stroke(ctx, '#596334c9', 1.9);
      const [u, v] = block < .42 ? [d, b] : [b, d];
      const row = (t: number) => {
        ctx.moveTo(a[0] + (u[0] - a[0]) * t, a[1] + (u[1] - a[1]) * t);
        ctx.lineTo(v[0] + (c[0] - v[0]) * t, v[1] + (c[1] - v[1]) * t);
      };
      ctx.beginPath();
      const rows = Math.round(Math.hypot(u[0] - a[0], u[1] - a[1]) / (3 + seed));
      for (let n = 1; n < rows; n++) row(n / rows);
      stroke(ctx, flooded ? '#c4dd9c88' : '#fff1ae40', 1.25);
      ctx.beginPath();
      row(.04);
      if (seed > .64) row(.35 + .26 * noise(i, j));
      stroke(ctx, '#555c32aa', 2.4);
      stroke(ctx, '#d7c483', 1.1);
      if (j % 4 === 0 || i % 5 === 0) {
        ctx.beginPath();
        ctx.moveTo(...a);
        ctx.lineTo(...(j % 4 === 0 ? b : d));
        stroke(ctx, '#55633e', 4.4);
        stroke(ctx, '#82aa92', 2.4);
      }
    }
  }
}

// RGB, opacity over the fields, relative relief, wet. Values are paint, not elevations.
type Tone = readonly [number, number, number, number, number, number];
const tones: Record<LandCoverClass | 'unknown' | 'worked', Tone> = {
  unknown: [119, 133, 108, 255, 0, 0], hill: [72, 108, 68, 255, 1, 0],
  upland: [123, 142, 76, 201, .45, 0], lowland_farm: [154, 171, 93, 0, 0, 0],
  town: [165, 148, 108, 222, 0, 0], village: [137, 146, 85, 190, 0, 0],
  transport_yard: [149, 136, 112, 245, 0, 0], worked: [171, 152, 114, 221, 0, 0],
  water: [54, 119, 133, 255, 0, 1], pond: [85, 145, 121, 255, 0, 1],
  tidal_flat: [144, 158, 132, 255, 0, 1],
};

function smooth(t: number) {
  const v = Math.min(1, Math.max(0, t));
  return v * v * (3 - 2 * v);
}

// One coarse wash (5 m samples), upsampled by canvas. Read outside the board for
// slopes and shores so a recentered window never becomes a new coastline.
function wash(ctx: Brush, sc: Scene, slice: Slice, city: LiveCity, left: number, top: number, w: number, h: number) {
  const { width, height } = sc.state.grid, lc = slice.tick.landcover;
  const worked = new Set(sc.state.cellWorks.map(c => c.cell));
  const at = (x: number, z: number) => {
    if (!lc || x < 0 || z < 0 || x >= width || z >= height) return tones.unknown;
    const cell = z * width + x;
    return tones[worked.has(cell) ? 'worked' : landCoverAt(lc, cell) ?? 'unknown'];
  };
  const layer = document.createElement('canvas');
  layer.width = w / 5;
  layer.height = h / 5;
  const brush = layer.getContext('2d')!, image = brush.createImageData(layer.width, layer.height);
  const px = image.data;
  const glints = new Path2D();
  const rise = (i: number, j: number) => at(i + 1, j)[4] - at(i - 1, j)[4]
    + .65 * (at(i, j + 1)[4] - at(i, j - 1)[4]);
  for (const cell of city.cells) {
    const [i, j] = cellFromIndex(cell, sc.state.grid), a = at(i, j);
    for (const dx of [-1, 1]) for (const dz of [-1, 1]) {
      const b = at(i + dx, j), c = at(i, j + dz), d = at(i + dx, j + dz);
      const ra = rise(i, j), rb = rise(i + dx, j), rc = rise(i, j + dz), rd = rise(i + dx, j + dz);
      for (let v = 2.5; v < 50; v += 5) for (let u = 2.5; u < 50; u += 5) {
        const x = i * size + dx * u, z = j * size + dz * v;
        const k = 4 * (Math.floor((z - top) / 5) * layer.width + Math.floor((x - left) / 5));
        const ripple = Math.sin(.084 * x + .039 * z) + Math.cos(.061 * z - .032 * x);
        const grit = noise(x, z) - .5;
        const warp = (ripple * 5 + grit * 7) / 700;
        const s = .5 * smooth((u - 14 + warp * u * (50 - u)) / 36);
        const t = .5 * smooth((v - 14 - warp * v * (50 - v)) / 36);
        const mix = (n: 0 | 1 | 2 | 3 | 4 | 5) =>
          (a[n] + s * (b[n] - a[n])) * (1 - t) + (c[n] + s * (d[n] - c[n])) * t;
        const wet = mix(5);
        const slope = (ra + s * (rb - ra)) * (1 - t) + (rc + s * (rd - rc)) * t;
        const shade = grit * 13 + ripple * 4 + mix(4) * (slope * 29 + ripple * 5);
        px[k] = mix(0) + shade;
        px[k + 1] = mix(1) + shade;
        px[k + 2] = mix(2) + shade;
        px[k + 3] = mix(3);
        if (wet > .12 && wet < .87) {
          // Only retreat inside a wet cell. Shared wet edges have no bank.
          const edge = a[5] ? wet + .044 * ripple + .08 * grit : .4;
          const bank = edge < .5 ? 0x78854e : edge < .61 ? (a === tones.pond ? 0xc8b478 : 0xa5ac79)
            : edge < .69 ? 0x558477 : 0x80ac98;
          const alpha = smooth((wet - .12) / .28) * smooth((.87 - wet) / .17);
          for (let n = 0; n < 3; n++) {
            const color = (bank >> (16 - n * 8)) & 255;
            px[k + n] = px[k + n]! * (1 - alpha) + (color + shade) * alpha;
          }
          px[k + 3] = px[k + 3]! * (1 - alpha) + 255 * alpha;
        }
        if (wet > .83 && grit > .44) {
          glints.rect(x - 3, z, 4 + noise(z, x) * 9, 1.2);
        }
      }
    }
  }
  brush.putImageData(image, 0, 0);
  ctx.drawImage(layer, left, top, w, h);
  ctx.fillStyle = '#e8f6d747';
  ctx.fill(glints);
}

function yard(ctx: Brush, p: LivePlot) {
  const [x, z] = p.centre, u = p.width / 2, v = p.depth / 2;
  ctx.save();
  ctx.translate(x, z);
  ctx.rotate(p.yaw);
  ctx.beginPath();
  for (let i = 0; i < 12; i++) {
    const angle = i * Math.PI / 6, r = 1.03 + noise(x + i, z) * .3;
    ctx.lineTo(Math.cos(angle) * (u + 1) * r, Math.sin(angle) * (v + 1) * r);
  }
  ctx.closePath();
  stroke(ctx, '#74643db0', 2.8);
  ctx.fillStyle = p.stage === 'yard' ? '#aa8760' : noise(z, x) < .5 ? '#c3a273' : '#b89a70';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-u - 2, v + 3);
  ctx.quadraticCurveTo(0, v + 5, u + 2, v + 3);
  ctx.moveTo(u * .4, v * .38);
  ctx.lineTo(u * .32, v + 4);
  stroke(ctx, '#91794faf', 4.6);
  stroke(ctx, '#d6b782', 2.9);
  ctx.restore();
}

export function terrain(sc: Scene, slice: Slice, city: LiveCity) {
  const centre = (cell: number) => planToWorld(cellCentrePlan(...cellFromIndex(cell, sc.state.grid)), size);
  const [x0, z0] = centre(city.cells[0]!), [x1, z1] = centre(city.cells.at(-1)!);
  const left = x0 - 50, top = z0 - 50, w = x1 - left + 50, h = z1 - top + 50;
  const canvas = document.createElement('canvas');
  canvas.width = w * .8;
  canvas.height = h * .8;
  // One CPU bake, then a single upload. Avoid thousands of GPU path draws and a
  // cross-context copy when both Canvas and WebGL run through software rasterizers.
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.scale(.8, .8);
  ctx.translate(-left, -top);
  paddies(ctx, left, top, w, h);
  wash(ctx, sc, slice, city, left, top, w, h);
  for (const plot of city.plots) yard(ctx, plot);

  // World-anchored fine grain at native texel pitch, including the worn yard surfaces.
  const tile = document.createElement('canvas');
  tile.width = tile.height = 157;
  const brush = tile.getContext('2d')!, grain = brush.createImageData(tile.width, tile.height);
  for (let k = 0; k < grain.data.length; k += 4) {
    const n = noise(k, 47) - .5;
    grain.data[k] = grain.data[k + 1] = grain.data[k + 2] = n > 0 ? 255 : 0;
    grain.data[k + 3] = Math.abs(n) * 47;
  }
  brush.putImageData(grain, 0, 0);
  ctx.save();
  ctx.scale(1.25, 1.25);
  ctx.fillStyle = ctx.createPattern(tile, 'repeat')!;
  ctx.fillRect(left * .8, top * .8, canvas.width, canvas.height);
  ctx.restore();
  for (const cell of city.cells) {
    const p = cell * 4, a = sc.zones[p + 3]!;
    if (!a) continue;
    const [x, z] = centre(cell);
    ctx.fillStyle = `rgba(${sc.zones[p]},${sc.zones[p + 1]},${sc.zones[p + 2]},${.15 + a / 340})`;
    ctx.fillRect(x - 50, z - 50, size, size);
    ctx.strokeStyle = '#563a32bd';
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 49, z - 49, 98, 98);
  }
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  const plane = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: texture }));
  plane.rotation.x = -Math.PI / 2;
  plane.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2);
  plane.receiveShadow = true;
  return plane;
}
