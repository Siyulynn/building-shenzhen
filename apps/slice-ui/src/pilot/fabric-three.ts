import * as T from 'three';
import type { InstanceWalls } from '../campaign-walls.js';
import type { ResolvedArchitecture } from '../campaign-architecture.js';
import { courtStairs, pouredFloors, ROOF_TONES, rooftop, SITE } from '../campaign-rooftops.js';
import { fabricLayout, type FabricPlot } from './fabric.js';

// Rendered plaster, weathered tile/sheet, painted wood or canvas.
const finishes = [
  ['#d5c3a2', '#646968', '#577974'],
  ['#b98970', '#775e55', '#506565'],
  ['#c5b9a4', '#556266', '#a55d46'],
  ['#d8cbad', '#966450', '#6d806b'],
  ['#bca58a', '#706e61', '#966341'],
  ['#c0baa6', '#738487', '#87594b'],
] as const;
const wood = '#87684c', lime = '#e2d6bb', recess = '#394647', stone = '#928977';

// Unit wedge: tall at the back (-Z), tapering to the front eave.
function wedge() {
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute([
    -0.5, 0, -0.5, 0.5, 0, -0.5, -0.5, 0, 0.5, 0.5, 0, 0.5,
    -0.5, 1, -0.5, 0.5, 1, -0.5,
  ], 3));
  g.setIndex([0, 1, 2, 2, 1, 3, 0, 4, 5, 0, 5, 1, 0, 2, 4, 1, 5, 3, 4, 2, 5, 5, 2, 3]);
  const flat = g.toNonIndexed();
  flat.computeVertexNormals();
  return flat;
}

// Batch across the whole neighbourhood, independent of the number of sites and colours.
class Batch {
  private pose = new T.Object3D();
  private matrices: T.Matrix4[] = [];
  private colors: string[] = [];
  private glow: number[] = [];

  add(base: T.Matrix4, color: string, x: number, y: number, z: number,
    w: number, h: number, d: number, pitch = 0, yaw = 0, glow = 0) {
    this.pose.position.set(x, y, z);
    this.pose.rotation.set(pitch, yaw, 0, 'YXZ');
    this.pose.scale.set(w, h, d);
    this.pose.updateMatrix();
    this.matrices.push(this.pose.matrix.clone().premultiply(base));
    this.colors.push(color);
    this.glow.push(glow);
    return this.matrices.length - 1;
  }

  draw(group: T.Group, geometry: () => T.BufferGeometry, material: T.Material) {
    if (!this.matrices.length) return;
    const shape = geometry();
    shape.setAttribute('aGlow', new T.InstancedBufferAttribute(new Float32Array(this.glow), 1));
    const mesh = new T.InstancedMesh(shape, material, this.matrices.length);
    const tint = new T.Color();
    this.matrices.forEach((matrix, i) => {
      mesh.setMatrixAt(i, matrix);
      mesh.setColorAt(i, tint.set(this.colors[i]!));
    });
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  }
}

export function fabricModel<P extends FabricPlot & { builtUse?: string; sheds?: true }>(
  plots: readonly P[], level: (p: P) => number = () => 0, doors?: ReadonlySet<P>,
  styleOf?: (p: P) => ResolvedArchitecture | undefined, marked: (p: P) => boolean = () => false,
  lit: (x: number, z: number) => number = () => 0, ambient?: InstanceWalls, crowned?: ReadonlySet<P>, courts?: ReadonlySet<P>,
): T.Group {
  const ids = ambient ? new Map<number, string>() : undefined;
  const boxes = new Batch(), infill = new Batch(), drums = new Batch();
  for (const p of plots) {
    const { width: W, depth: D, height: h, roof, stage } = p;
    const base = new T.Matrix4().makeRotationY(-p.yaw).setPosition(p.centre[0], level(p), p.centre[1]);
    const brightness = lit(...p.centre);
    // Glass and open shopfronts light up in the evening view. Nothing else does.
    const box = (color: string, x: number, y: number, z: number, w: number, h: number, d: number, pitch = 0, yaw = 0) =>
      boxes.add(base, color, x, y, z, w, h, d, pitch, yaw, color === glass || color === recess || color === '#536563' ? brightness : 0);
    const drum = drums.add.bind(drums, base);
    const layout = fabricLayout(p.id);
    const { key, side } = layout;
    const arch = styleOf?.(p);
    const [baseWall, baseTile, basePaint] = finishes[p.palette]!;
    const wall = arch?.wall ?? baseWall;
    const tile = arch?.roof ?? baseTile;
    const paint = arch?.accent ?? basePaint;
    const glass = arch?.glazing ?? recess;
    const trimCol = arch?.trim ?? lime;
    const x = W * layout.x, z = D * layout.z;
    const w = W * layout.w, d = D * layout.d, front = z + d / 2;
    const court = W * layout.court;
    const floors = Math.max(1, Math.round(h / (arch?.floorM ?? 3.3))), storey = h / floors;
    const cleared = doors?.has(p);
    const sheetRoof = roof === 'monitor' || roof === 'lean';
    const workshop = cleared ? p.builtUse === 'industrial' : sheetRoof;
    const shop = cleared ? p.builtUse === 'commercial' || arch?.retrofitShopfront : !workshop && (key & 6) === 2;

    // The existing terrain bake carries the walk right up to a cleared door.
    if (!cleared) box(key & 8 ? '#caba9c' : '#c9b394', 0, 0.025, 0, W * 0.96, 0.05, D * 0.96);
    // Dark contact courses still read at the scale of the board's coarse sun map.
    box('#a49881', x, 0.07, z, w + 0.68, 0.04, d + 0.68);
    box(stone, x, 0.16, z, w + 0.24, 0.18, d + 0.24);
    if (stage === 'yard' || stage === 'frame') {
      for (let j = 0; j < 3; j++) {
        box(j === 2 ? wood : '#b79164', x, 0.14 + j * 0.18, D * 0.35, w * 0.61, 0.16, 0.92);
        box('#ae7357', court, 0.26, z + j * 0.89, 1.23, 0.42 + j * 0.14, 0.76);
      }
      box(SITE.earth, 0, 0.06, 0, W * 0.96, 0.06, D * 0.96);
      if (stage === 'yard') {
        // Pegged ground slab with starter bars where the columns will stand.
        box(SITE.slab, x, 0.2, z, w * 0.84, 0.3, d * 0.84);
        for (const a of [-0.38, 0, 0.38]) for (const b of [-0.36, 0.36]) box(SITE.column, x + a * w, 0.7, z + b * d, 0.4, 0.8, 0.4);
        continue;
      }
      const poured = pouredFloors(h), up = poured[poured.length - 1]!;
      box(SITE.slab, x, 0.2, z, w, 0.3, d);
      for (const y of poured) box(SITE.slab, x, y, z, w, 0.34, d);
      for (const a of [-0.46, 0, 0.46]) for (const b of [-0.44, 0.44]) box(SITE.column, x + a * w, up / 2, z + b * d, 0.5, up, 0.5);
      // The brick infill starts from the ground, behind a bamboo scaffold on the street side.
      box(SITE.brick, x, Math.min(poured[0]!, 3) / 2, z - d * 0.4, w * 0.9, Math.min(poured[0]!, 3), 0.24);
      const poles = Math.max(3, Math.round(w / 3)), face = front + 0.9;
      for (let j = 0; j <= poles; j++) box(SITE.bamboo, x + w * (j / poles - 0.5), (up + 1.4) / 2, face, 0.14, up + 1.4, 0.14);
      for (const y of [...poured, up + 1]) box(SITE.bamboo, x, y, face, w + 0.8, 0.14, 0.16);
      continue;
    }

    const shell = box(wall, x, h / 2 + 0.12, z, w, h - 0.24, d);
    ids?.set(shell, `p:${p.id}`);
    box('#796e60', x, 0.36, z, w + 0.08, 0.24, d + 0.08);
    const bayStep = arch?.bayM ?? 3;
    const bays = Math.max(2, Math.round(w / bayStep));
    const ribbon = arch?.bandMode === 'ribbon';
    for (let level = 0; level < floors; level++) {
      const y = (level + 0.55) * storey;
      // Paired side lights, then the street and courtyard elevations.
      for (const dz of [-0.23, 0.23]) {
        box(glass, x, y, z + d * dz, w + 0.06, ribbon ? 1.24 : 1.06, Math.min(2, d * 0.23));
      }
      for (let j = 0; j < bays; j++) {
        const bx = x + side * w * ((j + 0.5) / bays - 0.5);
        const span = Math.min(ribbon ? bayStep * 0.78 : 1.65, w / bays * (ribbon ? 0.78 : 0.58));
        const stairCol = !!(arch?.stairBay && j % arch.stairBay === 0);
        const wy = stairCol && level < floors - 1 ? y + storey * 0.42 : y;
        box(glass, bx, wy, z - d / 2, stairCol ? span * 0.72 : span, stairCol ? 1.55 : 1.13, 0.09);
        if (!level && (shop || workshop)) continue;
        if (!level && !j) {
          // Clear walks meet the middle of the wall, including between two bays.
          const door = cleared ? x : bx;
          box(wood, door, 1.26, front, 1.4, 2.1, 0.14);
          box(glass, door, 1.23, front + 0.08, 1.06, 2.02, 0.06);
        }
        if (level || (cleared ? Math.abs(bx - x) >= span / 2 + .8 : j)) {
          box((key >>> j) & 1 ? '#536563' : glass, bx, wy, front, stairCol ? span * 0.72 : span, stairCol ? 1.55 : 1.23, 0.1);
          box(trimCol, bx, wy - (stairCol ? 0.8 : 0.62), front + 0.08, span + 0.2, 0.13, 0.25);
          box(paint, bx, wy, front + 0.07, 0.1, stairCol ? 1.52 : 1.22, 0.09);
        }
      }
    }

    // A pitched sheet and parallel raised tile runs, measured along the actual slope.
    function slope(cx: number, cy: number, cz: number, width: number, run: number, drop: number,
      color: string) {
      const pitch = Math.atan2(drop, run), length = Math.hypot(run, drop);
      box(color, cx, cy, cz, width, 0.16, length, pitch);
      const ribs = Math.ceil(width / (sheetRoof ? 1.35 : 0.93));
      for (let i = 0; i < ribs; i++) {
        const bx = cx + width * ((i + 0.5) / ribs - 0.5);
        box(i % 3 ? color : '#887e70', bx, cy + 0.09, cz, 0.095, 0.09, length, pitch);
      }
    }

    if (roof === 'terrace') {
      box(arch?.roof ?? '#aaa28f', x, h, z, w + 0.34, arch?.parapetBreak ? 0.38 : 0.25, d + 0.34);
      for (const sign of [-1, 1]) {
        box(wall, x, h + 0.31, z + sign * d / 2, w, 0.4, 0.16);
        box(wall, x + sign * w / 2, h + 0.31, z, 0.16, 0.4, d);
      }
      const original = rooftop(p.id, arch?.familyId ?? 'generic_shell', w, d, h, marked(p));
      const pieces = courts?.has(p) ? courtStairs(original, w, d) : original;
      for (let i = 0; i < pieces.length; i++) {
        const r = pieces[i]!;
        const body = r.part === 'stair' && r !== original[i] ? trimCol : wall;
        const y = h + 0.12 + r.h / 2;
        if (r.part === 'tank') drum(ROOF_TONES.tank, x + r.x, y, z + r.z, r.w / 2, r.h, r.d / 2);
        else box(r.part === 'vent' ? ROOF_TONES.vent : body, x + r.x, y, z + r.z, r.w, r.h, r.d);
        if (r.part === 'stair' || r.part === 'lift') box(tile, x + r.x, h + 0.2 + r.h, z + r.z, r.w + 0.24, 0.17, r.d + 0.24);
      }
    } else if (roof === 'lean') {
      const rise = Math.min(1.6, d * 0.17);
      infill.add(base, wall, x, h, z, w, rise, d);
      slope(x, h + rise / 2, z, w + 0.65, d + 0.68, rise * (1 + 0.68 / d), tile);
    } else {
      const rise = Math.min(2.6, d * (sheetRoof ? 0.12 : 0.23));
      for (const sign of [-1, 1]) {
        infill.add(base, wall, x, h, z + sign * d / 4, w, rise, d / 2, 0, sign < 0 ? Math.PI : 0);
        const run = d / 2 + 0.35, drop = rise * run / (d / 2);
        slope(x, h + rise - drop / 2, z + sign * run / 2, w + 0.72, run, sign * drop, tile);
      }
      if (sheetRoof) {
        if (!crowned?.has(p)) {
          box(recess, x, h + rise, z, w * 0.81, 1.12, 1.34);
          box('#acb3a7', x, h + rise + 0.61, z, w * 0.86, 0.19, 1.75);
        }
      } else {
        box('#504f49', x, h + rise + 0.11, z, w + 0.86, 0.24, 0.34);
      }
    }

    if (shop || workshop) {
      const opening = w * (shop ? 0.82 : 0.66);
      box(recess, x, 1.27, front + 0.05, opening, 2.2, 0.12);
      box(paint, x, 2.42, front + 0.67, opening + 0.48, 0.15, 1.55, 0.2);
      box(shop ? paint : stone, x, 2.16, front + 1.42, opening + 0.48, 0.23, 0.1);
      for (const sign of [-1, 1]) {
        box(wood, x + sign * opening / 2, 1.17, front + 1.36, 0.1, 2.25, 0.1);
      }
      if (shop) {
        const counter = x - side * w * (cleared ? .27 : .13);
        box(wood, counter, 0.5, front + 0.82, w * (cleared ? .2 : .45), 0.86, 0.72);
        box(lime, counter, 0.98, front + 0.82, w * (cleared ? .23 : .48), 0.12, 0.8);
      } else {
        box('#798583', x, 2, front + 0.14, opening, 0.73, 0.09);
      }
    } else if (!cleared && (key & 16)) {
      // Drying pole and uneven lengths of cloth.
      const line = D * 0.37;
      for (const sign of [-1, 1]) box(wood, x + sign * w * 0.32, 1, line, 0.08, 2, 0.08);
      box(wood, x, 1.94, line, w * 0.69, 0.08, 0.08);
      for (let i = -1; i <= 1; i++) {
        box(i ? paint : lime, x + i * 0.92, 1.49 + i * 0.09, line, 0.74, 0.94 - i * 0.18, 0.06);
      }
    }

    // Adjacent sheds share the loading lane across their side courts.
    const loadingLane = cleared && p.sheds;
    if (!loadingLane && (key & 32)) {
      box('#b1987c', side * W * 0.48, 0.54, -D * 0.07, 0.16, 1, D * 0.76);
      box(stone, side * W * 0.48, 1.07, -D * 0.07, 0.22, 0.1, D * 0.76);
    }
    if (stage === 'extended') {
      const length = D * layout.annex, az = front - length / 2 + 0.46;
      const ah = Math.min(3.6, h * 0.68);
      box('#a09580', court, 0.08, az, W * 0.25, 0.06, length + 0.48);
      const annex = box(key & 256 ? wall : '#b49579', court, ah / 2, az, W * 0.205, ah, length);
      ids?.set(annex, `p:${p.id}`);
      box(recess, court, 1, az + length / 2, 1.08, 1.84, 0.12);
      infill.add(base, wall, court, ah, az, W * 0.205, 0.56, length);
      slope(court, ah + 0.28, az, W * 0.25, length + 0.44, 0.56 * (1 + 0.44 / length), '#77807b');
    }
    if (!loadingLane) {
      box(wood, court, 0.39, D * 0.37, 1.14, 0.65, 0.86);
      if (key & 512) box('#b88e64', court, 0.91, D * 0.37, 0.89, 0.4, 0.72);
      drum(paint, court - side * 1.04, 0.5, D * 0.39, 0.35, 0.9, 0.35);
    }
  }

  const group = new T.Group();
  const material = new T.MeshStandardMaterial({ roughness: 0.95 });
  const mesh = boxes.draw(group, () => new T.BoxGeometry(), material);
  if (mesh && ids) ambient?.register(mesh, ids, true);
  infill.draw(group, wedge, material);
  drums.draw(group, () => new T.CylinderGeometry(1, 1, 1, 10), material);
  return group;
}
