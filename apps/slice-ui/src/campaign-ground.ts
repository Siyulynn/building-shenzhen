import * as T from 'three';
import { cellsOfRuns, landCoverAt, type LandCoverClass, type Slice } from '@sz/sim-core';
import { cellCentrePlan, cellFromIndex, planToWorld, SHENZHEN, type Pair } from '@sz/spatial';
import { STREET } from './entrances.js';
import { frontageLayout } from './campaign-aprons.js';
import { marketFronts } from './campaign-market.js';
import { settlementLanes, type LiveCity, type LivePlot } from './live-city.js';
import type { Scene } from './map.js';
import { surface, LATTICE } from './campaign-relief.js';
import { atMetre, railLine, railWorld } from './railway.js';
import { sampleLine } from './road-geometry.js';
import { wild } from './campaign-horizon.js';
import { centrelines, PAVEMENT, verges } from './campaign-streets.js';
import { paintRivers, riverClearance } from './campaign-river.js';
import { drift, marksIn, paintMarks, WATER, type WaterRole } from './campaign-water.js';
import { bareField, cityAround, fieldsIdle, noise } from './town-ground.js';
export { noise };
import { spareLand } from './spare-land.js';
import { civicPlaces, lake, type CivicPlaces } from './civic-scenery.js';
import { developedCells, insideRing, marketLanes, marketMouths, marketRing, marketStreets, nearLanes, yardOf } from './old-town.js';
import { landNow } from './land-now.js';

type Brush = CanvasRenderingContext2D;
const size = SHENZHEN.cell_m;

function stroke(ctx: Brush, color: string, width: number) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

// Shared corners keep the earthen bunds continuous through changes in crop and row direction.
// Local jitter only: a long wave through the lattice reads as relief on what is a flat plain.
export function corner(i: number, j: number): Pair {
  return [i * 56 + 18 * noise(i, j), j * 33 + 11 * noise(j, i)];
}

const harvest = ['#afba67', '#c9b874', '#d6c586', '#a7ae5a', '#b9bd72', '#bca46a'];
const green = ['#8da35b', '#94af64', '#849c52', '#a5b86c', '#a0ae5c', '#8fa861'];

function paddies(ctx: Brush, left: number, top: number, w: number, h: number, slice: Slice) {
  const lc = slice.tick.landcover;
  const damp = (x: number, z: number) => {
    if (!lc) return false;
    const col = Math.round(x / size), row = Math.round(z / size);
    for (const [dx, dz] of [[1, 0], [0, 1], [-1, 0], [0, -1]] as const) {
      if (col + dx < 0 || col + dx >= lc.width) continue;
      const cover = landCoverAt(lc, (row + dz) * lc.width + col + dx);
      if (cover === 'pond' || cover === 'water' || cover === 'tidal_flat') return true;
    }
    return false;
  };
  ctx.fillStyle = '#717640';
  ctx.fillRect(left, top, w, h);
  for (let j = Math.floor(top / 33) - 3; j <= (top + h) / 33 + 2; j++) {
    for (let i = Math.floor(left / 56) - 3; i <= (left + w) / 56 + 2; i++) {
      const a = corner(i, j), b = corner(i + 1, j), c = corner(i + 1, j + 1), d = corner(i, j + 1);
      const bi = Math.floor(i / 3), bj = Math.floor(j / 4), block = noise(bi, bj);
      // Neighbouring plots share a crop; a few differ, so blocks read before single fields.
      const crop = noise(bi + 4001, bj);
      const seed = noise(i, -j), flooded = seed < .25 && damp((a[0] + c[0]) / 2, (a[1] + c[1]) / 2);
      const palette = (noise(-i, j) < .12 ? 1 - crop : crop) > .7 ? harvest : green;
      ctx.beginPath();
      for (const p of [a, b, c, d]) ctx.lineTo(...p);
      ctx.closePath();
      const tint = ctx.createLinearGradient(...a, ...c);
      tint.addColorStop(0, flooded ? '#91b39b' : palette[Math.floor((.7 * block + .3 * seed) * palette.length)]!);
      tint.addColorStop(1, flooded ? '#648f81' : palette[Math.floor((.7 * block + .3 * noise(j, -i)) * palette.length)]!);
      ctx.fillStyle = tint;
      ctx.fill();
      stroke(ctx, '#59633490', 1.6);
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
        stroke(ctx, flooded ? '#82aa92' : '#beb17c', 2.4);
      }
    }
  }
}

// RGB, opacity over the fields, relative relief, wet. Values are paint, not elevations.
type Tone = readonly [number, number, number, number, number, number];
const tones: Record<LandCoverClass | 'unknown' | 'worked' | 'city' | 'scrub' | 'cleared', Tone> = {
  unknown: [179, 183, 171, 0, 0, 0], hill: [82, 116, 70, 255, 0, 0],
  upland: [130, 150, 84, 190, 0, 0], lowland_farm: [154, 171, 93, 0, 0, 0],
  town: [176, 158, 112, 225, 0, 0], village: [150, 152, 94, 190, 0, 0],
  transport_yard: [149, 136, 112, 245, 0, 0], worked: [171, 152, 114, 221, 0, 0], city: [147, 166, 113, 240, 0, 0],
  // Idle fields: the old bunds still show faintly through rough grass and bare earth.
  scrub: [152, 152, 101, 214, 0, 0], cleared: [177, 145, 108, 228, 0, 0],
  water: [54, 119, 133, 255, 0, 1], pond: [85, 145, 121, 255, 0, 1],
  tidal_flat: [131, 143, 108, 255, 0, 1],
};
const roleOf = new Map<Tone, WaterRole>([[tones.pond, 'pond'], [tones.water, 'water'], [tones.tidal_flat, 'tidal_flat']]);

function smooth(t: number) {
  const v = Math.min(1, Math.max(0, t));
  return v * v * (3 - 2 * v);
}

const blend = (a: Tone, b: Tone, t: number) => t ? a.map((v, n) => v + t * (b[n]! - v)) as unknown as Tone : a;

interface Surfaces {
  /** The tone of a whole square. */
  at(col: number, row: number): Tone;
  /** The water that surely covers a point, clear of any bank. */
  water(x: number, z: number): WaterRole | undefined;
  /** Is a road deck, its approach or the railway over a point, within `room` metres? */
  deck(x: number, z: number, room: number): boolean;
}

const ripple = (x: number, z: number) => Math.sin(.084 * x + .039 * z) + Math.cos(.061 * z - .032 * x);
/** How far a point `u` metres off a square's middle has gone over to its neighbour, .5 at the edge. */
const over = (u: number, warp: number) => .5 * smooth((u - 14 + warp * u * (50 - u)) / 36);

const known = new WeakMap<Scene['state'], Surfaces>();
/** The cover of every square as the painter shows it. Kept per state: a turn makes a new one. */
export function surfacesOf(sc: Scene, slice: Slice): Surfaces {
  const old = known.get(sc.state);
  if (old) return old;
  const { width, height } = sc.state.grid, lc = landNow(sc.state, slice);
  const worked = new Set([...sc.state.cellWorks.map(c => c.cell), ...cellsOfRuns(sc.state.servicedLand, sc.state.grid)]);
  const around = cityAround(sc.state), idle = fieldsIdle(sc.state, slice);
  const at = (x: number, z: number) => {
    if (!lc || x < 0 || z < 0 || x >= width || z >= height) return tones.unknown;
    const cell = z * width + x;
    const cover = landCoverAt(lc, cell) ?? 'unknown';
    if (worked.has(cell)) return tones.worked;
    if (cover !== 'lowland_farm' && cover !== 'upland') return tones[cover];
    // Fields fall idle as the city takes the land near them, then become town ground as it closes in.
    return blend(blend(tones[cover], bareField(cell) ? tones.cleared : tones.scrub, idle(cell)), tones.city, around(cell));
  };
  const water = (x: number, z: number) => {
    const i = Math.round(x / size), j = Math.round(z / size), role = roleOf.get(at(i, j));
    if (!role) return undefined;
    // The wash's own blend, so a stroke stops where the bank it paints begins.
    const dx = x < i * size ? -1 : 1, dz = z < j * size ? -1 : 1, u = Math.abs(x - i * size), v = Math.abs(z - j * size);
    const warp = (ripple(x, z) * 5 + (noise(x, z) - .5) * 7) / 700, s = over(u, warp), t = over(v, -warp);
    const wet = (at(i, j)[5] * (1 - s) + at(i + dx, j)[5] * s) * (1 - t) + (at(i, j + dz)[5] * (1 - s) + at(i + dx, j + dz)[5] * s) * t;
    return wet > .93 ? role : undefined;
  };
  let spans: { a: Pair; b: Pair; half: number }[] | undefined;
  const deck = (x: number, z: number, room: number) => {
    spans ??= decks(sc, slice, c => at(c % width, Math.floor(c / width))[5] === 1);
    return spans.some(({ a, b, half }) => {
      const dx = b[0] - a[0], dz = b[1] - a[1], l = dx * dx + dz * dz;
      const t = l ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / l)) : 0;
      return Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz) < half + room;
    });
  };
  const made = { at, water, deck };
  known.set(sc.state, made);
  return made;
}

/** Lines of the roads and rails that cross water, with half their width. */
function decks(sc: Scene, slice: Slice, wet: (cell: number) => boolean) {
  const { width } = sc.state.grid, out: { a: Pair; b: Pair; half: number }[] = [];
  const crosses = (c: number) => wet(c) || riverClearance(c % width * size, Math.floor(c / width) * size) < 70;
  const roads = new Set([...slice.startNetwork.routes.filter(r => r.kind === 'road').flatMap(r => r.cells), ...sc.roads]);
  const add = (line: readonly Pair[], half: number) => { for (let i = 1; i < line.length; i++) out.push({ a: line[i - 1]!, b: line[i]!, half }); };
  for (const p of centrelines(sc, slice, roads, [...roads].filter(crosses)).pieces) {
    for (const line of p.lines) add(sampleLine(line).map(q => planToWorld(q, size)), (PAVEMENT[p.kind] ?? PAVEMENT.street!) / 2 + 3);
  }
  // A crossing still being built shows its deck from the middle of the square to each side.
  for (const { cell } of sc.building) if (crosses(cell)) {
    const x = cell % width * size, z = Math.floor(cell / width) * size;
    add([[x - 50, z], [x + 50, z]], 11);
    add([[x, z - 50], [x, z + 50]], 11);
  }
  const rail = railLine(slice), end = rail.metres.at(-1) ?? 0;
  let last: Pair | undefined;
  for (let m = 0; m <= end; m += LATTICE) {
    const p = railWorld(atMetre(rail, m).at), here = crosses(Math.round(p[1] / size) * width + Math.round(p[0] / size));
    if (here && last) add([last, p], 9);
    last = here ? p : undefined;
  }
  return out;
}

// One coarse wash (5 m samples), upsampled by canvas. Read outside the board for
// slopes and shores so a recentered window never becomes a new coastline.
function wash(ctx: Brush, sc: Scene, slice: Slice, city: LiveCity, left: number, top: number, w: number, h: number) {
  const { at, water, deck } = surfacesOf(sc, slice), roles = new Set<WaterRole>();
  const layer = document.createElement('canvas');
  layer.width = w / 5;
  layer.height = h / 5;
  const brush = layer.getContext('2d')!, image = brush.createImageData(layer.width, layer.height);
  const px = image.data;
  const rise = (i: number, j: number) => at(i + 1, j)[4] - at(i - 1, j)[4]
    + .65 * (at(i, j + 1)[4] - at(i, j - 1)[4]);
  for (const cell of city.cells) {
    const [i, j] = cellFromIndex(cell, sc.state.grid), a = at(i, j), role = roleOf.get(a);
    const look = role && WATER[role];
    if (role) roles.add(role);
    for (const dx of [-1, 1]) for (const dz of [-1, 1]) {
      const b = at(i + dx, j), c = at(i, j + dz), d = at(i + dx, j + dz);
      const ra = rise(i, j), rb = rise(i + dx, j), rc = rise(i, j + dz), rd = rise(i + dx, j + dz);
      for (let v = 2.5; v < 50; v += 5) for (let u = 2.5; u < 50; u += 5) {
        const x = i * size + dx * u, z = j * size + dz * v;
        const k = 4 * (Math.floor((z - top) / 5) * layer.width + Math.floor((x - left) / 5));
        const wave = ripple(x, z);
        const grit = noise(x, z) - .5;
        const warp = (wave * 5 + grit * 7) / 700;
        const s = over(u, warp);
        const t = over(v, -warp);
        const mix = (n: 0 | 1 | 2 | 3 | 4 | 5) =>
          (a[n] + s * (b[n] - a[n])) * (1 - t) + (c[n] + s * (d[n] - c[n])) * t;
        const wet = mix(5);
        const slope = (ra + s * (rb - ra)) * (1 - t) + (rc + s * (rd - rc)) * t;
        const shade = grit * 5 + a[4] * (slope * 18 + wave * 4);
        px[k] = mix(0) + shade;
        px[k + 1] = mix(1) + shade;
        px[k + 2] = mix(2) + shade;
        px[k + 3] = mix(3);
        if (look && wet > .5) {
          const patch = drift(x, z) * (2 * wet - 1);
          for (let n = 0; n < 3; n++) px[k + n] = px[k + n]! + look.drift[n]! * patch;
        }
        if (wet > .12 && wet < .87) {
          // Only retreat inside a wet cell. Shared wet edges have no bank.
          const edge = look ? wet + .044 * wave + .08 * grit : .4;
          const bank = !look || edge < .5 ? 0x78854e : look.edge[edge < .61 ? 1 : edge < .69 ? 2 : 3];
          const alpha = smooth((wet - .12) / .28) * smooth((.87 - wet) / .17);
          for (let n = 0; n < 3; n++) {
            const color = (bank >> (16 - n * 8)) & 255;
            px[k + n] = px[k + n]! * (1 - alpha) + (color + shade) * alpha;
          }
          px[k + 3] = px[k + 3]! * (1 - alpha) + 255 * alpha;
        }
      }
    }
  }
  brush.putImageData(image, 0, 0);
  ctx.drawImage(layer, left, top, w, h);
  // A stroke may start in the next tile, so its own square decides, not this rectangle.
  for (const role of roles) {
    paintMarks(ctx, role, marksIn(role, [left, top, w, h],
      (x, z) => water(x, z) === role && riverClearance(x, z) > 12 && !deck(x, z, 4)));
  }
}

function yard(ctx: Brush, p: LivePlot) {
  const [x, z] = p.centre, u = p.width / 2, v = p.depth / 2;
  ctx.save();
  ctx.translate(x, z);
  ctx.rotate(p.yaw);
  // Wear fans out from the doorway into the common lane. Leave the back
  // garden and fragments of the underlying fields visible between houses.
  ctx.lineCap = ctx.lineJoin = 'round';
  const earth = p.stage === 'yard' ? '#ae9065' : noise(z, x) < .5 ? '#c6ae80' : '#baaa79';
  for (let i = 0; i < 3; i++) {
    const spread = 1.35 - i * .24, jitter = (k: number) => noise(x + i * 7 + k, z) - .5;
    ctx.beginPath();
    ctx.moveTo(-u * spread, v * (.72 + jitter(0)));
    ctx.lineTo(-u * .68, -v * (.78 + jitter(1)));
    ctx.lineTo(u * (.14 + jitter(2)), -v * .87);
    ctx.lineTo(u * (.87 + jitter(3)), -v * .32);
    ctx.lineTo(u * spread, v * (.78 + jitter(4)));
    ctx.lineTo(u * (.3 + jitter(5)), v + 3 + jitter(6) * 3);
    ctx.closePath();
    ctx.fillStyle = earth + ['20', '36', '4a'][i];
    ctx.fill();
  }
  ctx.beginPath();
  if (!p.id.startsWith('site:')) {
    ctx.moveTo(-u - 2, v + 3);
    ctx.quadraticCurveTo(0, v + 5, u + 2, v + 3);
  }
  const gate = u * (noise(x, z) - .5);
  ctx.moveTo(gate, v * .32);
  ctx.quadraticCurveTo(gate, v * .85, gate + 1.8, v + 3);
  stroke(ctx, '#c4ab7852', 6);
  stroke(ctx, '#dac29280', 2.4);
  ctx.restore();
}

function alleys(ctx: Brush, plots: LivePlot[], centre: (cell: number) => Pair) {
  const drawn = new Set<number>();
  ctx.save();
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.beginPath();
  for (const plot of plots) {
    if (!plot.id.startsWith('site:') || drawn.has(plot.cell)) continue;
    drawn.add(plot.cell);
    const site = plot.id.split(':')[1]!;
    for (const [a, b, c] of settlementLanes(site, centre(plot.cell))) {
      ctx.moveTo(...a);
      ctx.lineTo(b[0] * .8 + a[0] * .2, b[1] * .8 + a[1] * .2);
      ctx.quadraticCurveTo(...b, b[0] * .8 + c[0] * .2, b[1] * .8 + c[1] * .2);
      ctx.lineTo(...c);
    }
  }
  stroke(ctx, '#bea6743b', 12);
  stroke(ctx, '#b49b6991', 6);
  stroke(ctx, '#dcc18bbd', 3);
  ctx.restore();
}

// Paint edges first, then cover the seams where paths join a shared yard.
function paving(ctx: Brush, polygons: Pair[][]) {
  if (!polygons.length) return;
  ctx.save();
  ctx.beginPath();
  for (const polygon of polygons) {
    ctx.moveTo(...polygon[0]!);
    for (let i = 1; i < polygon.length; i++) ctx.lineTo(...polygon[i]!);
    ctx.closePath();
  }
  ctx.lineJoin = 'round';
  stroke(ctx, '#71695670', 1.6);
  ctx.fillStyle = '#c5bca8';
  ctx.fill();
  ctx.restore();
}

// Village entrances: a narrow street from the road's square end, and the forecourt it opens into.
function doorsteps(ctx: Brush, city: LiveCity) {
  ctx.save();
  ctx.lineCap = 'butt';
  ctx.lineJoin = 'round';
  const trace = (points: readonly Pair[], close = false) => {
    ctx.beginPath();
    for (const p of points) ctx.lineTo(...p);
    if (close) ctx.closePath();
  };
  for (const e of city.entrances) {
    const [edge, face] = e.gate ? ['#8b8578', '#c5bdab'] : ['#97825d', '#d3be94'];
    trace(e.court, true);
    stroke(ctx, edge + '40', 9);
    stroke(ctx, edge, 1.6);
    trace(e.path);
    stroke(ctx, edge, STREET + 1.6);
    stroke(ctx, face, STREET);
    trace(e.court, true);
    ctx.fillStyle = face;
    ctx.fill();
    // Worn paving.
    for (let i = 0; i < 26; i++) {
      const u = 26 * (noise(e.cell, i) - .5), v = 16 * (noise(i, e.cell) - .5);
      ctx.fillStyle = noise(i, i + e.cell) < .5 ? '#fff3d01c' : '#6d5c3c1c';
      ctx.fillRect(e.centre[0] + u - 2, e.centre[1] + v - 1.5, 4, 3);
    }
  }
  ctx.restore();
}

// Outside playable coverage: scrub or water by the modern relief, with no crop or house implied.
function outside(ctx: Brush, slice: Slice, city: LiveCity, centre: (cell: number) => Pair) {
  const cover = slice.tick.landcover;
  for (const cell of city.cells) {
    if (cover && landCoverAt(cover, cell)) continue;
    const [x, z] = centre(cell);
    for (let u = x - 50; u < x + 50; u += 10) for (let v = z - 50; v < z + 50; v += 10) {
      ctx.fillStyle = wild(u + 5, v + 5);
      ctx.fillRect(u, v, 10.6, 10.6);
    }
  }
}

// Trodden earth under the traced settlements. Its edge fades into the fields. Developed cells keep their own ground.
function settled(ctx: Brush, sc: Scene, slice: Slice, city: LiveCity, centre: (cell: number) => Pair, market: boolean) {
  const trace = (points: readonly Pair[]) => { for (const p of points) ctx.lineTo(...planToWorld(p, size)); };
  const developed = developedCells(sc.state);
  ctx.save();
  ctx.beginPath();
  for (const cell of city.cells) if (!developed.has(cell)) {
    const [x, z] = centre(cell);
    ctx.rect(x - 50, z - 50, size, size);
  }
  ctx.clip();
  ctx.lineCap = ctx.lineJoin = 'round';
  // The market fills its outline. Beside it the ground is only trodden round the houses that still stand.
  const patches = market ? [marketRing] : city.houses.filter(h => !h.market).map(h => yardOf(h));
  if (patches.length) {
    ctx.beginPath();
    for (const patch of patches) {
      patch.forEach((p, i) => { const q = planToWorld(p, size); if (i) ctx.lineTo(...q); else ctx.moveTo(...q); });
      ctx.closePath();
    }
    const earth = market ? '#b59d77' : '#b8a57a';
    for (const [w, a] of market ? [[34, '30'], [20, '48'], [8, '70']] as const : [[14, '30'], [7, '58']] as const) stroke(ctx, earth + a, w);
    ctx.fillStyle = earth + (market ? 'ff' : 'd8');
    ctx.fill();
  }
  if (!market) for (const lane of nearLanes) {
    ctx.beginPath();
    trace(lane.points);
    stroke(ctx, '#cdb98f', lane.half * 2 * size);
  }
  if (market) {
    // The traced lanes are polygons. Feather the worn edges without widening
    // their reserved passage or painting over the thresholds of adjacent shops.
    ctx.beginPath();
    for (const lane of marketLanes) {
      ctx.moveTo(...planToWorld(lane[0]!, size));
      trace(lane);
      ctx.closePath();
    }
    stroke(ctx, '#8f754d54', 3.6);
    ctx.fillStyle = '#d3bf98';
    ctx.fill();
    for (const path of marketFronts(sc, slice, city).thresholds) {
      ctx.beginPath();
      for (const point of path) ctx.lineTo(...point);
      ctx.closePath();
      ctx.fillStyle = '#bfb299';
      ctx.fill();
      stroke(ctx, '#76614788', .8);
    }
    for (const street of marketStreets) {
      ctx.beginPath();
      trace(street);
      stroke(ctx, '#8f7a5b', 10);
      stroke(ctx, '#d9c7a1', 7.6);
    }
    for (const mouth of marketMouths) {
      ctx.beginPath();
      trace(mouth);
      ctx.closePath();
      ctx.fillStyle = '#d9c7a1';
      ctx.fill();
    }
  }
  ctx.restore();
}

// Lawn, lake and paths on the land set aside for the park and the compound, over the fields that were there.
function setAside(ctx: Brush, sc: Scene, places: CivicPlaces, city: LiveCity) {
  const { width } = sc.state.grid;
  const line = (points: readonly Pair[]) => { ctx.beginPath(); for (const p of points) ctx.lineTo(...p); };
  const soft = (points: readonly Pair[]) => {
    ctx.beginPath();
    points.forEach((p, i) => {
      const q = points[(i + 1) % points.length]!, m: Pair = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      if (i) ctx.quadraticCurveTo(...p, ...m); else ctx.moveTo(...m);
    });
    ctx.quadraticCurveTo(...points[0]!, (points[0]![0] + points[1]![0]) / 2, (points[0]![1] + points[1]![1]) / 2);
    ctx.closePath();
  };
  for (const cells of [places.park, places.civic]) {
    const here = city.cells.filter(c => cells.has(c));
    if (!here.length) continue;
    ctx.save();
    ctx.beginPath();
    for (const c of here) ctx.rect(c % width * size - 50, Math.floor(c / width) * size - 50, size, size);
    ctx.clip();
    for (const c of here) {
      const x0 = c % width * size - 50, z0 = Math.floor(c / width) * size - 50;
      for (let x = x0; x < x0 + size; x += 5) for (let z = z0; z < z0 + size; z += 5) {
        const n = noise(x, z) * 8 + 10 * noise(Math.floor(x / 25), Math.floor(z / 25));
        ctx.fillStyle = cells === places.park ? `rgb(${112 + n},${138 + n},${76 + n * .6})` : `rgb(${134 + n},${152 + n},${92 + n * .6})`;
        ctx.fillRect(x, z, 5.6, 5.6);
      }
    }
    ctx.lineCap = ctx.lineJoin = 'round';
    if (cells === places.park) {
      for (const path of places.paths) { line(path); stroke(ctx, '#a08a62', 5.4); stroke(ctx, '#d8c49a', 3.8); }
      if (places.lake) {
        soft(lake);
        stroke(ctx, '#b9a878', 9);
        ctx.fillStyle = '#4f8d8a';
        ctx.fill();
        stroke(ctx, '#7fb0a2', 2.4);
        const inside = (x: number, z: number) => [[0, 0], [9, 0], [-9, 0], [0, 9], [0, -9]].every(([a, b]) => insideRing([x + a!, z + b!], lake));
        const xs = lake.map(p => p[0]), zs = lake.map(p => p[1]), x0 = Math.min(...xs), z0 = Math.min(...zs);
        paintMarks(ctx, 'lake', marksIn('lake', [x0, z0, Math.max(...xs) - x0, Math.max(...zs) - z0], inside));
      }
    } else for (const p of places.paving) {
      ctx.fillStyle = '#c3b99f';
      ctx.fillRect(p.x - p.w / 2, p.z - p.d / 2, p.w, p.d);
    }
    ctx.restore();
  }
}

// The ground of gardens, courts, nurseries and yards on spare land. Their edges stay ragged against the fields.
function leftovers(ctx: Brush, sc: Scene, slice: Slice, city: LiveCity, centre: (cell: number) => Pair) {
  const spare = spareLand(sc, slice, city, noise), { width } = sc.state.grid;
  ctx.save();
  ctx.lineCap = ctx.lineJoin = 'round';
  for (const [cell, use] of spare) {
    const [x, z] = centre(cell);
    const [r, g, b] = use === 'yard' ? [178, 156, 118] : use === 'nursery' ? [138, 142, 88] : [128, 152, 92];
    for (let u = -50; u < 50; u += 5) for (let v = -50; v < 50; v += 5) {
      const edge = Math.min(50 - Math.abs(u + 2.5), 50 - Math.abs(v + 2.5));
      if (edge < 5 && noise(x + u, z + v) < .4) continue;
      const n = 9 * noise(x + u, z + v) + 9 * noise(Math.floor((x + u) / 20), Math.floor((z + v) / 20));
      ctx.fillStyle = `rgb(${r! + n},${g! + n},${b! + n * .7})`;
      ctx.fillRect(x + u, z + v, 5.6, 5.6);
    }
    if (use === 'garden') {
      // Paths lead from the middle to the sides that have a street or another garden.
      const ways = ([[1, 0], [0, 1], [-1, 0], [0, -1]] as const).filter(([dx, dz]) => {
        const c = cell + dx + dz * width;
        return spare.get(c) === 'garden' || sc.roads.includes(c);
      });
      for (const [w, color] of [[4.6, '#a08a62'], [3.2, '#d8c49a']] as const) {
        ctx.beginPath();
        ctx.ellipse(x, z, 17, 13, 0, 0, Math.PI * 2);
        for (const [dx, dz] of ways) {
          ctx.moveTo(x + dx * 17, z + dz * 13);
          ctx.lineTo(x + dx * 49, z + dz * 49);
        }
        stroke(ctx, color, w);
      }
    } else if (use === 'court') {
      for (const side of [-1, 1]) {
        ctx.fillStyle = side < 0 ? '#b27a5c' : '#9aa08c';
        ctx.fillRect(x + side * 18 - 8, z - 14, 16, 28);
        ctx.beginPath();
        ctx.rect(x + side * 18 - 7, z - 13, 14, 26);
        ctx.moveTo(x + side * 18 - 7, z);
        ctx.lineTo(x + side * 18 + 7, z);
        stroke(ctx, '#efe6d2', 1);
      }
    } else if (use === 'nursery') {
      ctx.beginPath();
      for (let v = -40; v <= 40; v += 8) { ctx.moveTo(x - 42, z + v); ctx.lineTo(x + 42, z + v); }
      stroke(ctx, '#8b7a51', 5);
      stroke(ctx, '#6f8f49', 2.6);
    }
  }
  ctx.restore();
}

const centreOf = (sc: Scene) => (cell: number) => planToWorld(cellCentrePlan(...cellFromIndex(cell, sc.state.grid)), size);

export interface TerrainRect { left: number; top: number; w: number; h: number }

/**
 * Compute the reusable interior of `prev` and the uncovered strips of `next` to repaint.
 * Shrinks any side where `next` extends past `prev` by one cell (100 m) so neighbouring
 * yards, verges, paving and 5 m wash bilinear seams match a fresh full-board bake.
 */
export function terrainStrips(prev: TerrainRect, next: TerrainRect): { keep: TerrainRect; strips: TerrainRect[] } | null {
  const iL = Math.max(prev.left, next.left), iT = Math.max(prev.top, next.top);
  const iR = Math.min(prev.left + prev.w, next.left + next.w), iB = Math.min(prev.top + prev.h, next.top + next.h);
  const kL = next.left < prev.left ? iL + size : iL;
  const kT = next.top < prev.top ? iT + size : iT;
  const kR = next.left + next.w > prev.left + prev.w ? iR - size : iR;
  const kB = next.top + next.h > prev.top + prev.h ? iB - size : iB;
  if (kR <= kL || kB <= kT || (kR - kL) * (kB - kT) < next.w * next.h * .25) return null;
  const strips: TerrainRect[] = [];
  if (kT > next.top) strips.push({ left: next.left, top: next.top, w: next.w, h: kT - next.top });
  if (kB < next.top + next.h) strips.push({ left: next.left, top: kB, w: next.w, h: next.top + next.h - kB });
  if (kL > next.left) strips.push({ left: next.left, top: kT, w: kL - next.left, h: kB - kT });
  if (kR < next.left + next.w) strips.push({ left: kR, top: kT, w: next.left + next.w - kR, h: kB - kT });
  return { keep: { left: kL, top: kT, w: kR - kL, h: kB - kT }, strips };
}

/** Everything painted on the land. The board and the scenery beyond it share this, so their fields and yards meet. */
export function ground(ctx: Brush, sc: Scene, slice: Slice, city: LiveCity, left: number, top: number, w: number, h: number,
  frontagePaving?: Pair[][]) {
  const centre = centreOf(sc);
  paddies(ctx, left, top, w, h, slice);
  wash(ctx, sc, slice, city, left, top, w, h);
  settled(ctx, sc, slice, city, centre, false);
  for (const plot of city.plots) yard(ctx, plot);
  alleys(ctx, city.plots, centre);
  verges(ctx, sc, slice, city.cells, noise);
  // The verge includes a drainage strip. Carry cleared drives across it to
  // the shoulder, otherwise a ditch appears between the gate and the yard.
  paving(ctx, frontagePaving ?? frontageLayout(sc, slice, city).paving);
  settled(ctx, sc, slice, city, centre, true);
  const places = civicPlaces(sc.state, slice, noise);
  setAside(ctx, sc, places, city);
  leftovers(ctx, sc, slice, city, centre);
  doorsteps(ctx, city);
  outside(ctx, slice, city, centre);
  waterways(ctx, sc, slice, left, top, w, h);
}

/** The traced river, given way to where the record already has open water, with its strokes kept off every deck. */
export function waterways(ctx: Brush, sc: Scene, slice: Slice, left: number, top: number, w: number, h: number) {
  const { water, deck } = surfacesOf(sc, slice);
  paintRivers(ctx, left, top, w, h, noise, { open: (x, z) => water(x, z) === 'water', deck: (x, z) => deck(x, z, 4) });
}

let cachedGrainTile: HTMLCanvasElement | undefined;
function grainTile() {
  if (cachedGrainTile) return cachedGrainTile;
  const tile = document.createElement('canvas');
  tile.width = tile.height = 157;
  const brush = tile.getContext('2d')!, grain = brush.createImageData(tile.width, tile.height);
  for (let k = 0; k < grain.data.length; k += 4) {
    const n = noise(k, 47) - .5;
    grain.data[k] = grain.data[k + 1] = grain.data[k + 2] = n > 0 ? 255 : 0;
    grain.data[k + 3] = Math.abs(n) * 26;
  }
  brush.putImageData(grain, 0, 0);
  return cachedGrainTile = tile;
}

const lastTerrain = new WeakMap<Scene['state'], { slice: Slice; rect: TerrainRect; canvas: HTMLCanvasElement }>();

function paintGrain(ctx: Brush, left: number, top: number, w: number, h: number) {
  ctx.save();
  ctx.scale(1.25, 1.25);
  ctx.fillStyle = ctx.createPattern(grainTile(), 'repeat')!;
  ctx.fillRect(left * .8, top * .8, w * .8, h * .8);
  ctx.restore();
}

export function terrain(sc: Scene, slice: Slice, city: LiveCity) {
  const centre = centreOf(sc);
  const [x0, z0] = centre(city.cells[0]!), [x1, z1] = centre(city.cells.at(-1)!);
  const left = x0 - 50, top = z0 - 50, w = x1 - left + 50, h = z1 - top + 50;
  const nextRect: TerrainRect = { left, top, w, h };
  const canvas = document.createElement('canvas');
  canvas.width = w * .8;
  canvas.height = h * .8;
  // One CPU bake, then a single upload. Avoid thousands of GPU path draws and a
  // cross-context copy when both Canvas and WebGL run through software rasterizers.
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  const prev = lastTerrain.get(sc.state);
  const plan = prev && prev.slice === slice ? terrainStrips(prev.rect, nextRect) : null;
  if (prev && plan) {
    // Shift the already-painted interior by an exact integer pixel offset, then paint only exposed strips.
    ctx.drawImage(prev.canvas, (prev.rect.left - left) * .8, (prev.rect.top - top) * .8);
    if (plan.strips.length) {
      const frontagePaving = frontageLayout(sc, slice, city).paving;
      const inBox = (x: number, z: number, bx0: number, bz0: number, bx1: number, bz1: number) =>
        x >= bx0 && x < bx1 && z >= bz0 && z < bz1;
      for (const r of plan.strips) {
        const sx = Math.max(left, r.left - size), sz = Math.max(top, r.top - size);
        const sx1 = Math.min(left + w, r.left + r.w + size), sz1 = Math.min(top + h, r.top + r.h + size);
        const sw = sx1 - sx, sh = sz1 - sz;
        const cells = city.cells.filter(c => { const [cx, cz] = centre(c); return inBox(cx, cz, sx, sz, sx1, sz1); });
        const cellSet = new Set(cells);
        const stripCity: LiveCity = {
          ...city,
          cells,
          plots: city.plots.filter(p => cellSet.has(p.cell)),
          houses: city.houses.filter(hm => cellSet.has(hm.cell)),
        };
        ctx.save();
        ctx.scale(.8, .8);
        ctx.translate(-left, -top);
        ctx.beginPath();
        ctx.rect(r.left, r.top, r.w, r.h);
        ctx.clip();
        ground(ctx, sc, slice, stripCity, sx, sz, sw, sh, frontagePaving);
        paintGrain(ctx, r.left, r.top, r.w, r.h);
        ctx.restore();
      }
    }
  } else {
    ctx.scale(.8, .8);
    ctx.translate(-left, -top);
    ground(ctx, sc, slice, city, left, top, w, h);
    paintGrain(ctx, left, top, w, h);
  }
  lastTerrain.set(sc.state, { slice, rect: nextRect, canvas });
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  const plane = new T.Mesh(new T.PlaneGeometry(w, h, w / LATTICE, h / LATTICE), new T.MeshStandardMaterial({ map: texture }));
  plane.rotation.x = -Math.PI / 2;
  plane.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2);
  plane.receiveShadow = true;
  const points = plane.geometry.getAttribute('position');
  for (let i = 0; i < points.count; i++) {
    points.setZ(i, surface(Math.round(points.getX(i) + plane.position.x), Math.round(plane.position.z - points.getY(i))));
  }
  plane.geometry.computeVertexNormals();
  return plane;
}
