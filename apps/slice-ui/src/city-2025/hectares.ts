/**
 * The 2025 city hectare by hectare, read from the same files the 2025 view draws. `npm run city:2025:game` turns it into
 * the city drawn in the game's own style (docs/design/systems/city-2025.md §6). Drawing only, never a sim input.
 */
import { areaOf } from './scene.js';
import { contains, readDistrict, readRuns, readShapes, type BaseFile, type DistrictFile, type Kind, type Point } from './data.js';

export interface Hectare {
  /** Ground under buildings and floor in all storeys, by kind of building, in m². */
  ground: number[]; floor: number[];
  /** The tallest building, in metres. */
  top: number;
  /** The names of its public buildings. */
  names: string[];
  /** Shares of the hectare, 0 to 1. */
  water: number; wood: number; lawn: number;
}
const STOREY_M = 3.3, SIDE = 4;            // SIDE × SIDE points stand for a hectare's water and green

export function readHectares(grid: { x: number; z: number; w: number; h: number }, base: BaseFile, districts: readonly DistrictFile[], width: number): Map<number, Hectare> {
  const out = new Map<number, Hectare>();
  const at = (x: number, z: number): Hectare => {
    const cell = Math.round(z / 100) * width + Math.round(x / 100);
    let h = out.get(cell);
    if (!h) out.set(cell, h = { ground: [0, 0, 0, 0, 0, 0], floor: [0, 0, 0, 0, 0, 0], top: 0, names: [], water: 0, wood: 0, lawn: 0 });
    return h;
  };
  for (const file of districts) for (const b of readDistrict(file)) {
    const n = b.ring.length, [x, z] = b.ring.reduce<Point>(([p, q], [u, v]) => [p + u / n, q + v / n], [0, 0]);
    const h = at(x, z), ground = Math.abs(areaOf(b.ring)), kind: Kind = b.kind;
    if (b.foot < 1) h.ground[kind]! += ground;                       // a part that starts higher up stands on another
    h.floor[kind]! += ground * Math.max(1, Math.round((b.top - b.foot) / STOREY_M));
    h.top = Math.max(h.top, b.top);
    if (kind === 5 && b.name) h.names.push(b.name.zh);
  }
  const share = 1 / SIDE ** 2;
  for (const [name, sheet] of Object.entries(base.sheets) as ['water' | 'wood' | 'lawn', { whole: number[]; cut: number[] }][]) {
    const whole = new Set(readRuns(sheet.whole)), cut = new Map<number, Point[][][]>();
    for (const rings of readShapes(sheet.cut)) {
      const [x, z] = rings[0]!.reduce<Point>(([p, q], [u, v]) => [p + u / rings[0]!.length, q + v / rings[0]!.length], [0, 0]);
      const square = Math.floor(z / 100 - grid.z) * grid.w + Math.floor(x / 100 - grid.x);
      cut.set(square, [...cut.get(square) ?? [], rings]);
    }
    for (let j = 0; j < (grid.h - 1) * SIDE; j++) for (let i = 0; i < (grid.w - 1) * SIDE; i++) {
      const u = (i + .5) / SIDE, v = (j + .5) / SIDE, square = Math.floor(v) * grid.w + Math.floor(u);
      const x = 100 * (grid.x + u), z = 100 * (grid.z + v);
      if (whole.has(2 * square + (u % 1 + v % 1 > 1 ? 1 : 0)) || (cut.get(square) ?? []).some(([edge, ...holes]) =>
        contains(edge!, x, z) && !holes.some((q) => contains(q, x, z)))) at(x, z)[name] += share;
    }
  }
  return out;
}
