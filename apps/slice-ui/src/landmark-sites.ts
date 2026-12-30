import { cellsOfRuns, developableCells, landCoverAt, openingProtectedCells, parseYM, zoneBuiltM2, type GameState, type Slice } from '@sz/sim-core';
import { riverClearance } from './campaign-river.js';
import { SHENZHEN, utmToWorld, worldToPlan, type Pair } from '@sz/spatial';
import content from './landmarks.json';
import { atRow, railLine, railWorld } from './railway.js';
import { developedCells } from './old-town.js';

// Scenery only (docs/design/landmarks.md). Nothing here reaches the sim, costs, picks or saves.

export interface LandmarkSite {
  id: string; name: { zh: string; en: string }; kit: string; centre: Pair; yaw: number; cell: number;
  /** Every square it stands on. */
  cells: number[];
  /** Its footprint. Fixed landmarks have none. */
  size?: { width: number; depth: number; height: number };
  /** The older whole-square rule: every square in `cells` loses its ordinary buildings (campaign-landmarks.md). */
  clearsSquares: boolean;
  stage: 'works' | 'built';
  /** Ground its walls and forecourt take from the old houses, as corners in the world. */
  plot?: Pair[];
}
export type PlaceKind = 'transport' | 'culture' | 'commerce' | 'housing' | 'heritage';
export type Placement = 'standalone' | 'complex' | 'embedded' | 'hosted' | 'feature' | 'area';
/** What the player is told about the real place, no finer than its claim. */
export interface History { event: 'opened' | 'completed'; date: string; precision: 'day' | 'month' | 'year'; claim: string }
/** What every named place has, whatever makes it appear (campaign-landmarks.md, "Shared record"). */
export interface CatalogueEntry { id: string; name: { zh: string; en: string }; kind: PlaceKind; placement: Placement; tier: 'landmark' | 'named';
  from?: string; history?: History; claims: string[] }
interface Entry extends CatalogueEntry { kit: string; at: number[]; clears_squares?: boolean }
/** `outline` is its solid ground plan before turning: left, back, right and front, in metres from its middle. */
export interface Standing extends Entry { yaw?: number; outline: number[];
  /** Width, depth and height, for one that came after 1979 or that has a shop inside. */
  size?: number[];
  /** Ground it takes from the old houses, in the same order as `outline`. It may reach past the walls to a forecourt. */
  plot?: number[] }
export interface Earned extends Entry {
  works?: { kit: string; from: string; topped: string }; uses: string[]; floor_m2: number; size: number[]; from: string;
}
/** A public building on ground of its own. `span` is its squares along the front and front to back; `front` points out of it. */
export interface Public extends Entry { from: string; floor_m2: number; size: number[]; span: number[]; front: number[];
  /** Old land cover it may clear, where the real one did. */
  clears?: string[];
  /** Stands beside the railway on its own ground (railway.md §3): the row of its middle, and metres east of the track. */
  beside?: { row: number; east: number }; works?: { kit: string; from: string; rises: string } }
/** A place inside another place's building. `bays` runs along that edge in metres, from the left as seen from the street. */
export interface Hosted extends CatalogueEntry { host: string; edge: Edge; bays: number[];
  /** Its signs and shop front, drawn in the building's own axes. */
  kit?: string;
  /** First and last storey. Left out while the sources disagree. */
  storeys?: number[]; until?: string }
export type Edge = 'front' | 'right' | 'back' | 'left';
export interface Catalogue { note: string; standing: Standing[]; earned: Earned[]; public: Public[]; hosted: Hosted[] }
export const landmarkContent = content as Catalogue;

/** How far, in squares, a landmark may stand from its real address when that square is taken or not yet built up. */
export const REACH = 3.5;
/** How far, in squares, the built floor around a public building counts as its neighbourhood. */
export const NEIGHBOURHOOD = 12;
const toWorld = (at: number[]) => utmToWorld(at as unknown as Pair, SHENZHEN) as Pair;
/** A point in a building's own axes (metres, +z out of its front), turned and moved into the world. */
export const turn = ([x, z]: Pair, yaw: number, [cx, cz]: Pair): Pair =>
  [cx + Math.cos(yaw) * x + Math.sin(yaw) * z, cz - Math.sin(yaw) * x + Math.cos(yaw) * z];
/** The corners of a left, back, right, front box, turned the same way. */
export const corners = ([l, b, r, f]: readonly number[], yaw: number, at: Pair): Pair[] =>
  ([[l, b], [r, b], [r, f], [l, f]] as Pair[]).map(p => turn(p, yaw, at));
const cache = new WeakMap<GameState, WeakMap<Slice, LandmarkSite[]>>();

export function landmarkSites(s: GameState, slice: Slice): LandmarkSite[] {
  const known = cache.get(s)?.get(slice);
  if (known) return known;
  const { width, height } = s.grid, out: LandmarkSite[] = [];
  const roads = new Set([...s.roads, ...slice.startNetwork.routes.filter(r => r.kind === 'road').flatMap(r => r.cells)]);
  const taken = new Set([...slice.startNetwork.routes.flatMap(r => r.cells), ...roads, ...s.structures.map(x => x.cell),
    ...s.cellWorks.filter(w => w.stage !== 'serviced' && !w.upgrade).map(w => w.cell), ...s.worksOrders.flatMap(o => (o.path ?? []).map(p => p.cell))]);
  const developed = developedCells(s);
  for (const { id, name, kit, at, from, yaw = 0, size, plot } of landmarkContent.standing) {
    const centre = toWorld(at), [u, v] = worldToPlan(centre, SHENZHEN.cell_m), cell = Math.floor(v) * width + Math.floor(u);
    if ((from && s.date < parseYM(from)) || developed.has(cell)) continue;
    out.push({ id, name, kit, centre, yaw, cell, cells: [cell], clearsSquares: false, stage: 'built',
      ...(size ? { size: { width: size[0]!, depth: size[1]!, height: size[2]! } } : {}), ...(plot ? { plot: corners(plot, yaw, centre) } : {}) });
  }
  const eligible = developableCells(s, { network: slice.startNetwork, buildable: slice.tick.buildable });
  for (const { id, name, kit, at, from, works, uses, floor_m2, size, clears_squares } of landmarkContent.earned) {
    const rising = s.date < parseYM(from);
    if (rising && (!works || s.date < parseYM(works.from))) continue;
    const [x, z] = toWorld(at).map(m => m / SHENZHEN.cell_m) as [number, number];
    let best: { cell: number; far: number } | undefined;
    for (const zone of s.zones) {
      if (zone.protected || !uses.includes(zone.use) || zoneBuiltM2(s, zone.id) < floor_m2) continue;
      for (const cell of eligible.get(zone.id) ?? []) {
        if (taken.has(cell)) continue;
        const far = Math.hypot(cell % width - x, Math.floor(cell / width) - z);
        if (far <= REACH && (!best || far < best.far || (far === best.far && cell < best.cell))) best = { cell, far };
      }
    }
    if (!best) continue;
    const { cell } = best, cx = cell % width, cz = Math.floor(cell / width);
    taken.add(cell);
    // Face a road beside the square, south first.
    const front = ([[0, 1], [1, 0], [0, -1], [-1, 0]] as const).find(([dx, dz]) =>
      cx + dx >= 0 && cx + dx < width && cz + dz >= 0 && cz + dz < height && roads.has((cz + dz) * width + cx + dx)) ?? [0, 1];
    // Between the two dated steps the shaft climbs evenly. The real pace varied.
    const share = works && rising ? Math.min(1, (s.date - parseYM(works.from)) / (parseYM(works.topped) - parseYM(works.from))) : 1;
    out.push({ id, name, kit: works && rising ? `${works.kit}:${share.toFixed(3)}` : kit, cell, cells: [cell], yaw: Math.atan2(front[0], front[1]),
      clearsSquares: !!clears_squares, stage: works && rising ? 'works' : 'built',
      centre: [cx * SHENZHEN.cell_m, cz * SHENZHEN.cell_m], size: { width: size[0]!, depth: size[1]!, height: size[2]! } });
  }
  out.push(...publicSites(s, slice, taken, eligible));
  if (!cache.has(s)) cache.set(s, new WeakMap());
  cache.get(s)!.set(slice, out);
  return out;
}

/**
 * Public buildings the state put up on its own land. Each needs its date, enough built floor around its address,
 * and open ground there: fields or railway land, or formed squares of a zone.
 */
function publicSites(s: GameState, slice: Slice, taken: Set<number>, eligible: Map<number, number[]>): LandmarkSite[] {
  const due = landmarkContent.public.filter(l => s.date >= parseYM(l.works?.from ?? l.from)), out: LandmarkSite[] = [];
  if (!due.length) return out;
  const { width, height } = s.grid, cover = slice.tick.landcover, formed = new Set([...eligible.values()].flat());
  const zones = s.zones.filter(z => !z.protected).map(z => ({ built: zoneBuiltM2(s, z.id), cells: cellsOfRuns(z.runs, s.grid) }));
  const zoned = new Set(s.zones.flatMap(z => cellsOfRuns(z.runs, s.grid)));
  const kept = new Set([...openingProtectedCells(slice.tick.landmarks), ...(slice.tick.landmarks ?? []).filter(l => l.use).flatMap(l => l.cells)]);
  const open = (cell: number, clears: string[] = []) => {
    if (taken.has(cell)) return false;
    if (zoned.has(cell)) return formed.has(cell);
    const land = cover && landCoverAt(cover, cell);
    return !kept.has(cell) && (!land || ['upland', 'lowland_farm', 'transport_yard', ...clears].includes(land))
      && riverClearance(cell % width * 100, Math.floor(cell / width) * 100) >= 60;
  };
  for (const { id, name, kit, at, floor_m2, size, span, front, clears, beside, works, from, clears_squares } of due) {
    const [x, z] = toWorld(at).map(m => m / SHENZHEN.cell_m) as [number, number];
    const near = zones.filter(({ cells }) => cells.some(c => Math.hypot(c % width - x, Math.floor(c / width) - z) <= NEIGHBOURHOOD));
    if (near.reduce((sum, zone) => sum + zone.built, 0) < floor_m2) continue;
    if (beside) {
      const p = atRow(railLine(slice), beside.row), [px, pz] = railWorld(p.at), centre: Pair = [px + beside.east * p.along[1], pz - beside.east * p.along[0]];
      // the squares its forecourt reaches into; the track's own squares are closed to houses already
      const col = Math.round(centre[0] / SHENZHEN.cell_m) + 1, top = Math.round(centre[1] / SHENZHEN.cell_m) - 1;
      const cells = Array.from({ length: span[0]! }, (_, i) => (top + i) * width + col);
      const share = works && Math.min(1, Math.max(0, (s.date - parseYM(works.rises)) / (parseYM(from) - parseYM(works.rises))));
      for (const cell of cells) taken.add(cell);
      out.push({ id, name, kit: works && s.date < parseYM(from) ? `${works.kit}:${share!.toFixed(3)}` : kit, cell: cells[1]!, cells, centre,
        yaw: Math.atan2(front[0]!, front[1]!), clearsSquares: !!clears_squares, stage: s.date < parseYM(from) ? 'works' : 'built',
        size: { width: size[0]!, depth: size[1]!, height: size[2]! } });
      continue;
    }
    const [across, deep] = span as [number, number], [w, d] = front[0] ? [deep, across] : [across, deep];
    let best: { cells: number[]; centre: Pair; far: number } | undefined;
    for (let top = Math.max(0, Math.floor(z - REACH - d)); top <= Math.min(height - d, z + REACH); top++) {
      for (let left = Math.max(0, Math.floor(x - REACH - w)); left <= Math.min(width - w, x + REACH); left++) {
        const cx = left + (w - 1) / 2, cz = top + (d - 1) / 2, far = Math.hypot(cx - x, cz - z);
        if (far > REACH || (best && far >= best.far)) continue;
        const cells = Array.from({ length: w * d }, (_, i) => (top + Math.floor(i / w)) * width + left + i % w);
        if (cells.every(c => open(c, clears))) best = { cells, far, centre: [cx * SHENZHEN.cell_m, cz * SHENZHEN.cell_m] };
      }
    }
    if (!best) continue;
    for (const cell of best.cells) taken.add(cell);
    out.push({ id, name, kit, cell: best.cells[Math.floor(best.cells.length / 2)]!, cells: best.cells, centre: best.centre,
      yaw: Math.atan2(front[0]!, front[1]!), clearsSquares: !!clears_squares, stage: s.date < parseYM(from) ? 'works' : 'built',
        size: { width: size[0]!, depth: size[1]!, height: size[2]! } });
  }
  return out;
}
