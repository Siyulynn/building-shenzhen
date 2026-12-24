import * as T from 'three';
import { SHENZHEN, planToWorld, type Pair } from '@sz/spatial';
import { eye, surface } from './campaign-relief.js';
import type { CampaignLod } from './campaign-lod.js';
import { marketTheatre, type OldHouse } from './old-town.js';

// Dense old fabric: a few shared shapes, one instance per house. Lime-washed and brick walls under grey tile.
const walls = ['#d9c8a8', '#c9b390', '#e0d3b8', '#b98d70', '#cfc0a2', '#c2a582', '#d4c5a6'];
const render = ['#e0d8c8', '#d8cbbb', '#cdd2cc', '#e4d8c0', '#c9bfb2', '#dbd1c6', '#d3cdbf'];
const tiles = ['#77736c', '#857a6e', '#6b6965', '#94715d', '#7d7873', '#8a6a59', '#716f69'];
const storey = 3.1;

function shape(points: number[]) {
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(points, 3));
  g.computeVertexNormals();
  return g;
}
// Unit shapes: 1 wide, 1 deep, 1 high, standing on y = 0. The ridge runs along x.
const slopes = () => shape([
  -.5, 0, .5, .5, 0, .5, .5, 1, 0, -.5, 0, .5, .5, 1, 0, -.5, 1, 0,
  .5, 0, -.5, -.5, 0, -.5, -.5, 1, 0, .5, 0, -.5, -.5, 1, 0, .5, 1, 0]);
const gables = () => shape([.5, 0, .5, .5, 0, -.5, .5, 1, 0, -.5, 0, -.5, -.5, 0, .5, -.5, 1, 0]);
const body = () => new T.BoxGeometry().translate(0, .5, 0);
// Two openings on one storey, facing +z.
const openings = () => shape([-.25, .25].flatMap(x => {
  const a = x - .1, b = x + .1;
  return [a, 0, 0, b, 0, 0, b, 1, 0, a, 0, 0, b, 1, 0, a, 1, 0];
}));

class Batch {
  private rows: { m: T.Matrix4; c: T.Color }[] = [];
  private pose = new T.Object3D();
  constructor(private geometry: () => T.BufferGeometry, private shadow = true) {}
  add(color: string, x: number, y: number, z: number, w: number, h: number, d: number, yaw: number) {
    this.pose.position.set(x, y, z);
    this.pose.rotation.y = -yaw;
    this.pose.scale.set(w, h, d);
    this.pose.updateMatrix();
    this.rows.push({ m: this.pose.matrix.clone(), c: new T.Color(color) });
  }
  finish(group: T.Group, material: T.Material) {
    if (!this.rows.length) return;
    const mesh = new T.InstancedMesh(this.geometry(), material, this.rows.length);
    this.rows.forEach(({ m, c }, i) => { mesh.setMatrixAt(i, m); mesh.setColorAt(i, c); });
    mesh.castShadow = this.shadow;
    mesh.receiveShadow = true;
    group.add(mesh);
  }
}

export function houseModel(houses: readonly OldHouse[], lod: CampaignLod, theatre: boolean) {
  const group = new T.Group(), walling = new Batch(body), roofing = new Batch(slopes), ends = new Batch(gables);
  const dark = new Batch(openings, false), trim = new Batch(body);
  for (const p of houses) {
    const [x, z] = p.centre;
    if (!lod.includes(p.centre, Math.hypot(p.width, p.depth) / 2)) continue;
    const c = Math.cos(p.yaw), s = Math.sin(p.yaw), w = p.width, d = p.depth, h = p.floors * storey;
    // Sit just above the middle and carry the walls down to the lowest corner.
    const corners = [-.5, .5].flatMap(u => [-.5, .5].map(v => surface(x + c * w * u - s * d * v, z + s * w * u + c * d * v)));
    const floor = (surface(x, z) + Math.max(...corners)) / 2 + .2, low = Math.min(...corners) - .2;
    const wall = (p.flat ? render : walls)[p.palette]!, rise = Math.min(2.8, d * .27);
    walling.add(wall, x, low, z, w, floor + h - low, d, p.yaw);
    if (p.flat) {
      trim.add('#aba391', x, floor + h, z, w + .3, .5, d + .3, p.yaw);
      trim.add('#b9b2a4', x + c * w * .22, floor + h + .5, z + s * w * .22, w * .34, 2.2, d * .36, p.yaw);
    } else {
      roofing.add(tiles[(p.palette * 3 + p.floors) % 7]!, x, floor + h - .05, z, w + .5, rise, d + .8, p.yaw);
      ends.add(wall, x, floor + h - .06, z, w, rise * .95, d, p.yaw);
    }
    // The view never turns, so only the long side towards the camera needs openings.
    const side = -s * eye[0] + c * eye[2] > 0 ? 1 : -1, out = side * (d / 2 + .06);
    const front = side === 1, turn = p.yaw + (front ? 0 : Math.PI);
    for (let i = 0; i < p.floors; i++) {
      const door = i === 0 && front, bays = p.market ? 1 : Math.max(1, Math.round(w / 11)), bay = w / bays;
      for (let k = 0; k < bays; k++) {
        const u = (k + .5) * bay - w / 2;
        dark.add(door ? '#3b2c23' : '#4a4943', x + c * u - s * out, floor + i * storey + (door ? .1 : 1), z + s * u + c * out,
          door && p.market ? w * 1.55 : bay, door ? 2.3 : 1.25, 1, turn);
      }
    }
    if (p.arcade && front && p.floors > 1 && lod.band !== 'far') {
      // 骑楼: the upper floor reaches over the walk on a row of posts.
      const v = d / 2 + .8;
      trim.add(wall, x - s * v, floor + storey - .3, z + c * v, w, .5, 1.7, p.yaw);
      if (lod.band === 'near') for (const u of [-.46, 0, .46]) {
        const e = d / 2 + 1.4;
        trim.add('#e2d5ba', x + c * w * u - s * e, floor - .2, z + s * w * u + c * e, .45, storey, .45, p.yaw);
      }
    }
  }
  if (theatre) {
    // The two solids of the atlas model, from the outline drawn on the planning sheet.
    const at = (i: number) => planToWorld(marketTheatre[i]!, SHENZHEN.cell_m) as Pair;
    for (const [i, j, k, h] of [[0, 1, 2, 11], [6, 5, 4, 7]] as const) {
      const [a, b, e] = [at(i), at(j), at(k)], x = (a[0] + e[0]) / 2, z = (a[1] + e[1]) / 2;
      if (!lod.includes([x, z], 40)) continue;
      const w = Math.hypot(b[0] - a[0], b[1] - a[1]), d = Math.hypot(e[0] - b[0], e[1] - b[1]);
      const yaw = Math.atan2(b[1] - a[1], b[0] - a[0]), y = surface(x, z) - 1.5;
      walling.add('#dccdb0', x, y, z, w, h + 1.5, d, yaw);
      trim.add('#8d7f6d', x, y + h + 1.5, z, w + .8, .6, d + .8, yaw);
    }
  }
  const material = new T.MeshStandardMaterial({ roughness: .92 });
  for (const b of [walling, roofing, ends, dark, trim]) b.finish(group, material);
  return group;
}
