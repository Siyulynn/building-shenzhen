import * as T from 'three';
import { eye, surface } from './campaign-relief.js';
import type { CampaignLod } from './campaign-lod.js';
import type { OldHouse } from './old-town.js';
import { resolveHouseArchitecture } from './campaign-architecture.js';
import { dongmenStyle } from './dongmen-style.js';
import type { Glow } from './campaign-night.js';
import type { InstanceWalls } from './campaign-walls.js';
import { openBox } from './pilot/station-kit.js';

export const storey = 3.1;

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
// Both pitched roofs and overhanging flat trim cover +Y; ground covers -Y.
const wallsOnly = () => openBox(1, 1, 1, false).translate(0, .5, 0);
const body = () => new T.BoxGeometry().translate(0, .5, 0);
// Two openings on one storey, facing +z.
const openings = () => shape([-.25, .25].flatMap(x => {
  const a = x - .1, b = x + .1;
  return [a, 0, 0, b, 0, 0, b, 1, 0, a, 0, 0, b, 1, 0, a, 1, 0];
}));

class Batch {
  private rows: { m: T.Matrix4; c: T.Color; g: number }[] = [];
  private pose = new T.Object3D();
  constructor(private geometry: () => T.BufferGeometry, private shadow = true) {}
  add(color: string, x: number, y: number, z: number, w: number, h: number, d: number, yaw: number, pitch = 0, g = 0) {
    this.pose.position.set(x, y, z);
    this.pose.rotation.set(pitch, -yaw, 0, 'YXZ');
    this.pose.scale.set(w, h, d);
    this.pose.updateMatrix();
    this.rows.push({ m: this.pose.matrix.clone(), c: new T.Color(color), g });
  }
  finish(group: T.Group, material: T.Material) {
    if (!this.rows.length) return;
    const geometry = this.geometry();
    geometry.setAttribute('aGlow', new T.InstancedBufferAttribute(new Float32Array(this.rows.map(r => r.g)), 1));
    const mesh = new T.InstancedMesh(geometry, material, this.rows.length);
    this.rows.forEach(({ m, c }, i) => { mesh.setMatrixAt(i, m); mesh.setColorAt(i, c); });
    mesh.castShadow = this.shadow;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  }
}

export function houseModel(standing: readonly OldHouse[], lod: CampaignLod, storefronts: ReadonlyMap<OldHouse, number>,
  areaOf: (cell: number) => number | undefined, lit: Glow = () => 0, ambient?: InstanceWalls) {
  const group = new T.Group(), walling = new Batch(wallsOnly), roofing = new Batch(slopes), ends = new Batch(gables);
  const dark = new Batch(openings, false), trim = new Batch(body);
  const far = lod.band === 'far';
  const ids = ambient && !far ? new Map<number, string>() : undefined;
  for (const p of standing) {
    const [x, z] = p.centre;
    if (!lod.includes(p.centre, Math.hypot(p.width, p.depth) / 2)) continue;
    const c = Math.cos(p.yaw), s = Math.sin(p.yaw), w = p.width, d = p.depth, h = p.floors * storey;
    // Sit just above the middle and carry the walls down to the lowest corner.
    const corners = [-.5, .5].flatMap(u => [-.5, .5].map(v => surface(x + c * w * u - s * d * v, z + s * w * u + c * d * v)));
    const floor = (surface(x, z) + Math.max(...corners)) / 2 + .2, low = Math.min(...corners) - .2;
    const { wall, roof, glazing, trim: fascia, accent, seed } = resolveHouseArchitecture(p, areaOf(p.cell));
    const rise = Math.min(2.8, d * .27), glow = lit(x, z);
    const parapet = p.market && p.refit === 'parapet' && !p.flat;
    walling.add(wall, x, low, z, w, floor + h - low, d, p.yaw);
    ids?.set(ids.size, `h:${p.id}`);
    if (p.flat) {
      // Keep the roof slab first in `trim` so resolved roof colour checks stay index 0.
      trim.add(roof, x, floor + h, z, w + .3, .5, d + .3, p.yaw);
      trim.add(wall, x + c * w * .22, floor + h + .5, z + s * w * .22, w * .34, 2.2, d * .36, p.yaw);
      if (!far && w >= 6.5 && d >= 6.5 && seed < .55) {
        const tw = Math.min(1.6, w * .22), td = Math.min(1.6, d * .22);
        trim.add('#9fb0b8', x - c * w * .22, floor + h + .5, z - s * w * .22, tw, 1.3, td, p.yaw);
      }
    } else if (parapet) {
      // Tuck the surviving pitched roof cleanly behind a street-facing tiled parapet fascia ("穿衣戴帽")
      // strictly inside the existing roof ridge height and original eave overhang.
      roofing.add(roof, x, floor + h - .05, z, w + .2, rise, Math.max(1, d - .15), p.yaw);
      ends.add(wall, x, floor + h - .06, z, w, rise * .95, Math.max(1, d - .25), p.yaw);
      const parapetH = Math.min(rise * .88, 1.55), frontZ = d / 2 - .06;
      // From behind, only the rough back of the parapet shows over the roof. Keep it as quiet as the tiles.
      const seen = c * eye[2] - s * eye[0] > 0;
      trim.add(seen ? wall : roof, x - s * frontZ, floor + h - .08, z + c * frontZ, w + .06, seen ? parapetH : parapetH * .6, .34, p.yaw);
      if (!far && seen) {
        trim.add(fascia, x - s * (d / 2 + .06), floor + h - .3, z + c * (d / 2 + .06), w * .94, .62, .15, p.yaw);
      }
    } else {
      roofing.add(roof, x, floor + h - .05, z, w + .5, rise, d + .8, p.yaw);
      ends.add(wall, x, floor + h - .06, z, w, rise * .95, d, p.yaw);
      // A lime ridge line separates one packed roof from the next.
      if (!far && p.market) trim.add(p.refit ? '#b9b5aa' : '#8f897e', x, floor + h + rise - .16, z, w + .3, .26, .42, p.yaw);
      if (!far && p.refit === 'facade') {
        if (p.market) {
          if (p.arcade || p.streetShop) {
            trim.add(fascia, x - s * (d / 2 + .05), floor + h - .3, z + c * (d / 2 + .05), w * .94, .42, .14, p.yaw);
          }
        } else {
          trim.add('#e2ddd2', x - s * (d / 2 + .04), floor + h - .16, z + c * (d / 2 + .04), w + .1, .2, .12, p.yaw);
        }
      }
    }
    // The view never turns, so only the long side towards the camera needs openings.
    // In the far band omit subpixel upper windows and tiny domestic doors, keeping market frontages.
    const side = -s * eye[0] + c * eye[2] > 0 ? 1 : -1, out = side * (d / 2 + .06);
    const front = side === 1, turn = p.yaw + (front ? 0 : Math.PI);
    const projection = !far && front && p.market ? storefronts.get(p) : undefined;
    // Losing pavement clearance removes the awning, not the upper storey.
    const shop = !far && front ? dongmenStyle(p) : undefined;
    const floors = far ? (front && p.market ? 1 : 0) : p.floors;
    for (let i = 0; i < floors; i++) {
      if (!i && projection && shop) continue;
      if (i && shop) {
        // Reuse the paired opening batch for the surround and recessed-looking
        // panes on the wall face. Only the near band needs a frame.
        const main = shop.family === 'main', y = floor + i * storey + (main ? .68 : .98);
        const height = main ? 1.72 : 1.32;
        if (lod.band === 'near') {
          const frame = out - .035;
          dark.add(p.refit ? '#dfe5e3' : main ? '#ead9b9' : fascia, x - s * frame, y - .14, z + c * frame,
            w * shop.span * 1.12, height + .28, 1, turn);
        }
        dark.add(p.refit || main ? glazing : '#423b32', x - s * out, y, z + c * out, w * shop.span, height, 1, turn, 0, glow);
        continue;
      }
      const door = i === 0 && front, bays = p.market ? 1 : Math.max(1, Math.round(w / 11)), bay = w / bays;
      const shutter = door && !p.market && p.flat && !far && seed < .45;
      for (let k = 0; k < bays; k++) {
        const u = (k + .5) * bay - w / 2;
        dark.add(shutter ? '#697276' : door ? '#3b2c23' : glazing, x + c * u - s * out, floor + i * storey + (door ? .1 : 1), z + s * u + c * out,
          door && p.market ? w * 1.55 : shutter ? bay * 1.25 : bay, door ? 2.3 : 1.25, 1, turn, 0, door && !p.market ? 0 : glow);
      }
    }
    if (projection && shop) {
      // Keep the sloping canvas and its valance inside the cleared strip.
      const { key } = shop;
      const arcade = p.arcade && p.floors > 1;
      const back = d / 2, drop = projection * shop.slope, lip = back + projection - .06;
      const top = floor + 2.85, span = projection - .06, mid = back + span / 2;
      trim.add(p.refit ? '#2a3d47' : key & 8 ? '#37413d' : '#46362d', x - s * (back + .05), floor, z + c * (back + .05), w * .88, 2.4, .1, p.yaw, 0, glow);
      trim.add(arcade ? wall : accent, x - s * mid, top - drop / 2, z + c * mid, w * .96, arcade ? .32 : .09,
        Math.hypot(span, drop), p.yaw, Math.atan2(drop, span));
      if (lod.band === 'near') {
        trim.add(key % 3 ? accent : '#e0cb9e', x - s * lip, top - drop - .22, z + c * lip, w * .96, .25, .1, p.yaw);
        // A short counter occupies just one side. Leave the central passage clear.
        if (projection >= 1.2 && (key & 3) === 1) {
          const u = (key & 16 ? 1 : -1) * w * .27, v = back + .49;
          const px = x + c * u - s * v, pz = z + s * u + c * v;
          trim.add('#9f7353', px, surface(px, pz), pz, w * .26, .92, .64, p.yaw);
        }
        trim.add(fascia, x - s * (back + .1), floor + 2.34, z + c * (back + .1), w * .92, .36, .17, p.yaw);
        const thick = p.arcade ? .26 : .12, edge = lip - thick / 2;
        for (const u of [-w * .44, w * .44]) {
          const px = x + c * u - s * edge, pz = z + s * u + c * edge, ground = surface(px, pz);
          const height = top - drop - ground;
          if (height > 0) trim.add(p.arcade ? (p.refit ? '#e3dfd5' : '#d7c7a9') : '#715641', px, ground, pz, thick, height, thick, p.yaw);
        }
      }
    }
  }
  const material = new T.MeshStandardMaterial({ roughness: .92 });
  const mesh = walling.finish(group, material);
  if (mesh && ids) ambient?.register(mesh, ids, false);
  for (const b of [roofing, ends, dark, trim]) b.finish(group, material);
  return group;
}
