import type { SurfaceConsumer } from './campaign-surface-view.js';
import { clipSurfaceWriter, fillSurface, createSurfaceGrid, surfaceWriter, SurfaceRole, type SurfaceWriter } from './campaign-surfaces.js';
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
import { developedCells, insideRing, marketLanes, marketMouths, marketRing, marketStreets, nearLanes, villageClearance, yardOf } from './old-town.js';
import { landNow } from './land-now.js';

type Brush = CanvasRenderingContext2D;

// Both contexts use the same 2D drawing subset. No DOM layout or event APIs.
function scratchCanvas(): HTMLCanvasElement {
  return typeof document === 'undefined' ? new OffscreenCanvas(1, 1) as unknown as HTMLCanvasElement
    : document.createElement('canvas');
}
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

function* paddies(ctx: Brush | undefined, left: number, top: number, w: number, h: number, slice: Slice, scale = .8, writer?: SurfaceWriter) {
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
  if (ctx) {
    ctx.fillStyle = '#717640';
    ctx.fillRect(left, top, w, h);
  }
  // Flush physical boundaries after all field interiors, just like the colour batches.
  if (writer) fillSurface(writer, SurfaceRole.Vegetation, left, top, w, h);
  const banks: [Pair, Pair, number][] | undefined = writer && [];

  const fine = scale >= .4;
  const fills = new Map<string, Path2D>();
  const shades = new Map<string, Path2D>();
  const bucket = (map: Map<string, Path2D>, color: string) => {
    let p = map.get(color);
    if (!p) map.set(color, p = new Path2D());
    return p;
  };
  const outline = ctx && new Path2D();
  const rowsNormal = ctx && new Path2D(), rowsFlood = ctx && new Path2D();
  const bund = ctx && new Path2D();
  const majorBase = ctx && new Path2D(), majorNormal = ctx && new Path2D(), majorFlood = ctx && new Path2D();

  for (let j = Math.floor(top / 33) - 3; j <= (top + h) / 33 + 2; j++) {
    if (j % 16 === 0 && h > 512) yield;
    for (let i = Math.floor(left / 56) - 3; i <= (left + w) / 56 + 2; i++) {
      const a = corner(i, j), b = corner(i + 1, j), c = corner(i + 1, j + 1), d = corner(i, j + 1);
      const minX = Math.min(a[0], b[0], c[0], d[0]), maxX = Math.max(a[0], b[0], c[0], d[0]);
      const minZ = Math.min(a[1], b[1], c[1], d[1]), maxZ = Math.max(a[1], b[1], c[1], d[1]);
      if (maxX < left || minX > left + w || maxZ < top || minZ > top + h) continue;
      if (covered(minX, maxX, minZ, maxZ)) continue;

      const bi = Math.floor(i / 3), bj = Math.floor(j / 4), block = noise(bi, bj);
      // Neighbouring plots share a crop; a few differ, so blocks read before single fields.
      const seed = noise(i, -j), flooded = seed < .25 && damp((a[0] + c[0]) / 2, (a[1] + c[1]) / 2);
      if (writer && flooded) writer.polygon(SurfaceRole.Flooded, [a, b, c, d]);
      if (ctx) {
        const crop = noise(bi + 4001, bj);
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
          outline!.moveTo(...a); outline!.lineTo(...b);
          outline!.moveTo(...a); outline!.lineTo(...d);
        }
      }
      if (fine && banks) banks.push([a, b, 1.6], [a, d, 1.6]);
      const [u, v] = block < .42 ? [d, b] : [b, d];
      const addRow = (target: Path2D | undefined, t: number, earth = false) => {
        const x = a[0] + (u[0] - a[0]) * t, z = a[1] + (u[1] - a[1]) * t;
        const ex = v[0] + (c[0] - v[0]) * t, ez = v[1] + (c[1] - v[1]) * t;
        target?.moveTo(x, z);
        target?.lineTo(ex, ez);
        if (earth) banks?.push([[x, z], [ex, ez], 2.4]);
      };
      if (fine) {
        const rows = Math.round(Math.hypot(u[0] - a[0], u[1] - a[1]) / (5.5 + 1.5 * seed));
        const target = flooded ? rowsFlood : rowsNormal;
        if (target) for (let n = 1; n < rows; n++) addRow(target, n / rows);
        addRow(bund, .04, true);
        if (seed > .64) addRow(bund, .35 + .26 * noise(i, j), true);
      }
      if (j % 4 === 0 || i % 5 === 0) {
        const end = j % 4 === 0 ? b : d;
        banks?.push([a, end, 4.4]);
        majorBase?.moveTo(...a); majorBase?.lineTo(...end);
        const topPath = flooded ? majorFlood : majorNormal;
        topPath?.moveTo(...a); topPath?.lineTo(...end);
      }
    }
  }

  yield;
  if (writer && banks) for (const [a, b, width] of banks) writer.stroke(SurfaceRole.Earth, [a, b], width, 'butt');
  if (!ctx) return;
  for (const [color, path] of fills) { ctx.fillStyle = color; ctx.fill(path); }
  if (fine && shades.size) {
    ctx.save();
    ctx.globalAlpha = .45;
    for (const [color, path] of shades) { ctx.fillStyle = color; ctx.fill(path); }
    ctx.restore();
  }
  if (fine) {
    ctx.strokeStyle = '#59633490'; ctx.lineWidth = 1.6; ctx.stroke(outline!);
    ctx.strokeStyle = '#fff1ae40'; ctx.lineWidth = 1.4; ctx.stroke(rowsNormal!);
    ctx.strokeStyle = '#c4dd9c88'; ctx.lineWidth = 1.4; ctx.stroke(rowsFlood!);
    ctx.strokeStyle = '#555c32aa'; ctx.lineWidth = 2.4; ctx.stroke(bund!);
    ctx.strokeStyle = '#d7c483'; ctx.lineWidth = 1.1; ctx.stroke(bund!);
  }
  ctx.strokeStyle = '#55633e'; ctx.lineWidth = 4.4; ctx.stroke(majorBase!);
  ctx.strokeStyle = '#beb17c'; ctx.lineWidth = 2.4; ctx.stroke(majorNormal!);
  ctx.strokeStyle = '#82aa92'; ctx.lineWidth = 2.4; ctx.stroke(majorFlood!);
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
  /** Leave the paddy grid intact where the crop still dominates. */
  substrate(cell: number, tone: Tone): SurfaceRole | undefined;
  /** The water that surely covers a point, clear of any bank. */
  water(x: number, z: number): WaterRole | undefined;
  /** Is a road deck, its approach or the railway over a point, within `room` metres? */
  deck(x: number, z: number, room: number): boolean;
}

const ripple = (x: number, z: number) => Math.sin(.084 * x + .039 * z) + Math.cos(.061 * z - .032 * x);
/** How far a point `u` metres off a square's middle has gone over to its neighbour, .5 at the edge. */
const over = (u: number, warp: number) => .5 * smooth((u - 14 + warp * u * (50 - u)) / 36);

const known = new WeakMap<Scene['state'], { slice: Slice; surfaces: Surfaces }>();
/** The cover of every square as the painter shows it. Kept per state: a turn makes a new one. */
export function surfacesOf(sc: Scene, slice: Slice): Surfaces {
  const old = known.get(sc.state);
  if (old?.slice === slice) return old.surfaces;
  const { width, height } = sc.state.grid, lc = landNow(sc.state, slice);
  const worked = new Set([...sc.state.cellWorks.filter(w => w.workDone > 0).map(w => w.cell), ...cellsOfRuns(sc.state.servicedLand, sc.state.grid)]);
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
  let filled: Set<number> | undefined;
  const substrate = (cell: number, tone: Tone) => {
    if (tone === tones.pond || tone === tones.water) return SurfaceRole.Water;
    if (tone === tones.tidal_flat || tone === tones.worked || tone === tones.transport_yard ||
        tone === tones.town || tone === tones.village) return SurfaceRole.Earth;
    if (tone === tones.hill || tone === tones.unknown_land) return SurfaceRole.Vegetation;
    if (tone === tones.unknown) return undefined;
    filled ??= new Set(sc.state.filled);
    if (filled.has(cell)) return SurfaceRole.Earth;
    if (around(cell) >= .5) return SurfaceRole.Vegetation;
    if (idle(cell) >= .5) return bareField(cell) ? SurfaceRole.Earth : SurfaceRole.Vegetation;
    return tone === tones.lowland_farm || (lc && landCoverAt(lc, cell) === 'lowland_farm')
      ? undefined : SurfaceRole.Vegetation;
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
  const made = { at, substrate, water, deck };
  known.set(sc.state, { slice, surfaces: made });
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

function mixWash(a: Tone, b: Tone, c: Tone, d: Tone, s: number, t: number, n: 0 | 1 | 2 | 3 | 4 | 5) {
  return (a[n] + s * (b[n] - a[n])) * (1 - t) + (c[n] + s * (d[n] - c[n])) * t;
}
const bankEdge = (wet: number, wave: number, grit: number) => wet + .044 * wave + .08 * grit;
const bankAlpha = (wet: number) => smooth((wet - .12) / .28) * smooth((.87 - wet) / .17);

// Use the same neighbouring tones and warped wash as colour, at role texel centres.
// Only shore cells need a per-texel test. The two inner bands are shallow water.
function paintCover(writer: SurfaceWriter, surface: Surfaces, sc: Scene, city: LiveCity) {
  const { at, substrate } = surface;
  for (const cell of city.cells) {
    const [i, j] = cellFromIndex(cell, sc.state.grid), a = at(i, j);
    const role = substrate(cell, a), cx = i * size, cz = j * size;
    if (role !== undefined) fillSurface(writer, role, cx - 50, cz - 50, size, size);
    if (a === tones.tidal_flat || a === tones.unknown) continue;
    for (const dx of [-1, 1]) for (const dz of [-1, 1]) {
      const b = at(i + dx, j), c = at(i, j + dz), d = at(i + dx, j + dz);
      if (a[5] === b[5] && a[5] === c[5] && a[5] === d[5]) continue;
      // The 25th texel lies on the centreline. Visit it once.
      for (let v = dz < 0 ? 4 : 0; v < 50; v += 4) for (let u = dx < 0 ? 4 : 0; u < 50; u += 4) {
        const x = cx + dx * u, z = cz + dz * v;
        const wave = ripple(x, z), grit = noise(x, z) - .5, warp = (wave * 5 + grit * 7) / 700;
        const s = over(u, warp), t = over(v, -warp);
        const wet = mixWash(a, b, c, d, s, t, 5);
        if (wet <= .12 || wet >= .87 || bankAlpha(wet) < .5) continue;
        const edge = a[5] ? bankEdge(wet, wave, grit) : .4;
        if (edge < .61) fillSurface(writer, edge < .5 ? SurfaceRole.Vegetation : SurfaceRole.Earth, x - 2, z - 2, 4, 4);
      }
    }
  }
}

// One board of world-aligned, unscaled 5 m samples per state. The edge
// interpolation always reads outside the board. Never cache wet roles or ink.
export interface WashSamples { left: number; top: number; image: ImageData }
const samples = new WeakMap<Scene['state'], { slice: Slice; wash: WashSamples }>();

export function boardWash(sc: Scene, slice: Slice) {
  const old = samples.get(sc.state);
  return old?.slice === slice ? old.wash : undefined;
}

export function rememberWash(sc: Scene, slice: Slice, wash: WashSamples) {
  samples.set(sc.state, { slice, wash });
}

/** Copy only a whole cell's exact samples. Fractional offsets or an edge miss
 * fall through to normal painting. */
export function copyWashCell(old: WashSamples, image: ImageData, left: number, top: number, x: number, z: number) {
  const side = size / 5, u = (x - old.left) / 5, v = (z - old.top) / 5;
  if (u < 0 || v < 0 || u + side > old.image.width || v + side > old.image.height ||
      !Number.isInteger(u) || !Number.isInteger(v)) return false;
  const a = (x - left) / 5, b = (z - top) / 5;
  for (let row = 0; row < side; row++) {
    const start = ((v + row) * old.image.width + u) * 4;
    image.data.set(old.image.data.subarray(start, start + side * 4), ((b + row) * image.width + a) * 4);
  }
  return true;
}

// One coarse wash (5 m samples), upsampled by canvas. Read outside the board for
// slopes and shores so a recentered window never becomes a new coastline.
function* wash(ctx: Brush | undefined, sc: Scene, slice: Slice, city: LiveCity, left: number, top: number, w: number, h: number, writer?: SurfaceWriter, board = false) {
  if (writer) paintCover(writer, surfacesOf(sc, slice), sc, city);
  if (!ctx) return;
  const { at, water, deck } = surfacesOf(sc, slice), roles = new Set<WaterRole>();
  const layer = scratchCanvas();
  layer.width = w / 5;
  layer.height = h / 5;
  const brush = layer.getContext('2d')!, image = brush.createImageData(layer.width, layer.height);
  const px = image.data;
  const old = board && boardWash(sc, slice);
  let painted = 0;
  const rise = (i: number, j: number) => at(i + 1, j)[4] - at(i - 1, j)[4]
    + .65 * (at(i, j + 1)[4] - at(i, j - 1)[4]);
  for (const cell of city.cells) {
    if (++painted % 64 === 0) yield;
    const [i, j] = cellFromIndex(cell, sc.state.grid), a = at(i, j), role = roleOf.get(a);
    const look = role && WATER[role];
    if (role) roles.add(role);
    if (old && copyWashCell(old, image, left, top, i * size - 50, j * size - 50)) continue;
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
        const mix = (n: 0 | 1 | 2 | 3 | 4 | 5) => mixWash(a, b, c, d, s, t, n);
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
          const edge = look ? bankEdge(wet, wave, grit) : .4;
          const bank = !look || edge < .5 ? 0x78854e : look.edge[edge < .61 ? 1 : edge < .69 ? 2 : 3];
          const alpha = bankAlpha(wet);
          for (let n = 0; n < 3; n++) {
            const color = (bank >> (16 - n * 8)) & 255;
            px[k + n] = px[k + n]! * (1 - alpha) + (color + shade) * alpha;
          }
          px[k + 3] = px[k + 3]! * (1 - alpha) + 255 * alpha;
        }
      }
    }
  }
  if (board) rememberWash(sc, slice, { left, top, image });
  brush.putImageData(image, 0, 0);
  ctx.drawImage(layer, left, top, w, h);
  // A stroke may start in the next tile, so its own square decides, not this rectangle.
  for (const role of roles) {
    paintMarks(ctx, role, marksIn(role, [left, top, w, h],
      (x, z) => water(x, z) === role && riverClearance(x, z) > 12 && !deck(x, z, 4)));
  }
}

// Subdivide to <= 1/8 m chord error. Only the role grid needs flattened curves.
function quadratic(points: Pair[], b: Pair, c: Pair) {
  const a = points.at(-1)!;
  const count = Math.max(1, Math.ceil(Math.sqrt(2 * Math.hypot(a[0] - 2 * b[0] + c[0], a[1] - 2 * b[1] + c[1]))));
  for (let i = 1; i <= count; i++) {
    const t = i / count, u = 1 - t;
    points.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
  }
}

function yards(ctx: Brush | undefined, plots: readonly LivePlot[], scale = .8, writer?: SurfaceWriter) {
  if (!plots.length) return;
  const fine = scale >= .4;
  const buckets = new Map<string, Path2D>();
  const bucket = (color: string) => {
    let p = buckets.get(color);
    if (!p) buckets.set(color, p = new Path2D());
    return p;
  };
  const paths = ctx && fine ? new Path2D() : null;
  for (const p of plots) {
    const [x, z] = p.centre, u = p.width / 2, v = p.depth / 2;
    const cs = Math.cos(p.yaw), sn = Math.sin(p.yaw);
    const wx = (lx: number, lz: number) => x + cs * lx - sn * lz;
    const wz = (lx: number, lz: number) => z + sn * lx + cs * lz;
    const earth = p.stage === 'yard' ? '#ae9065' : noise(z, x) < .5 ? '#c6ae80' : '#baaa79';
    const rings = ctx && fine ? ([0, 1, 2] as const) : ([1] as const);
    for (const i of rings) {
      const spread = 1.35 - i * .24, jitter = (k: number) => noise(x + i * 7 + k, z) - .5;
      const alpha = fine ? ['20', '36', '4a'][i]! : '68';
      const bp = ctx && bucket(earth + alpha);
      // The middle ring is the compacted pad at both scales. The other rings feather its edge.
      const ring: Pair[] | undefined = writer && i === 1 ? [] : undefined;
      const vertex = (lx: number, lz: number, first = false) => {
        const x = wx(lx, lz), z = wz(lx, lz);
        if (first) bp?.moveTo(x, z); else bp?.lineTo(x, z);
        ring?.push([x, z]);
      };
      vertex(-u * spread, v * (.72 + jitter(0)), true);
      vertex(-u * .68, -v * (.78 + jitter(1)));
      vertex(u * (.14 + jitter(2)), -v * .87);
      vertex(u * (.87 + jitter(3)), -v * .32);
      vertex(u * spread, v * (.78 + jitter(4)));
      vertex(u * (.3 + jitter(5)), v + 3 + jitter(6) * 3);
      bp?.closePath();
      if (ring) writer?.polygon(SurfaceRole.Earth, ring);
    }
    if (fine) {
      const trail = (ax: number, az: number, bx: number, bz: number, cx: number, cz: number) => {
        const x0 = wx(ax, az), z0 = wz(ax, az), x1 = wx(bx, bz), z1 = wz(bx, bz), x2 = wx(cx, cz), z2 = wz(cx, cz);
        paths?.moveTo(x0, z0);
        paths?.quadraticCurveTo(x1, z1, x2, z2);
        if (writer) {
          const walk: Pair[] = [[x0, z0]];
          quadratic(walk, [x1, z1], [x2, z2]);
          writer.stroke(SurfaceRole.Earth, walk, 2.4, 'round');
        }
      };
      if (!p.id.startsWith('site:')) trail(-u - 2, v + 3, 0, v + 5, u + 2, v + 3);
      const gate = u * (noise(x, z) - .5);
      trail(gate, v * .32, gate, v * .85, gate + 1.8, v + 3);
    }
  }
  if (!ctx) return;
  ctx.save();
  ctx.lineCap = ctx.lineJoin = 'round';
  for (const [color, bp] of buckets) { ctx.fillStyle = color; ctx.fill(bp); }
  if (paths) {
    ctx.strokeStyle = '#c4ab7852'; ctx.lineWidth = 6; ctx.stroke(paths);
    ctx.strokeStyle = '#dac29280'; ctx.lineWidth = 2.4; ctx.stroke(paths);
  }
  ctx.restore();
}

function alleys(ctx: Brush | undefined, plots: LivePlot[], centre: (cell: number) => Pair, writer?: SurfaceWriter) {
  const drawn = new Set<number>();
  if (ctx) {
    ctx.save();
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.beginPath();
  }
  for (const plot of plots) {
    if (!plot.id.startsWith('site:') || drawn.has(plot.cell)) continue;
    drawn.add(plot.cell);
    const site = plot.id.split(':')[1]!;
    for (const [a, b, c] of settlementLanes(site, centre(plot.cell))) {
      const from: Pair = [b[0] * .8 + a[0] * .2, b[1] * .8 + a[1] * .2];
      const to: Pair = [b[0] * .8 + c[0] * .2, b[1] * .8 + c[1] * .2];
      ctx?.moveTo(...a);
      ctx?.lineTo(...from);
      ctx?.quadraticCurveTo(...b, ...to);
      ctx?.lineTo(...c);
      if (writer) {
        const lane: Pair[] = [a, from];
        quadratic(lane, b, to);
        lane.push(c);
        writer.stroke(SurfaceRole.Earth, lane, 6.5, 'round');
      }
    }
  }
  if (!ctx) return;
  stroke(ctx, '#bea6744a', 12);
  stroke(ctx, '#b9a374a8', 6.5);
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
function doorsteps(ctx: Brush | undefined, city: LiveCity, writer?: SurfaceWriter) {
  if (writer) for (const e of city.entrances) {
    const role = e.gate ? SurfaceRole.Paving : SurfaceRole.Earth;
    writer.stroke(role, e.path, STREET, 'butt');
    writer.polygon(role, e.court);
  }
  if (!ctx) return;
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

// Outside playable coverage: unrecorded sea keeps its flat colour and square edges (campaign-water.md);
// dry unrecorded land is already shaded continuously by wild() relief inside wash().
function outside(ctx: Brush | undefined, sc: Scene, slice: Slice, city: LiveCity, centre: (cell: number) => Pair, left: number, top: number, w: number, h: number, scale = .8, writer?: SurfaceWriter) {
  const cover = slice.tick.landcover, { width } = sc.state.grid;
  const blankSea = city.cells.filter(cell => !(cover && landCoverAt(cover, cell)) && seaOrLake(cell % width, Math.floor(cell / width)));
  if (writer) for (const cell of blankSea) {
    const [x, z] = centre(cell);
    fillSurface(writer, SurfaceRole.Water, x - 50, z - 50, size, size);
  }
  if (!ctx || !blankSea.length) return;
  const step = scale < .4 ? 20 : 10;
  const layer = scratchCanvas();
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
function settled(ctx: Brush | undefined, sc: Scene, slice: Slice, city: LiveCity, centre: (cell: number) => Pair, market: boolean, writer?: SurfaceWriter) {
  const developed = market ? developedCells(sc.state) : villageClearance(sc);
  const available = writer && new Set<number>();
  ctx?.save();
  ctx?.beginPath();
  for (const cell of city.cells) if (!developed.has(cell)) {
    available?.add(cell);
    const [x, z] = centre(cell);
    ctx?.rect(x - 50, z - 50, size, size);
  }
  ctx?.clip();
  if (ctx) ctx.lineCap = ctx.lineJoin = 'round';
  const clipped = writer && available && clipSurfaceWriter(writer, (x, z) =>
    available.has(Math.round(z / size) * sc.state.grid.width + Math.round(x / size)));
  const trace = (points: readonly Pair[], closed = false, widthM = 0) => {
    const path: Pair[] | undefined = clipped && [];
    points.forEach((p, i) => {
      const q = planToWorld(p, size);
      if (!i && closed) ctx?.moveTo(...q); else ctx?.lineTo(...q);
      path?.push(q);
    });
    if (closed) ctx?.closePath();
    if (path && clipped) {
      if (closed) clipped.polygon(SurfaceRole.Earth, path);
      else clipped.stroke(SurfaceRole.Earth, path, widthM, 'round');
    }
  };
  // The market fills its outline. Beside it the ground is only trodden round the houses that still stand.
  const patches = market ? [marketRing] : city.houses.filter(h => !h.market).map(h => yardOf(h));
  if (patches.length) {
    ctx?.beginPath();
    for (const patch of patches) trace(patch, true);
    if (ctx) {
      const earth = market ? '#b59d77' : '#b8a57a';
      for (const [w, a] of market ? [[34, '30'], [20, '48'], [8, '70']] as const : [[14, '30'], [7, '58']] as const) stroke(ctx, earth + a, w);
      ctx.fillStyle = earth + (market ? 'ff' : 'd8');
      ctx.fill();
    }
  }
  if (!market) for (const lane of nearLanes) {
    ctx?.beginPath();
    trace(lane.points, false, lane.half * 2 * size);
    if (ctx) stroke(ctx, '#cdb98f', lane.half * 2 * size);
  }
  if (market) {
    // Only the physical lane, never its feathered edge, replaces the substrate.
    ctx?.beginPath();
    for (const lane of marketLanes) trace(lane, true);
    if (ctx) {
      stroke(ctx, '#8f754d54', 3.6);
      ctx.fillStyle = '#d3bf98';
      ctx.fill();
    }
    for (const path of marketFronts(sc, slice, city).thresholds) {
      clipped?.polygon(SurfaceRole.Paving, path);
      if (!ctx) continue;
      ctx.beginPath();
      for (const point of path) ctx.lineTo(...point);
      ctx.closePath();
      ctx.fillStyle = '#bfb299';
      ctx.fill();
      stroke(ctx, '#76614788', .8);
    }
    for (const street of marketStreets) {
      ctx?.beginPath();
      trace(street, false, 7.6);
      if (ctx) {
        stroke(ctx, '#8f7a5b', 10);
        stroke(ctx, '#d9c7a1', 7.6);
      }
    }
    for (const mouth of marketMouths) {
      ctx?.beginPath();
      trace(mouth, true);
      if (ctx) {
        ctx.fillStyle = '#d9c7a1';
        ctx.fill();
      }
    }
  }
  ctx?.restore();
}

// Lawn, lake and paths on the land set aside for the park and the compound, over the fields that were there.
function setAside(ctx: Brush | undefined, sc: Scene, places: CivicPlaces, city: LiveCity, left: number, top: number, w: number, h: number, writer?: SurfaceWriter) {
  const { width } = sc.state.grid;
  // Trace the same rounded shore for the fill and its exposed bank.
  const soft = (points: readonly Pair[], clipped?: SurfaceWriter) => {
    const ring: Pair[] | undefined = clipped && [];
    ctx?.beginPath();
    for (let i = 0; i <= points.length; i++) {
      const p = points[i % points.length]!, q = points[(i + 1) % points.length]!;
      const mid: Pair = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      if (i) {
        ctx?.quadraticCurveTo(...p, ...mid);
        if (ring) quadratic(ring, p, mid);
      } else {
        ctx?.moveTo(...mid);
        ring?.push(mid);
      }
    }
    ctx?.closePath();
    if (ring && clipped) {
      clipped.stroke(SurfaceRole.Earth, ring, 9, 'round');
      clipped.polygon(SurfaceRole.Water, ring);
    }
  };
  for (const cells of [places.park, places.civic]) {
    const here = city.cells.filter(c => cells.has(c));
    if (!here.length) continue;
    const available = writer && new Set(here);
    const clipped = writer && available && clipSurfaceWriter(writer, (x, z) =>
      available.has(Math.round(z / size) * width + Math.round(x / size)));
    if (writer) for (const c of here) {
      fillSurface(writer, SurfaceRole.Vegetation, c % width * size - 50, Math.floor(c / width) * size - 50, size, size);
    }
    if (ctx) {
      ctx.save();
      ctx.beginPath();
      for (const c of here) ctx.rect(c % width * size - 50, Math.floor(c / width) * size - 50, size, size);
      ctx.clip();
      const step = 5;
      const layer = scratchCanvas();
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
    }
    if (cells === places.park) {
      for (const path of places.paths) {
        clipped?.stroke(SurfaceRole.Earth, path, 5.4, 'round');
        if (!ctx) continue;
        ctx.beginPath();
        for (const p of path) ctx.lineTo(...p);
        stroke(ctx, '#a08a62', 5.4);
        stroke(ctx, '#d8c49a', 3.8);
      }
      if (places.lake) {
        soft(lake, clipped);
        if (!ctx) continue;
        stroke(ctx, '#b9a878', 9);
        ctx.fillStyle = '#4f8d8a';
        ctx.fill();
        stroke(ctx, '#7fb0a2', 2.4);
        const inside = (x: number, z: number) => [[0, 0], [9, 0], [-9, 0], [0, 9], [0, -9]].every(([a, b]) => insideRing([x + a!, z + b!], lake));
        const xs = lake.map(p => p[0]), zs = lake.map(p => p[1]), x0 = Math.min(...xs), z0 = Math.min(...zs);
        paintMarks(ctx, 'lake', marksIn('lake', [x0, z0, Math.max(...xs) - x0, Math.max(...zs) - z0], inside));
      }
    } else for (const p of places.paving) {
      if (clipped) fillSurface(clipped, SurfaceRole.Paving, p.x - p.w / 2, p.z - p.d / 2, p.w, p.d);
      if (!ctx) continue;
      ctx.fillStyle = '#c3b99f';
      ctx.fillRect(p.x - p.w / 2, p.z - p.d / 2, p.w, p.d);
    }
    ctx?.restore();
  }
}

// The ground of gardens, courts, nurseries and yards on spare land. Their edges stay ragged against the fields.
function leftovers(ctx: Brush | undefined, sc: Scene, slice: Slice, city: LiveCity, centre: (cell: number) => Pair, left: number, top: number, w: number, h: number, writer?: SurfaceWriter) {
  const spare = spareLand(sc, slice, city, noise), { width } = sc.state.grid;
  if (!spare.size) return;
  const step = 5;
  const layer = ctx && scratchCanvas();
  if (layer) {
    layer.width = Math.max(1, Math.round(w / step));
    layer.height = Math.max(1, Math.round(h / step));
  }
  const brush = layer?.getContext('2d'), image = layer && brush?.createImageData(layer.width, layer.height);
  const px = image?.data;
  for (const [cell, use] of spare) {
    const [x, z] = centre(cell);
    const [r, g, b] = use === 'yard' ? [178, 156, 118] : use === 'nursery' ? [138, 142, 88] : [128, 152, 92];
    for (let v = -50; v < 50; v += step) for (let u = -50; u < 50; u += step) {
      const edge = Math.min(50 - Math.abs(u + 2.5), 50 - Math.abs(v + 2.5));
      if (edge < 5 && noise(x + u, z + v) < .4) continue;
      if (writer) fillSurface(writer, use === 'yard' ? SurfaceRole.Earth : SurfaceRole.Vegetation, x + u, z + v, step, step);
      if (!px || !layer) continue;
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
  if (ctx && layer && image && brush) {
    brush.putImageData(image, 0, 0);
    ctx.save();
    ctx.drawImage(layer, left, top, w, h);
    ctx.lineCap = ctx.lineJoin = 'round';
  }
  for (const [cell, use] of spare) {
    const [x, z] = centre(cell);
    if (use === 'garden') {
      // Paths lead from the middle to the sides that have a street or another garden.
      const ways = ([[1, 0], [0, 1], [-1, 0], [0, -1]] as const).filter(([dx, dz]) => {
        const c = cell + dx + dz * width;
        return spare.get(c) === 'garden' || sc.roads.includes(c);
      });
      if (writer) {
        const loop: Pair[] = Array.from({ length: 33 }, (_, i) => {
          const angle = i * Math.PI / 16;
          return [x + Math.cos(angle) * 17, z + Math.sin(angle) * 13];
        });
        writer.stroke(SurfaceRole.Earth, loop, 4.6, 'round');
        for (const [dx, dz] of ways) writer.stroke(SurfaceRole.Earth,
          [[x + dx * 17, z + dz * 13], [x + dx * 49, z + dz * 49]], 4.6, 'round');
      }
      if (!ctx) continue;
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
        if (writer) fillSurface(writer, SurfaceRole.Paving, x + side * 18 - 8, z - 14, 16, 28);
        if (!ctx) continue;
        ctx.fillStyle = side < 0 ? '#b27a5c' : '#9aa08c';
        ctx.fillRect(x + side * 18 - 8, z - 14, 16, 28);
        ctx.beginPath();
        ctx.rect(x + side * 18 - 7, z - 13, 14, 26);
        ctx.moveTo(x + side * 18 - 7, z);
        ctx.lineTo(x + side * 18 + 7, z);
        stroke(ctx, '#efe6d2', 1);
      }
    } else if (use === 'nursery') {
      ctx?.beginPath();
      for (let v = -40; v <= 40; v += 8) {
        ctx?.moveTo(x - 42, z + v);
        ctx?.lineTo(x + 42, z + v);
        if (writer) {
          const row: Pair[] = [[x - 42, z + v], [x + 42, z + v]];
          writer.stroke(SurfaceRole.Earth, row, 5, 'round');
          writer.stroke(SurfaceRole.Vegetation, row, 2.6, 'round');
        }
      }
      if (!ctx) continue;
      stroke(ctx, '#8b7a51', 5);
      stroke(ctx, '#6f8f49', 2.6);
    }
  }
  ctx?.restore();
}

const centreOf = (sc: Scene) => (cell: number) => planToWorld(cellCentrePlan(...cellFromIndex(cell, sc.state.grid)), size);

// Horizon tiles and initial loads consume the same layers synchronously.
function finish<T>(steps: Generator<void, T>) {
  let step = steps.next();
  while (!step.done) step = steps.next();
  return step.value;
}

/** Everything painted on the land. The board and the scenery beyond it share this, so their fields and yards meet. */
export function ground(ctx: Brush | undefined, sc: Scene, slice: Slice, city: LiveCity, left: number, top: number, w: number, h: number, scale = .8, writer?: SurfaceWriter) {
  finish(groundSteps(ctx, sc, slice, city, left, top, w, h, scale, writer));
}

function* groundSteps(ctx: Brush | undefined, sc: Scene, slice: Slice, city: LiveCity, left: number, top: number, w: number, h: number, scale = .8, writer?: SurfaceWriter, board = false) {
  const centre = centreOf(sc);
  yield* paddies(ctx, left, top, w, h, slice, scale, writer);
  yield;
  yield* wash(ctx, sc, slice, city, left, top, w, h, writer, board);
  yield;
  settled(ctx, sc, slice, city, centre, false, writer);
  yield;
  const layout = frontageLayout(sc, slice, city), own = treated(layout.groups);
  yield;
  yards(ctx, city.plots.filter(p => !own.has(p)), scale, writer);
  yield;
  paintNeighbourhoods(ctx, layout.groups, scale, writer);
  alleys(ctx, city.plots, centre, writer);
  yield;
  verges(ctx, sc, slice, city.cells, noise, scale, writer);
  // The verge includes a drainage strip. Carry cleared drives across it to
  // the shoulder, otherwise a ditch appears between the gate and the yard.
  paintFrontage(ctx, layout.paving, writer);
  settled(ctx, sc, slice, city, centre, true, writer);
  yield;
  const places = civicPlaces(sc.state, slice, noise);
  setAside(ctx, sc, places, city, left, top, w, h, writer);
  yield;
  leftovers(ctx, sc, slice, city, centre, left, top, w, h, writer);
  doorsteps(ctx, city, writer);
  yield;
  outside(ctx, sc, slice, city, centre, left, top, w, h, scale, writer);
  yield;
  waterways(ctx, sc, slice, left, top, w, h, writer);
}

/** The traced river, given way to where the record already has open water, with its strokes kept off every deck. */
export function waterways(ctx: Brush | undefined, sc: Scene, slice: Slice, left: number, top: number, w: number, h: number, writer?: SurfaceWriter) {
  const { water, deck } = surfacesOf(sc, slice);
  paintRivers(ctx, left, top, w, h, noise, { open: (x, z) => water(x, z) === 'water', deck: (x, z) => deck(x, z, 4) }, writer);
}

function boardBounds(sc: Scene, city: LiveCity) {
  const centre = centreOf(sc);
  const [x0, z0] = centre(city.cells[0]!), [x1, z1] = centre(city.cells.at(-1)!);
  const left = x0 - 50, top = z0 - 50, w = x1 - left + 50, h = z1 - top + 50;
  return { left, top, w, h, x0, x1, z0, z1 };
}

/** First wet view of an already painted board. Same source order, no colour canvas. */
export function replayGround(sc: Scene, slice: Slice, city: LiveCity) {
  const { left, top, w, h } = boardBounds(sc, city);
  const grid = createSurfaceGrid(left, top, w, h);
  ground(undefined, sc, slice, city, left, top, w, h, .8, surfaceWriter(grid));
  return grid;
}

export function terrain(sc: Scene, slice: Slice, city: LiveCity, surfaces?: SurfaceConsumer) {
  return finish(terrainSteps(sc, slice, city, surfaces));
}

/** Each paused bake owns its canvas and role grid. Only the final step allocates Three resources
 * and publishes the completed grid, so an interrupted bake can simply be dropped. */
export function* terrainSteps(sc: Scene, slice: Slice, city: LiveCity, surfaces?: Pick<SurfaceConsumer, 'board'>) {
  const { canvas, grid } = yield* paintBoard(sc, slice, city, !!surfaces);
  const plane = boardMesh(sc, city, canvas);
  if (grid) surfaces?.board(grid, plane);
  return plane;
}

export function bakeBoard(sc: Scene, slice: Slice, city: LiveCity, roles: boolean) {
  return finish(paintBoard(sc, slice, city, roles));
}

function* paintBoard(sc: Scene, slice: Slice, city: LiveCity, roles: boolean) {
  const { left, top, w, h } = boardBounds(sc, city);
  const canvas = scratchCanvas();
  canvas.width = w * .8;
  canvas.height = h * .8;
  // One CPU bake, then a single upload. Avoid thousands of GPU path draws and a
  // cross-context copy when both Canvas and WebGL run through software rasterizers.
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.scale(.8, .8);
  ctx.translate(-left, -top);
  const grid = roles ? createSurfaceGrid(left, top, w, h) : undefined;
  yield* groundSteps(ctx, sc, slice, city, left, top, w, h, .8, grid && surfaceWriter(grid), true);
  yield;

  // World-anchored fine grain at native texel pitch, including the worn yard surfaces.
  const tile = scratchCanvas();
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
  yield;
  return { canvas, grid };
}

export function boardMesh(sc: Scene, city: LiveCity, canvas: HTMLCanvasElement) {
  const { w, h, x0, x1, z0, z1 } = boardBounds(sc, city);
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
