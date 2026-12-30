import { SurfaceRole, type SurfaceWriter } from './campaign-surfaces.js';
import { apartOf, liveOrder, roadClasses, roadJoins, type Slice } from '@sz/sim-core';
import { CLEARANCE, currentJoins, roadPieces, sampleLine, trackJoins, type RoadPiece } from './road-geometry.js';
import { cellCentrePlan, cellFromIndex, planToWorld, SHENZHEN, type Pair } from '@sz/spatial';
import type { Scene } from './map.js';
import type { Trees } from './campaign-trees.js';
import { streetLamps, type Lamp } from './campaign-lamps.js';
import { drawnJoins, heldRoads, marketAt, onMainStreet } from './old-town.js';
import { cityAround, cityDensity, DENSE } from './town-ground.js';
import type { Kit } from './pilot/station-kit.js';

const directions = [[1, 0], [0, 1], [-1, 0], [0, -1]] as const;
const centre = (sc: Scene, cell: number) =>
  planToWorld(cellCentrePlan(...cellFromIndex(cell, sc.state.grid)), SHENZHEN.cell_m);
type Noise = (a: number, b: number) => number;

/** Drawn pavement in metres. The shoulder adds 3 m on each side, which makes the content's `road_width_m`. */
export const PAVEMENT: Record<string, number> = { track: 9, street: 16, avenue: 2 * CLEARANCE * SHENZHEN.cell_m - 6 };
const pavementOf = (kind: string) => PAVEMENT[kind] ?? PAVEMENT.street!;

/** Drawn centrelines in metres. Bridges keep the middle of their cell, where the piers stand. */
export function centrelines(sc: Scene, slice: Slice, roads: ReadonlySet<number>, visible: Iterable<number>) {
  const classes = roadClasses(sc.state, slice.startNetwork), 
    links = drawnJoins(currentJoins(roads, sc.state.grid.width, apartOf(sc.state)), heldRoads(sc));
  const kind = (c: number) => classes.get(c) ?? 'street';
  // Each arm takes the narrower pavement of its two cells.
  const spansOf = (c: number) => (links.get(c) ?? []).map(n => Math.min(pavementOf(kind(n)), pavementOf(kind(c))));
  return { links, kind, spansOf, pieces: roadPieces(links, sc.state.grid.width, kind, 0, visible, sc.bridges) };
}

function streets(sc: Scene, slice: Slice) {
  const opening = new Set<number>(), rail = trackJoins(slice.startNetwork.routes);
  for (const route of slice.startNetwork.routes) {
    if (route.kind === 'road') for (const c of route.cells) opening.add(c);
  }
  const building = new Map(sc.building.map(b => [b.cell, b.bridge]));
  const roads = new Set([...opening, ...sc.roads]), network = new Set([...roads, ...building.keys()]);
  const meets = (a: number, b: number) => roadJoins(network, a, sc.state.grid.width, apartOf(sc.state)).includes(b);
  return { opening, rail, building, roads, network, meets };
}

// Paint the soft edge into the ground before the grain pass. At a shared boundary
// both halves end at the same bank; at a junction leave room to turn or enter a gate.
export function verges(ctx: CanvasRenderingContext2D | undefined, sc: Scene, slice: Slice, cells: readonly number[], noise: Noise, scale = .8, writer?: SurfaceWriter) {
  const { roads, network, rail, building, meets } = streets(sc, slice);
  const width = sc.state.grid.width, fine = scale >= .4;
  const soft = (cell: number) => network.has(cell) && !sc.bridges.has(cell) && !building.get(cell) && !rail.has(cell);
  // Retain just this bake's world-space paths so overlapping bands follow canvas bucket order.
  const strokes = new Map<string, { color: string; width: number; path?: Path2D; role: SurfaceRole; lines?: Pair[][] }>();
  const bandPath = (color: string, span: number, role: SurfaceRole) => {
    const k = color + '|' + span;
    let entry = strokes.get(k);
    if (!entry) strokes.set(k, entry = {
      color, width: span, role, path: ctx && new Path2D(), lines: writer && [],
    });
    return entry;
  };
  const specksDark = ctx && fine ? new Path2D() : null, specksLight = ctx && fine ? new Path2D() : null;
  // Both sides of one centreline. Bands wander a little, but meet at the shared ends.
  function bank(points: Pair[], cell: number, seed: number, half: number, built: boolean, open: boolean) {
    const marks: { at: Pair; n: Pair; d: number }[] = [];
    let length = 0;
    const step = fine ? 4 : 12;
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1]!, b = points[i]!, l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (!l) continue;
      const n: Pair = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
      for (let d = 0; d < l; d += step) marks.push({ at: [a[0] + (b[0] - a[0]) * d / l, a[1] + (b[1] - a[1]) * d / l], n, d: length + d });
      length += l;
      if (i === points.length - 1) marks.push({ at: b, n, d: length });
    }
    for (const side of [-1, 1]) {
      const key = seed + side * 53;
      function band(offset: number, span: number, color: string, start: number, role: SurfaceRole) {
        const { path, lines } = bandPath(color, span, role);
        const line: Pair[] | undefined = lines && [];
        let started = false;
        for (const [i, { at, n, d }] of marks.entries()) {
          if (open && d < start) continue;
          const wander = i && i < marks.length - 1 ? 2.1 * (noise(cell + i, key) - .5) : 0;
          const o = side * (half + offset + wander);
          const px = at[0] + n[0] * o, pz = at[1] + n[1] * o;
          line?.push([px, pz]);
          if (!started) { path?.moveTo(px, pz); started = true; } else path?.lineTo(px, pz);
        }
        if (line && line.length > 1) lines?.push(line);
      }
      band(3, 17, built ? '#85904291' : '#c28c4fa8', half, built ? SurfaceRole.Vegetation : SurfaceRole.Earth);
      band(0, 7, built ? '#bd995fda' : '#dfab68c9', half, SurfaceRole.Earth);
      if (!built || !fine) continue;
      const wet = noise(cell, key) > .45;
      band(5, 5, '#756039b8', half + 7, SurfaceRole.Earth);
      band(5, 2.8, wet ? '#476963' : '#535d40', half + 7, wet ? SurfaceRole.Water : SurfaceRole.Earth);
      band(7, 1.3, '#c0b566', half + 7, SurfaceRole.Earth);
      if (!ctx) continue;
      for (const [i, { at, n, d }] of marks.entries()) {
        if (open && d < half + 11) continue;
        const o = side * (half + 8 + 4 * noise(key, cell + i));
        (noise(cell + i, key) < .5 ? specksDark! : specksLight!).rect(at[0] + n[0] * o - 1.5, at[1] + n[1] * o - 1, 3, 2);
      }
    }
  }
  const { links, kind, pieces } = centrelines(sc, slice, roads, cells);
  for (const piece of pieces) {
    if (!soft(piece.cell)) continue;
    const ends = links.get(piece.cell)!;
    for (const [i, line] of piece.lines.entries()) {
      // A half-link starts in a junction or at a road's end, where there must be room to turn.
      const open = ends.length !== 2;
      if (open && !ends.length) continue;
      bank(sampleLine(line).map(p => planToWorld(p, SHENZHEN.cell_m)), piece.cell,
        open ? ends[i]! : piece.cell, pavementOf(kind(piece.cell)) / 2 + 3, true, open);
    }
  }
  for (const cell of cells) {
    if (!soft(cell)) continue;
    const [x, z] = centre(sc, cell);
    for (const [dx, dz] of directions) {
      const n = cell + dx + dz * width;
      if (cell % width + dx < 0 || cell % width + dx >= width || !meets(cell, n)) continue;
      if (roads.has(cell) && roads.has(n)) continue;
      bank([[x, z], [x + 50 * dx, z + 50 * dz]], cell, n, 11, roads.has(cell), true);
    }
  }
  if (ctx) {
    ctx.save();
    ctx.lineCap = 'butt';
    ctx.lineJoin = 'round';
  }
  for (const { color, width: span, path, lines, role } of strokes.values()) {
    if (writer && lines) for (const line of lines) writer.stroke(role, line, span, 'butt');
    if (!ctx || !path) continue;
    ctx.strokeStyle = color;
    ctx.lineWidth = span;
    ctx.stroke(path);
  }
  if (!ctx) return;
  if (specksDark) { ctx.fillStyle = '#476233a8'; ctx.fill(specksDark); }
  if (specksLight) { ctx.fillStyle = '#d0b776a1'; ctx.fill(specksLight); }
  ctx.restore();
}

function figure(kit: Kit, [x, z]: Pair, shirt: string) {
  kit.box('#303b42', x, 1.08, z, .66, .96, .62);
  kit.box(shirt, x, 2, z, .94, 1, .78);
  kit.box('#bd825b', x, 2.73, z, .56, .56, .56);
  kit.box('#f6d790', x, 3.04, z, 1.06, .23, 1.06);
}

function handcart(kit: Kit, x: number, z: number, dx: number, dz: number, pose: number) {
  const yaw = Math.atan2(dx, dz);
  const at = (u: number, v: number): Pair =>
    [x + dx * u - dz * v, z + dz * u + dx * v];
  for (const side of [-1, 1]) {
    const [a, b] = at(0, side * 1.2);
    kit.box('#302f2a', a, 1.23, b, .3, 1.32, 1.32, yaw);
    const [c, d] = at(1.9, side * .64);
    kit.box('#644331', c, 1.62, d, .18, .18, 3, yaw);
  }
  kit.box('#865332', x, 1.54, z, 2.22, .42, 3.2, yaw);
  kit.box(pose < .5 ? '#d39443' : '#dfc397', x, 2.25, z, 1.9, 1, 2.7, yaw);
  kit.box('#715038', x, 2.77, z, 1.94, .08, .25, yaw);
  figure(kit, at(3, 0), '#387689');
}

function car(kit: Kit, x: number, z: number, dx: number, dz: number, pose: number) {
  const yaw = Math.atan2(dx, dz);
  const paint = ['#b8483c', '#e4e0d4', '#3f6687', '#4a4f52', '#d9a53f'][Math.floor(pose * 97) % 5]!;
  kit.box('#2f3131', x, .7, z, 2.7, .7, 5.2, yaw);
  kit.box(paint, x, 1.35, z, 2.6, .9, 6, yaw);
  kit.box('#3a4a52', x - dx * .4, 2.15, z - dz * .4, 2.3, .8, 3.1, yaw);
}

// Only the first uncompleted path cell gets a face. At an exact unit boundary
// the cut starts on the incoming edge of the next cell, even if work then stalls.
function workfronts(sc: Scene, cells: Set<number>, kit: Kit, index: ReturnType<typeof streets>) {
  const { rail, roads, meets } = index;
  const width = sc.state.grid.width;
  const active = sc.state.worksOrders.find(o => o.path && o.stage === 'working'
    && o.unitsDone > 0 && !o.paused && !o.waiting);
  for (const order of sc.state.worksOrders) {
    if (!liveOrder(order) || !order.path || !order.unitsDone) continue;
    let left = order.unitsDone;
    for (const [i, p] of order.path.entries()) {
      if (left >= p.units) { left -= p.units; continue; }
      const cell = p.cell;
      if (!cells.has(cell) || p.bridge || rail.has(cell)) break;
      const links = directions.filter(([dx, dz]) => cell % width + dx >= 0 && cell % width + dx < width
        && meets(cell, cell + dx + dz * width));
      const before = order.path[i - 1]?.cell, after = order.path[i + 1]?.cell;
      const incoming = links.find(([dx, dz]) => cell + dx + dz * width === before)
        ?? links.find(([dx, dz]) => roads.has(cell + dx + dz * width));
      const outgoing = links.find(([dx, dz]) => cell + dx + dz * width === after);
      if (!incoming) break;
      const [x, z] = centre(sc, cell);
      const distance = left / p.units * (outgoing ? 100 : 50);
      const [dx, dz] = distance > 50 && outgoing ? outgoing : incoming;
      const at = (u: number, v: number): Pair => [x + dx * u - dz * v, z + dz * u + dx * v];
      const face = Math.abs(50 - distance);
      // Leave the interrupted amber centre visible between graded wheel beds.
      for (const side of [-1, 1]) {
        const [ix, iz] = incoming;
        kit.stripe('#e5be81', [x + ix * 50 - iz * side * 8, z + iz * 50 + ix * side * 8],
          [x + ix * Math.max(0, 50 - distance) - iz * side * 8, z + iz * Math.max(0, 50 - distance) + ix * side * 8],
          .62, 8);
        if (distance > 50) kit.stripe('#e5be81', at(0, side * 8), at(face, side * 8), .62, 8);
        const u = Math.max(25, Math.min(39, face));
        for (const [shift, r] of [[0, 7], [8, 4.5], [-7, 5]] as const) {
          const [a, b] = at(u + shift, side * (21 + shift * .22));
          kit.drum(shift ? '#ae6b3c' : '#c1854c', a, r * .44, b, r, r * .88, .28);
        }
        const [a, b] = at(Math.min(face, 48), side * 8);
        kit.box('#95572e', a, 1.1, b, 11, 1.5, 3.5, Math.atan2(dx, dz));
        if (order === active) figure(kit, at(Math.max(5, Math.min(face, 43)) + side * 3, side * 8),
          side > 0 ? '#326578' : '#b44529');
      }
      break;
    }
  }
}

/** The square slab where three or four arms meet, or where a road ends. */
const slabOf = (spans: readonly number[], kind: string) => spans.length ? Math.max(...spans) : pavementOf(kind);

/** Follow the same centreline as the atlas. Slight overlap closes wedges between slabs. */
function surface(kit: Kit, piece: RoadPiece, hidden: ((x: number, z: number) => boolean) | null, pavement: string, y: number, bridge: boolean, dirt: boolean,
  spans: readonly number[]) {
  // The isolated cell's placeholder line would poke out of its circular cap.
  if (!bridge && !spans.length) return;
  const joined = spans.length === 2;
  const finish = bridge || !dirt ? SurfaceRole.Road : SurfaceRole.Earth;
  for (const [k, line] of piece.lines.entries()) {
    const road = joined ? pavementOf(piece.kind) : spans[k] ?? pavementOf(piece.kind);
    let points = sampleLine(line).map(p => planToWorld(p, SHENZHEN.cell_m));
    // Short steps, so a strip stops close to the market's edge.
    if (hidden) points = points.flatMap((p, i) => {
      const a = points[i - 1], n = a ? Math.ceil(Math.hypot(p[0] - a[0], p[1] - a[1]) / 5) : 1;
      return a ? Array.from({ length: n }, (_, j) => [a[0] + (p[0] - a[0]) * (j + 1) / n, a[1] + (p[1] - a[1]) * (j + 1) / n] as [number, number]) : [p];
    });
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1]!, b = points[i]!;
      if (hidden?.((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)) continue;
      const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (length < 1e-6) continue;
      const dx = (b[0] - a[0]) / length, dz = (b[1] - a[1]) / length;
      const stripe = (color: string, h: number, span: number, offset = 0, dash = 0, thickness = 0.07, role?: SurfaceRole) => {
        const overlap = line.length === 4 ? Math.max(1, span * .15) : 0;
        // Meet square junctions at their edge. At a round cap the full width
        // of the pavement and shoulder only meets the drum at its diameter.
        // Keep the centre line back from the turnaround in either case.
        const roundBase = spans.length === 1 && !bridge && span >= road;
        const centre = !joined && i === 1 && !roundBase;
        const u = centre ? -Math.min(length, slabOf(spans, piece.kind) / 2) : i > 1 || joined ? overlap : 0;
        const v = i + 1 < points.length || joined ? overlap : 0;
        kit.stripe(color, [a[0] - dz * offset - dx * u, a[1] + dx * offset - dz * u],
          [b[0] - dz * offset + dx * v, b[1] + dx * offset + dz * v], h, span, dash, thickness, role);
      };
      stripe(bridge ? '#ded6bc' : '#aa9779', bridge ? y - .2 : y, road + 6, 0, 0, bridge ? .4 : .07, bridge ? SurfaceRole.Paving : SurfaceRole.Earth);
      stripe(pavement, y + .16, road, 0, 0, .07, finish);
      if (piece.kind !== 'track') stripe(dirt ? '#ffce77' : '#fff6d6', y + .28, 1.6, 0, dirt ? 10 : 0);
      if (bridge) for (const side of [-1, 1]) stripe('#fff1cb', y + 1.3, 1.6, side * (road / 2 + 1));
      else if (joined) for (const side of [-1, 1]) {
        stripe(dirt ? '#ba905d' : '#596160', y + .22, 1.35, side * road / 4);
        stripe(dirt ? '#ac824f' : '#787567', y + .23, 1.8, side * (road / 2 - .35));
      }
    }
  }
}

/** A concrete post with one arm and a hooded head. From far out only the post is left, a little thicker so it still shows. */
function lamp(kit: Kit, { at: [x, z], over: [dx, dz] }: Lamp, scale: number) {
  const far = scale < 1.5, thick = far ? .5 : .4, yaw = Math.atan2(dx, dz);
  kit.box('#a8a699', x, 4.4, z, thick, 8.8, thick);
  if (far) return;
  kit.box('#8f928c', x + dx * 1.3, 8.7, z + dz * 1.3, .18, .18, 2.9, yaw);
  kit.box('#e9e4d1', x + dx * 2.8, 8.55, z + dz * 2.8, .5, .26, 1.1, yaw);
}

/** Completed pavement uses the atlas geometry. The railway draws itself (campaign-rail.ts). Workfronts retain path progress. */
export function transport(sc: Scene, slice: Slice, cells: Set<number>, kit: Kit, trees: Trees, noise: Noise, scale = 5, standing: Lamp[] = []) {
  const index = streets(sc, slice);
  const { opening, rail, building, roads, network, meets } = index;
  workfronts(sc, cells, kit, index);
  const around = cityAround(sc.state), motors = cityDensity(sc.state, slice) > DENSE;
  const width = sc.state.grid.width;
  const { links, kind, pieces, spansOf } = centrelines(sc, slice, roads, cells);
  // Paved avenues mix palms with broad shade trees. Other paved streets in town are mostly shade trees.
  const leafy = (c: number, key: number) => {
    if (opening.has(c)) return undefined;
    const pick = noise(key + 7, c);
    return kind(c) === 'avenue' ? (pick < .55 ? 'palm' as const : 'shade' as const)
      : around(c) >= .3 && pick < .65 ? 'shade' as const : undefined;
  };
  // A main street with only part of its line built on hides the rest of the grid's road among the houses.
  const laid = new Set(sc.roads), held = heldRoads(sc);
  const traced = (cell: number) => {
    const [x, z] = centre(sc, cell);
    return onMainStreet(cell) && opening.has(cell) && !laid.has(cell) &&
      [-50, -25, 0, 25, 50].some(u => [-50, -25, 0, 25, 50].some(v => marketAt(x + u, z + v)));
  };
  const straight = new Set<number>();
  for (const piece of pieces) {
    const { cell, lines } = piece, bridge = sc.bridges.has(cell), dirt = opening.has(cell);
    surface(kit, piece, traced(cell) ? marketAt : null, dirt ? '#97724e' : '#495354', bridge ? 2.6 : .37, bridge, dirt, spansOf(cell));
    const curves = lines.filter(l => l.length === 4);
    if (!curves.length) straight.add(cell);
    else if (!bridge && !building.has(cell) && !rail.has(cell)) roadside(cell, curves.flatMap(sampleLine));
  }

  const lamps = streetLamps({
    pieces, links, around, pavement: c => pavementOf(kind(c)),
    finished: c => kind(c) !== 'track' && !opening.has(c) && !sc.bridges.has(c)
      && !building.has(c) && !rail.has(c) && !held.has(c) && !traced(c),
    open: (c, x, z) => trees.open(c, x, z, 1.2) && !trees.atEntrance(x, z, 1.2),
  });
  standing.push(...lamps);
  for (const l of lamps) {
    trees.keepClear(l.at);
    if (scale >= .8) lamp(kit, l, scale);
  }

  /** Poles and trees along a curve. Straight links place theirs with their carts below. */
  function roadside(cell: number, points: Pair[]) {
    const half = pavementOf(kind(cell)) / 2 + 3;
    for (const [i, share] of [.3, .75].entries()) {
      const j = Math.max(1, Math.round((points.length - 1) * share));
      const [a, b] = [planToWorld(points[j - 1]!, SHENZHEN.cell_m), planToWorld(points[j]!, SHENZHEN.cell_m)];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (!l) continue;
      for (const side of [-1, 1]) {
        const key = cell + 17 * side + i, offset = side * (half + 10 + noise(cell, key));
        const x = b[0] - (b[1] - a[1]) / l * offset, z = b[1] + (b[0] - a[0]) / l * offset;
        if (!trees.open(cell, x, z, 3)) continue;
        if (side === 1 && !i && noise(cell, 74) > .28) kit.box('#635342', x, 6, z, .72, 12, .72);
        else if (noise(key, cell) > .31) trees.add(x, z, 3.8 + 1.8 * noise(cell, key), false, leafy(cell, key));
      }
    }
  }
  for (const cell of cells) {
    if ((!rail.has(cell) && !network.has(cell)) || held.has(cell)) continue;
    const [x, z] = centre(sc, cell);
    const bridge = sc.bridges.has(cell) || building.get(cell);
    const built = roads.has(cell), y = bridge ? 2.6 : .37;
    const finish = built && (bridge || !opening.has(cell)) ? SurfaceRole.Road : SurfaceRole.Earth;
    const pavement = !built ? '#d0954e' : opening.has(cell) ? '#97724e' : '#495354';
    const road = built ? pavementOf(kind(cell)) : 16, half = road / 2 + 3;
    const market = traced(cell);
    if (network.has(cell) && links.get(cell)?.length !== 2 && !(market && marketAt(x, z))) {
      const arms = links.get(cell) ?? [];
      const slab = built ? slabOf(spansOf(cell), kind(cell)) : 16;
      const deadEnd = built && !bridge && arms.length <= 1;
      if (deadEnd) {
        // Both caps sit 35 mm beneath their overlapping approach strips.
        kit.drum('#a69780', x, y / 2, z, slab / 2 + 3.5, y, 1, SurfaceRole.Earth);
        kit.drum(pavement, x, y + .16 - .035, z, slab / 2, .07, 1, finish);
      } else {
        // At a T/4-way junction where newly paved asphalt meets an opening macadam road,
        // use a worn tar-macadam transition colour rather than a harsh asphalt/dirt cliff.
        const mixedSurface = built && !bridge && opening.has(cell) && arms.some(n => roads.has(n) && !opening.has(n));
        kit.lay(bridge ? '#dfd5bb' : '#a69780', x, y / 2, z, slab + 7, y, slab + 7, 0, bridge ? SurfaceRole.Paving : SurfaceRole.Earth);
        kit.lay(mixedSurface ? '#686256' : pavement, x, y + .16, z, slab, .07, slab, 0, finish);
      }
    }
    for (const [dx, dz] of directions) {
      if (cell % width + dx < 0 || cell % width + dx >= width) continue;
      if (market && [15, 30, 50].some(d => marketAt(x + dx * d, z + dz * d))) continue;
      const n = cell + dx + dz * width;
      // Soften the seam wherever a newly paved asphalt cell joins an opening macadam cell.
      if (built && !bridge && !opening.has(cell) && roads.has(n) && opening.has(n) && meets(cell, n) && !sc.bridges.has(n)) {
        const span = Math.min(road, pavementOf(kind(n)));
        kit.stripe('#686256', [x + 44 * dx, z + 44 * dz], [x + 50 * dx, z + 50 * dz], y + .19, span, 0, .06, SurfaceRole.Earth);
      }
      const strip = (color: string, height: number, span: number, offset = 0, dash = 0, start = 0, thickness = 0.07, role?: SurfaceRole) =>
        kit.stripe(color, [x + start * dx - offset * dz, z + start * dz + offset * dx],
          [x + 50 * dx - offset * dz, z + 50 * dz + offset * dx], height, span, dash, thickness, role);
      if (network.has(cell) && meets(cell, n) && (!held.has(n) || links.get(cell)?.includes(n))) {
        if (!built || !roads.has(n)) {
          // A live work order can extend a finished round end before it gains a
          // second built arm. Meet the diameter between cap and finished strip.
          const cap = built && !bridge && (links.get(cell)?.length ?? 0) <= 1;
          const joinY = cap ? y - .0175 : y;
          strip(bridge ? '#ded6bc' : '#aa9779', bridge ? y - .2 : joinY, 22, 0, 0, cap ? 0 : 10, bridge ? .4 : .07, bridge ? SurfaceRole.Paving : SurfaceRole.Earth);
          strip(pavement, joinY + .16, 16, 0, 0, cap ? 0 : 8, .07, finish);
          strip(!built ? '#74401d' : opening.has(cell) ? '#ffce77' : '#fff6d6', y + .28, !built ? 7 : 1.6,
            0, !built ? 6 : opening.has(cell) ? 10 : 0, 10);
        }
        if (bridge) {
          if (!built || !roads.has(n)) for (const side of [-9, 9]) strip('#fff1cb', y + 1.3, 1.6, side);
          kit.box('#887e70', x + 27 * dx, y / 2, z + 27 * dz, 5 + 16 * Math.abs(dz), y, 5 + 16 * Math.abs(dx));
        } else if (built && !rail.has(cell) && straight.has(cell)) {
          // One owner per complete link. Keep both the junction and centre ink clear.
          if (cell < n && roads.has(n) && straight.has(n) && !rail.has(n) && !sc.bridges.has(n)
            && !building.has(cell) && !building.has(n) && noise(cell, n) < .35 && !sc.state.traffic) {   // real journeys bring their own
            const pose = noise(n, cell + sc.state.date);
            const u = 19 + 62 * pose, sign = pose < .5 ? -1 : 1;
            const ride = motors && !opening.has(cell) && around(cell) >= .5 ? car : handcart;
            ride(kit, x + dx * u - dz * sign * 4, z + dz * u + dx * sign * 4,
              dx * sign, dz * sign, pose);
          }
          const dirt = opening.has(cell);
          for (const side of [-1, 1]) {
            const key = n + 17 * side;
            if (links.get(cell)?.length !== 2) {
              strip(dirt ? '#ba905d' : '#596160', y + .22, 1.35, side * road / 4, 0, half + noise(cell, key) * 9);
              strip(dirt ? '#ac824f' : '#787567', y + .23, 1.8, side * (road / 2 - .35), 0, half + 1 + noise(key, cell) * 22);
            }
            // Poles stay on one side of the axis even when the half-link reverses.
            const pole = dx + dz === 1 && side === 1 && noise(cell, 74) > .28;
            const offset = side * (half + 10 + noise(cell, key));
            const tx = x + 34 * dx - offset * dz, tz = z + 34 * dz + offset * dx;
            if (!trees.open(cell, tx, tz, 3)) continue;
            if (pole) {
              kit.box('#635342', tx, 6, tz, .72, 12, .72);
              kit.box('#55463c', tx, 11, tz, .8 + Math.abs(dz) * 4, .56, .8 + Math.abs(dx) * 4);
            } else if (noise(key, cell) > .31) trees.add(tx, tz, 3.8 + 1.8 * noise(cell, key), false, leafy(cell, key));
          }
        }
      }
    }
  }
  return new Set([...network, ...rail.keys()]);
}
