import raw from '../../shenzhenxu-streets.json';
import {corners, type Area} from './fabric';
import {bbox, contains, segmentMeeting, type P} from './geom';
import type {XuStreet} from './xu-layout';

type Name = {zh: string; en: string};
type Lead = {id: string; name?: Name; status: 'lead'; claims: string[]};
export interface XuStreetRegister {
  _note: Name;
  streets: (Lead & Pick<XuStreet, 'points' | 'half'> & {cls: 'street' | 'lane'; source: 'map' | 'gap' | 'both'})[];
  markers: (Lead & {kind: 'gate' | 'watchtower'; x: number; z: number})[];
  openSpaces: (Lead & {ring: P[]})[];
}
export const xuStreetRegister = raw as XuStreetRegister;
// Rear passages of buildings facing a trace inherit its key prefix, but end in `/back`.
const tracedLaneId=/\/xu\/traced\/([^/]+)\/\d+$/;
const tracedClasses=new Map(xuStreetRegister.streets.map(street=>[street.id,street.cls]));
export const isTracedXuLane = (id: string) => tracedLaneId.test(id);
export function xuLaneTier(id:string):'street'|'lane'{
  const trace=tracedLaneId.exec(id)?.[1];
  if(!trace)return 'lane';
  const cls=tracedClasses.get(trace);
  if(!cls)throw Error('Unknown Shenzhenxu trace: '+trace);
  return cls;
}

type Edge = {a: P; b: P; half: number; box: ReturnType<typeof bbox>};
type Interval = [number, number];
const EPS = 1e-8;
const edge = (a: P, b: P, half: number): Edge => ({a, b, half, box: bbox([a, b])});
const edges = (points: P[], half: number) => points.slice(1).map((b, i) => edge(points[i]!, b, half));
const near = (s: Edge, t: Edge, padding: number) =>
  s.box[0] - padding <= t.box[2] && s.box[2] + padding >= t.box[0] &&
  s.box[1] - padding <= t.box[3] && s.box[3] + padding >= t.box[1];

function between(start: number, delta: number, low: number, high: number): Interval | undefined {
  if (Math.abs(delta) <= EPS) return start >= low && start <= high ? [0, 1] : undefined;
  const a = (low - start) / delta, b = (high - start) / delta;
  const from = Math.max(0, Math.min(a, b)), to = Math.min(1, Math.max(a, b));
  if (from <= to) return [from, to];
}

/** Intersection of a line segment with a buffered segment: rectangle and two end caps. */
function capsule(s: Edge, road: Edge): Interval[] {
  const r = road.half;
  if (!near(s, road, r)) return [];
  const dx = s.b[0] - s.a[0], dz = s.b[1] - s.a[1], len = Math.hypot(dx, dz);
  const result: Interval[] = [];
  for (const p of [road.a, road.b]) {
    const x = p[0] - s.a[0], z = p[1] - s.a[1];
    const cross = (x * dz - z * dx) / len;
    if (Math.abs(cross) >= r) continue;
    const mid = (x * dx + z * dz) / (len * len), span = Math.sqrt(r * r - cross * cross) / len;
    const start = Math.max(0, mid - span), end = Math.min(1, mid + span);
    if (start < end) result.push([start, end]);
  }
  const ex = road.b[0] - road.a[0], ez = road.b[1] - road.a[1], el = Math.hypot(ex, ez);
  if (el <= EPS) return result;
  const x = s.a[0] - road.a[0], z = s.a[1] - road.a[1];
  const along = between((x * ex + z * ez) / el, (dx * ex + dz * ez) / el, 0, el);
  const across = between((z * ex - x * ez) / el, (dz * ex - dx * ez) / el, -r, r);
  if (along && across) {
    const start = Math.max(along[0], across[0]), end = Math.min(along[1], across[1]);
    if (start < end) result.push([start, end]);
  }
  return result;
}

function clip(points: P[], area: Area, boundary: Edge[], avoid: Edge[], inset = 0): P[][] {
  const runs: P[][] = [];
  let run: P[] | undefined;
  for (const s of edges(points, 0)) {
    const dx = s.b[0] - s.a[0], dz = s.b[1] - s.a[1], length2 = dx * dx + dz * dz;
    if (length2 < EPS * EPS) continue;
    const at = (t: number): P => t === 0 ? s.a : t === 1 ? s.b : [s.a[0] + dx * t, s.a[1] + dz * t];
    const blocked = avoid.flatMap(road => capsule(s, road));
    const cuts = [0, 1];
    for (const e of boundary) {
      if (!near(s, e, inset)) continue;
      if (inset) blocked.push(...capsule(s, {...e, half: inset}));
      const p = segmentMeeting(s.a, s.b, e.a, e.b);
      if (p) cuts.push(Math.max(0, Math.min(1, ((p[0] - s.a[0]) * dx + (p[1] - s.a[1]) * dz) / length2)));
    }
    cuts.push(...blocked.flat());
    cuts.sort((a, b) => a - b);
    for (let i = 1; i < cuts.length; i++) {
      const from = cuts[i - 1]!, to = cuts[i]!, mid = (from + to) / 2;
      if (to - from <= EPS) continue;
      if (blocked.some(([start, end]) => mid >= start && mid <= end) || !contains(area.poly, ...at(mid))) {
        run = undefined;
        continue;
      }
      if (!run) {
        run = [at(from)];
        runs.push(run);
      }
      run.push(at(to));
    }
  }
  return runs;
}

/** Preserve the source geometry; clip runtime copies to the fabric envelope and to KH-9 road reserves. */
export function tracedXuLayout(area: Area, roads: readonly Pick<XuStreet, 'points' | 'half'>[], roadSetback: number, tracedSetback: number) {
  const boundary = area.poly.rings.flatMap(ring => edges([...ring, ring[0]!], 0));
  const reserves = roads.flatMap(road => edges(road.points, road.half + roadSetback));
  const streets: XuStreet[] = [];
  const lanes: {id: string; ring: P[]}[] = [];
  for (const street of xuStreetRegister.streets) {
    const local = clip(street.points, area, boundary, reserves);
    let segment = 0;
    for (const [run, points] of local.entries()) {
      streets.push({id: `traced/${street.id}:${run}`, cls: street.cls, half: street.half, points,
        setback: tracedSetback, traced: true});
      // Cap pavement short of the outer edge so the full-width face stays within the envelope.
      for (const paving of clip(points, area, boundary, [], street.half)) for (const {a, b} of edges(paving, 0)) {
        const dx = b[0] - a[0], dz = b[1] - a[1];
        lanes.push({
          id: `${area.id}/xu/traced/${street.id}/${segment++}`,
          ring: corners((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(dz, dx), Math.hypot(dx, dz), 2 * street.half),
        });
      }
    }
  }
  return {streets, lanes};
}
