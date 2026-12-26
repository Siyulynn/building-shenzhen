/**
 * Buildings a flat-topped outline gets wrong. Positions, plans and most heights are the map data's; the curves are
 * simplified by eye (docs/design/systems/city-2025.md §4). Everything else famous already comes in parts in the data.
 */
import * as T from 'three';
import type { Building, Ground, Point } from './data.js';
import { Mesher } from './scene.js';

/** One slice: height, half width along x and z, and roundness (2 an ellipse, 8 nearly a rectangle). */
type Slice = readonly [y: number, hx: number, hz: number, p: number, dz?: number];
interface Shape { at?: Point; slices: readonly Slice[]; kind: 0 | 1 | 5; rgb: readonly [number, number, number] }
export interface Landmark { zh: string; en: string; at: Point; top: number; /** the map's own shapes that this one replaces */ hides(b: Building, x: number, z: number): boolean; shapes: readonly Shape[] }

const near = (at: Point, r: number) => (x: number, z: number) => Math.hypot(x - at[0], z - at[1]) < r;
const GLASS = [132, 166, 190] as const, WHITE = [226, 228, 226] as const;
const mast = (at: Point, foot: number, top: number, r = 1.6): Shape => ({ at, kind: 5, rgb: WHITE, slices: [[foot, r, r, 2], [top, r * .4, r * .4, 2]] });

const KK100: Point = [37441, 37723], SEG: Point = [35470, 37857], SPRING: Point = [20913, 40491], BAY: Point = [21215, 40165], CIVIC: Point = [32599, 37564];

/** The Civic Centre's roof: one long wing, high in the middle and low at the tips. */
const wing: Shape[] = Array.from({ length: 96 }, (_, i) => {
  const x = (i + .5) / 96 * 2 - 1, y = 64 - 30 * Math.abs(x) ** 1.4;
  return { at: [CIVIC[0] + x * 244, CIVIC[1]], kind: 5, rgb: [92, 134, 172], slices: [[y - 7, 2.7, 74 - 6 * Math.abs(x), 20], [y, 2.7, 78, 20]] };
});

export const LANDMARKS: readonly Landmark[] = [
  { zh: '京基100', en: 'KK100', at: KK100, top: 441.8, hides: (b, x, z) => near(KK100, 25)(x, z) && b.top > 300,
    shapes: [{ kind: 0, rgb: GLASS, slices: [[-1, 28, 20, 5], [60, 29, 21, 5], [220, 29.5, 22, 5], [340, 28, 21, 5], [380, 27, 19, 5, 1], [405, 25.5, 16, 5, 2], [422, 23.5, 12, 5, 3], [434, 21, 7.5, 5, 4], [441.8, 17, 2, 5, 5]] }] },
  { zh: '赛格广场', en: 'SEG Plaza', at: SEG, top: 355.8, hides: () => false,
    shapes: [mast([35463, 37850], 291, 355.8, 2), mast([35477, 37864], 291, 355.8, 2)] },
  { zh: '中国华润大厦', en: 'China Resources Tower', at: SPRING, top: 392.5, hides: (b, x, z) => near(SPRING, 45)(x, z) && b.top > 60,
    shapes: [{ kind: 0, rgb: [170, 188, 200], slices: ([[-1, 27], [40, 31], [100, 34], [160, 34.5], [220, 32], [270, 28], [310, 23], [345, 16.5], [370, 10], [385, 4.5], [392.5, .6]] as const).map(([y, r]) => [y, r, r, 2] as const) }] },
  { zh: '深圳湾体育中心', en: 'Shenzhen Bay Sports Centre', at: BAY, top: 40, hides: (b, x, z) => near(BAY, 330)(x, z) && b.top === 40,
    // one white shell over the pool, the hall and the stadium
    shapes: [...([[21068, 40132, 74, 66], [21178, 40152, 72, 88], [21395, 40187, 112, 122]] as const).map(([x, z, hx, hz]): Shape => ({ at: [x, z], kind: 5, rgb: WHITE,
      slices: ([[-1, .97], [10, 1], [20, .96], [28, .88], [34, .74], [38, .55], [40, .3]] as const).map(([y, k]) => [y, hx * k, hz * k, 2.3] as const) })),
    { at: [21282, 40168], kind: 5, rgb: WHITE, slices: [[-1, 62, 80, 4], [16, 62, 78, 4], [26, 58, 66, 4], [31, 50, 48, 4]] }] },
  { zh: '市民中心', en: 'Civic Centre', at: CIVIC, top: 91.5, hides: (b, x, z) => near(CIVIC, 270)(x, z) && b.foot > 20, shapes: wing },
];

const middle = (b: Building): Point => {
  const xs = b.ring.map((p) => p[0]), zs = b.ring.map((p) => p[1]);
  return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...zs) + Math.max(...zs)) / 2];
};
export const replaced = (b: Building): boolean => { const [x, z] = middle(b); return LANDMARKS.some((m) => m.hides(b, x, z)); };

export function buildLandmarks(ground: Ground, material: T.Material): T.Mesh {
  const m = new Mesher(), N = 40;
  for (const mark of LANDMARKS) for (const s of mark.shapes) {
    const [cx, cz] = s.at ?? mark.at, g = ground.at(mark.at[0], mark.at[1]);
    const ring = ([y, hx, hz, p, dz = 0]: Slice) => Array.from({ length: N }, (_, i) => {
      const a = (i + .5) / N * 2 * Math.PI, c = Math.cos(a), d = Math.sin(a), k = (Math.abs(c) ** p + Math.abs(d) ** p) ** (-1 / p);
      return [cx + hx * c * k, g + y, cz + dz + hz * d * k] as const;
    });
    const rings = s.slices.map(ring), foot = s.slices[0]![0];
    for (let r = 0; r + 1 < rings.length; r++) {
      let along = 0;
      for (let i = 0; i < N; i++) {
        const a = rings[r]![i]!, b = rings[r]![(i + 1) % N]!, c = rings[r + 1]![(i + 1) % N]!, d = rings[r + 1]![i]!, w = Math.hypot(b[0] - a[0], b[2] - a[2]);
        // a white shell has no windows
        const up = (y: number) => s.kind === 5 ? 65535 : y - foot, v = m.add(...a, s.rgb, s.kind, along, up(s.slices[r]![0]));
        m.add(...b, s.rgb, s.kind, along + w, up(s.slices[r]![0])); m.add(...c, s.rgb, s.kind, along + w, up(s.slices[r + 1]![0])); m.add(...d, s.rgb, s.kind, along, up(s.slices[r + 1]![0]));
        m.index.push(v, v + 1, v + 2, v, v + 2, v + 3);
        along += w;
      }
    }
    const roof = rings.at(-1)!.map((q) => m.add(...q, s.rgb, s.kind));
    for (let i = 1; i + 1 < N; i++) m.index.push(roof[0]!, roof[i]!, roof[i + 1]!);
  }
  return m.mesh(material);
}
