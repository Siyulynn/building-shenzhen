import { cellsOfRuns, isFormable, parkCells, railwayCells, type Slice } from '@sz/sim-core';
import { planToWorld, SHENZHEN, type Pair } from '@sz/spatial';
import { riverClearance } from './campaign-river.js';
import { surface, type Height } from './campaign-relief.js';
import { centrelines, PAVEMENT } from './campaign-streets.js';
import { deadEnds, onEntrance } from './entrances.js';
import { landNow } from './land-now.js';
import { corners, turn } from './landmark-sites.js';
import { loadingLinks, type LoadingLane, type InternalLink } from './campaign-internal-roads.js';
import { courtLawns, shedFront, wornEdges, type GroundGroup } from './campaign-neighbourhoods.js';
import { deriveLiveCity, type LiveCity, type LivePlot } from './live-city.js';
import type { Scene } from './map.js';
import { fabricLayout } from './pilot/fabric.js';
import { overlap, placeDirectory, touched, type Place } from './places.js';
import { sampleLine } from './road-geometry.js';
import { noise } from './town-ground.js';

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
  streets: Shape[] = [], approachClear = clear): Pick<Layout, 'doors' | 'paving' | 'gates'> & { lane?: LoadingLane } {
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
  const loading: LoadingLane = { cell: rows[0]!.cell, shared };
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
      loading.drive = best;
      // Keep the entrance off the verge and clear of the turning area.
      if (shortest >= 9) {
        const south = best[0]![1] > Math.min(...joins);
        const gate: Pair = [lane, south ? best[2]![1] - 5 : best[0]![1] + 5];
        const opening = corners([-4, -1, 4, 1], 0, gate);
        if (approachClear(opening) && !streets.some(r => overlap(r, opening))) gates.push(gate);
      }
    }
  }
  return court ? { doors, paving, gates } : { doors, paving, gates, lane: loading };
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

/** Match school()'s gate, including its south-facing default on a shared
 * road cell. An approach is drawn only if it reaches the recorded attachment. */
export function schoolApproach(cell: number, attach: number, width: number,
  streets: ReadonlyMap<number, Shape[]>, clear: (shape: Pair[]) => boolean): Pair[][] {
  const road = streets.get(attach);
  if (!road?.length) return [];
  const x = cell % width, z = Math.floor(cell / width);
  const dx = attach % width - x, dz = Math.floor(attach / width) - z;
  if (Math.abs(dx) + Math.abs(dz) > 1) return [];
  const yaw = cell === attach ? 0 : Math.atan2(dx, dz);
  const centre: Pair = [x * SHENZHEN.cell_m, z * SHENZHEN.cell_m];
  const walk = (d: number) => corners([-4, 37, 4, 37 + d], yaw, centre);
  const reach = 85, distance = clipToStreet(road, walk, reach);
  if (distance < 2.5 || distance >= reach) return [];
  const shape = walk(distance);
  if (cell !== attach && streets.get(cell)?.some(r => overlap(shape, r))) return [];
  return clear(shape) ? [shape] : [];
}

/** One east-west bicycle shelter beside the shared square. The inner end
 * meets the court edge while the middle remains open to the entrance walks. */
export function bicycleShelter([x, z]: Pair, paths: Shape[], clear: (shape: Pair[]) => boolean, height: Height = surface): Pair | undefined {
  const start = Math.floor(noise(x, z) * 4);
  for (let i = 0; i < 4; i++) {
    const corner = (start + i) % 4;
    const centre: Pair = [x + (corner % 2 ? 12.5 : -12.5), z + (corner < 2 ? -11.25 : 11.25)];
    const base = corners([-4.5, -1.75, 4.5, 1.75], 0, centre);
    if (!clear(base) || paths.some(path => overlap(base, path))) continue;
    const levels = [...base, centre].map(([u, v]) => height(u, v));
    if (Math.max(...levels) - Math.min(...levels) <= .35) return centre;
  }
  return undefined;
}

/** At most one inward-facing seat on each of the north and south edges. */
export function courtBenches([x, z]: Pair, reserved: Shape[], clear: (shape: Pair[]) => boolean, height: Height = surface) {
  const benches: Pair[] = [];
  for (const dz of [-10.5, 10.5]) {
    const first = noise(x, z + dz) < .5 ? -5 : 5;
    for (const dx of [first, -first]) {
      const centre: Pair = [x + dx, z + dz];
      const base = corners([-1.5, -.4, 1.5, .4], 0, centre);
      if (!clear(base) || reserved.some(path => overlap(base, path))) continue;
      const levels = [...base, centre].map(([u, v]) => height(u, v));
      if (Math.max(...levels) - Math.min(...levels) > .12) continue;
      benches.push(centre);
      break;
    }
  }
  return benches;
}

type YardDetail = { centre: Pair; kind: 'wall' | 'stack' };
export type ShadeTree = { centre: Pair; radius: number };

/** Flanking shade trees beside a cleared commercial forecourt or block apron.
 * Keep trunks off the paving, road verges, walls and steep slopes. */
export function forecourtTrees(
  origin: Pair,
  yaw: number,
  halfWidth: number,
  depth: number,
  reserved: Shape[],
  clear: (shape: Pair[]) => boolean,
  height: Height = surface,
): ShadeTree[] {
  if (depth < 2.5) return [];
  const out: ShadeTree[] = [];
  const forward = Math.min(depth - 1.2, Math.max(1.8, depth * .55));
  for (const sign of [-1, 1]) {
    const centre = turn([sign * (halfWidth + 2.4), forward], yaw, origin);
    const box = corners([-2.1, -2.1, 2.1, 2.1], yaw, centre);
    if (!clear(box) || reserved.some(path => overlap(path, box))) continue;
    const levels = [...box, centre].map(([u, v]) => height(u, v));
    if (Math.max(...levels) - Math.min(...levels) > .45) continue;
    out.push({ centre, radius: 2.3 + .9 * noise(Math.round(centre[0]), Math.round(centre[1])) });
  }
  return out;
}

/** Rear boundary and one pair of stored loads in a gap between shed rows.
 * Keep a half metre clear around each piece. Never move loads onto a drive. */
export function industrialDetails([x, z]: Pair, reserved: Shape[], clear: (shape: Pair[]) => boolean,
  height: Height = surface): YardDetail[] {
  const details: YardDetail[] = [];
  const fits = ([u, v]: Pair, w: number, d: number) => {
    const box = corners([-w - .5, -d - .5, w + .5, d + .5], 0, [u, v]);
    if (!clear(box) || reserved.some(path => overlap(path, box))) return false;
    const levels = box.map(([a, b]) => height(a, b));
    levels.push(height(u, v));
    return Math.max(...levels) - Math.min(...levels) <= .3;
  };
  const side = noise(x, z) < .5 ? -1 : 1;
  const start = 10 + Math.floor(noise(x + 1, z) * 11);
  for (const offset of [start, start + 13]) {
    const centre: Pair = [x + side * offset, z - 48];
    if (fits(centre, 6, .25)) details.push({ centre, kind: 'wall' });
  }
  const gaps = noise(x, z + 1) < .5 ? [-17, 15] : [15, -17];
  for (const dz of gaps) {
    for (const sign of [side, -side]) {
      const pair: Pair[] = [start + 9, start + 14].map(dx => [x + sign * dx, z + dz]);
      if (!pair.every(p => fits(p, 2, 1.2))) continue;
      for (const centre of pair) details.push({ centre, kind: 'stack' });
      return details;
    }
  }
  return details;
}

type Layout = {
  links: InternalLink[];
  doors: Set<LivePlot>;
  paving: Pair[][];
  gates: Pair[];
  shelters: Pair[];
  benches: Pair[];
  yardDetails: YardDetail[];
  shadeTrees: ShadeTree[];
  /** Courts and loading yards that several buildings share, for the ground painter. */
  groups: GroundGroup[];
};
const cache = new WeakMap<LiveCity, { state: Scene['state']; slice: Slice; layout: Layout }>();

/** Share the exact same door and paving decisions between model and terrain. */
export function frontageLayout(scene: Scene, slice: Slice, city: LiveCity) {
  const cached = cache.get(city);
  if (cached?.state === scene.state && cached.slice === slice) return cached.layout;
  const layout = deriveLayout(scene, slice, city);
  cache.set(city, { state: scene.state, slice, layout });
  return layout;
}

// Compute on the live layout when both ends and their clearance context are present.
// A cut at a board or tile edge instead needs one bounded neighbourhood for both ends.
const connections = new WeakMap<Scene['state'], { slice: Slice; pairs: Map<number, InternalLink | null> }>();

function pairCache(scene: Scene, slice: Slice) {
  let index = connections.get(scene.state);
  if (index?.slice !== slice) {
    index = { slice, pairs: new Map() };
    connections.set(scene.state, index);
  }
  return index.pairs;
}

// Prime all arriving tiles together instead of rebuilding their overlapping surroundings per tile.
export function prepareLoadingTiles(scene: Scene, slice: Slice, city: LiveCity) {
  const sheds = new Set<number>();
  for (const p of city.plots) if (p.sheds && complete(p)) sheds.add(p.cell);
  if (!sheds.size) return;
  const { width, height } = scene.state.grid, visible = new Set(city.cells);
  const pairs = pairCache(scene, slice), edge = new Set<number>();
  for (const c of sheds) for (const a of [c - width, c]) {
    if (pairs.has(a) || a < 0 || a + width >= height * width) continue;
    const other = c === a ? a + width : a;
    if (visible.has(other) && !sheds.has(other)) pairs.set(a, null);
    else edge.add(a);
  }
  if (edge.size) resolveEdges(scene, slice, pairs, [...edge]);
}

function resolveEdges(scene: Scene, slice: Slice, pairs: Map<number, InternalLink | null>, edge: number[]) {
  const { width, height } = scene.state.grid;
  // Only adjacent lots can reach the strip (longest drive 85 m). Keep two
  // further cells for their roads and walls. Only road ends can need an entrance.
  const context = new Set<number>(), near = new Set<number>(), adjacent = new Set<number>();
  const ends = deadEnds(scene, slice, scene.roads);
  for (const a of edge) {
    const x = a % width, z = Math.floor(a / width);
    let inset = 3;
    for (const c of ends.keys()) {
      const dz = Math.floor(c / width) - z;
      if (dz >= -2 && dz <= 3 && Math.abs(c % width - x) <= 2) { inset = 5; break; }
    }
    for (let j = Math.max(0, z - inset); j <= Math.min(height - 1, z + 1 + inset); j++) {
      for (let i = Math.max(0, x - inset); i <= Math.min(width - 1, x + inset); i++) {
        const c = j * width + i;
        context.add(c);
        // Include larger landmark forecourts and schools from the second ring.
        if (Math.abs(i - x) <= 2 && j >= z - 2 && j <= z + 3) near.add(c);
        if (Math.abs(i - x) <= 1 && j >= z - 1 && j <= z + 2) adjacent.add(c);
      }
    }
  }
  const sample = deriveLiveCity(scene, slice, [0, 0], [...context].sort((a, b) => a - b));
  const resolved = deriveLayout(scene, slice, { ...sample, halo: sample, cells: [...near],
    plots: sample.plots.filter(p => adjacent.has(p.cell)) }, true).links;
  for (const a of edge) pairs.set(a, resolved.find(l => l.cells[0] === a) ?? null);
}

function linksFor(scene: Scene, slice: Slice, city: LiveCity, lanes: Map<number, LoadingLane>,
  clear: (shape: Pair[]) => boolean): InternalLink[] {
  if (!lanes.size) return [];
  const { width, height } = scene.state.grid;
  const known = new Set(city.cells);
  const halo = city.halo && new Set(city.halo.cells);
  const shedCells = city.halo && new Set(city.halo.plots.filter(p => p.sheds && complete(p)).map(p => p.cell));
  const pairs = pairCache(scene, slice), requested = new Set<number>();
  for (const c of lanes.keys()) for (const a of [c - width, c]) {
    const b = a + width, mate = c === a ? b : a;
    if (a < 0 || b >= width * height || (known.has(mate) && !lanes.has(mate))) continue;
    if (halo?.has(mate) && !shedCells?.has(mate)) continue;
    const north = lanes.get(a), south = lanes.get(b);
    if (north && south && north.shared[2]![0] !== south.shared[1]![0]) continue;
    requested.add(a);
  }
  // On the live board the halo already supplies walls and street shoulders. A lane on
  // the far side of a shed is at least 94 m from the opposite neighbour, beyond even
  // an 85 m landmark drive. Only a potential village entrance needs the larger inset.
  let ends: Map<number, number> | undefined;
  function covered(a: number) {
    const lane = lanes.get(a);
    if (!halo || !lane || !lanes.has(a + width)) return false;
    const x = a % width, side = lane.shared[0]![0] < x * 100 ? -1 : 1;
    if (x + side < 0 || x + side >= width) return false;
    for (const c of [a - width, a, a + width, a + 2 * width])
      if (!known.has(c) || !known.has(c + side)) return false;
    ends ??= deadEnds(scene, slice, scene.roads);
    for (const c of ends.keys()) {
      const dz = Math.floor(c / width) - Math.floor(a / width);
      if (dz >= -2 && dz <= 3 && Math.abs(c % width - x) <= 2
        && ![3, -3, 3 * width, -3 * width].every(d => known.has(c + d))) return false;
    }
    return true;
  }
  const interior: number[] = [], edge: number[] = [];
  for (const a of requested) if (!pairs.has(a)) (covered(a) ? interior : edge).push(a);
  if (interior.length) {
    const resolved = loadingLinks(scene, lanes, clear, city.plots);
    for (const a of interior) pairs.set(a, resolved.find(l => l.cells[0] === a) ?? null);
  }
  if (edge.length) resolveEdges(scene, slice, pairs, edge);
  return [...requested].sort((a, b) => a - b).flatMap(a => pairs.get(a) ?? []);
}

/** A context query stops before optional props and never requests more neighbours. */
function deriveLayout(scene: Scene, slice: Slice, city: LiveCity, contextOnly = false): Layout {
  const lanes = new Map<number, LoadingLane>();
  const entries = city.plots.filter(complete);
  const doors = new Set<LivePlot>(), paving: Pair[][] = [];
  const gates: Pair[] = [], shelters: Pair[] = [], benches: Pair[] = [];
  const yardDetails: YardDetail[] = [], shadeTrees: ShadeTree[] = [];
  const commercialFronts: { origin: Pair; yaw: number; half: number; depth: number; cell: number; ownLot?: Shape }[] = [];
  const shared: GroundGroup[] = [];
  const compounds: { centre: Pair; clear: (shape: Pair[]) => boolean; industrial: boolean; full: boolean }[] = [];
  const { state } = scene, { width, height } = state.grid, cover = landNow(state, slice);
  // Only visible sites emit geometry. Clearance uses the surrounding fabric
  // so the last visible row can reach a street just past the texture edge.
  const halo = city.halo ?? city, board = new Set(halo.cells), live = new Set(city.cells);
  const { places } = placeDirectory(state, slice);
  const landmarks = places.filter(p => hasForecourt(p) && live.has(p.cell));
  const schools = state.structures.filter(s => s.kind === 'facility' && s.facility === 'school' && live.has(s.cell));
  if (!entries.length && !landmarks.length && !schools.length) {
    return { doors, paving, gates, shelters, benches, yardDetails, shadeTrees, links: [], groups: [] };
  }
  const structures = new Set(scene.structures.filter(s => !s.hosted).map(s => s.cell));
  const blocked = new Set([...railwayCells(slice.startNetwork), ...scene.bridges,
    ...scene.building.map(b => b.cell), ...scene.structures.filter(s => !s.built && !s.hosted).map(s => s.cell),
    ...parkCells(state), ...state.zones.flatMap(z => z.protected && (z.use === 'park' || z.use === 'civic')
      ? cellsOfRuns(z.runs, state.grid) : []),
    ...state.cellWorks.filter(w => w.stage !== 'serviced').map(w => w.cell)]);
  const walls = new Map<number, Shape[]>(), streets = new Map<number, Shape[]>();
  const lot = new Map<LivePlot, Shape>();
  function add(index: Map<number, Shape[]>, cell: number, shape: Shape) {
    if (!index.has(cell)) index.set(cell, []);
    index.get(cell)!.push(shape);
  }
  for (const building of [...halo.plots, ...halo.houses]) {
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
  for (const piece of centrelines(scene, slice, roads, halo.cells).pieces) {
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
  function clearance(shape: Pair[], ownLot?: Shape, confined?: number, school?: number) {
    const [a, , b] = shape, x = (a![0] + b![0]) / 2, z = (a![1] + b![1]) / 2;
    const radius = Math.hypot(x - a![0], z - a![1]);
    // touched() clips its answer at map bounds. Reject off-map corners too.
    const m = SHENZHEN.cell_m;
    if (shape.some(([u, v]) => u < -m / 2 || v < -m / 2 || u > (width - .5) * m || v > (height - .5) * m)) return false;
    const cells = touched(shape, width, height);
    if (!cells.length || (confined !== undefined && (cells.length !== 1 || cells[0] !== confined))) return false;
    for (const c of cells) {
      if (!board.has(c) || blocked.has(c) || (structures.has(c) && c !== school) || (cover && !isFormable(cover, c))) return false;
      if (neighbours.some(n => walls.get(c + n)?.some(w => w !== ownLot && within(w, x, z, radius) && overlap(shape, w)))) return false;
    }
    // The circumscribed disk keeps both banks and existing village entrances clear.
    return riverClearance(x, z) > radius && !onEntrance(city.entrances, x, z, radius);
  }
  for (const { cell, attach } of schools) {
    if (blocked.has(attach) || (attach !== cell && structures.has(attach))) continue;
    paving.push(...schoolApproach(cell, attach, width, streets, shape => clearance(shape, undefined, undefined, cell)));
  }
  for (const place of landmarks) {
    const nearby = neighbours.flatMap(n => blocked.has(place.cell + n) || structures.has(place.cell + n) ? [] : streets.get(place.cell + n) ?? []);
    const paths = forecourt(place, nearby, shape => clearance(shape, place.outline));
    paving.push(...paths);
    if (paths.length) {
      const pad = paths[0]!, half = Math.hypot(pad[1]![0] - pad[0]![0], pad[1]![1] - pad[0]![1]) / 2;
      const depth = Math.hypot(pad[2]![0] - pad[1]![0], pad[2]![1] - pad[1]![1]);
      commercialFronts.push({ origin: place.target, yaw: place.yaw, half, depth, cell: place.cell, ownLot: place.outline });
    }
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
      if (paths.lane) lanes.set(p.cell, paths.lane);
      if (paths.doors.size && !contextOnly) {
        // A drive runs out over the verge, where the street's own ground takes over.
        const inside = paths.paving.filter(piece => piece !== paths.lane?.drive);
        const plots = [...paths.doors], margins = inside.flatMap(piece => wornEdges(piece, clear));
        const fronts = plots.map(facade);
        if (p.sheds) plots.forEach(({ centre: [x, z] }, i) => {
          const { axis, front, width } = fronts[i]!;
          const lane = paths.lane!.shared, left = x + axis - width / 2, right = x + axis + width / 2;
          margins.push(...shedFront(Math.min(left, lane[0]![0]), Math.max(right, lane[1]![0]), z + front, clear));
        });
        shared.push({ id: `${p.sheds ? 'yard' : 'court'}:${p.cell}`, cell: p.cell, kind: p.sheds ? 'yard' : 'court',
          plots, paving: paths.paving, margins, planted: p.sheds ? [] : courtLawns(centre,
            plots.map((q, i) => turn([fronts[i]!.axis, fronts[i]!.front], -q.yaw, q.centre)), clear) });
      }
      if (paths.doors.size) compounds.push({ centre, clear, industrial: !!p.sheds, full: paths.doors.size === 4 });
      paving.push(...paths.paving);
      gates.push(...paths.gates.filter(g => touched(corners([-4, -1, 4, 1], 0, g), width, height).every(c => live.has(c))));
      for (const door of paths.doors) doors.add(door);
    }
    if (doors.has(p)) continue;
    const paths = doorstep(p, internal ? [] : nearby, clear);
    if (paths.length) {
      doors.add(p);
      if (p.builtUse === 'commercial' && p.form) {
        const pad = paths[0]!, { axis, front } = facade(p);
        const half = Math.hypot(pad[1]![0] - pad[0]![0], pad[1]![1] - pad[0]![1]) / 2;
        const depth = Math.hypot(pad[2]![0] - pad[1]![0], pad[2]![1] - pad[1]![1]);
        commercialFronts.push({ origin: turn([axis, front], -p.yaw, p.centre), yaw: -p.yaw, half, depth, cell: p.cell, ownLot: lot.get(p) });
      }
    }
    paving.push(...paths);
  }
  // A later approach may share the drive. Never put a gatepost in its way.
  const free = gates.filter(([x, z]) => [-3.15, 3.15].every(offset => {
    const post = corners([-.5, -.5, .5, .5], 0, [x + offset, z]);
    return !paving.some(path => within(path, x + offset, z, 1) && overlap(path, post));
  }));
  const reserved = [...paving, ...free.map(g => corners([-4, -1, 4, 1], 0, g))];
  const clearLink = (shape: Pair[]) => clearance(shape)
    && !touched(shape, width, height).some(c => neighbours.some(n => streets.get(c + n)?.some(r => overlap(shape, r))))
    && !reserved.some(r => overlap(shape, r));
  if (contextOnly) return { doors, paving, gates: free, shelters, benches, yardDetails, shadeTrees,
    links: loadingLinks(scene, lanes, clearLink, city.plots), groups: [] };
  const links = linksFor(scene, slice, city, lanes, clearLink);
  for (const link of links) {
    paving.push(...link.paving);
    reserved.push(...link.paving);
  }
  for (const { origin, yaw, half, depth, cell } of commercialFronts) {
    const nearbyStreets = neighbours.flatMap(n => streets.get(cell + n) ?? []);
    const nearbyReserved = [
      ...reserved.filter(path => within(path, origin[0], origin[1], half + depth + 8)),
      ...nearbyStreets.filter(road => within(road, origin[0], origin[1], half + depth + 8)),
    ];
    for (const tree of forecourtTrees(origin, yaw, half, depth, nearbyReserved, shape => clearance(shape))) {
      const cells = touched(corners([-2.1, -2.1, 2.1, 2.1], yaw, tree.centre), width, height);
      if (!cells.every(c => live.has(c))) continue;
      shadeTrees.push(tree);
      reserved.push(corners([-2.1, -2.1, 2.1, 2.1], yaw, tree.centre));
    }
  }
  for (const { centre, clear, industrial, full } of compounds) {
    const nearby = reserved.filter(path => within(path, centre[0], centre[1], industrial ? 50 : 18));
    if (industrial) yardDetails.push(...industrialDetails(centre, nearby, clear));
    else {
      const shelter = bicycleShelter(centre, nearby, clear);
      if (shelter) {
        shelters.push(shelter);
        nearby.push(corners([-4.5, -1.75, 4.5, 1.75], 0, shelter));
      }
      if (full) benches.push(...courtBenches(centre, nearby, clear));
    }
  }
  return { doors, paving, gates: free, shelters, benches, yardDetails, shadeTrees, links, groups: shared };
}
