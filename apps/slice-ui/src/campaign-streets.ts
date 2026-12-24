import { liveOrder, roadClasses, type Slice } from '@sz/sim-core';
import { currentJoins, roadPieces, sampleLine, trackJoins, type RoadPiece } from './road-geometry.js';
import { cellCentrePlan, cellFromIndex, planToWorld, SHENZHEN, type Pair } from '@sz/spatial';
import type { Scene } from './map.js';
import type { Trees } from './campaign-trees.js';
import type { Kit } from './pilot/station-kit.js';

const directions = [[1, 0], [0, 1], [-1, 0], [0, -1]] as const;
const centre = (sc: Scene, cell: number) =>
  planToWorld(cellCentrePlan(...cellFromIndex(cell, sc.state.grid)), SHENZHEN.cell_m);
type Noise = (a: number, b: number) => number;

function streets(sc: Scene, slice: Slice) {
  const opening = new Set<number>(), rail = trackJoins(slice.startNetwork.routes);
  for (const route of slice.startNetwork.routes) {
    if (route.kind === 'road') for (const c of route.cells) opening.add(c);
  }
  const building = new Map(sc.building.map(b => [b.cell, b.bridge]));
  const roads = new Set([...opening, ...sc.roads]), network = new Set([...roads, ...building.keys()]);
  return { opening, rail, building, roads, network };
}

// Paint the soft edge into the ground before the grain pass. At a shared boundary
// both halves end at the same bank; at a junction leave room to turn or enter a gate.
export function verges(ctx: CanvasRenderingContext2D, sc: Scene, slice: Slice, cells: readonly number[], noise: Noise) {
  const { roads, network, rail, building } = streets(sc, slice);
  const width = sc.state.grid.width;
  for (const cell of cells) {
    if (!network.has(cell) || sc.bridges.has(cell) || building.get(cell) || rail.has(cell)) continue;
    const [x, z] = centre(sc, cell), built = roads.has(cell);
    for (const [dx, dz] of directions) {
      const n = cell + dx + dz * width;
      if (cell % width + dx < 0 || cell % width + dx >= width || !network.has(n)) continue;
      ctx.save();
      ctx.translate(x, z);
      ctx.rotate(Math.atan2(dz, dx));
      ctx.lineCap = 'butt';
      for (const side of [-1, 1]) {
        const seed = n + side * 53;
        function band(offset: number, span: number, color: string, start: number) {
          ctx.beginPath();
          ctx.moveTo(start, side * offset);
          for (let i = start + 4; i < 50; i += 4)
            ctx.lineTo(i, side * (offset + 2.1 * (noise(cell + i, seed) - .5)));
          ctx.lineTo(50, side * offset);
          ctx.strokeStyle = color;
          ctx.lineWidth = span;
          ctx.stroke();
        }
        band(14, 17, built ? '#85904291' : '#c28c4fa8', 11);
        band(11, 7, built ? '#bd995fda' : '#dfab68c9', 10);
        if (!built) continue;
        band(16, 5, '#756039b8', 18);
        band(16, 2.8, noise(cell, seed) > .45 ? '#476963' : '#535d40', 18);
        band(18, 1.3, '#c0b566', 18);
        for (let i = 22; i < 50; i += 3) {
          ctx.fillStyle = noise(cell + i, seed) < .5 ? '#476233a8' : '#d0b776a1';
          ctx.fillRect(i, side * (19 + 4 * noise(seed, cell + i)), 3.5, 2);
        }
      }
      ctx.restore();
    }
  }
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

// Only the first uncompleted path cell gets a face. At an exact unit boundary
// the cut starts on the incoming edge of the next cell, even if work then stalls.
function workfronts(sc: Scene, cells: Set<number>, kit: Kit, index: ReturnType<typeof streets>) {
  const { rail, roads, network } = index;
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
        && network.has(cell + dx + dz * width));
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

/** Follow the same centreline as the atlas. Slight overlap closes wedges between slabs. */
function surface(kit: Kit, piece: RoadPiece, pavement: string, y: number, bridge: boolean, dirt: boolean) {
  const rail = piece.kind === 'railway';
  for (const line of piece.lines) {
    const points = sampleLine(line).map(p => planToWorld(p, SHENZHEN.cell_m));
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1]!, b = points[i]!;
      const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const dx = (b[0] - a[0]) / length, dz = (b[1] - a[1]) / length;
      const stripe = (color: string, h: number, span: number, offset = 0, dash = 0) => {
        const overlap = line.length === 4 ? Math.max(1, span * .15) : 0;
        // Endpoints and intersections have a separate centre slab. Terminate
        // each half-link at that slab to avoid coincident pavement faces.
        const centre = !rail && line.length === 2 && length === SHENZHEN.cell_m / 2;
        const u = centre ? -(span === 16 ? 8 : 10) : i > 1 ? overlap : 0;
        const v = i + 1 < points.length ? overlap : 0;
        kit.stripe(color, [a[0] - dz * offset - dx * u, a[1] + dx * offset - dz * u],
          [b[0] - dz * offset + dx * v, b[1] + dx * offset + dz * v], h, span, dash);
      };
      if (rail) {
        stripe('#433e3b', .85, 13);
        stripe('#b6b4a5', 1, 11, 0, 3);
        for (const side of [-3, 3]) stripe('#333d42', 1.12, 1.3, side);
      } else {
        stripe(bridge ? '#ded6bc' : '#aa9779', y, 22);
        stripe(pavement, y + .16, 16);
        stripe(dirt ? '#ffce77' : '#fff6d6', y + .28, 1.6, 0, dirt ? 10 : 0);
        if (bridge) for (const side of [-9, 9]) stripe('#fff1cb', y + 1.3, 1.6, side);
      }
    }
  }
}

/** Completed pavement and rails use the atlas geometry. Workfronts retain path progress. */
export function transport(sc: Scene, slice: Slice, cells: Set<number>, kit: Kit, trees: Trees, noise: Noise) {
  const index = streets(sc, slice);
  const { opening, rail, building, roads, network } = index;
  workfronts(sc, cells, kit, index);
  const width = sc.state.grid.width;
  const classes = roadClasses(sc.state, slice.startNetwork);
  const links = currentJoins(roads, width);
  const pieces = roadPieces(links, width, c => classes.get(c) ?? 'street', 0, cells);
  const bends = new Set(pieces.filter(p => p.lines[0]?.length === 4).map(p => p.cell));
  for (const piece of pieces) {
    const bridge = sc.bridges.has(piece.cell), dirt = opening.has(piece.cell);
    surface(kit, piece, dirt ? '#97724e' : '#495354', bridge ? 2.6 : .37, bridge, dirt);
  }
  for (const piece of roadPieces(rail, width, () => 'railway', 0, cells))
    surface(kit, piece, '', 0, false, false);
  for (const cell of cells) {
    if (!rail.has(cell) && !network.has(cell)) continue;
    const [x, z] = centre(sc, cell);
    const bridge = sc.bridges.has(cell) || building.get(cell);
    const built = roads.has(cell), y = bridge ? 2.6 : .37;
    const pavement = !built ? '#d0954e' : opening.has(cell) ? '#97724e' : '#495354';
    if (network.has(cell) && links.get(cell)?.length !== 2) {
      kit.lay(bridge ? '#dfd5bb' : '#a69780', x, y / 2, z, 23, y, 23);
      // Match the half-link stripe thickness and elevation through the junction.
      kit.lay(pavement, x, y + .16, z, 16, .07, 16);
    }
    for (const [dx, dz] of directions) {
      if (cell % width + dx < 0 || cell % width + dx >= width) continue;
      const n = cell + dx + dz * width;
      const strip = (color: string, height: number, span: number, offset = 0, dash = 0, start = 0) =>
        kit.stripe(color, [x + start * dx - offset * dz, z + start * dz + offset * dx],
          [x + 50 * dx - offset * dz, z + 50 * dz + offset * dx], height, span, dash);
      if (network.has(cell) && network.has(n)) {
        if (!built || !roads.has(n)) {
          strip(bridge ? '#ded6bc' : '#aa9779', y, 22, 0, 0, 10);
          strip(pavement, y + .16, 16, 0, 0, 8);
          strip(!built ? '#74401d' : opening.has(cell) ? '#ffce77' : '#fff6d6', y + .28, !built ? 7 : 1.6,
            0, !built ? 6 : opening.has(cell) ? 10 : 0, 10);
        }
        if (bridge) {
          if (!built || !roads.has(n)) for (const side of [-9, 9]) strip('#fff1cb', y + 1.3, 1.6, side);
          kit.box('#887e70', x + 27 * dx, y / 2, z + 27 * dz, 5 + 16 * Math.abs(dz), y, 5 + 16 * Math.abs(dx));
        } else if (built && !rail.has(cell) && !bends.has(cell)) {
          // One owner per complete link. Keep both the junction and centre ink clear.
          if (cell < n && roads.has(n) && !bends.has(n) && !rail.has(n) && !sc.bridges.has(n)
            && !building.has(cell) && !building.has(n) && noise(cell, n) < .35) {
            const pose = noise(n, cell + sc.state.date);
            const u = 19 + 62 * pose, sign = pose < .5 ? -1 : 1;
            handcart(kit, x + dx * u - dz * sign * 4, z + dz * u + dx * sign * 4,
              dx * sign, dz * sign, pose);
          }
          const dirt = opening.has(cell);
          for (const side of [-1, 1]) {
            const key = n + 17 * side;
            strip(dirt ? '#ba905d' : '#596160', y + .22, 1.35, side * 4, 0, 10 + noise(cell, key) * 9);
            strip(dirt ? '#ac824f' : '#787567', y + .23, 1.8, side * 7.65, 0, 12 + noise(key, cell) * 22);
            // Poles stay on one side of the axis even when the half-link reverses.
            const pole = dx + dz === 1 && side === 1 && noise(cell, 74) > .28;
            const offset = side * (21 + noise(cell, key));
            const tx = x + 34 * dx - offset * dz, tz = z + 34 * dz + offset * dx;
            if (pole) {
              kit.box('#635342', tx, 6, tz, .72, 12, .72);
              kit.box('#55463c', tx, 11, tz, .8 + Math.abs(dz) * 4, .56, .8 + Math.abs(dx) * 4);
            } else if (noise(key, cell) > .31) trees.add(tx, tz, 3.8 + 1.8 * noise(cell, key));
          }
        }
      }
    }
  }
  return new Set([...network, ...rail.keys()]);
}
