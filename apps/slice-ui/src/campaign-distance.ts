import * as T from 'three';
import { cellsOfRuns, playableAreaOf, type Slice } from '@sz/sim-core';
import type { Pair } from '@sz/spatial';
import { kit as landmarkParts } from '../../snapshot-3d/src/parts.js';
import { architectureReservations, farWallColor, hasIndustrialGables, resolveHouseArchitecture, resolvePlotArchitecture, solidEndWall } from './campaign-architecture.js';
import { storey } from './campaign-houses.js';
import { schoolBlocks } from './campaign-model.js';
import { isGlass, type Glow } from './campaign-night.js';
import { SITE } from './campaign-rooftops.js';
import { eye, surface } from './campaign-relief.js';
import { Trees } from './campaign-trees.js';
import { civicPlaces, facing } from './civic-scenery.js';
import type { LiveCity, LivePlot } from './live-city.js';
import { landmarkRadius, plotRadius, type CampaignLod } from './campaign-lod.js';
import type { Scene } from './map.js';
import { fabricLayout } from './pilot/fabric.js';
import { spareLand } from './spare-land.js';
import { noise } from './town-ground.js';

// Buildings and trees beyond the board (docs/design/systems/campaign-3d.md §4). They are the board's own plots, houses
// and trees at the same places, with less on them. Nothing here casts a shadow, answers a click or moves.

/** One upright box: middle, turn, footprint and height. `pad` is only the ground a building will stand on, `frame` an unfinished building, never merged with finished ones. */
export interface Mass { x: number; z: number; yaw: number; w: number; d: number; from: number; h: number; wall: string; roof: string; pad?: true; frame?: true; windows?: boolean;
  /** Unblended, unlit finish of both local ±X walls where the live shell has no openings. */
  solidEnd?: string;
}
export interface Crown { x: number; z: number; radius: number }

/** Triangles for a box seen from the fixed camera: its top and the two sides that face it. */
export const BOX = 6;
const CROWN = 2;

function plotMasses(p: LivePlot, areaId: number | undefined, reserved?: ReadonlySet<number>): Mass[] {
  const [px, pz] = p.centre, yaw = p.yaw;
  const arch = resolvePlotArchitecture(p, areaId, false, reserved);
  const end = (depth: number, wall: string, podium = 0, gable = false) =>
    solidEndWall(depth, arch.bayM, podium, gable) ? wall : undefined;
  if (p.form) {
    const body = { x: px, z: pz, yaw, from: 0, windows: true, roof: arch.farRoof };
    // From here the window bands and the wall between them read as one linear-light tone.
    const rental = p.form === 'rental';
    const base: Mass = { ...body, w: p.width, d: p.depth, h: p.height, wall: arch.farWall,
      solidEnd: rental ? end(p.depth, arch.wall) : end(p.depth, arch.podiumWall, arch.podiumBandM) };
    if (rental || !p.tower) return [base];
    const office = p.palette % 2 === 0, { width, depth, height } = p.tower;
    const towerBaseWall = office ? arch.towerWall : arch.wall;
    const towerBand = office ? 'curtain' : arch.bandMode;
    return [base, { ...body, from: p.height, w: width, d: depth, h: height - p.height,
      solidEnd: end(depth, towerBaseWall), wall: farWallColor(towerBaseWall, arch.towerGlazing, towerBand, arch.winWidthRatio, arch.winHeightRatio) }];
  }
  const layout = fabricLayout(p.id), c = Math.cos(yaw), s = Math.sin(yaw), u = p.width * layout.x, v = p.depth * layout.z;
  const at = { x: px + c * u - s * v, z: pz + s * u + c * v, yaw, from: 0, w: p.width * layout.w, d: p.depth * layout.d };
  if (p.stage === 'yard') return [{ ...at, h: .24, wall: SITE.slab, roof: SITE.slab, pad: true }];
  if (p.stage === 'frame') return [{ ...at, h: p.height * .84, wall: SITE.column, roof: SITE.slab, frame: true }];
  const flat = p.roof === 'terrace';
  // A pitched roof stands as a flat one at half its rise.
  return [{ ...at, windows: true, solidEnd: end(at.d, arch.wall, arch.podiumBandM, hasIndustrialGables(arch, p)),
    h: p.height + (flat ? 0 : Math.min(1.3, p.depth * .1)), wall: arch.farWall, roof: arch.farRoof }];
}

function houseMass(h: LiveCity['houses'][number], areaId: number): Mass {
  const arch = resolveHouseArchitecture(h, areaId);
  return { x: h.centre[0], z: h.centre[1], yaw: h.yaw, w: h.width, d: h.depth, from: 0,
    windows: true, h: h.floors * storey + (h.flat ? 0 : Math.min(1.4, h.depth * .13)), wall: arch.farWall, roof: arch.farRoof };
}

/** The buildings on each square, kept by square so a city's distant part can be drawn from its nearest squares out. */
export function massesOf(sc: Scene, slice: Slice, city: LiveCity): Map<number, Mass[]> {
  const out = new Map<number, Mass[]>(city.cells.map(c => [c, []]));
  const add = (cell: number, ...m: Mass[]) => out.get(cell)?.push(...m);
  const reserved = architectureReservations(sc, city);
  for (const p of city.plots) add(p.cell, ...plotMasses(p, playableAreaOf(sc.state, p.cell), reserved));
  for (const h of city.houses) add(h.cell, houseMass(h, playableAreaOf(sc.state, h.cell)));
  for (const s of sc.structures) {
    if (!s.built || s.hosted) continue;
    const x = s.cell % sc.state.grid.width * 100, z = Math.floor(s.cell / sc.state.grid.width) * 100;
    const box = (u: number, v: number, w: number, d: number, h: number, wall: string, windows: boolean, roof = '#a89f8c'): Mass => ({ windows, x: x + u, z: z + v, yaw: 0, w, d, from: 0, h, wall, roof });
    if (s.kind === 'power_station' || s.kind === 'gas_turbine') add(s.cell, box(-6, 4, 39, 22, 13, '#b66443', true, '#78918e'),
      ...[17, 25].map(u => box(u, -8, 4, 4, 34, '#b66443', false)));
    else if (s.facility === 'school') add(s.cell, ...schoolBlocks(s.size).map(([u, v, w, d, storeys]) => box(u, v, w, d, storeys * 3.5, '#c6bc9d', true)));
    else add(s.cell, box(0, 0, 44, 24, 12, '#c9bfa9', s.kind !== 'water_source' && s.facility !== 'park'));
  }
  return out;
}

/** A named building, by its larger parts only. */
export function landmarkMasses(l: LiveCity['landmarks'][number]): Mass[] {
  const c = Math.cos(l.yaw), s = Math.sin(l.yaw);
  return landmarkParts(l.kit).filter(p => p.form !== 'tree' && p.y + p.h / 2 > .5).sort((a, b) => b.w * b.h * b.d - a.w * a.h * a.d)
    .filter((p, i) => i < 10 && p.w * p.h * p.d > 60)
    .map(p => ({ x: l.centre[0] + c * p.x + s * p.z, z: l.centre[1] - s * p.x + c * p.z, yaw: -l.yaw - (p.yaw ?? 0), w: p.w, d: p.d,
      windows: l.stage === 'built' && p.form === 'box' && isGlass(p.color),
      from: Math.max(0, p.form === 'roof' ? p.y : p.y - p.h / 2), h: p.form === 'roof' ? p.h / 2 : p.h, wall: p.color, roof: p.color }));
}

/** Two long blocks that stand for all the buildings on a far square, with about their floor space and height. */
export function grouped(masses: readonly Mass[]): Mass[] {
  // A building site stays one from afar.
  return [...blocks(masses.filter(m => !m.pad && !m.frame)), ...blocks(masses.filter(m => m.frame))];
}

function blocks(solid: readonly Mass[]): readonly Mass[] {
  if (solid.length < 3) return solid;
  const middle = solid.reduce((n, m) => n + m.z, 0) / solid.length;
  return [solid.filter(m => m.z <= middle), solid.filter(m => m.z > middle)].flatMap((half): Mass[] => {
    if (!half.length) return [];
    const xs = half.map(m => m.x), area = half.reduce((n, m) => n + m.w * m.d, 0);
    const from = Math.min(...xs), to = Math.max(...xs), w = Math.max(18, (to - from) * .9 + 8);
    const big = half.reduce((a, b) => b.w * b.d * b.h > a.w * a.d * a.h ? b : a);
    return [{ x: (from + to) / 2, z: half.reduce((n, m) => n + m.z, 0) / half.length, yaw: 0, w, d: Math.min(40, area / w), from: 0,
      h: half.reduce((n, m) => n + m.w * m.d * (m.from + m.h), 0) / area, wall: big.wall, solidEnd: big.solidEnd, roof: big.roof, windows: !!big.windows, ...(big.frame ? { frame: true as const } : {}) }];
  });
}

/** The board's trees for squares beyond it, by square. */
export function crownsOf(sc: Scene, slice: Slice, city: LiveCity): Map<number, Crown[]> {
  const trees = new Trees({ band: 'far', includes: () => true }, city.plots, city.entrances), { grid } = sc.state;
  // The park and the compound draw their own at any distance.
  const places = civicPlaces(sc.state, slice, noise);
  const taken = new Set([...slice.startNetwork.routes.flatMap(r => r.cells), ...sc.roads, ...sc.building.map(b => b.cell), ...sc.state.cellWorks.filter(w => w.workDone > 0).map(w => w.cell),
    ...sc.structures.map(s => s.cell), ...places.park, ...places.civic, ...spareLand(sc, slice, city, noise).keys(), ...city.landmarks.flatMap(l => l.cells),
    ...city.houses.filter(h => h.market).map(h => h.cell), ...cellsOfRuns(sc.state.servicedLand, grid)]);
  trees.plant(slice, grid, new Set(city.cells), taken, [...city.plots, ...city.houses.filter(h => !h.market).map(h => ({ ...h, id: `site:${h.id}` }))]);
  const out = new Map<number, Crown[]>(city.cells.map(c => [c, []]));
  for (const { x, z, radius } of trees.standing) out.get(Math.round(z / 100) * grid.width + Math.round(x / 100))?.push({ x, z, radius });
  return out;
}

const _tint = new T.Color();
const flatRun = Math.hypot(eye[0], eye[2]), right: Pair = [eye[2] / flatRun, -eye[0] / flatRun];

/** One batch for everything that stands beyond the board. */
export class Standing {
  private positions: number[] = [];
  private normals: number[] = [];
  private colors: number[] = [];
  private glow: number[] = [];
  constructor(private lit: Glow = () => 0) {}
  get triangles() { return this.positions.length / 9; }

  private quad(glow: number, color: string, light: number, [nx, ny, nz]: readonly [number, number, number], ...p: readonly (readonly [number, number, number])[]) {
    _tint.set(color).multiplyScalar(light);
    for (const i of [0, 1, 2, 0, 2, 3]) {
      this.positions.push(...p[i]!);
      this.normals.push(nx, ny, nz);
      this.colors.push(_tint.r, _tint.g, _tint.b);
      this.glow.push(glow);
    }
  }

  box(m: Mass) {
    const c = Math.cos(m.yaw), s = Math.sin(m.yaw), a = m.w / 2, b = m.d / 2;
    const at = (u: number, v: number): Pair => [m.x + c * u - s * v, m.z + s * u + c * v];
    const corners = [at(-a, -b), at(a, -b), at(a, b), at(-a, b)], ground = corners.map(p => surface(...p));
    const level = (surface(m.x, m.z) + Math.max(...ground)) / 2, top = level + m.from + m.h;
    const low = m.from ? level + m.from : Math.min(...ground) - .3;
    const up = corners.map(([x, z]) => [x, top, z] as const);
    this.quad(0, m.roof, 1, [0, 1, 0], up[3]!, up[2]!, up[1]!, up[0]!);
    if (m.pad) return;
    const glow = m.windows && !m.frame ? this.lit(m.x, m.z) : 0;
    for (let i = 0; i < 4; i++) {
      const p = corners[i]!, q = corners[(i + 1) % 4]!, l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const nx = (q[1] - p[1]) / l, nz = -(q[0] - p[0]) / l;
      if (nx * eye[0] + nz * eye[2] <= 0) continue;
      const end = i % 2 ? m.solidEnd : undefined;
      this.quad(end ? 0 : glow, end ?? m.wall, 1, [nx, 0, nz], [q[0], low, q[1]], [p[0], low, p[1]], [p[0], top, p[1]], [q[0], top, q[1]]);
    }
  }

  /** A crown is one upright diamond turned to the camera, which never turns. */
  crown({ x, z, radius }: Crown) {
    const y = surface(x, z), r = radius * .95, light = .75 + .5 * noise(Math.round(z), Math.round(x)), [u, v] = right;
    const p = [[0, .4 * r], [r, 1.5 * r], [0, 2.7 * r], [-r, 1.5 * r]].map(([a, h]) => [x + u * a!, y + h!, z + v * a!] as const);
    this.quad(0, '#46652f', light, [0, 1, 0], ...p);
  }

  geometry() {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.positions, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(this.normals, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(this.colors, 3));
    g.setAttribute('aGlow', new T.Float32BufferAttribute(this.glow, 1));
    return g;
  }

  finish(into: T.Mesh) {
    into.geometry.dispose();
    into.geometry = this.geometry();
    into.visible = !!this.positions.length;
  }
}

/**
 * Buildings on each square from the nearest out: every one while they fit in `budget` triangles, then two blocks a
 * square, then none. Trees take what is left, again from the nearest out.
 */
export function stand(cells: readonly number[], masses: ReadonlyMap<number, readonly Mass[]>, crowns: ReadonlyMap<number, readonly Crown[]>, named: readonly Mass[], budget: number, lit?: Glow): Standing {
  const out = new Standing(lit), cost = (list: readonly Mass[]) => list.reduce((n, m) => n + (m.pad ? 2 : BOX), 0);
  let left = budget;
  for (const m of named) if (left >= BOX) { out.box(m); left -= BOX; }
  const built = cells.filter(c => masses.get(c)?.length), small = new Map(built.map(c => [c, grouped(masses.get(c)!)]));
  let far = built.reduce((n, c) => n + cost(small.get(c)!), 0), whole = true;
  for (const c of built) {
    const all = masses.get(c)!, few = small.get(c)!;
    far -= cost(few);
    whole &&= cost(all) + far <= left;
    const list = whole ? all : few;
    if (cost(list) > left) break;
    for (const m of list) out.box(m);
    left -= cost(list);
  }
  for (const c of cells) {
    const list = crowns.get(c) ?? [];
    if (list.length * CROWN > left) break;
    for (const t of list) out.crown(t);
    left -= list.length * CROWN;
  }
  return out;
}

// At most 5.625 MiB of packed attributes, even on a very dense board.
const PREVIEW_TRIANGLES = 8192 * BOX;

/** Buildings on the retained board that cityModel and houseModel culled.
 * Test against the LOD that built the retained model, never the moving camera.
 * The surrounding horizon already owns the halo. */
export function* previewBuildings(sc: Scene, city: LiveCity, lod: CampaignLod, lit: Glow): Generator<void, T.BufferGeometry> {
  const out = new Standing(lit);
  for (const site of city.landmarks) {
    if (site.kit.startsWith('luohu-') || lod.includes(site.centre, landmarkRadius(site))) continue;
    const masses = landmarkMasses(site);
    if (out.triangles + masses.length * BOX > PREVIEW_TRIANGLES) break;
    for (const mass of masses) out.box(mass);
  }
  // A school occupies a whole cell. Match its attachment so the wings do
  // not rotate when the detailed school replaces them.
  for (const s of sc.structures) {
    if (!s.built || s.hosted || s.facility !== 'school' || !city.cells.includes(s.cell)) continue;
    const width = sc.state.grid.width, x = s.cell % width * 100, z = Math.floor(s.cell / width) * 100;
    if (lod.includes([x, z], 100 / Math.SQRT2)) continue;
    const attach = sc.state.structures.find(q => q.cell === s.cell)?.attach;
    const dx = attach === undefined ? 0 : attach % width * 100 - x;
    const dz = attach === undefined ? 0 : Math.floor(attach / width) * 100 - z;
    const front = facing(x, z, Math.abs(dx) > Math.abs(dz) ? [Math.sign(dx), 0] : [0, Math.sign(dz) || 1]);
    const wings = schoolBlocks(s.size);
    if (out.triangles + wings.length * BOX > PREVIEW_TRIANGLES) break;
    for (const [u, v, w, d, floors] of wings) {
      const [cx, cz] = front.at(u, v), [sw, sd] = front.size(w, d);
      out.box({ x: cx, z: cz, w: sw, d: sd, h: floors * 3.5, yaw: 0, from: 0,
        wall: '#c6bc9d', roof: '#a89f8c', windows: true });
    }
  }
  const reserved = architectureReservations(sc, city);
  let visited = 0;
  for (const p of city.plots) {
    if (visited++ % 96 === 95) yield;
    if (lod.includes(p.centre, plotRadius(p))) continue;
    const masses = plotMasses(p, playableAreaOf(sc.state, p.cell), reserved);
    if (out.triangles + masses.length * BOX > PREVIEW_TRIANGLES) break;
    for (const mass of masses) out.box(mass);
  }
  for (const h of city.houses) {
    if (visited++ % 96 === 95) yield;
    if (lod.includes(h.centre, Math.hypot(h.width, h.depth) / 2)) continue;
    if (out.triangles + BOX > PREVIEW_TRIANGLES) break;
    out.box(houseMass(h, playableAreaOf(sc.state, h.cell)));
  }
  return out.geometry();
}
