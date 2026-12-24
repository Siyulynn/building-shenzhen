import { developableCells, parseYM, zoneBuiltM2, type GameState, type Slice } from '@sz/sim-core';
import { SHENZHEN, utmToWorld, worldToPlan, type Pair } from '@sz/spatial';
import content from './landmarks.json';
import { developedCells } from './old-town.js';

// Scenery only (docs/design/landmarks.md). Nothing here reaches the sim, costs, picks or saves.

export interface LandmarkSite {
  id: string; name: { zh: string; en: string }; kit: string; centre: Pair; yaw: number; cell: number;
  /** The square it takes from a zone's ordinary buildings. Fixed landmarks take none. */
  size?: { width: number; depth: number; height: number };
}
interface Entry { id: string; name: { zh: string; en: string }; kit: string; from?: string; at: number[]; claims: string[] }
interface Standing extends Entry { yaw?: number }
interface Earned extends Entry {
  works?: { kit: string; from: string; topped: string }; uses: string[]; floor_m2: number; size: number[]; from: string;
}
export const landmarkContent = content as { note: string; standing: Standing[]; earned: Earned[] };

/** How far, in squares, a landmark may stand from its real address when that square is taken or not yet built up. */
export const REACH = 3.5;
const toWorld = (at: number[]) => utmToWorld(at as unknown as Pair, SHENZHEN) as Pair;
const cache = new WeakMap<GameState, LandmarkSite[]>();

export function landmarkSites(s: GameState, slice: Slice): LandmarkSite[] {
  const known = cache.get(s);
  if (known) return known;
  const { width, height } = s.grid, out: LandmarkSite[] = [];
  const roads = new Set([...s.roads, ...slice.startNetwork.routes.filter(r => r.kind === 'road').flatMap(r => r.cells)]);
  const taken = new Set([...slice.startNetwork.routes.flatMap(r => r.cells), ...roads, ...s.structures.map(x => x.cell),
    ...s.cellWorks.filter(w => w.stage !== 'serviced').map(w => w.cell), ...s.worksOrders.flatMap(o => (o.path ?? []).map(p => p.cell))]);
  const developed = developedCells(s);
  for (const { id, name, kit, at, from, yaw = 0 } of landmarkContent.standing) {
    const centre = toWorld(at), [u, v] = worldToPlan(centre, SHENZHEN.cell_m), cell = Math.floor(v) * width + Math.floor(u);
    if ((from && s.date < parseYM(from)) || developed.has(cell)) continue;
    out.push({ id, name, kit, centre, yaw, cell });
  }
  const eligible = developableCells(s, { network: slice.startNetwork, buildable: slice.tick.buildable });
  for (const { id, name, kit, at, from, works, uses, floor_m2, size } of landmarkContent.earned) {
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
    out.push({ id, name, kit: works && rising ? `${works.kit}:${share.toFixed(3)}` : kit, cell, yaw: Math.atan2(front[0], front[1]),
      centre: [cx * SHENZHEN.cell_m, cz * SHENZHEN.cell_m], size: { width: size[0]!, depth: size[1]!, height: size[2]! } });
  }
  cache.set(s, out);
  return out;
}
