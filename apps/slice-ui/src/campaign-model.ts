import * as T from 'three';
import { isFormable, landCoverAt, liveOrder, type Slice, type WorksOrder } from '@sz/sim-core';
import { cellCentrePlan, cellFromIndex, planToWorld, SHENZHEN, type Pair } from '@sz/spatial';
import type { Scene, SliceMap } from './map.js';
import { drawReview } from './scene.js';
import type { LiveCity, LivePlot } from './live-city.js';
import type { CampaignLod } from './campaign-lod.js';
import { fabricLayout } from './pilot/fabric.js';
import { fabricModel } from './pilot/fabric-three.js';
import { Kit, stationKit } from './pilot/station-kit.js';

const size = SHENZHEN.cell_m;
const centre = (sc: Scene, cell: number) => planToWorld(cellCentrePlan(...cellFromIndex(cell, sc.state.grid)), size);
const ink = '#273f43', chalk = '#fff6d6';
const directions = [[1, 0], [0, 1], [-1, 0], [0, -1]] as const;

function tree(kit: Kit, x: number, z: number, radius: number, variant: number) {
  kit.drum('#70573e', x, 2, z, .55, 4);
  kit.drum(['#587748', '#739052', '#46694b'][variant % 3]!, x, 3 + radius, z, radius, 1.9 * radius, .45);
}

// Scenery is keyed in absolute coordinates, including parcels which cross the window edge.
function noise(x: number, z: number) {
  let v = Math.imul(x, 374761393) + Math.imul(z, 668265263);
  v = Math.imul(v ^ v >>> 13, 1274126177);
  return ((v ^ v >>> 16) >>> 0) / 4294967296;
}

export function terrain(sc: Scene, slice: Slice, city: LiveCity) {
  const [x0, z0] = centre(sc, city.cells[0]!), [x1, z1] = centre(sc, city.cells.at(-1)!);
  const left = x0 - 50, top = z0 - 50, w = x1 - left + 50, h = z1 - top + 50;
  const canvas = document.createElement('canvas');
  canvas.width = w * .8;
  canvas.height = h * .8;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(.8, .8);
  ctx.translate(-left, -top);
  ctx.fillStyle = '#91925d';
  ctx.fillRect(left, top, w, h);
  const fields = ['#acb276', '#d6bf88', '#bdba7c', '#98a975', '#ccc58c', '#b2ae76'];
  // Contoured banks weave through the farm layer independently of the planning grid.
  const bank = (i: number, j: number) => [i * 71 + noise(i, j) * 31 + 30 * Math.sin(j * .38),
    j * 43 + noise(j, i) * 17 + 18 * Math.sin(i * .42 + j * .12)] as const;
  for (let j = Math.floor(top / 43) - 2; j <= (top + h) / 43 + 1; j++) {
    for (let i = Math.floor(left / 71) - 2; i <= (left + w) / 71 + 1; i++) {
      const a = bank(i, j), b = bank(i + 1, j), c = bank(i + 1, j + 1), d = bank(i, j + 1);
      ctx.beginPath();
      for (const p of [a, b, c, d]) ctx.lineTo(...p);
      ctx.closePath();
      ctx.fillStyle = fields[Math.floor(noise(i, -j) * fields.length)]!;
      ctx.fill();
      ctx.strokeStyle = '#767c52';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.beginPath();
      for (let n = .08; n < 1; n += .08) {
        ctx.moveTo(a[0] + (b[0] - a[0]) * n, a[1] + (b[1] - a[1]) * n);
        ctx.lineTo(d[0] + (c[0] - d[0]) * n, d[1] + (c[1] - d[1]) * n);
      }
      ctx.strokeStyle = '#fff2b32b';
      ctx.stroke();
    }
  }
  const built = new Set(city.plots.map(p => p.cell)), worked = new Set(sc.state.cellWorks.map(c => c.cell));
  const tones = { hill: '#607c51da', town: '#c2a481ed', village: '#c9aa83cf', upland: '#90995cc9',
    water: '#49858c', pond: '#739e92', tidal_flat: '#99a999', transport_yard: '#a09680ef', lowland_farm: '#0000' };
  for (const cell of city.cells) {
    const [x, z] = centre(sc, cell);
    const cover = slice.tick.landcover && landCoverAt(slice.tick.landcover, cell);
    const wet = cover === 'water' || cover === 'pond' || cover === 'tidal_flat';
    const cleared = built.has(cell) || worked.has(cell);
    ctx.fillStyle = cleared ? '#c7af8fef' : cover ? tones[cover] : '#75857ddd';
    ctx.fillRect(x - 50, z - 50, size, size);
    for (let i = 1; i <= 18; i++) {
      ctx.fillStyle = wet && !cleared ? '#e7f7e43d' : i % 2 ? '#e5dabc30' : '#4f53361a';
      ctx.fillRect(x - 49 + noise(cell, i) * 84, z - 49 + noise(cell, -i) * 95, 4 + noise(i, cell) * 10, 1.3);
    }
    const p = cell * 4, a = sc.zones[p + 3]!;
    if (a) {
      ctx.fillStyle = `rgba(${sc.zones[p]},${sc.zones[p + 1]},${sc.zones[p + 2]},${.15 + a / 340})`;
      ctx.fillRect(x - 50, z - 50, size, size);
      ctx.strokeStyle = '#563a32bd';
      ctx.lineWidth = 2;
      ctx.strokeRect(x - 49, z - 49, 98, 98);
    }
  }
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  const plane = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: texture }));
  plane.rotation.x = -Math.PI / 2;
  plane.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2);
  plane.receiveShadow = true;
  return plane;
}

/** One centre and one half-link per connected side. Opening alignments and upgraded
 * streets share the same surface, while railway sleepers follow route order only. */
function transport(sc: Scene, slice: Slice, cells: Set<number>, kit: Kit) {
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
          if (noise(n, cell) > .32) tree(kit, tx, tz, 3 + noise(n, 74) * 2, cell);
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

function vegetation(sc: Scene, slice: Slice, cells: Set<number>, occupied: Set<number>, kit: Kit, lod: CampaignLod) {
  for (const cell of cells) {
    if (occupied.has(cell)) continue;
    const cover = slice.tick.landcover && landCoverAt(slice.tick.landcover, cell);
    if (!cover || cover === 'water' || cover === 'pond' || cover === 'tidal_flat') continue;
    const [x, z] = centre(sc, cell);
    const count = Math.floor(noise(cell, 101) * (cover === 'hill' ? 24 : 7));
    const u = x + noise(cell, 85) * 60 - 30, v = z + noise(cell, 86) * 60 - 30;
    for (let i = 0; i < count; i += lod.band === 'far' ? 2 : 1) {
      const tx = u + noise(cell, 55 + i) * 32 - 16, tz = v + noise(cell, 24 + i) * 32 - 16;
      tree(kit, tx, tz, 2 + noise(cell, i) * 4, i);
    }
  }
}

// Same R16 site plan, palette and construction stage, without individual bays or tile runs.
const walls = ['#d5c3a2', '#b98970', '#c5b9a4', '#d8cbad', '#bca58a', '#c0baa6'];
const tiles = ['#646968', '#775e55', '#556266', '#966450', '#706e61', '#738487'];
function silhouette(kit: Kit, p: LivePlot) {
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
  kit.box(tile, x, h + .2, z, w + .6, .5, d + .6, -p.yaw);
  if (!terrace) kit.box(tile, x, h + .8, z, w, 1, d * .55, -p.yaw);
}

export function cityModel(sc: Scene, slice: Slice, city: LiveCity, lod: CampaignLod) {
  const model = new T.Group(), kit = new Kit();
  const cells = new Set(city.cells.filter(cell => lod.includes(centre(sc, cell), size / Math.SQRT2)));
  const occupied = transport(sc, slice, cells, kit);
  for (const p of city.plots) occupied.add(p.cell);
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
  vegetation(sc, slice, cells, occupied, kit, lod);
  const plots = city.plots.filter(p => lod.includes(p.centre, Math.hypot(p.width, p.depth) / 2));
  const near = lod.detailed(plots);
  for (const p of plots) if (!near.has(p)) silhouette(kit, p);
  return model.add(kit.finish(), fabricModel([...near]));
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
      depthTest: false, depthWrite: false });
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
