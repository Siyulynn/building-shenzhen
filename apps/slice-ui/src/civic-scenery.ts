import { cellsOfRuns, parkCells, type GameState, type Slice } from '@sz/sim-core';
import { cellFromIndex, type Pair } from '@sz/spatial';
import { insideRing } from './old-town.js';

// Scenery only (city-building.md, "Public places"). The event sets aside the land; nothing here reaches the sim or saves.

/** One upright box: middle, full width along x, full depth along z and the heights of its foot and top, in metres. */
export interface CivicBox { part: 'office' | 'wing' | 'canopy' | 'post' | 'dorm' | 'wall' | 'hedge'; x: number; z: number; w: number; d: number; from: number; to: number }
export interface CivicPlaces { lake?: true; park: Set<number>; civic: Set<number>; boxes: CivicBox[]; paving: Omit<CivicBox, 'part' | 'from' | 'to'>[]; paths: Pair[][]; trees: { x: number; z: number; radius: number; lychee: boolean }[] }

// The lake in Lizhi Park, simplified by hand from the 2025 OpenStreetMap outline. `lead`: its shape when dug is unknown.
export const lake: readonly Pair[] = [[36985, 37508], [37080, 37524], [37128, 37508], [37176, 37506], [37172, 37542], [37126, 37550],
  [37130, 37584], [37170, 37592], [37172, 37628], [37156, 37668], [37150, 37706], [37176, 37728], [37180, 37796], [37176, 37840],
  [37150, 37822], [37104, 37770], [37058, 37722], [37050, 37664], [37030, 37620], [37000, 37632], [36962, 37640], [36924, 37612],
  [36946, 37588], [36950, 37548]];
const parkPaths: readonly (readonly Pair[])[] = [
  [[36905, 37965], [36925, 37840], [36990, 37745], [37025, 37690], [36985, 37655], [36915, 37640]],
  [[37210, 37895], [37212, 37720], [37195, 37640], [37200, 37500], [37180, 37480], [37060, 37500], [36965, 37482], [36908, 37530]],
  [[37210, 37720], [37300, 37690], [37395, 37600]], [[37195, 37490], [37260, 37440], [37395, 37415]]];

const near = (x: number, z: number, line: readonly Pair[], reach: number, closed = false) => line.some((a, i) => {
  const b = line[i + 1] ?? (closed ? line[0] : undefined);
  if (!b) return false;
  const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)));
  return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) < reach;
});

/** A frame looking at a building from its front: `u` runs to the viewer's right, `v` toward the viewer. */
export function facing(x: number, z: number, [fx, fz]: Pair) {
  return {
    at: (u: number, v: number): Pair => [x + fz * u + fx * v, z - fx * u + fz * v],
    size: (w: number, d: number): Pair => (fx ? [d, w] : [w, d]),
  };
}

export function civicPlaces(s: GameState, slice: Slice, noise: (x: number, z: number) => number): CivicPlaces {
  const out: CivicPlaces = { park: new Set(), civic: new Set(), boxes: [], paving: [], paths: [], trees: [] };
  const { width } = s.grid, roads = new Set([...s.roads, ...slice.startNetwork.routes.filter(r => r.kind === 'road').flatMap(r => r.cells)]);
  const orchard = new Set(slice.tick.landmarks?.find(l => l.id === 'lizhi-park')?.cells ?? []);
  const taken = new Set([...roads, ...s.structures.map(x => x.cell), ...s.cellWorks.filter(w => !w.park).map(w => w.cell)]), open = parkCells(s);
  // World metres start at the middle of the first square, so square `i` runs from 100i - 50 to 100i + 50.
  const cellAt = (x: number, z: number) => Math.round(z / 100) * width + Math.round(x / 100);
  // A site an event set aside, and every hectare of park the player has laid out, whatever is planned there now.
  const places = [...s.zones.flatMap(z => (z.protected && (z.use === 'park' || z.use === 'civic') ? [{ use: z.use, on: cellsOfRuns(z.runs, s.grid) }] : [])),
    ...(open.size ? [{ use: 'park' as const, on: [...open] }] : [])];
  for (const zone of places) {
    const cells = new Set(zone.on.filter(c => !taken.has(c)));
    if (!cells.size) continue;
    for (const c of cells) out[zone.use].add(c);
    const inside = (x: number, z: number, r = 0) => [[-r, -r], [r, -r], [r, r], [-r, r]].every(([a, b]) => cells.has(cellAt(x + a!, z + b!)));
    if (zone.use === 'park') {
      // The lake and its paths belong to the orchard, once the park covers most of it.
      const orchardPark = [...cells].filter(c => orchard.has(c)).length * 2 > orchard.size;
      if (orchardPark) { out.lake = true; out.paths.push(...parkPaths.map(p => [...p])); }
      // Orchard rows, with the lake, the paths and a few glades left open. Other parks get loose trees.
      for (const c of cells) {
        const [i, j] = cellFromIndex(c, s.grid);
        if (!orchard.has(c)) {
          for (let k = 0; k < 20; k++) {
            const x = i * 100 - 44 + 88 * noise(c, 400 + k), z = j * 100 - 44 + 88 * noise(c, 430 + k), radius = 3 + 2.4 * noise(c, 460 + k);
            if (inside(x, z, radius) && (!orchardPark || (!insideRing([x, z], lake) && !near(x, z, lake, radius + 5, true)))) out.trees.push({ x, z, radius, lychee: false });
          }
          continue;
        }
        for (let a = 0; a < 6; a++) for (let b = 0; b < 5; b++) {
          const x = i * 100 - 42 + a * 16.6 + noise(c + a, b) * 4, z = j * 100 - 40 + b * 20 + noise(b, c + a) * 3;
          if (noise(Math.floor(x / 70), Math.floor(z / 60)) < .22 || noise(c * 7 + a, 31 + b) < .12) continue;
          const radius = 4.4 + 1.5 * noise(c + b, 60 + a);
          if (!inside(x, z, radius) || insideRing([x, z], lake) || near(x, z, lake, radius + 5, true) || parkPaths.some(p => near(x, z, p, radius + 2))) continue;
          out.trees.push({ x, z, radius, lychee: true });
        }
      }
      continue;
    }
    // The compound faces the side with the most road along it; south if none has any.
    const xy = [...cells].map(c => cellFromIndex(c, s.grid));
    const x0 = Math.min(...xy.map(p => p[0])) * 100 - 50, x1 = Math.max(...xy.map(p => p[0])) * 100 + 50;
    const z0 = Math.min(...xy.map(p => p[1])) * 100 - 50, z1 = Math.max(...xy.map(p => p[1])) * 100 + 50;
    const fronts: Pair[] = [[0, 1], [0, -1], [1, 0], [-1, 0]];
    const along = (f: Pair) => xy.filter(([x, y]) => !cells.has((y + f[1]) * width + x + f[0]) && roads.has((y + f[1]) * width + x + f[0])).length;
    const front = fronts.reduce((best, f) => (along(f) > along(best) ? f : best));
    const deep = front[0] ? x1 - x0 : z1 - z0, wide = front[0] ? z1 - z0 : x1 - x0;
    const { at, size } = facing((x0 + x1) / 2 + front[0] * deep / 2, (z0 + z1) / 2 + front[1] * deep / 2, front);
    // `v` counts back from the frontage. A part that would leave the compound's own ground isn't drawn.
    const box = (part: CivicBox['part'], u: number, v: number, w: number, d: number, from: number, to: number) => {
      const [x, z] = at(u, -v), [bw, bd] = size(w, d);
      if ([-1, 1].every(a => [-1, 1].every(b => cells.has(cellAt(x + a * bw / 2, z + b * bd / 2))))) out.boxes.push({ part, x, z, w: bw, d: bd, from, to });
    };
    const pave = (u: number, v: number, w: number, d: number) => { const [x, z] = at(u, -v), [bw, bd] = size(w, d); out.paving.push({ x, z, w: bw, d: bd }); };
    pave(0, 32, 14, 64); pave(0, 76, 150, 34); pave(0, 200, 9, 216); pave(0, 300, Math.min(wide - 60, 330), 9);
    box('office', -12, 108, 108, 16, 0, 20.4);
    box('wing', 57, 104, 30, 24, 0, 7.2);
    box('canopy', -12, 93, 30, 14, 5, 6);
    for (const u of [-25, 1]) box('post', u, 88, 1, 1, 0, 5);
    // Five dormitory blocks up the slope behind.
    for (const [u, v] of [[-110, 275], [-38, 275], [38, 275], [-74, 330], [38, 330]] as const) box('dorm', u, v, 52, 12, 0, 19.2);
    for (const side of [-1, 1]) for (let u = 10; u + 40 <= wide / 2 - 4; u += 40) {
      box('wall', side * (u + 20), 6, 40, .6, 0, 1.6);
      if (u < 90) box('hedge', side * (u + 20), 52, 34, 2.4, 0, 1.1);
    }
    for (const side of [-1, 1]) for (let v = 16; v < deep - 12; v += 17) for (const u of [13, 118, wide / 2 - 16]) {
      const [x, z] = at(side * u + noise(v, u) * 3, -v + noise(u, v) * 3), radius = 3.4 + 1.6 * noise(v + side, u);
      const free = out.boxes.every(b => Math.abs(x - b.x) > b.w / 2 + radius + 1 || Math.abs(z - b.z) > b.d / 2 + radius + 1);
      const open = out.paving.every(b => Math.abs(x - b.x) > b.w / 2 + 1 || Math.abs(z - b.z) > b.d / 2 + 1);
      if (free && open && inside(x, z, radius)) out.trees.push({ x, z, radius, lychee: false });
    }
  }
  return out;
}
