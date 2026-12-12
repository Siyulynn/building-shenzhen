import { pickWorld, SHENZHEN, type Pair } from '@sz/spatial';
import {
  PILOT, type PilotAttachment, type PilotEdge, type PilotProposal, type PilotRefusal,
  type PilotRoadProposal, type PilotStationGeometry, type PilotStationProposal, type PilotView,
} from './contract.js';

type View = Pick<PilotView, 'nodes' | 'edges' | 'stations' | 'scenario'>;
type Rotation = PilotStationProposal['rotation'];
type Segment = Pick<PilotEdge, 'a' | 'b'>;
type Polygon = readonly Pair[]; // closed, clockwise in east/south coordinates
type Shape = Segment | { outline: Polygon };
type Geometry = PilotRoadProposal & { length: number; width: number }
  | PilotStationGeometry & Partial<PilotAttachment>;
const radius = PILOT.roadWidth / 2;

const sub = (a: Pair, b: Pair): Pair => [a[0] - b[0], a[1] - b[1]];
const dot = (a: Pair, b: Pair) => a[0] * b[0] + a[1] * b[1];
const cross = (a: Pair, b: Pair) => a[0] * b[1] - a[1] * b[0];
const norm2 = (v: Pair) => dot(v, v);
const same = (a: Pair, b: Pair) => a[0] === b[0] && a[1] === b[1];
const round = ([x, y]: Pair): Pair => [Math.round(x), Math.round(y)];
const valid = ([x, y]: Pair) => Number.isSafeInteger(x) && Number.isSafeInteger(y);
const inGrid = (p: Pair) => pickWorld(p, SHENZHEN, SHENZHEN.cell_m) !== null;
const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(x, hi));

function rotate([x, y]: Pair, turns: Rotation): Pair {
  switch (turns) {
    case 1: return [-y, x];
    case 2: return [-x, -y];
    case 3: return [y, -x];
    default: return [x, y];
  }
}

/** A diagonal straight side cannot be tangent to the middle of a quarter-turned wall. */
export function pilotStationAnchor({ a, b }: Segment, near: Pair, rotation: Rotation): Pair | null {
  const entrance = rotate(PILOT.localEntrance, rotation);
  if (![0, 1, 2, 3].includes(rotation) || !valid(a) || !valid(b) || same(a, b)
    || !near.every(Number.isFinite) || dot(entrance, sub(b, a)) !== 0) return null;
  const axis = (i: 0 | 1) => entrance[i]
    ? a[i] - entrance[i] - Math.sign(entrance[i]) * radius
    : clamp(Math.round(near[i]), Math.min(a[i], b[i]), Math.max(a[i], b[i]));
  return [axis(0), axis(1)];
}

function snap(view: View, point: Pair): Pair {
  let best = PILOT.snap ** 2;
  let id = Infinity;
  let result = point;
  for (const node of view.nodes) {
    const d = norm2(sub(node.point, point));
    if (d < best || (d === best && node.id < id)) {
      best = d;
      id = node.id;
      result = node.point;
    }
  }
  return result;
}

function interior({ a, b }: Segment, p: Pair): boolean {
  return cross(sub(b, a), sub(p, a)) === 0 && dot(sub(p, a), sub(p, b)) < 0;
}

// Sign of squared distance minus r². Keep exact tangencies out of the floating-point projection.
function clearance({ a, b }: Segment, p: Pair, r: number): number {
  const v = sub(b, a), u = sub(p, a);
  const t = dot(u, v);
  if (t <= 0) return norm2(u) - r * r;
  if (t >= norm2(v)) return norm2(sub(p, b)) - r * r;
  return cross(v, u) ** 2 - r * r * norm2(v);
}

function side({ a, b }: Segment, p: Pair): number {
  return cross(sub(b, a), sub(p, a));
}

function intersects(s: Segment, t: Segment): boolean {
  const straddles = (u: Segment, v: Segment) => side(u, v.a) * side(u, v.b) <= 0;
  const spans = (i: 0 | 1) => Math.max(s.a[i], s.b[i]) >= Math.min(t.a[i], t.b[i])
    && Math.max(t.a[i], t.b[i]) >= Math.min(s.a[i], s.b[i]);
  return spans(0) && spans(1) && straddles(s, t) && straddles(t, s);
}

function close(s: Segment, t: Segment, r: number): boolean {
  return intersects(s, t) || clearance(s, t.a, r) < 0 || clearance(s, t.b, r) < 0
    || clearance(t, s.a, r) < 0 || clearance(t, s.b, r) < 0;
}

function someSide(poly: Polygon, test: (edge: Segment) => boolean): boolean {
  for (let i = 1; i < poly.length; i++) {
    if (test({ a: poly[i - 1]!, b: poly[i]! })) return true;
  }
  return false;
}

function hitsPolygon(shape: Shape, poly: Polygon): boolean {
  if ('outline' in shape) {
    const separates = (a: Polygon, b: Polygon) =>
      someSide(a, edge => b.every(p => side(edge, p) <= 0));
    return !separates(poly, shape.outline) && !separates(shape.outline, poly);
  }
  // Either the centreline starts inside, or the buffer must reach through a side.
  return !someSide(poly, edge => side(edge, shape.a) < 0)
    || someSide(poly, edge => close(shape, edge, radius));
}

const slot = (m: number) => Math.floor((m + 50) / 25);

/** Enumerate positive-area slots only. Callers check grid bounds before sampling a line. */
function* slots(shape: Shape): Generator<number> {
  const seen = new Set<number>();
  function* box(left: number, top: number, right: number, bottom: number) {
    for (let y = top; y <= bottom; y++) {
      for (let x = left; x <= right; x++) {
        const cell = Math.floor(y / 4) * SHENZHEN.width + Math.floor(x / 4);
        const outside = x < 0 || y < 0 || x >= 4 * SHENZHEN.width || y >= 4 * SHENZHEN.height;
        const key = cell * 16 + (y % 4) * 4 + x % 4;
        if (!outside && seen.has(key)) continue;
        if (!outside) seen.add(key);
        const u = x * 25 - 50, v = y * 25 - 50;
        const square: Polygon = [[u, v], [u + 25, v], [u + 25, v + 25], [u, v + 25], [u, v]];
        if (hitsPolygon(shape, square)) yield outside ? -1 : key;
      }
    }
  }
  if ('outline' in shape) {
    const xs = shape.outline.map(p => slot(p[0])), ys = shape.outline.map(p => slot(p[1]));
    yield* box(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys));
  } else {
    // At most 12.5 m per axis to the nearest sample plus 6 m radius: one slot halo suffices.
    const [dx, dy] = sub(shape.b, shape.a);
    const steps = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 25);
    for (let i = 0; i <= steps; i++) {
      const x = slot(shape.a[0] + dx * i / steps), y = slot(shape.a[1] + dy * i / steps);
      yield* box(x - 1, y - 1, x + 1, y + 1);
    }
  }
}

// Rebuild the sparse index from the live view, so splits and releases need no second source of truth.
function reservations(view: View) {
  const allowed = new Set(view.scenario.allowedCells);
  const index = new Map<number, Shape[]>();
  function add(shape: Shape, keys: Iterable<number>) {
    for (const key of keys) {
      const owners = index.get(key);
      if (owners) owners.push(shape);
      else index.set(key, [shape]);
    }
  }
  const owners = [...view.edges, ...view.stations].sort((a, b) => a.orderId - b.orderId || a.id - b.id);
  const rank = new Map<Shape, number>();
  owners.forEach((owner, i) => {
    rank.set(owner, i);
    add(owner, slots(owner));
  });
  // Keep the earliest conflicting reservation across all legs, independent of slot traversal.
  let first = Infinity;
  let code: PilotRefusal | undefined;
  function reserve(shape: Shape, conflict: (owner: Shape) => PilotRefusal | undefined): PilotRefusal | undefined {
    const keys: number[] = [];
    const candidates = new Set<Shape>();
    for (const key of slots(shape)) {
      if (key < 0 || !allowed.has(Math.floor(key / 16))) return 'excluded';
      keys.push(key);
      for (const owner of index.get(key) ?? []) candidates.add(owner);
    }
    for (const owner of candidates) {
      const priority = rank.get(owner) ?? owners.length;
      if (priority >= first) continue;
      const reason = conflict(owner);
      if (reason) {
        first = priority;
        code = reason;
      }
    }
    if (!code) add(shape, keys);
  }
  return { reserve, refusal: () => code };
}

function localJoin(join: Pair, other: Pair, owner: Segment): boolean {
  const ray = sub(other, join);
  return [owner.a, owner.b].every(end => {
    const v = sub(end, join);
    // For acute angles require sin²(theta) >= sin²(30°); ignore the join itself.
    return dot(ray, v) <= 0 || 4 * cross(ray, v) ** 2 >= norm2(ray) * norm2(v);
  });
}

function roadCode(view: View, { points, junctions = [] }: PilotRoadProposal): PilotRefusal | undefined {
  if (!points.every(valid)) return 'invalid_point';
  if (points.length < 2) return 'too_short';
  if (!points.every(inGrid)) return 'excluded';
  if (points.some((p, i) => i > 0 && same(p, points[i - 1]!))) return 'zero_length';
  const splits = new Set(junctions);
  if (splits.size !== junctions.length || junctions.some(i => !Number.isInteger(i) || !points[i]
    || !view.edges.some(edge => interior(edge, points[i]!)))) return 'invalid_junction';

  const { reserve, refusal } = reservations(view);
  let previous: Segment | undefined;
  for (let i = 1; i < points.length; i++) {
    const s = { a: points[i - 1]!, b: points[i]! };
    const code = reserve(s, owner => {
      if ('outline' in owner) return hitsPolygon(s, owner.outline) ? 'overlap' : undefined;
      if (!close(s, owner, PILOT.roadWidth)) return;
      const prior = 'id' in owner;
      const joins = (p: Pair, j: number) => same(p, owner.a) || same(p, owner.b)
        || (splits.has(j) && interior(owner, p));
      const atStart = prior ? joins(s.a, i - 1) : owner === previous;
      const atEnd = prior && joins(s.b, i);
      if (atStart && localJoin(s.a, s.b, owner)) return;
      if (atEnd && localJoin(s.b, s.a, owner)) return;
      if (!prior) return 'self_intersection';
      return !atStart && !atEnd && intersects(s, owner) ? 'crossing' : 'overlap';
    });
    if (code) return code;
    previous = s;
  }
  return refusal();
}

function station(view: View, proposal: PilotStationProposal): { geometry: Geometry; code?: PilotRefusal } {
  const anchor = round(proposal.anchor);
  const place = (p: Pair): Pair => {
    const [x, y] = rotate(p, proposal.rotation);
    return [anchor[0] + x, anchor[1] + y];
  };
  const entrance = place(PILOT.localEntrance);
  const geometry: PilotStationGeometry & Partial<PilotAttachment> = {
    ...proposal, anchor, outline: PILOT.localOutline.map(place), entrance,
  };
  if (!valid(anchor)) return { geometry, code: 'invalid_point' };
  if (![0, 1, 2, 3].includes(proposal.rotation)) return { geometry, code: 'invalid_rotation' };
  const edge = view.edges.find(e => e.id === proposal.edgeId);
  if (!edge) return { geometry, code: 'unknown_edge' };
  const v = sub(edge.b, edge.a);
  const t = clamp(dot(sub(entrance, edge.a), v) / norm2(v), 0, 1);
  geometry.connector = [entrance, [edge.a[0] + t * v[0], edge.a[1] + t * v[1]]];
  geometry.along = t * Math.sqrt(norm2(v));
  geometry.dependency = edge.orderId;
  if (!inGrid(anchor)) return { geometry, code: 'excluded' };
  if (clearance(edge, entrance, radius) !== 0) return { geometry, code: 'entrance_miss' };
  const { reserve, refusal } = reservations(view);
  const code = reserve(geometry, owner => hitsPolygon(owner, geometry.outline) ? 'overlap' : undefined);
  return { geometry, code: code ?? refusal() };
}

export function validateGeometry(view: View, proposal: PilotProposal): { geometry: Geometry; code?: PilotRefusal } {
  if (proposal.kind === 'power_station') return station(view, proposal);
  const points = proposal.points.map(p => snap(view, round(p)));
  let length = 0;
  for (let i = 1; i < points.length; i++) length += Math.sqrt(norm2(sub(points[i]!, points[i - 1]!)));
  const geometry = {
    ...proposal, points, length: Number.isFinite(length) ? Math.ceil(length) : 0, width: PILOT.roadWidth,
  };
  return { geometry, code: roadCode(view, geometry) };
}
