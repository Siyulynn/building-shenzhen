import type { SurfaceConsumer } from './campaign-surface-view.js';
import { createSurfaceGrid, surfaceWriter, SurfaceRole, type SurfaceWriter } from './campaign-surfaces.js';
import * as T from 'three';
import { cellsOfRuns, landCoverAt, type LandCoverClass, type Slice } from '@sz/sim-core';
import { cellCentrePlan, cellFromIndex, planToWorld, SHENZHEN, type Pair } from '@sz/spatial';
import { STREET } from './entrances.js';
import { frontageLayout } from './campaign-aprons.js';
import { paintNeighbourhoods, treated } from './campaign-neighbourhoods.js';
import { marketFronts } from './campaign-market.js';
import { settlementLanes, type LiveCity, type LivePlot } from './live-city.js';
import type { Scene } from './map.js';
import { surface, LATTICE, seaOrLake } from './campaign-relief.js';
import { atMetre, railLine, railWorld } from './railway.js';
import { sampleLine } from './road-geometry.js';
import { wildRgb } from './campaign-horizon.js';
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

function paddies(ctx: Brush, left: number, top: number, w: number, h: number, slice: Slice, scale = .8) {
  const lc = slice.tick.landcover;
  const opaque = (col: number, row: number) => {
    if (!lc) return false;
    if (col < 0 || row < 0 || col >= lc.width || row >= SHENZHEN.height) return true;
    const cover = landCoverAt(lc, row * lc.width + col);
    return !cover || cover === 'water' || cover === 'pond' || cover === 'tidal_flat' || cover === 'hill';
  };
  const covered = (minX: number, maxX: number, minZ: number, maxZ: number) => {
    if (!lc) return false;
    // Wash blends up to 36 m across cell boundaries; skip only when every touching cell is opaque.
    const c0 = Math.floor((minX - 36) / size + .5), c1 = Math.floor((maxX + 36) / size + .5);
    const r0 = Math.floor((minZ - 36) / size + .5), r1 = Math.floor((maxZ + 36) / size + .5);
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) if (!opaque(c, r)) return false;
    return true;
  };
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

  const fine = scale >= .4;
  const fills = new Map<string, Path2D>();
  const shades = new Map<string, Path2D>();
  const bucket = (map: Map<string, Path2D>, color: string) => {
    let p = map.get(color);
    if (!p) map.set(color, p = new Path2D());
    return p;
  };
  const outline = new Path2D();
  const rowsNormal = new Path2D(), rowsFlood = new Path2D();
  const bund = new Path2D();
  const majorBase = new Path2D(), majorNormal = new Path2D(), majorFlood = new Path2D();

  for (let j = Math.floor(top / 33) - 3; j <= (top + h) / 33 + 2; j++) {
    for (let i = Math.floor(left / 56) - 3; i <= (left + w) / 56 + 2; i++) {
      const a = corner(i, j), b = corner(i + 1, j), c = corner(i + 1, j + 1), d = corner(i, j + 1);
      const minX = Math.min(a[0], b[0], c[0], d[0]), maxX = Math.max(a[0], b[0], c[0], d[0]);
      const minZ = Math.min(a[1], b[1], c[1], d[1]), maxZ = Math.max(a[1], b[1], c[1], d[1]);
      if (maxX < left || minX > left + w || maxZ < top || minZ > top + h) continue;
      if (covered(minX, maxX, minZ, maxZ)) continue;

      const bi = Math.floor(i / 3), bj = Math.floor(j / 4), block = noise(bi, bj);
      // Neighbouring plots share a crop; a few differ, so blocks read before single fields.
      const crop = noise(bi + 4001, bj);
      const seed = noise(i, -j), flooded = seed < .25 && damp((a[0] + c[0]) / 2, (a[1] + c[1]) / 2);
      const palette = (noise(-i, j) < .12 ? 1 - crop : crop) > .7 ? harvest : green;
      const c0 = flooded ? '#7aa18e' : palette[Math.floor((.7 * block + .3 * seed) * palette.length)]!;
      const c1 = flooded ? '#648f81' : palette[Math.floor((.7 * block + .3 * noise(j, -i)) * palette.length)]!;

      const fp = bucket(fills, c0);
      fp.moveTo(...a); fp.lineTo(...b); fp.lineTo(...c); fp.lineTo(...d); fp.closePath();
      if (fine && c1 !== c0) {
        const sp = bucket(shades, c1);
        sp.moveTo(...b); sp.lineTo(...c); sp.lineTo(...d); sp.closePath();
      }
      if (fine) {
        // Draw only top and left edges per quad so shared interior edges are stroked once, not twice.
        outline.moveTo(...a); outline.lineTo(...b);
        outline.moveTo(...a); outline.lineTo(...d);
      }

      const [u, v] = block < .42 ? [d, b] : [b, d];
      const addRow = (target: Path2D, t: number) => {
        target.moveTo(a[0] + (u[0] - a[0]) * t, a[1] + (u[1] - a[1]) * t);
        target.lineTo(v[0] + (c[0] - v[0]) * t, v[1] + (c[1] - v[1]) * t);
      };
      if (fine) {
        const rows = Math.round(Math.hypot(u[0] - a[0], u[1] - a[1]) / (5.5 + 1.5 * seed));
        const target = flooded ? rowsFlood : rowsNormal;
        for (let n = 1; n < rows; n++) addRow(target, n / rows);
        addRow(bund, .04);
        if (seed > .64) addRow(bund, .35 + .26 * noise(i, j));
      }
      if (j % 4 === 0 || i % 5 === 0) {
        const end = j % 4 === 0 ? b : d;
        majorBase.moveTo(...a); majorBase.lineTo(...end);
        const topPath = flooded ? majorFlood : majorNormal;
        topPath.moveTo(...a); topPath.lineTo(...end);
      }
    }
  }

  for (const [color, path] of fills) { ctx.fillStyle = color; ctx.fill(path); }
  if (fine && shades.size) {
    ctx.save();
    ctx.globalAlpha = .45;
    for (const [color, path] of shades) { ctx.fillStyle = color; ctx.fill(path); }
    ctx.restore();
  }
  if (fine) {
    ctx.strokeStyle = '#59633490'; ctx.lineWidth = 1.6; ctx.stroke(outline);
    ctx.strokeStyle = '#fff1ae40'; ctx.lineWidth = 1.4; ctx.stroke(rowsNormal);
    ctx.strokeStyle = '#c4dd9c88'; ctx.lineWidth = 1.4; ctx.stroke(rowsFlood);
    ctx.strokeStyle = '#555c32aa'; ctx.lineWidth = 2.4; ctx.stroke(bund);
    ctx.strokeStyle = '#d7c483'; ctx.lineWidth = 1.1; ctx.stroke(bund);
  }
  ctx.strokeStyle = '#55633e'; ctx.lineWidth = 4.4; ctx.stroke(majorBase);
  ctx.strokeStyle = '#beb17c'; ctx.lineWidth = 2.4; ctx.stroke(majorNormal);
  ctx.strokeStyle = '#82aa92'; ctx.lineWidth = 2.4; ctx.stroke(majorFlood);
}

// RGB, opacity over the fields, relative relief, wet. Values are paint, not elevations.
type Tone = readonly [number, number, number, number, number, number];
const tones: Record<LandCoverClass | 'unknown' | 'unknown_land' | 'worked' | 'city' | 'scrub' | 'cleared', Tone> = {
  unknown: [179, 183, 171, 0, 0, 0], unknown_land: [163, 171, 134, 255, 0, 0], hill: [82, 116, 70, 255, 0, 0],
  upland: [130, 150, 84, 190, 0, 0], lowland_farm: [154, 171, 93, 0, 0, 0],
  town: [176, 158, 112, 232, 0, 0], village: [150, 152, 94, 200, 0, 0],
  transport_yard: [149, 136, 112, 248, 0, 0], worked: [171, 152, 114, 244, 0, 0], city: [147, 166, 113, 252, 0, 0],
  // Idle fields: the old bunds still show faintly through rough grass and bare earth.
  scrub: [152, 152, 101, 224, 0, 0], cleared: [177, 145, 108, 238, 0, 0],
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
    const cover = landCoverAt(lc, cell);
    // Feather dry unrecorded land (e.g. south bank across the border) smoothly in wash(); keep unrecorded sea flat.
    if (!cover) return seaOrLake(x, z) ? tones.unknown : tones.unknown_land;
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
        // For unrecorded dry land (e.g. Hong Kong hills across the border), shade with continuous wild() relief
        // so transitions from recorded fields feather smoothly with zero cell-border seams.
        const unkWeight = ((a === tones.unknown_land ? 1 : 0) * (1 - s) + (b === tones.unknown_land ? 1 : 0) * s) * (1 - t)
          + ((c === tones.unknown_land ? 1 : 0) * (1 - s) + (d === tones.unknown_land ? 1 : 0) * s) * t;
        let r0 = mix(0), g0 = mix(1), b0 = mix(2);
        if (unkWeight > 0) {
          const [wr, wg, wb] = wildRgb(x, z);
          r0 += (wr - 163) * unkWeight;
          g0 += (wg - 171) * unkWeight;
          b0 += (wb - 134) * unkWeight;
        }
        px[k] = r0 + shade;
        px[k + 1] = g0 + shade;
        px[k + 2] = b0 + shade;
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

function yards(ctx: Brush, plots: readonly LivePlot[], scale = .8) {
  if (!plots.length) return;
  const fine = scale >= .4;
  const buckets = new Map<string, Path2D>();
  const bucket = (color: string) => {
    let p = buckets.get(color);
    if (!p) buckets.set(color, p = new Path2D());
    return p;
  };
  const paths = fine ? new Path2D() : null;
  for (const p of plots) {
    const [x, z] = p.centre, u = p.width / 2, v = p.depth / 2;
    const cs = Math.cos(p.yaw), sn = Math.sin(p.yaw);
    const wx = (lx: number, lz: number) => x + cs * lx - sn * lz;
    const wz = (lx: number, lz: number) => z + sn * lx + cs * lz;
    const earth = p.stage === 'yard' ? '#ae9065' : noise(z, x) < .5 ? '#c6ae80' : '#baaa79';
    const rings = fine ? ([0, 1, 2] as const) : ([1] as const);
    for (const i of rings) {
      const spread = 1.35 - i * .24, jitter = (k: number) => noise(x + i * 7 + k, z) - .5;
      const alpha = fine ? ['20', '36', '4a'][i]! : '68';
      const bp = bucket(earth + alpha);
      bp.moveTo(wx(-u * spread, v * (.72 + jitter(0))), wz(-u * spread, v * (.72 + jitter(0))));
      bp.lineTo(wx(-u * .68, -v * (.78 + jitter(1))), wz(-u * .68, -v * (.78 + jitter(1))));
      bp.lineTo(wx(u * (.14 + jitter(2)), -v * .87), wz(u * (.14 + jitter(2)), -v * .87));
      bp.lineTo(wx(u * (.87 + jitter(3)), -v * .32), wz(u * (.87 + jitter(3)), -v * .32));
      bp.lineTo(wx(u * spread, v * (.78 + jitter(4))), wz(u * spread, v * (.78 + jitter(4))));
      bp.lineTo(wx(u * (.3 + jitter(5)), v + 3 + jitter(6) * 3), wz(u * (.3 + jitter(5)), v + 3 + jitter(6) * 3));
      bp.closePath();
    }
    if (paths) {
      if (!p.id.startsWith('site:')) {
        paths.moveTo(wx(-u - 2, v + 3), wz(-u - 2, v + 3));
        paths.quadraticCurveTo(wx(0, v + 5), wz(0, v + 5), wx(u + 2, v + 3), wz(u + 2, v + 3));
      }
      const gate = u * (noise(x, z) - .5);
      paths.moveTo(wx(gate, v * .32), wz(gate, v * .32));
      paths.quadraticCurveTo(wx(gate, v * .85), wz(gate, v * .85), wx(gate + 1.8, v + 3), wz(gate + 1.8, v + 3));
    }
  }
  ctx.save();
  ctx.lineCap = ctx.lineJoin = 'round';
  for (const [color, bp] of buckets) { ctx.fillStyle = color; ctx.fill(bp); }
  if (paths) {
    ctx.strokeStyle = '#c4ab7852'; ctx.lineWidth = 6; ctx.stroke(paths);
    ctx.strokeStyle = '#dac29280'; ctx.lineWidth = 2.4; ctx.stroke(paths);
  }
  ctx.restore();
}

/** Width of a village lane's packed middle, inside its faint outer trace. */
const LANE = 6.5;
/** The same bend as the painted lane, as straight pieces that stop short of the river's channel. */
export function laneEarth([a, b, c]: readonly [Pair, Pair, Pair]): Pair[][] {
  const mix = (p: Pair, q: Pair, t: number): Pair => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  const from = mix(a, b, .8), to = mix(b, c, .2), points = [a, from];
  for (let i = 1; i <= 4; i++) points.push(mix(mix(from, b, i / 4), mix(b, to, i / 4), i / 4));
  points.push(c);
  return points.slice(1).map((q, i): Pair[] => [points[i]!, q])
    .filter(ends => ends.every(([x, z]) => riverClearance(x, z) > LANE));
}

function alleys(ctx: Brush, plots: readonly LivePlot[], centre: (cell: number) => Pair, writer?: SurfaceWriter) {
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
      if (writer) for (const piece of laneEarth([a, b, c])) writer.stroke(SurfaceRole.Earth, piece, LANE, 'round');
    }
  }
  stroke(ctx, '#bea6744a', 12);
  stroke(ctx, '#b9a374a8', LANE);
  stroke(ctx, '#e2cd9dd4', 3.4);
  ctx.restore();
}

// Paint edges first, then cover the seams where paths join a shared yard.
export function paintFrontage(ctx: Brush | undefined, polygons: Pair[][], writer?: SurfaceWriter) {
  if (writer) for (const polygon of polygons) writer.polygon(SurfaceRole.Paving, polygon);
  if (!ctx) return;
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
function doorsteps(ctx: Brush, city: LiveCity, writer?: SurfaceWriter) {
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
    const role = e.gate ? SurfaceRole.Paving : SurfaceRole.Earth;
    writer?.stroke(role, e.path, STREET, 'butt');
    writer?.polygon(role, e.court);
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

// Outside playable coverage: unrecorded sea keeps its flat colour and square edges (campaign-water.md);
// dry unrecorded land is already shaded continuously by wild() relief inside wash().
function outside(ctx: Brush, sc: Scene, slice: Slice, city: LiveCity, centre: (cell: number) => Pair, left: number, top: number, w: number, h: number, scale = .8) {
  const cover = slice.tick.landcover, { width } = sc.state.grid;
  const blankSea = city.cells.filter(cell => !(cover && landCoverAt(cover, cell)) && seaOrLake(cell % width, Math.floor(cell / width)));
  if (!blankSea.length) return;
  const step = scale < .4 ? 20 : 10;
  const layer = document.createElement('canvas');
  layer.width = Math.max(1, Math.round(w / step));
  layer.height = Math.max(1, Math.round(h / step));
  const brush = layer.getContext('2d')!, image = brush.createImageData(layer.width, layer.height);
  const px = image.data;
  for (const cell of blankSea) {
    const [x, z] = centre(cell);
    for (let v = z - 50; v < z + 50; v += step) for (let u = x - 50; u < x + 50; u += step) {
      const ix = Math.floor((u - left) / step), iz = Math.floor((v - top) / step);
      if (ix < 0 || iz < 0 || ix >= layer.width || iz >= layer.height) continue;
      const k = 4 * (iz * layer.width + ix);
      px[k] = 74; px[k + 1] = 127; px[k + 2] = 144; px[k + 3] = 255; // #4a7f90
    }
  }
  brush.putImageData(image, 0, 0);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(layer, left, top, w, h);
  ctx.restore();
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
function setAside(ctx: Brush, sc: Scene, places: CivicPlaces, city: LiveCity, left: number, top: number, w: number, h: number) {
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
    const step = 5;
    const layer = document.createElement('canvas');
    layer.width = Math.max(1, Math.round(w / step));
    layer.height = Math.max(1, Math.round(h / step));
    const brush = layer.getContext('2d')!, image = brush.createImageData(layer.width, layer.height);
    const px = image.data, isPark = cells === places.park;
    for (const c of here) {
      const x0 = c % width * size - 50, z0 = Math.floor(c / width) * size - 50;
      for (let z = z0; z < z0 + size; z += step) for (let x = x0; x < x0 + size; x += step) {
        const ix = Math.floor((x - left) / step), iz = Math.floor((z - top) / step);
        if (ix < 0 || iz < 0 || ix >= layer.width || iz >= layer.height) continue;
        const n = noise(x, z) * 8 + 10 * noise(Math.floor(x / 25), Math.floor(z / 25));
        const k = 4 * (iz * layer.width + ix);
        px[k] = (isPark ? 112 : 134) + n;
        px[k + 1] = (isPark ? 138 : 152) + n;
        px[k + 2] = (isPark ? 76 : 92) + n * .6;
        px[k + 3] = 255;
      }
    }
    brush.putImageData(image, 0, 0);
    ctx.drawImage(layer, left, top, w, h);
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
function leftovers(ctx: Brush, sc: Scene, slice: Slice, city: LiveCity, centre: (cell: number) => Pair, left: number, top: number, w: number, h: number) {
  const spare = spareLand(sc, slice, city, noise), { width } = sc.state.grid;
  if (!spare.size) return;
  const step = 5;
  const layer = document.createElement('canvas');
  layer.width = Math.max(1, Math.round(w / step));
  layer.height = Math.max(1, Math.round(h / step));
  const brush = layer.getContext('2d')!, image = brush.createImageData(layer.width, layer.height);
  const px = image.data;
  for (const [cell, use] of spare) {
    const [x, z] = centre(cell);
    const [r, g, b] = use === 'yard' ? [178, 156, 118] : use === 'nursery' ? [138, 142, 88] : [128, 152, 92];
    for (let v = -50; v < 50; v += step) for (let u = -50; u < 50; u += step) {
      const edge = Math.min(50 - Math.abs(u + 2.5), 50 - Math.abs(v + 2.5));
      if (edge < 5 && noise(x + u, z + v) < .4) continue;
      const ix = Math.floor((x + u - left) / step), iz = Math.floor((z + v - top) / step);
      if (ix < 0 || iz < 0 || ix >= layer.width || iz >= layer.height) continue;
      const n = 9 * noise(x + u, z + v) + 9 * noise(Math.floor((x + u) / 20), Math.floor((z + v) / 20));
      const k = 4 * (iz * layer.width + ix);
      px[k] = r! + n;
      px[k + 1] = g! + n;
      px[k + 2] = b! + n * .7;
      px[k + 3] = 255;
    }
  }
  brush.putImageData(image, 0, 0);
  ctx.save();
  ctx.drawImage(layer, left, top, w, h);
  ctx.lineCap = ctx.lineJoin = 'round';
  for (const [cell, use] of spare) {
    const [x, z] = centre(cell);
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

/** Everything painted on the land. The board and the scenery beyond it share this, so their fields and yards meet. */
export function ground(ctx: Brush, sc: Scene, slice: Slice, city: LiveCity, left: number, top: number, w: number, h: number, scale = .8, writer?: SurfaceWriter) {
  const centre = centreOf(sc);
  paddies(ctx, left, top, w, h, slice, scale);
  wash(ctx, sc, slice, city, left, top, w, h);
  settled(ctx, sc, slice, city, centre, false);
  const layout = frontageLayout(sc, slice, city), own = treated(layout.groups);
  yards(ctx, city.plots.filter(p => !own.has(p)), scale);
  paintNeighbourhoods(ctx, layout.groups, scale, writer);
  alleys(ctx, city.plots, centre, writer);
  verges(ctx, sc, slice, city.cells, noise, scale);
  // The verge includes a drainage strip. Carry cleared drives across it to
  // the shoulder, otherwise a ditch appears between the gate and the yard.
  paintFrontage(ctx, layout.paving, writer);
  settled(ctx, sc, slice, city, centre, true);
  const places = civicPlaces(sc.state, slice, noise);
  setAside(ctx, sc, places, city, left, top, w, h);
  leftovers(ctx, sc, slice, city, centre, left, top, w, h);
  doorsteps(ctx, city, writer);
  outside(ctx, sc, slice, city, centre, left, top, w, h, scale);
  waterways(ctx, sc, slice, left, top, w, h);
}

/** The traced river, given way to where the record already has open water, with its strokes kept off every deck. */
export function waterways(ctx: Brush, sc: Scene, slice: Slice, left: number, top: number, w: number, h: number) {
  const { water, deck } = surfacesOf(sc, slice);
  paintRivers(ctx, left, top, w, h, noise, { open: (x, z) => water(x, z) === 'water', deck: (x, z) => deck(x, z, 4) });
}

export function terrain(sc: Scene, slice: Slice, city: LiveCity, surfaces?: SurfaceConsumer) {
  const centre = centreOf(sc);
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
  const grid = surfaces && createSurfaceGrid(left, top, w, h);
  ground(ctx, sc, slice, city, left, top, w, h, .8, grid && surfaceWriter(grid));

  // World-anchored fine grain at native texel pitch, including the worn yard surfaces.
  const tile = document.createElement('canvas');
  tile.width = tile.height = 157;
  const brush = tile.getContext('2d')!, grain = brush.createImageData(tile.width, tile.height);
  for (let k = 0; k < grain.data.length; k += 4) {
    const n = noise(k, 47) - .5;
    grain.data[k] = grain.data[k + 1] = grain.data[k + 2] = n > 0 ? 255 : 0;
    grain.data[k + 3] = Math.abs(n) * 26;
  }
  brush.putImageData(grain, 0, 0);
  ctx.save();
  ctx.scale(1.25, 1.25);
  ctx.fillStyle = ctx.createPattern(tile, 'repeat')!;
  ctx.fillRect(left * .8, top * .8, canvas.width, canvas.height);
  ctx.restore();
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
  if (grid) surfaces?.board(grid, plane);
  return plane;
}
