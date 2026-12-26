import { isFormable, railwayCells, type Slice } from '@sz/sim-core';
import { planToWorld, SHENZHEN, type Pair } from '@sz/spatial';
import { riverClearance } from './campaign-river.js';
import { centrelines, PAVEMENT } from './campaign-streets.js';
import { onEntrance } from './entrances.js';
import { landNow } from './land-now.js';
import { corners, turn } from './landmark-sites.js';
import type { LiveCity, LivePlot } from './live-city.js';
import type { Scene } from './map.js';
import { fabricLayout } from './pilot/fabric.js';
import { overlap, placeDirectory, touched, type Place } from './places.js';
import { sampleLine } from './road-geometry.js';

type Shape = readonly Pair[];
const complete = (p: LivePlot) => (p.stage === 'settled' || p.stage === 'extended')
  && (p.builtUse === 'commercial' || p.builtUse === 'industrial' || (p.court && p.builtUse === 'residential'));

function facade(p: LivePlot) {
  const l = p.form ? undefined : fabricLayout(p.id);
  return { axis: p.width * (l?.x ?? 0), front: p.depth * (l ? l.z + l.d / 2 : .5), width: p.width * (l?.w ?? 1) };
}

/** Clip against the actual angled street, including bends and junctions. */
function clipToStreet(streets: Shape[], shape: (d: number) => Pair[], max: number) {
  const atRoad = (d: number) => {
    const pad = shape(d);
    return streets.some(road => overlap(pad, road));
  };
  let lo = 0, hi = max;
  if (!atRoad(max)) return max;
  while (hi - lo > .05) {
    const d = (lo + hi) / 2;
    if (atRoad(d)) hi = d;
    else lo = d;
  }
  return lo;
}

/** Grow a paved rectangle out of the front wall. A long drive is justified only
 * when it meets the shoulder. A blocked drive can still have a short yard. */
export function doorstep(p: LivePlot, streets: Shape[], clear: (shape: Pair[]) => boolean): Pair[][] {
  if (!complete(p) || p.builtUse === 'residential') return [];
  // Dense buildings occupy the lot. Ordinary silhouettes and near models
  // share a smaller, offset shell. Keep its side court and annex open.
  const loading = p.builtUse === 'industrial', { front, axis, width } = facade(p);
  const pad = (half: number, length: number) =>
    corners([axis - half, front, axis + half, front + length], -p.yaw, p.centre);
  const half = Math.min(width * .45, loading ? 10 : 8);
  const clip = (w: number, max: number) => clipToStreet(streets, d => pad(w, d), max);
  const out: Pair[][] = [];
  const depth = clip(half, loading ? 10 : 5);
  let paved = 0;
  for (const d of depth > 3 ? [depth, 3] : [depth]) {
    if (d < 2.5) continue;
    const shape = pad(half, d);
    if (clear(shape)) { out.push(shape); paved = d; break; }
  }
  const neck = Math.min(half, loading ? 3.5 : 2), reach = 42;
  const distance = clip(neck, reach);
  if (distance < reach && distance >= 2.5 && distance > paved + .1) {
    const drive = corners([axis - neck, front + paved, axis + neck, front + distance], -p.yaw, p.centre);
    if (clear(drive)) out.push(drive);
  }
  return out;
}

/** Planned courts face inwards. Shed rows face south, with a shared lane
 * along the side that leaves the most room beside the shifted row. */
export function sharedPaving(plots: LivePlot[], centre: Pair, clear: (shape: Pair[]) => boolean,
  streets: Shape[] = [], approachClear = clear): Layout {
  const [x, z] = centre, doors = new Set<LivePlot>(), paving: Pair[][] = [];
  const gates: Pair[] = [];
  const rows = plots.filter(complete);
  if (rows.length < 2) return { doors, paving, gates };
  const court = rows[0]!.court;
  const lane = x + (rows[0]!.centre[0] > x ? -46.5 : 46.5);
  const joins: number[] = [];
  for (const p of rows) {
    const { axis, front } = facade(p);
    const [dx, dz] = turn([axis, front], -p.yaw, p.centre);
    const segments: Pair[][] = [];
    if (court) {
      const length = Math.max(Math.abs(dx - x), Math.abs(dz - z)) - 9;
      segments.push(corners([-1.75, 0, 1.75, length], -p.yaw, [dx, dz]));
    } else {
      // The last dense row leaves only eight metres to the edge of its cell.
      const join = dz + 5;
      segments.push(corners([-6, 0, 6, 7.5], 0, [dx, dz]),
        corners([Math.min(dx, lane), join - 2.5, Math.max(dx, lane), join + 2.5], 0, [0, 0]));
    }
    if (!segments.every(clear)) continue;
    doors.add(p);
    paving.push(...segments);
    joins.push(dz + 5);
  }
  if (doors.size < 2) return { doors: new Set<LivePlot>(), paving: [], gates };
  const shared = court ? corners([-9, -9, 9, 9], 0, centre)
    : corners([lane - 2.5, Math.min(...joins) - 2.5, lane + 2.5, Math.max(...joins) + 2.5], 0, [0, 0]);
  if (!clear(shared)) return { doors: new Set<LivePlot>(), paving: [], gates };
  paving.push(shared);
  // Only the outward drive may leave this cell. Try the shorter clear
  // approach first, retaining just the loading yard if neither end reaches.
  if (!court && streets.length) {
    const reach = 65;
    let best: Pair[] | undefined, shortest = reach;
    for (const north of [false, true]) {
      const end = north ? Math.min(...joins) - 2.5 : Math.max(...joins) + 2.5;
      const drive = (d: number) => corners([-2.5, north ? -d : 0, 2.5, north ? 0 : d], 0, [lane, end]);
      const distance = clipToStreet(streets, drive, reach);
      if (distance < 2.5 || distance >= shortest) continue;
      const path = drive(distance);
      if (approachClear(path)) { best = path; shortest = distance; }
    }
    if (best) {
      paving.push(best);
      // Keep the entrance off the verge and clear of the turning area.
      if (shortest >= 9) {
        const south = best[0]![1] > Math.min(...joins);
        const gate: Pair = [lane, south ? best[2]![1] - 5 : best[0]![1] + 5];
        const opening = corners([-4, -1, 4, 1], 0, gate);
        if (approachClear(opening) && !streets.some(r => overlap(r, opening))) gates.push(gate);
      }
    }
  }
  return { doors, paving, gates };
}

type LandmarkFront = Pick<Place, 'kind' | 'placement' | 'stage' | 'outline' | 'yaw' | 'target'>;
const hasForecourt = (p: LandmarkFront) => p.stage === 'built' && p.kind === 'commerce'
  && p.placement === 'standalone' && p.outline.length === 4;

/** The directory target is on the front wall. Landmark yaw uses the opposite
 * convention from a LivePlot. Embedded buildings keep their authored paving. */
export function forecourt(place: LandmarkFront, streets: Shape[], clear: (shape: Pair[]) => boolean): Pair[][] {
  if (!hasForecourt(place)) return [];
  const { yaw, target, outline } = place;
  const a = outline[2]!, b = outline[3]!;
  const half = Math.min(15, .4 * Math.hypot(a[0] - b[0], a[1] - b[1]));
  const pave = (w: number, end: number, start = 0) => corners([-w, start, w, end], yaw, target);
  const depth = clipToStreet(streets, d => pave(half, d), 10);
  const pad = pave(half, depth);
  if (depth < 2.5 || !clear(pad)) return [];
  const neck = Math.min(half, 3), reach = 85;
  const distance = clipToStreet(streets, d => pave(neck, d), reach);
  if (distance < reach && distance > depth + .1) {
    const drive = pave(neck, distance, depth);
    if (clear(drive)) return [pad, drive];
  }
  return [pad];
}

type Layout = { doors: Set<LivePlot>; paving: Pair[][]; gates: Pair[] };
const cache = new WeakMap<LiveCity, { state: Scene['state']; slice: Slice; layout: Layout }>();

/** Share the exact same door and paving decisions between model and terrain. */
export function frontageLayout(scene: Scene, slice: Slice, city: LiveCity) {
  const cached = cache.get(city);
  if (cached?.state === scene.state && cached.slice === slice) return cached.layout;
  const layout = deriveLayout(scene, slice, city);
  cache.set(city, { state: scene.state, slice, layout });
  return layout;
}

/** World metres only. Neither the approaches nor the yards confer road access. */
function deriveLayout(scene: Scene, slice: Slice, city: LiveCity): Layout {
  const entries = city.plots.filter(complete);
  const doors = new Set<LivePlot>(), paving: Pair[][] = [];
  const gates: Pair[] = [];
  const { state } = scene, { width, height } = state.grid, cover = landNow(state, slice);
  const board = new Set(city.cells);
  const { places } = placeDirectory(state, slice);
  const landmarks = places.filter(p => hasForecourt(p) && board.has(p.cell));
  if (!entries.length && !landmarks.length) return { doors, paving, gates };
  const blocked = new Set([...railwayCells(slice.startNetwork), ...scene.bridges,
    ...scene.building.map(b => b.cell), ...scene.structures.map(s => s.cell),
    ...state.cellWorks.filter(w => w.stage !== 'serviced').map(w => w.cell)]);
  const walls = new Map<number, Shape[]>(), streets = new Map<number, Shape[]>();
  const lot = new Map<LivePlot, Shape>();
  function add(index: Map<number, Shape[]>, cell: number, shape: Shape) {
    if (!index.has(cell)) index.set(cell, []);
    index.get(cell)!.push(shape);
  }
  for (const building of [...city.plots, ...city.houses]) {
    const { centre, width: w, depth: d, yaw } = building;
    if ('stage' in building && (building.sheds || building.court) && complete(building) && !building.form) {
      // The full lot would block the loading lane. Reserve the actual shell and annex.
      const l = fabricLayout(building.id), { axis, front, width: span } = facade(building);
      add(walls, building.cell, corners([axis - span / 2, front - d * l.d, axis + span / 2, front], -yaw, centre));
      if (building.stage === 'extended') add(walls, building.cell,
        corners([w * (l.court - .1025), front + .46 - d * l.annex, w * (l.court + .1025), front + .46], -yaw, centre));
      continue;
    }
    const shape = corners([-w / 2, -d / 2, w / 2, d / 2], -yaw, centre);
    if ('stage' in building) lot.set(building, shape);
    add(walls, Math.round(centre[1] / 100) * width + Math.round(centre[0] / 100), shape);
  }
  for (const place of places) {
    // Hosted signs have no second footprint. Keep the host's forecourt clear too.
    if (!place.outline.length) continue;
    const shape = place.site?.plot ?? place.outline;
    for (const cell of touched(shape, width, height)) add(walls, cell, shape);
  }
  const roads = new Set([...scene.roads, ...slice.startNetwork.routes.filter(r => r.kind === 'road').flatMap(r => r.cells)]);
  for (const piece of centrelines(scene, slice, roads, city.cells).pieces) {
    // Extend the paint 0.6 m under the shoulder so a two-metre setback
    // remains visible even on the 1.25 m terrain texture.
    const half = (PAVEMENT[piece.kind] ?? PAVEMENT.street!) / 2 + 2.4;
    for (const line of piece.lines) {
      const points = sampleLine(line).map(p => planToWorld(p, SHENZHEN.cell_m));
      for (let i = 1; i < points.length; i++) {
        const a = points[i - 1]!, b = points[i]!, dx = b[0] - a[0], dz = b[1] - a[1];
        add(streets, piece.cell, corners([0, -half, Math.hypot(dx, dz), half], -Math.atan2(dz, dx), a));
      }
    }
  }
  const neighbours = [-width - 1, -width, -width + 1, -1, 0, 1, width - 1, width, width + 1];
  // Reject distant walls and roads before the more expensive rotated overlap test.
  const within = (shape: Shape, x: number, z: number, r: number) =>
    !shape.every(v => v[0] < x - r) && !shape.every(v => v[0] > x + r)
    && !shape.every(v => v[1] < z - r) && !shape.every(v => v[1] > z + r);
  function clearance(shape: Pair[], ownLot?: Shape, confined?: number) {
    const [a, , b] = shape, x = (a![0] + b![0]) / 2, z = (a![1] + b![1]) / 2;
    const radius = Math.hypot(x - a![0], z - a![1]);
    // touched() clips its answer at map bounds. Reject off-map corners too.
    const m = SHENZHEN.cell_m;
    if (shape.some(([u, v]) => u < -m / 2 || v < -m / 2 || u > (width - .5) * m || v > (height - .5) * m)) return false;
    const cells = touched(shape, width, height);
    if (!cells.length || (confined !== undefined && (cells.length !== 1 || cells[0] !== confined))) return false;
    for (const c of cells) {
      if (!board.has(c) || blocked.has(c) || (cover && !isFormable(cover, c))) return false;
      if (neighbours.some(n => walls.get(c + n)?.some(w => w !== ownLot && within(w, x, z, radius) && overlap(shape, w)))) return false;
    }
    // The circumscribed disk keeps both banks and existing village entrances clear.
    return riverClearance(x, z) > radius && !onEntrance(city.entrances, x, z, radius);
  }
  for (const place of landmarks) {
    const nearby = neighbours.flatMap(n => blocked.has(place.cell + n) ? [] : streets.get(place.cell + n) ?? []);
    paving.push(...forecourt(place, nearby, shape => clearance(shape, place.outline)));
  }
  const groups = new Map<number, LivePlot[]>();
  for (const p of entries) if (p.court || p.sheds) {
    if (!groups.has(p.cell)) groups.set(p.cell, []);
    groups.get(p.cell)!.push(p);
  }
  for (const p of entries) {
    const internal = p.court || p.sheds;
    const nearby = neighbours.flatMap(n => streets.get(p.cell + n) ?? [])
      .filter(road => internal || within(road, p.centre[0], p.centre[1], p.depth / 2 + 44));
    const clear = (shape: Pair[]) => internal
      ? !nearby.some(r => overlap(shape, r)) && clearance(shape, undefined, p.cell)
      : clearance(shape, lot.get(p));
    const group = groups.get(p.cell);
    if (group && internal) {
      groups.delete(p.cell);
      const centre: Pair = [(p.cell % width) * SHENZHEN.cell_m, Math.floor(p.cell / width) * SHENZHEN.cell_m];
      const paths = sharedPaving(group, centre, clear, nearby, shape => clearance(shape));
      paving.push(...paths.paving);
      gates.push(...paths.gates);
      for (const door of paths.doors) doors.add(door);
    }
    if (doors.has(p)) continue;
    const paths = doorstep(p, internal ? [] : nearby, clear);
    if (paths.length) doors.add(p);
    paving.push(...paths);
  }
  // A later approach may share the drive. Never put a gatepost in its way.
  const free = gates.filter(([x, z]) => [-3.15, 3.15].every(offset => {
    const post = corners([-.5, -.5, .5, .5], 0, [x + offset, z]);
    return !paving.some(path => within(path, x + offset, z, 1) && overlap(path, post));
  }));
  return { doors, paving, gates: free };
}
