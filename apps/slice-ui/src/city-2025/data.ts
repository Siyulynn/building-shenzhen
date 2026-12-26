/**
 * The 2025 city's files, as `pipeline/city_2025.py` writes them (docs/design/systems/city-2025.md §2). Shapes are flat
 * lists of numbers: points are half metres, each a step from the one before; heights are tenths of a metre.
 */
export type Point = [number, number];
export type Kind = 0 | 1 | 2 | 3 | 4 | 5;               // tower, office, home, village, works, civic

export interface AreaLimits {
  id: number; name: { zh: string; en: string }; land_ha: number; buildings: number; measured_heights: number;
  under_buildings: number; built_ha: number; under_main_roads: number; green: number; over_100m: number;
}
export interface CityIndex {
  release: string;
  grid: { x: number; z: number; w: number; h: number };
  buildings: number;
  measured: number;
  miss_m: number;
  districts: { id: number; name: { zh: string; en: string }; at: Point; shapes: number }[];
  limits: AreaLimits[];
}
export interface BaseFile {
  relief: string;
  sheets: Record<'water' | 'wood' | 'lawn', { whole: number[]; cut: number[] }>;
  roads: number[];
}
export interface DistrictFile { shapes: number[]; names: [number, string, string][] }

export interface Building { ring: Point[]; top: number; foot: number; kind: Kind; guessed: boolean; name?: { zh: string; en: string } }
/** `under`: 0 on the ground (an approach may climb), 1 a bridge, 2 a tunnel. `up`: deck height over the ground at each point. */
export interface Road { cls: number; under: 0 | 1 | 2; line: Point[]; up: number[] }

export function readDistrict(file: DistrictFile): Building[] {
  const { shapes: s, names } = file, out: Building[] = [];
  let x = 0, z = 0;
  for (let i = 0; i < s.length;) {
    const code = s[i++]!, top = s[i++]! / 10, foot = s[i++]! / 10, n = s[i++]!, ring: Point[] = [];
    for (let k = 0; k < n; k++) { x += s[i++]!; z += s[i++]!; ring.push([x / 2, z / 2]); }
    out.push({ ring, top, foot, kind: (code >> 1) as Kind, guessed: (code & 1) === 1 });
  }
  for (const [i, zh, en] of names) out[i]!.name = { zh, en };
  return out;
}

export function readRoads(s: readonly number[]): Road[] {
  const out: Road[] = [];
  let x = 0, z = 0;
  for (let i = 0; i < s.length;) {
    const cls = s[i++]!, under = s[i++]! as Road['under'], n = s[i++]!, line: Point[] = [], up: number[] = [];
    for (let k = 0; k < n; k++) { x += s[i++]!; z += s[i++]!; line.push([x / 2, z / 2]); up.push(s[i++]! / 10); }
    out.push({ cls, under, line, up });
  }
  return out;
}

/** Outlines with their holes, the outline first. */
export function readShapes(s: readonly number[]): Point[][][] {
  const out: Point[][][] = [];
  let x = 0, z = 0;
  for (let i = 0; i < s.length;) {
    const rings: Point[][] = [];
    for (let r = s[i++]!; r > 0; r--) {
      const ring: Point[] = [];
      for (let n = s[i++]!; n > 0; n--) { x += s[i++]!; z += s[i++]!; ring.push([x / 2, z / 2]); }
      rings.push(ring);
    }
    out.push(rings);
  }
  return out;
}

/** Runs of whole ground triangles, as 2 × cell + half. */
export function readRuns(s: readonly number[]): number[] {
  const out: number[] = [];
  let at = 0;
  for (let i = 0; i < s.length; i += 2) {
    at += s[i]!;
    for (let k = 0; k < s[i + 1]!; k++) out.push(at + k);
  }
  return out;
}

export interface Ground { grid: CityIndex['grid']; node(i: number, j: number): number; at(x: number, z: number): number }

/** The drawn ground. `at` reads the same triangles the mesh is made of, so nothing floats or sinks. */
export function readGround(grid: CityIndex['grid'], relief: string): Ground {
  const bytes = Uint8Array.from(atob(relief), (c) => c.charCodeAt(0)), view = new DataView(bytes.buffer);
  const h = new Float32Array(grid.w * grid.h);
  for (let i = 0; i < h.length; i++) h[i] = view.getInt16(i * 2, true) / 10;
  const node = (i: number, j: number) => h[Math.max(0, Math.min(grid.h - 1, j)) * grid.w + Math.max(0, Math.min(grid.w - 1, i))]!;
  return {
    grid, node,
    at(x, z) {
      const u = x / 100 - grid.x, v = z / 100 - grid.z, i = Math.floor(u), j = Math.floor(v), s = u - i, t = v - j;
      const b = node(i + 1, j), c = node(i, j + 1);
      return s + t <= 1 ? node(i, j) * (1 - s - t) + b * s + c * t : node(i + 1, j + 1) * (s + t - 1) + b * (1 - t) + c * (1 - s);
    },
  };
}

export function contains(ring: readonly Point[], x: number, z: number): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ax, az] = ring[i]!, [bx, bz] = ring[j]!;
    if ((az > z) !== (bz > z) && x < (bx - ax) * (z - az) / (bz - az) + ax) inside = !inside;
  }
  return inside;
}
