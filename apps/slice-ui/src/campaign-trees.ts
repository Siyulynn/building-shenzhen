import { onEntrance, type Entrance } from './entrances.js';
import * as T from 'three';
import { landCoverAt, type Slice } from '@sz/sim-core';
import { cellCentrePlan, cellFromIndex, planToWorld, SHENZHEN, type GridSize, type Pair } from '@sz/spatial';
import { corner as knot, noise } from './campaign-ground.js';
import { surface } from './campaign-relief.js';
import { riverClearance } from './campaign-river.js';
import type { CampaignLod } from './campaign-lod.js';
import type { LivePlot } from './live-city.js';
import type { ShadeTree } from './campaign-aprons.js';
import { corners } from './landmark-sites.js';

type Yard = Pick<LivePlot, 'id' | 'cell' | 'centre' | 'yaw' | 'width' | 'depth'>;

// One instance includes the bole and all lobes. Tint the lower facets independently
// of the sun, so even a crown seen against another crown has a dark skirt.
function treeGeometry(tall: boolean, far: boolean) {
  const positions: number[] = [], colors: number[] = [];
  const tint = new T.Color();
  function part(shape: T.BufferGeometry, color: string, foliage = true) {
    const p = shape.getAttribute('position');
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const jitter = foliage ? .89 + .24 * noise(Math.round(x * 73), Math.round((y + z) * 91)) : 1;
      positions.push(x * jitter, y, z * jitter);
      tint.set(color).multiplyScalar(foliage ? .39 + .72 * T.MathUtils.smoothstep(y, .7, 2.6) : 1);
      colors.push(tint.r, tint.g, tint.b);
    }
    shape.dispose();
  }
  // Light the foliage as one rounded mass. Faceted normals made every crown read as a cut stone.
  const heart = [-.02, tall ? 1.75 : 1.45, 0] as const;
  const trunk = new T.CylinderGeometry(.055, .105, 1.7, 3, 1, true);
  part(trunk.toNonIndexed().rotateZ(-.07).translate(.06, .85, 0), '#815338', false);
  trunk.dispose();
  if (far) {
    part(new T.OctahedronGeometry(1).scale(tall ? .84 : 1.08, tall ? 1.32 : .96, .92)
      .rotateZ(.18).translate(-.04, tall ? 2.0 : 1.8, -.04), '#6b9445');
  } else {
    part(new T.IcosahedronGeometry(1).scale(tall ? .77 : 1, tall ? 1.32 : .94, .85)
      .rotateZ(.18).translate(-.1, tall ? 2.05 : 1.83, -.08), '#779c46');
    part(new T.IcosahedronGeometry(1).scale(.68, .76, .64).rotateY(.64).translate(tall ? .42 : .69, 1.51, .21), '#538743');
    part(new T.IcosahedronGeometry(1).scale(.57, .54, .6)
      .translate(-.43, tall ? 1.39 : 1.57, .54), '#659348');
    part(new T.IcosahedronGeometry(1).scale(.6, .58, .62)
      .translate(-.62, tall ? 1.5 : 1.6, -.38), '#6f9a45');
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  const p = geometry.getAttribute('position'), n = geometry.getAttribute('normal'), facet = new T.Vector3(), out = new T.Vector3();
  for (let i = 0; i < p.count; i++) {
    if (p.getY(i) < .75 && Math.hypot(p.getX(i), p.getZ(i)) < .2) continue;            // the bole
    out.set(p.getX(i) - heart[0], p.getY(i) - heart[1], p.getZ(i) - heart[2]).normalize();
    facet.fromBufferAttribute(n, i).lerp(out, .65).normalize();
    n.setXYZ(i, facet.x, facet.y, facet.z);
  }
  return geometry;
}

// A leaning bole and seven drooping fronds, each a flattened three-sided cone.
function palmGeometry() {
  const positions: number[] = [], colors: number[] = [], tint = new T.Color();
  const part = (shape: T.BufferGeometry, color: string) => {
    const flat = shape.toNonIndexed(), p = flat.getAttribute('position');
    tint.set(color);
    for (let i = 0; i < p.count; i++) {
      positions.push(p.getX(i), p.getY(i), p.getZ(i));
      const light = .72 + .28 * T.MathUtils.smoothstep(p.getY(i), 1.9, 2.8);
      colors.push(tint.r * light, tint.g * light, tint.b * light);
    }
    shape.dispose();
    flat.dispose();
  };
  part(new T.CylinderGeometry(.05, .085, 2.7, 4, 1, true).translate(0, 1.35, 0), '#a08a6c');
  for (let i = 0; i < 7; i++) part(new T.ConeGeometry(.2, 1.25, 3, 1).scale(1, 1, .4).rotateZ(-Math.PI / 2 - .38)
    .translate(.52, 2.62, 0).rotateY(i / 7 * Math.PI * 2), i % 2 ? '#5d8a45' : '#6f9a4c');
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  return geometry;
}

function fieldEdge(x: number, z: number, cell: number): [Pair, Pair] {
  const i = Math.round((x - 9) / 56), j = Math.round((z - 6) / 33);
  const [u, v] = knot(i, j);
  const a = i + Math.round((x - u) / 56), b = j + Math.round((z - v) / 33);
  const sign = noise(cell, 114) < .5 ? -1 : 1;
  return [knot(a, b), noise(cell, 115) < .58 ? knot(a + sign, b) : knot(a, b + sign)];
}

function clear(x: number, z: number, radius: number, plots: Yard[]) {
  return plots.every(p => {
    const dx = x - p.centre[0], dz = z - p.centre[1], c = Math.cos(p.yaw), s = Math.sin(p.yaw);
    const u = c * dx + s * dz, v = -s * dx + c * dz;
    // Leave the front lane open as well as the entire construction envelope.
    return Math.abs(u) > p.width / 2 + radius || v < -p.depth / 2 - radius || v > p.depth / 2 + 5 + radius;
  });
}

interface Tree { x: number; z: number; radius: number; damp: boolean; kind?: TreeKind }
/** Where each stands is in city-building.md, "Trees". */
export type TreeKind = 'lychee' | 'banyan' | 'flower' | 'palm' | 'shade';

// A pole on the neighbouring hectare can still obstruct a drive. Index rotated
// rectangles by their full extent, with room for the street furniture clearance.
export function pavingExclusion(paving: readonly Pair[][]) {
  const buckets = new Map<number, Array<(x: number, z: number, margin: number) => boolean>>();
  const bin = (v: number) => Math.floor(v / SHENZHEN.cell_m);
  const key = (x: number, z: number) => x + z * 65536;
  function reserve(path: Pair[]) {
    const a = path[0]!, b = path[1]!, c = path[2]!;
    const w = Math.hypot(b[0] - a[0], b[1] - a[1]), d = Math.hypot(c[0] - b[0], c[1] - b[1]);
    if (!w || !d) return;
    const cos = (b[0] - a[0]) / w, sin = (b[1] - a[1]) / w;
    const cx = (a[0] + c[0]) / 2, cz = (a[1] + c[1]) / 2;
    const inside = (x: number, z: number, margin: number) =>
      Math.abs((x - cx) * cos + (z - cz) * sin) <= w / 2 + margin &&
      Math.abs((z - cz) * cos - (x - cx) * sin) <= d / 2 + margin;
    const rx = (w * Math.abs(cos) + d * Math.abs(sin)) / 2 + 5;
    const rz = (w * Math.abs(sin) + d * Math.abs(cos)) / 2 + 5;
    for (let i = bin(cx - rx); i <= bin(cx + rx); i++) for (let j = bin(cz - rz); j <= bin(cz + rz); j++) {
      const k = key(i, j);
      if (!buckets.has(k)) buckets.set(k, []);
      buckets.get(k)!.push(inside);
    }
  }
  paving.forEach(reserve);
  const blocked = (x: number, z: number, margin: number) =>
    buckets.get(key(bin(x), bin(z)))?.some(test => test(x, z, margin)) ?? false;
  return Object.assign(blocked, { reserve });
}

export class Trees {
  private broad: Tree[] = [];
  private tall: Tree[] = [];
  private palms: Tree[] = [];
  private built = new Map<number, Yard[]>();
  private readonly paved: ReturnType<typeof pavingExclusion>;
  constructor(private lod: Pick<CampaignLod, 'band' | 'includes'>, plots: readonly Yard[] = [], private entrances: readonly Entrance[] = [],
    paving: readonly Pair[][] = [], shadeTrees: readonly ShadeTree[] = []) {
    this.paved = pavingExclusion(paving);
    for (const p of plots) this.built.set(p.cell, [...this.built.get(p.cell) ?? [], p]);
    // Check each forecourt tree against existing obstacles before reserving
    // its trunk for subsequent trees and street poles, even at distant zoom.
    for (const { centre, radius } of shadeTrees) {
      if (lod.band !== 'far' && lod.includes(centre, radius + 2)) this.add(...centre, radius);
      this.paved.reserve(corners([-2.1, -2.1, 2.1, 2.1], 0, centre));
    }
  }

  /** Does a street tree or pole stand clear of the buildings in its cell? */
  open(cell: number, x: number, z: number, radius: number) {
    if (this.paved(x, z, radius)) return false;
    return (this.built.get(cell) ?? []).every(p => {
      const dx = x - p.centre[0], dz = z - p.centre[1], c = Math.cos(p.yaw), s = Math.sin(p.yaw);
      return Math.abs(c * dx + s * dz) > p.width / 2 + radius || Math.abs(c * dz - s * dx) > p.depth / 2 + radius;
    });
  }

  atEntrance(x: number, z: number, radius: number) { return onEntrance(this.entrances, x, z, radius); }

  /** Later trees stay off this spot. */
  keepClear(at: Pair) { this.paved.reserve(corners([-1.5, -1.5, 1.5, 1.5], 0, at)); }

  add(x: number, z: number, radius: number, damp = false, kind?: TreeKind) {
    if (this.paved(x, z, 1)) return;
    if (kind !== 'banyan' && onEntrance(this.entrances, x, z, 1)) return;
    if (!this.lod.includes([x, z], 2 * radius) || riverClearance(x, z) < radius) return;
    const batch = kind === 'palm' ? this.palms : !kind && noise(x, z) < (damp ? .56 : .29) ? this.tall : this.broad;
    batch.push({ x, z, radius, damp, ...(kind ? { kind } : {}) });
  }

  plant(slice: Slice, grid: GridSize, cells: Set<number>, occupied: Set<number>, plots: Yard[]) {
    const cover = slice.tick.landcover;
    if (!cover) return;
    const yards = new Map<number, Yard[]>();
    for (const plot of plots) {
      const row = yards.get(plot.cell) ?? [];
      row.push(plot);
      yards.set(plot.cell, row);
    }
    const wet = (cell: number) => {
      const c = landCoverAt(cover, cell);
      return c === 'water' || c === 'pond' || c === 'tidal_flat';
    };
    const far = this.lod.band === 'far';
    for (const cell of cells) {
      if (occupied.has(cell)) continue;
      const kind = landCoverAt(cover, cell);
      if (!kind || wet(cell) || kind === 'transport_yard') continue;
      const xy = cellFromIndex(cell, grid);
      const [x, z] = planToWorld(cellCentrePlan(...xy), SHENZHEN.cell_m);
      const yard = yards.get(cell);
      if (yard) {
        if (!yard[0]!.id.startsWith('site:')) continue;
        let old = noise(cell, 129) < .55;            // room for one old banyan
        for (let i = 0; i < 16; i += far ? 2 : 1) {
          const u = x + noise(cell, 130 + i) * 88 - 44, v = z + noise(cell, 150 + i) * 88 - 44;
          const r = 2.2 + 1.9 * noise(cell, 170 + i);
          if (!clear(u, v, r * 1.5, yard)) continue;
          const wide = old && clear(u, v, 6.5, yard);
          if (wide) old = false;
          this.add(u, v, wide ? 5.4 + r * .3 : r, false, wide ? 'banyan' : undefined);
        }
        continue;
      }
      const bank = [[1, 0], [0, 1], [-1, 0], [0, -1]] as const;
      const edge = bank.find(([dx, dz]) => xy[0] + dx >= 0 && xy[0] + dx < grid.width &&
        wet(cell + dx + dz * grid.width));
      const hill = kind === 'hill', slope = hill || kind === 'upland';
      const density = noise(cell, 101);
      const count = Math.floor(edge ? 5 + density * 8 : hill ? 14 + density * 24 : slope ? density * 13 : density * 8);
      const [[a, b], [c, d]] = fieldEdge(x, z, cell);
      const centre = noise(cell, 88) * 40 - 20;
      for (let i = 0; i < count; i += far ? 2 : 1) {
        const u = noise(cell, 55 + i) - .5, v = noise(cell, 24 + i) - .5;
        let tx: number, tz: number;
        if (edge) {
          const [dx, dz] = edge, along = centre + u * 54, across = 38 + v * 14;
          tx = x + dx * across - dz * along;
          tz = z + dz * across + dx * along;
        } else if (slope) {
          tx = hill ? x + u * 90 : x + centre + u * 56;
          tz = hill ? z + v * 90 : z + noise(cell, 86) * 36 - 18 + v * 42 + u * 21;
        } else {
          const t = noise(cell, 190 + i);
          tx = a + (c - a) * t + u * 7;
          tz = b + (d - b) * t + v * 7;
        }
        if (Math.max(Math.abs(tx - x), Math.abs(tz - z)) > 45) continue;
        this.add(tx, tz, (hill ? 4 : 2.6) + noise(cell, 230 + i) * (hill ? 3.8 : 3.3), !!edge);
      }
    }
  }

  /** Where each one stands, for scenery that draws its own simpler crowns. */
  get standing(): readonly Readonly<Tree>[] { return [...this.broad, ...this.tall, ...this.palms]; }

  finish() {
    const group = new T.Group(), transform = new T.Object3D(), tint = new T.Color();
    for (const batch of [this.broad, this.tall, this.palms]) {
      if (!batch.length) continue;
      const geometry = batch === this.palms ? palmGeometry() : treeGeometry(batch === this.tall, this.lod.band === 'far');
      const mesh = new T.InstancedMesh(geometry, new T.MeshLambertMaterial({ vertexColors: true }), batch.length);
      batch.forEach(({ x, z, radius, damp, kind }, i) => {
        const lychee = kind === 'lychee';
        transform.position.set(x, surface(x, z), z);
        transform.rotation.y = noise(z, x) * Math.PI * 2;
        const broad = kind === 'shade' ? 1.18 : 1;
        transform.scale.set(radius * broad, radius * (lychee || kind === 'banyan' ? .58 + .12 * noise(x + 3, z) : .77 + .42 * noise(x + 3, z)), radius * broad * (kind === 'shade' ? .9 + .2 * noise(z + 6, x) : .8 + .4 * noise(z + 6, x)));
        transform.updateMatrix();
        mesh.setMatrixAt(i, transform.matrix);
        const warmth = noise(x - 3, z) * (lychee ? .25 : damp ? .5 : 1);
        if (kind === 'palm' || kind === 'flower') {
          const light = .8 + .3 * noise(z - 4, x);
          mesh.setColorAt(i, kind === 'palm' ? tint.setRGB(light, light, light) : tint.setRGB(3.6 * light, .42 * light, 3.4 * light));
          return;
        }
        mesh.setColorAt(i, tint.setRGB(.66 + .62 * warmth, .96, 1.12 - .56 * warmth)
          .multiplyScalar(lychee ? .72 + .22 * noise(z - 4, x) : .67 + .58 * noise(z - 4, x)));
      });
      mesh.castShadow = mesh.receiveShadow = true;
      group.add(mesh);
    }
    return group;
  }
}
