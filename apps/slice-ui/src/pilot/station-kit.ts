import { SurfaceRole } from '../campaign-surfaces.js';
import * as T from 'three';
import { PILOT } from '@sz/sim-core';
import type { Pair } from '@sz/spatial';
import type { Piece } from '../../../snapshot-3d/src/parts.js';

// Unit 5-face box (no invisible -Y underside), [-0.5, 0.5]^3. Outward normals match BoxGeometry.
export function openBox(w = 1, h = 1, d = 1, top = true) {
  const x = w / 2, y = h / 2, z = d / 2;
  const faces: (readonly [readonly number[], readonly [number, number, number]])[] = [
    [[x, -y, z, x, -y, -z, x, y, -z, x, y, z], [1, 0, 0]],
    [[-x, -y, -z, -x, -y, z, -x, y, z, -x, y, -z], [-1, 0, 0]],
    [[-x, -y, z, x, -y, z, x, y, z, -x, y, z], [0, 0, 1]],
    [[x, -y, -z, -x, -y, -z, -x, y, -z, x, y, -z], [0, 0, -1]],
  ];
  if (top) faces.push([[-x, y, z, x, y, z, x, y, -z, -x, y, -z], [0, 1, 0]]);
  const positions: number[] = [], normals: number[] = [], indices: number[] = [];
  for (const [quad, [nx, ny, nz]] of faces) {
    const base = positions.length / 3;
    positions.push(...quad);
    for (let k = 0; k < 4; k++) normals.push(nx, ny, nz);
    indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(normals, 3));
  g.setIndex(indices);
  return g;
}

// Flat horizontal quad for road stripes and thin caps (2 triangles, no shadow casting).
function flatQuad() {
  return new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
}

// A unit gable roof on y = 0 with its ridge along x.
function pitched() {
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute([-.5, 0, -.5, .5, 0, -.5, .5, 0, .5, -.5, 0, .5, -.5, 1, 0, .5, 1, 0], 3));
  g.setIndex([0, 4, 5, 0, 5, 1, 3, 2, 5, 3, 5, 4, 0, 3, 4, 1, 5, 2]);
  const flat = g.toNonIndexed();
  g.dispose();
  flat.computeVertexNormals();
  return flat;
}

// Instance the small architectural details together, including the repeating window bays.
export class Kit {
  private parts = new Map<string, { geometry: T.BufferGeometry; matrices: T.Matrix4[]; colors: T.Color[]; inks: string[]; roles?: SurfaceRole[] }>();
  private pose = new T.Object3D();
  // Ground height under each part. A caller may seat a whole building on one level instead.
  private seat: number | null = null;
  constructor(private ground: (x: number, z: number) => number = () => 0, private emitSurfaceRoles = false) {}

  /** Parts keep together on one level until released with `null`. */
  sit(level: number | null) { this.seat = level; }

  private add(shape: string, color: string, x: number, y: number, z: number,
    w: number, h: number, d: number, yaw = 0, pitch = 0, roll = 0, role = SurfaceRole.Unknown) {
    let batch = this.parts.get(shape);
    if (!batch) {
      const geometry = shape === 'box' ? new T.BoxGeometry() : shape === 'wall' ? openBox(1, 1, 1, false)
        : shape === 'strip' ? flatQuad()
        : shape === 'roof' ? pitched() : new T.CylinderGeometry(Number(shape), 1, 1, 16);
      batch = { geometry, matrices: [], colors: [], inks: [] };
      if (this.emitSurfaceRoles) batch.roles = [];
      this.parts.set(shape, batch);
    }
    this.pose.position.set(x, y + (this.seat ?? this.ground(x, z)), z);
    this.pose.rotation.set(pitch, yaw, roll, 'YXZ');
    this.pose.scale.set(w, h, d);
    this.pose.updateMatrix();
    batch.matrices.push(this.pose.matrix.clone());
    batch.colors.push(new T.Color(color));
    batch.inks.push(color);
    batch.roles?.push(role);
  }

  box(color: string, x: number, y: number, z: number, w: number, h: number, d: number, yaw = 0, role?: SurfaceRole) {
    this.add('box', color, x, y, z, w, h, d, yaw, 0, 0, role);
  }

  /** 4-wall box whose top is covered by a roof or overhanging cap (8 triangles). */
  wall(color: string, x: number, y: number, z: number, w: number, h: number, d: number, yaw = 0) {
    this.add('wall', color, x, y, z, w, h, d, yaw);
  }

  /** Thin horizontal roof or surface cap on the current level (2 triangles, no shadow cast). */
  cap(color: string, x: number, y: number, z: number, w: number, d: number, yaw = 0, role?: SurfaceRole) {
    this.add('strip', color, x, y, z, w, 1, d, yaw, 0, 0, role);
  }

  drum(color: string, x: number, y: number, z: number, radius: number, height: number, taper = 1, role?: SurfaceRole) {
    this.add(String(taper), color, x, y, z, radius, height, radius, 0, 0, 0, role);
  }

  /** One piece of a landmark kit, turned with its building. */
  piece(p: Piece, x: number, z: number, yaw: number) {
    const c = Math.cos(yaw), s = Math.sin(yaw), drum = p.form === 'drum';
    this.add(drum ? '1' : p.form, p.color, x + c * p.x + s * p.z, p.y, z - s * p.x + c * p.z,
      drum ? p.w / 2 : p.w, p.h, drum ? p.d / 2 : p.d, yaw + (p.yaw ?? 0), 0, p.tilt);
  }

  stripe(color: string, a: Pair, b: Pair, y: number, width: number, dash = 0, thickness = 0.07, role?: SurfaceRole) {
    const dx = b[0] - a[0], dz = b[1] - a[1], length = Math.hypot(dx, dz);
    const level = this.ground(...a) === 0 && this.ground(...b) === 0;
    const count = dash ? Math.ceil(length / (dash * 1.7)) : level ? 1 : Math.ceil(length / 25);
    for (let i = 0; i < count; i++) {
      const t = (i + 0.5) / count;
      this.lay(color, a[0] + dx * t, y, a[1] + dz * t,
        width, thickness, length / count * (dash ? 0.6 : 1), Math.atan2(dx, dz), role);
    }
  }

  /** A slab lying on the slope, pitched along its length and rolled across its width. */
  lay(color: string, x: number, y: number, z: number, w: number, h: number, d: number, yaw = 0, role?: SurfaceRole) {
    const s = Math.sin(yaw), c = Math.cos(yaw), u = w / 2, v = d / 2, g = this.ground;
    const ahead = g(x + s * v, z + c * v), behind = g(x - s * v, z - c * v);
    const right = g(x + c * u, z - s * u), left = g(x - c * u, z + s * u);
    const pitch = Math.atan2(ahead - behind, d), roll = Math.atan2(right - left, w);
    // Rest on the higher of the middle and the mean edge, so a hump never breaks through.
    const rest = Math.max(g(x, z), (ahead + behind) / 2, (right + left) / 2);
    this.sit(rest);
    if (h <= 0.1) this.add('strip', color, x, y + h / 2, z, w / Math.cos(roll), 1, d / Math.cos(pitch), yaw, -pitch, roll, role);
    else this.add('box', color, x, y, z, w / Math.cos(roll), h, d / Math.cos(pitch), yaw, -pitch, roll, role);
    this.sit(null);
  }

  /** `glow` says how brightly a part of this colour, standing here, is lit in the evening view. */
  finish(ghost?: string, glow?: (color: string, x: number, z: number) => number) {
    const group = new T.Group();
    const material = new T.MeshStandardMaterial({
      roughness: 0.89, transparent: !!ghost, opacity: ghost ? 0.62 : 1,
    });
    for (const [shape, { geometry, matrices, colors, inks, roles }] of this.parts) {
      const mesh = new T.InstancedMesh(geometry, material, matrices.length);
      // Instance tags name the top finish. Weather gates response by transformed face normal.
      if (roles) geometry.setAttribute('aSurfaceRole', new T.InstancedBufferAttribute(Uint8Array.from(roles), 1, false));
      if (glow) geometry.setAttribute('aGlow', new T.InstancedBufferAttribute(
        new Float32Array(inks.map((ink, i) => shape === 'box' || shape === 'wall' ? glow(ink, matrices[i]!.elements[12]!, matrices[i]!.elements[14]!) : 0)), 1));
      matrices.forEach((matrix, i) => {
        mesh.setMatrixAt(i, matrix);
        const color = colors[i]!;
        mesh.setColorAt(i, ghost ? color.lerp(new T.Color(ghost), 0.55) : color);
      });
      mesh.castShadow = !ghost && shape !== 'strip';
      mesh.receiveShadow = true;
      group.add(mesh);
    }
    return group;
  }
}

const brick = '#b66443', concrete = '#e7d7b7', iron = '#41585a', zinc = '#78918e';
export const stacks = [17, 25];

function buildingSite(k: Kit, progress: number, h: number) {
  // Scaffold follows the rising hall. The material hoist advances in work units,
  // so a stalled order and a replay both show exactly the same lift.
  const deck = Math.ceil(h / 3) * 3;
  for (let i = -25; i <= 13; i += 4) k.box(iron, i, deck / 2, 17, 0.34, deck + 2, 0.34);
  for (let y = 3; y <= deck; y += 3) k.box('#cc893b', -6, y, 17, 39, 0.35, 1.4);
  const gold = '#e09b32', lift = 1 + (progress * 5 % 1) * deck;
  for (const x of [-27.8, -25.8]) {
    k.box(gold, x, 11, 6, 0.5, 22, 0.5);
    k.box(iron, x, 11, 8, 0.4, 22, 0.4);
  }
  for (let y = 2; y < 22; y += 2) k.box(gold, -26.8, y, 6, 2.4, 0.32, 0.4);
  k.box(gold, -19, 22, 7, 20, 1.2, 2.5);
  k.box(iron, -27, 22.8, 7, 3.2, 1.2, 2.8);
  k.box(iron, -26.8, (lift + 22) / 2, 10, 0.18, 22 - lift, 0.18);
  k.box(gold, -26.8, 21.5, 9, 1.2, 0.8, 3);
  k.box(iron, -26.8, lift, 10, 3.5, 0.55, 3.4);
  k.box(brick, -26.8, lift + 0.8, 10, 2.9, 1.2, 2.7);
  // Banded timber and brick stacks on the verge inside the wall.
  for (const x of [9, 13, 17]) {
    k.box('#76563b', x, 0.6, -16, 3.6, 0.5, 3.8);
    for (let j = 0; j < (x === 13 ? 2 : 4); j++)
      k.box(x === 17 ? brick : concrete, x, 1 + j * 0.48, -16, 3.2, 0.4, 3.4);
  }
  for (const z of [-15, -16, -17, -18]) k.box('#975939', -14, 1, z, 14, 1.1, 0.85, -0.07);
  for (const x of [-19, -10]) k.box(iron, x, 1.6, -16.5, 0.35, 0.2, 4.7);
}

/** Local -Z faces the street. The whole kit, gatehouse and door turn as one. */
export function stationKit(progress: number, live: boolean, ghost?: string) {
  const k = new Kit();
  const lamp = live ? '#64df84' : '#efae40';
  const [x, z] = PILOT.localEntrance;
  // Chamfered apron; keep the paved central approach clear right up to the door.
  const apron = progress < 1 ? '#b28e64' : '#b8aa8e';
  k.box(apron, 0, 0.19, 0, 50, 0.32, 39.8);
  k.box(apron, 0, 0.19, 0, 59.8, 0.32, 30);
  for (const side of [-1, 1]) {
    k.box('#8b755a', side * 15, 0.37, -4, 21, 0.03, 1.2, side * 0.04);
    k.box('#927d60', side * 12, 0.37, -17.8, 14, 0.03, 0.7);
    k.box('#657170', side * 1.2, 0.46, -12, 0.65, 0.03, 15);
  }
  k.box(iron, x, 0.4, -12, 7, 0.08, 16);
  for (const sign of [-1, 1]) {
    k.box(concrete, sign * 14.5, 1, -19.5, 21, 1.5, 0.6);
    k.box(concrete, sign * 29.5, 1, 0, 0.6, 1.5, 30);
    k.box('#fff0ad', sign * 3, 0.52, -10, 0.3, 0.1, 15);
    k.box(brick, sign * 3.8, 2.8, -18, 1, 5, 4);
  }
  k.box(iron, x, 2.55, z + 0.35, 6.6, 4.4, 0.6);
  for (let i = 0; i < 7; i++) k.box(zinc, x, 0.85 + i * 0.54, z, 6.2, 0.34, 0.12);
  k.box(iron, x, 5.3, -17.9, 9.4, 0.55, 4.2);
  k.box(lamp, x, 5.8, -19.6, 5, 0.6, 0.5);

  // Turbine hall with concrete piers, steel glazing and a ventilated monitor roof.
  const h = 1 + 14 * Math.min(1, progress * 1.5);
  k.box(brick, -6, h / 2, 7, 38, h, 18);
  for (let i = 0; i < 8; i++) {
    const bx = -23.5 + i * 5;
    k.box(concrete, bx, h / 2, 7, 0.65, h, 18.7);
    if (i === 7 || h < 6) continue;
    k.box(live ? '#ffce74' : iron, bx + 2.5, h * 0.63, 7, 3.7, h * 0.44, 18.2);
    k.box(concrete, bx + 2.5, h * 0.63, 7, 0.2, h * 0.46, 18.4);
    k.box(concrete, bx + 2.5, h * 0.63, 7, 4, 0.25, 18.4);
  }
  if (progress >= 0.65) {
    k.box(zinc, -6, h, 7, 39.5, 0.8, 19);
    for (let i = -24; i <= 12; i += 2) k.box(iron, i, h + 0.45, 7, 0.12, 0.2, 19);
    k.box(iron, -6, h + 1.3, 7, 32, 2, 5);
    k.box(concrete, -6, h + 2.5, 7, 33, 0.5, 6);
  }
  // Twin tapered brick stacks with painted bands, dark flues and service galleries.
  for (const sx of stacks) {
    k.box(brick, sx, 3, 10, 7, 6, 12);
    const rise = Math.max(0, (progress - 0.2) / 0.8) * 40;
    if (!rise) continue;
    k.drum(brick, sx, 6 + rise / 2, 10, 2.8, rise, 0.58);
    k.drum(iron, sx, 6 + rise, 10, 1.68, 0.5);
    for (const t of [0.68, 0.83, 0.96]) {
      k.drum(concrete, sx, 6 + rise * t, 10, 2.92 - t * 1.16, rise * 0.065);
    }
    k.drum(iron, sx, 6 + rise * 0.6, 10, 3, 0.45);
  }
  if (progress >= 0.45) {
    // Tank farm and parallel steam pipes.
    for (const tx of [-21, -11]) {
      k.drum(concrete, tx, 4.5, -10, 4.1, 8.5);
      k.drum(zinc, tx, 9, -10, 4.3, 1.2, 0.3);
      for (const y of [2, 7]) k.drum(iron, tx, y, -10, 4.2, 0.3);
      for (const dx of [-1, 1]) k.box(zinc, tx + dx, 6, -4, 0.65, 0.65, 6);
    }
    // Switchyard: finned transformers, porcelain bushings and busbars.
    for (const tx of [10, 17, 24]) {
      k.box(iron, tx, 2.4, -9, 4.6, 4.2, 7);
      for (let i = -2; i <= 2; i++) k.box(zinc, tx + i, 2.4, -9, 0.4, 4.6, 7.8);
      for (const tz of [-11, -7]) k.drum(concrete, tx, 5.8, tz, 0.55, 2.6);
    }
    for (const tz of [-11, -7]) k.box(iron, 17, 7.2, tz, 17, 0.4, 0.4);
  }
  if (progress > 0 && progress < 1) buildingSite(k, progress, h);
  return k.finish(ghost);
}
