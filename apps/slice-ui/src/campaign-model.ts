import * as T from 'three';
import { isFormable, liveOrder, type Slice, type WorksOrder } from '@sz/sim-core';
import { cellCentrePlan, cellFromIndex, planToWorld, SHENZHEN, type Pair } from '@sz/spatial';
import type { Scene, SliceMap } from './map.js';
import { drawReview } from './scene.js';
import type { LiveCity, LivePlot } from './live-city.js';
import type { CampaignLod } from './campaign-lod.js';
import { noise } from './campaign-ground.js';
import { Trees } from './campaign-trees.js';
import { fabricLayout } from './pilot/fabric.js';
import { fabricModel } from './pilot/fabric-three.js';
import { Kit, stationKit } from './pilot/station-kit.js';

const size = SHENZHEN.cell_m;
const centre = (sc: Scene, cell: number) => planToWorld(cellCentrePlan(...cellFromIndex(cell, sc.state.grid)), size);
const ink = '#273f43', chalk = '#fff6d6';
const directions = [[1, 0], [0, 1], [-1, 0], [0, -1]] as const;

/** One centre and one half-link per connected side. Opening alignments and upgraded
 * streets share the same surface, while railway sleepers follow route order only. */
function transport(sc: Scene, slice: Slice, cells: Set<number>, kit: Kit, trees: Trees) {
  const opening = new Set<number>(), rail = new Map<number, Set<number>>();
  for (const route of slice.startNetwork.routes) {
    route.cells.forEach((c, i) => {
      if (route.kind === 'road') opening.add(c);
      else {
        const links = rail.get(c) ?? new Set<number>();
        if (i) links.add(route.cells[i - 1]!);
        if (i + 1 < route.cells.length) links.add(route.cells[i + 1]!);
        rail.set(c, links);
      }
    });
  }
  const building = new Map(sc.building.map(b => [b.cell, b.bridge]));
  const roads = new Set([...opening, ...sc.roads]), network = new Set([...roads, ...building.keys()]);
  const width = sc.state.grid.width;
  for (const cell of cells) {
    if (!rail.has(cell) && !network.has(cell)) continue;
    const [x, z] = centre(sc, cell);
    const bridge = sc.bridges.has(cell) || building.get(cell);
    const built = roads.has(cell), y = bridge ? 2.6 : .37;
    const pavement = !built ? '#d0954e' : opening.has(cell) ? '#97724e' : '#495354';
    if (network.has(cell)) {
      kit.box(bridge ? '#dfd5bb' : '#a69780', x, y / 2, z, 23, y, 23);
      // Match the half-link stripe thickness and elevation through the junction.
      kit.box(pavement, x, y + .16, z, 16, .07, 16);
    }
    for (const [dx, dz] of directions) {
      if (cell % width + dx < 0 || cell % width + dx >= width) continue;
      const n = cell + dx + dz * width;
      const strip = (color: string, height: number, span: number, offset = 0, dash = 0, start = 0) =>
        kit.stripe(color, [x + start * dx - offset * dz, z + start * dz + offset * dx],
          [x + 50 * dx - offset * dz, z + 50 * dz + offset * dx], height, span, dash);
      if (network.has(cell) && network.has(n)) {
        strip(bridge ? '#ded6bc' : '#aa9779', y, 22, 0, 0, 10);
        strip(pavement, y + .16, 16, 0, 0, 8);
        strip(!built ? '#74401d' : opening.has(cell) ? '#ffce77' : chalk, y + .28, !built ? 7 : 1.6,
          0, !built ? 6 : opening.has(cell) ? 10 : 0, 10);
        if (bridge) {
          for (const side of [-9, 9]) strip('#fff1cb', y + 1.3, 1.6, side);
          kit.box('#887e70', x + 27 * dx, y / 2, z + 27 * dz, 5 + 16 * Math.abs(dz), y, 5 + 16 * Math.abs(dx));
        } else if (built && !rail.has(cell)) {
          // A broken verge of shade trees and roadside poles, outside the junction box.
          const offset = 20 + 3 * noise(cell, n);
          const tx = x + 32 * dx - offset * dz, tz = z + 32 * dz + offset * dx;
          if (noise(n, cell) > .32) trees.add(tx, tz, 3.6 + noise(n, 74) * 1.8);
          else {
            kit.box('#635b4d', tx, 5, tz, .55, 10, .55);
            kit.box('#544d43', tx, 9.3, tz, 1 + Math.abs(dz) * 4, .45, 1 + Math.abs(dx) * 4);
          }
        }
      }
      if (rail.get(cell)?.has(n)) {
        strip('#433e3b', .85, 13);
        strip('#b6b4a5', 1, 11, 0, 3);
        for (const side of [-3, 3]) strip('#333d42', 1.12, 1.3, side);
      }
    }
  }
  return new Set([...network, ...rail.keys()]);
}

// Same R16 site plan, palette and construction stage, without fine trim or tile runs.
const walls = ['#d5c3a2', '#b98970', '#c5b9a4', '#d8cbad', '#bca58a', '#c0baa6'];
const tiles = ['#646968', '#775e55', '#556266', '#966450', '#706e61', '#738487'];
// One flat-shaded batch for pitched roofs and paired lights on all elevations.
// Single-sided quads avoid paying for six faces per window in the distance.
class Facades {
  positions: number[] = [];
  colors: number[] = [];
  indices: number[] = [];
  tint = new T.Color();

  finish(group: T.Group) {
    if (!this.indices.length) return;
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.Float32BufferAttribute(this.positions, 3));
    geometry.setAttribute('color', new T.Float32BufferAttribute(this.colors, 3));
    geometry.setIndex(this.indices);
    geometry.computeVertexNormals();
    const mesh = new T.Mesh(geometry, new T.MeshStandardMaterial({ vertexColors: true, roughness: .9 }));
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
  }
}

function silhouette(kit: Kit, faces: Facades, p: LivePlot) {
  const layout = fabricLayout(p.id), c = Math.cos(p.yaw), s = Math.sin(p.yaw);
  const u = p.width * layout.x, v = p.depth * layout.z;
  const x = p.centre[0] + c * u - s * v, z = p.centre[1] + s * u + c * v;
  const w = p.width * layout.w, d = p.depth * layout.d, h = p.height;
  if (p.stage === 'yard' || p.stage === 'frame') {
    kit.box('#928977', x, .12, z, w, .24, d, -p.yaw);
    if (p.stage === 'frame') for (const side of [-1, 1]) {
      kit.box('#b5a68e', x + side * c * w / 2, h * .42, z + side * s * w / 2, .4, h * .84, d, -p.yaw);
    }
    return;
  }
  kit.box(walls[p.palette]!, x, h / 2, z, w, h, d, -p.yaw);
  const terrace = p.roof === 'terrace', tile = terrace ? '#aaa28f' : tiles[p.palette]!;
  function face(color: string, ...xyz: number[]) {
    const base = faces.positions.length / 3, tint = faces.tint.set(color);
    for (let i = 0; i < xyz.length; i += 3) {
      const a = xyz[i]!, b = xyz[i + 2]!;
      faces.positions.push(x + c * a - s * b, xyz[i + 1]!, z + s * a + c * b);
      faces.colors.push(tint.r, tint.g, tint.b);
    }
    faces.indices.push(base, base + 1, base + 2);
    if (xyz.length === 12) faces.indices.push(base, base + 2, base + 3);
  }
  if (terrace) kit.box(tile, x, h + .2, z, w + .6, .5, d + .6, -p.yaw);
  else {
    const a = w / 2 + .36, b = d / 2 + .35, lean = p.roof === 'lean';
    const ridge = lean ? -b : 0;
    const top = h + (lean ? Math.min(1.6, d * .17) : Math.min(2.6, d * (p.roof === 'monitor' ? .12 : .23)));
    face(tile, -a, top, ridge, -a, h, b, a, h, b, a, top, ridge);
    if (lean) face(tile, a, h, -b, -a, h, -b, -a, top, -b, a, top, -b);
    else face(tile, a, top, 0, a, h, -b, -a, h, -b, -a, top, 0);
    for (const sign of [-1, 1]) {
      const end = sign * w / 2;
      face(walls[p.palette]!, end, h, sign * b, end, h, -sign * b, end, top, ridge);
    }
    if (p.roof === 'monitor') kit.box('#46565a', x, top + .35, z, w * .82, 1.2, 1.5, -p.yaw);
  }
  const floors = Math.max(1, Math.round(h / 3.3));
  for (let i = 0; i < floors; i++) {
    const y = (i + .55) * h / floors;
    for (const sign of [-1, 1]) for (const bay of [-.22, .22]) {
      const front = sign * (d / 2 + .09), side = sign * (w / 2 + .09);
      const l = w * bay - sign * .96, r = w * bay + sign * .96;
      const m = d * bay + sign * .89, n = d * bay - sign * .89;
      face('#394647', l, y - .57, front, r, y - .57, front, r, y + .57, front, l, y + .57, front);
      face('#526061', side, y - .53, m, side, y - .53, n, side, y + .53, n, side, y + .53, m);
    }
  }
  if ((layout.key & 6) === 2 || p.roof === 'lean' || p.roof === 'monitor') {
    const front = d / 2;
    face('#526d67', -w * .42, 2.6, front, -w * .42, 2.2, front + 1.6,
      w * .42, 2.2, front + 1.6, w * .42, 2.6, front);
  }
  if (p.stage === 'extended') {
    const a = p.width * (layout.court - layout.x), b = d / 2 - p.depth * layout.annex / 2 + .46;
    const rise = Math.min(3.6, h * .68);
    kit.box('#b49579', x + c * a - s * b, rise / 2, z + s * a + c * b, p.width * .205, rise, p.depth * layout.annex, -p.yaw);
    kit.box('#77807b', x + c * a - s * b, rise + .24, z + s * a + c * b, p.width * .25, .48, p.depth * layout.annex + .44, -p.yaw);
  }
}

export function cityModel(sc: Scene, slice: Slice, city: LiveCity, lod: CampaignLod) {
  const model = new T.Group(), kit = new Kit();
  const cells = new Set(city.cells.filter(cell => lod.includes(centre(sc, cell), size / Math.SQRT2)));
  const trees = new Trees(lod);
  const occupied = transport(sc, slice, cells, kit, trees);
  for (const w of sc.state.cellWorks) occupied.add(w.cell);
  for (const s of sc.structures) {
    occupied.add(s.cell);
    if (!cells.has(s.cell)) continue;
    const [x, z] = centre(sc, s.cell);
    const order = sc.state.worksOrders.find(o => liveOrder(o) && o.placement?.cell === s.cell);
    const progress = s.built ? 1 : order ? order.unitsDone / order.unitsTotal : 0;
    if (s.kind === 'power_station') {
      const station = stationKit(progress, false);
      station.position.set(x, 0, z);
      model.add(station);
      continue;
    }
    kit.box('#a68d70', x, .25, z, 68, .5, 58);
    const facility = s.kind === 'facility', h = 1 + progress * (facility ? 14 : 8);
    const accent = facility ? '#996395' : s.kind === 'water_source' ? '#4799ad' : '#e7b842';
    for (const side of [-1, 1]) {
      const bx = x + side * 16;
      if (s.kind === 'water_source') {
        kit.drum('#e1d0af', bx, h / 2, z, 13, h);
        kit.drum(accent, bx, h, z, 12, 1);
      } else {
        kit.box('#e2c9a4', bx, h / 2, z, 25, h, 34);
        kit.box(accent, bx, h, z, 26, .9, 35);
        for (let level = 3; level < h; level += 4) kit.box(ink, bx, level, z, 20, 1.5, 34.4);
        if (!facility) for (let i = -1; i <= 1; i++) {
          kit.drum(ink, bx + i * 7, h + 2, z, 1.7, 4);
          kit.box('#b9aca1', bx + i * 7, h + 4, z, .6, .6, 24);
        }
      }
    }
  }
  trees.plant(slice, sc.state.grid, cells, occupied, city.plots);
  const plots = city.plots.filter(p => lod.includes(p.centre, Math.hypot(p.width, p.depth) / 2));
  const near = lod.detailed(plots);
  const faces = new Facades();
  for (const p of plots) if (!near.has(p)) silhouette(kit, faces, p);
  faces.finish(model);
  return model.add(kit.finish(), fabricModel([...near]), trees.finish());
}

// A single ordered transparent batch. All marks are registered to the picked plane,
// including when a tall roof or a bridge occludes that plane.
class Ink {
  private positions: number[] = [];
  private colors: number[] = [];
  private tint = new T.Color();
  line(color: string | number, a: Pair, b: Pair, width: number, opacity = 1) {
    const dx = b[0] - a[0], dz = b[1] - a[1], length = Math.hypot(dx, dz);
    if (!length) return;
    const u = -dz * width / (2 * length), v = dx * width / (2 * length);
    const { r, g, b: blue } = this.tint.set(color);
    for (const corner of [0, 1, 2, 2, 1, 3]) {
      const p = corner < 2 ? a : b, sign = corner % 2 ? 1 : -1;
      this.positions.push(p[0] + sign * u, 0, p[1] + sign * v);
      this.colors.push(r, g, blue, opacity);
    }
  }
  frame([x, z]: Pair, radius: number, color: string, width: number, dashed = false) {
    for (const [dx, dz] of directions) {
      const at = (d: number): Pair => [x + radius * dx - d * dz, z + radius * dz + d * dx];
      if (!dashed) this.line(color, at(-radius - width / 2), at(radius + width / 2), width);
      else for (let i = -2; i <= 2; i++) this.line(color, at(i * 16 - 5), at(i * 16 + 5), width);
    }
  }
  finish() {
    const group = new T.Group();
    if (!this.positions.length) return group;
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.Float32BufferAttribute(this.positions, 3));
    geometry.setAttribute('color', new T.Float32BufferAttribute(this.colors, 4));
    const material = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, side: T.DoubleSide,
      depthTest: false, depthWrite: false, fog: false });
    material.forceSinglePass = true;
    return group.add(new T.Mesh(geometry, material));
  }
}

export function planningInk(sc: Scene, slice: Slice, cells: Set<number>, draw: boolean, zoning: boolean,
  ghost: Parameters<SliceMap['setGhost']>[0]) {
  const pen = new Ink(), cover = slice.tick.landcover;
  for (const cell of cells) {
    const [x, z] = centre(sc, cell), p = cell * 4;
    const px = sc.overlay;
    if (px?.[p + 3]) pen.line((px[p]! << 16) | (px[p + 1]! << 8) | px[p + 2]!,
      [x - 50, z], [x + 50, z], 100, px[p + 3]! / 480);
    if (draw || zoning) {
      pen.line(ink, [x - 50, z - 50], [x + 50, z - 50], 1.2, .4);
      pen.line(ink, [x - 50, z - 50], [x - 50, z + 50], 1.2, .4);
    }
    if (zoning && cover && !isFormable(cover, cell)) {
      for (const side of [-1, 1]) pen.line('#8e3029', [x - 23, z + side * 23], [x + 23, z - side * 23], 4, .7);
    }
  }
  function progress(cell: number, fraction: number, order?: WorksOrder) {
    if (!cells.has(cell)) return;
    const [x, z] = centre(sc, cell);
    const paused = order?.paused || order?.waiting === 'paused';
    const color = paused ? '#ed926a' : order?.waiting ? '#ffcb49' : '#8ce0c4';
    pen.line(ink, [x - 34, z + 28], [x + 34, z + 28], 12);
    pen.line(color, [x - 31, z + 28], [x - 31 + 62 * fraction, z + 28], 6);
    if (paused || order?.waiting) {
      pen.line(ink, [x - 34, z + 12], [x - 14, z + 12], 21);
      if (paused) {
        for (const dx of [-28, -20]) pen.line(color, [x + dx, z + 5], [x + dx, z + 19], 4);
      } else {
        pen.line(color, [x - 24, z + 4], [x - 24, z + 13], 5);
        pen.line(color, [x - 24, z + 15], [x - 24, z + 19], 5);
      }
    }
  }
  const orders = new Map(sc.state.worksOrders.filter(liveOrder).map(o => [o.id, o]));
  for (const w of sc.state.cellWorks) {
    if (!cells.has(w.cell) || w.stage === 'serviced') continue;
    const [x, z] = centre(sc, w.cell);
    for (let i = -2; i <= 2; i++) {
      pen.line(w.stage === 'planned' ? ink : '#efb04d', [x - 35, z + i * 10], [x + 35, z + i * 10 - 15], 4, .56);
    }
    progress(w.cell, w.workDone / w.workTotal, w.order === undefined ? undefined : orders.get(w.order));
  }
  for (const o of orders.values()) {
    if (o.placement) progress(o.placement.cell, o.unitsDone / o.unitsTotal, o);
    let remaining = o.unitsDone;
    for (const p of o.path ?? []) {
      if (remaining < p.units) progress(p.cell, Math.max(0, remaining) / p.units, o);
      remaining -= p.units;
    }
  }
  for (const cell of sc.queued) if (cells.has(cell)) {
    const p = centre(sc, cell);
    pen.frame(p, 39, '#553318', 7, true);
    pen.frame(p, 39, '#ffc043', 3.8, true);
  }
  function preview(cell: number, ok: boolean) {
    if (!cells.has(cell)) return;
    const p = centre(sc, cell), [x, z] = p, color = ok ? '#0a9072' : '#d53826';
    pen.line(color, [x - 44, z], [x + 44, z], 88, .35);
    pen.frame(p, 45, chalk, 8);
    pen.frame(p, 45, color, 5);
    if (!ok) for (const side of [-1, 1]) pen.line(color, [x - 18, z + side * 18], [x + 18, z - side * 18], 6);
  }
  if (sc.preview) {
    for (const cell of sc.preview.cells) preview(cell, sc.preview.ok);
  } else if (ghost && cells.has(ghost.cell)) {
    preview(ghost.cell, ghost.ok);
    const p = centre(sc, ghost.cell);
    pen.frame(p, 24, chalk, 3);
    if (ghost.attach) {
      const to = planToWorld(cellCentrePlan(...ghost.attach), size);
      pen.line(chalk, p, to, 9);
      pen.line(ghost.ok ? '#08775f' : '#bc3121', p, to, 5);
    }
  }
  if (sc.selected) {
    const cell = sc.selected.y * sc.state.grid.width + sc.selected.x;
    if (cells.has(cell)) {
      const p = centre(sc, cell);
      pen.frame(p, 49, ink, 5);
      pen.frame(p, 49, '#fff6a1', 2.8);
    }
  }
  if (sc.review) drawReview(sc.state, sc.review, (a, b, width, color) => {
    pen.line(color, planToWorld(a, size), planToWorld(b, size), width * size);
  }, cells);
  return pen.finish();
}
