import * as T from 'three';
import { PILOT } from '@sz/sim-core';
import type { Pair } from '@sz/spatial';

// Instance the small architectural details together, including the repeating window bays.
export class Kit {
  private parts = new Map<string, { geometry: T.BufferGeometry; matrices: T.Matrix4[]; colors: T.Color[] }>();
  private pose = new T.Object3D();

  private add(shape: string, color: string, x: number, y: number, z: number,
    w: number, h: number, d: number, yaw = 0) {
    let batch = this.parts.get(shape);
    if (!batch) {
      const geometry = shape === 'box' ? new T.BoxGeometry()
        : new T.CylinderGeometry(Number(shape), 1, 1, 16);
      batch = { geometry, matrices: [], colors: [] };
      this.parts.set(shape, batch);
    }
    this.pose.position.set(x, y, z);
    this.pose.rotation.y = yaw;
    this.pose.scale.set(w, h, d);
    this.pose.updateMatrix();
    batch.matrices.push(this.pose.matrix.clone());
    batch.colors.push(new T.Color(color));
  }

  box(color: string, x: number, y: number, z: number, w: number, h: number, d: number, yaw = 0) {
    this.add('box', color, x, y, z, w, h, d, yaw);
  }

  drum(color: string, x: number, y: number, z: number, radius: number, height: number, taper = 1) {
    this.add(String(taper), color, x, y, z, radius, height, radius);
  }

  stripe(color: string, a: Pair, b: Pair, y: number, width: number, dash = 0) {
    const dx = b[0] - a[0], dz = b[1] - a[1], length = Math.hypot(dx, dz);
    const count = dash ? Math.ceil(length / (dash * 1.7)) : 1;
    for (let i = 0; i < count; i++) {
      const t = (i + 0.5) / count;
      this.box(color, a[0] + dx * t, y, a[1] + dz * t,
        width, 0.07, length / count * (dash ? 0.6 : 1), Math.atan2(dx, dz));
    }
  }

  finish(ghost?: string) {
    const group = new T.Group();
    const material = new T.MeshStandardMaterial({
      roughness: 0.89, transparent: !!ghost, opacity: ghost ? 0.62 : 1,
    });
    for (const { geometry, matrices, colors } of this.parts.values()) {
      const mesh = new T.InstancedMesh(geometry, material, matrices.length);
      matrices.forEach((matrix, i) => {
        mesh.setMatrixAt(i, matrix);
        const color = colors[i]!;
        mesh.setColorAt(i, ghost ? color.lerp(new T.Color(ghost), 0.55) : color);
      });
      mesh.castShadow = !ghost;
      mesh.receiveShadow = true;
      group.add(mesh);
    }
    return group;
  }
}

const brick = '#b66443', concrete = '#e7d7b7', iron = '#41585a', zinc = '#78918e';

/** Local -Z faces the street. The whole kit, gatehouse and door turn as one. */
export function stationKit(progress: number, live: boolean, ghost?: string) {
  const k = new Kit();
  const lamp = live ? '#64df84' : '#efae40';
  const [x, z] = PILOT.localEntrance;
  // Chamfered apron; keep the paved central approach clear right up to the door.
  k.box('#c7b99e', 0, 0.19, 0, 50, 0.32, 39.8);
  k.box('#c7b99e', 0, 0.19, 0, 59.8, 0.32, 30);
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
  for (const sx of [17, 25]) {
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
  if (progress < 1) {
    for (let i = -25; i <= 13; i += 4) k.box(iron, i, 9, 17, 0.4, 18, 0.4);
    for (let y = 3; y <= 18; y += 3) k.box('#d8902b', -6, y, 17, 39, 0.4, 1.3);
    for (let i = 0; i < 3; i++) k.box(concrete, 12 + i * 4, 1, -16, 3, 1.5, 4);
  }
  return k.finish(ghost);
}
