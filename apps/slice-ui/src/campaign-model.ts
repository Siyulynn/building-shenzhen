import { SurfaceRole } from './campaign-surfaces.js';
import type { Entrance } from './entrances.js';
import * as T from 'three';
import { cellsOfRuns, landCoverAt, parkCells, isFormable, liveOrder, playableAreaOf, type GameState, type Slice, type WorksOrder } from '@sz/sim-core';
import { cellCentrePlan, cellFromIndex, planToWorld, SHENZHEN, type Pair } from '@sz/spatial';
import type { Scene, SliceMap } from './map.js';
import type { CityPresentation } from './campaign-presentation.js';
import { drawReview } from './scene.js';
import { powerView, USE_COLOR } from './views.js';
import type { LiveCity, LivePlot } from './live-city.js';
import { eye, behindRidge, LATTICE, surface } from './campaign-relief.js';
import { landmarkRadius, plotRadius, type CampaignLod } from './campaign-lod.js';
import { noise } from './campaign-ground.js';
import { transport } from './campaign-streets.js';
import { spareLand } from './spare-land.js';
import { civicPlaces, facing } from './civic-scenery.js';
import { corners, turn, type LandmarkSite } from './landmark-sites.js';
import { kit as landmarkParts } from '../../snapshot-3d/src/parts.js';
import { Trees } from './campaign-trees.js';
import { frontageLayout } from './campaign-aprons.js';
import { architectureReservations, hasIndustrialGables, mixedDoors, resolvePlotArchitecture, type ResolvedArchitecture } from './campaign-architecture.js';
import { hallCrown, type HallCrown } from './campaign-industrial-form.js';
import { marketFronts } from './campaign-market.js';
import { landmarkClearance } from './campaign-solids.js';
import { partGlow, powerGlow, type Shade } from './campaign-night.js';
import { AmbientBounds, collectOccluders, VectorAmbientIndex, type AmbientMode } from './campaign-ambient.js';
import type { Lamp } from './campaign-lamps.js';
import { InstanceWalls, WallBatch } from './campaign-walls.js';
import { courtStairs, eligibleCourt, luohuCap, pouredFloors, ROOF_TONES, rooftop, SITE } from './campaign-rooftops.js';
import { placeDirectory } from './places.js';
import { houseModel } from './campaign-houses.js';
import { fabricLayout } from './pilot/fabric.js';
import { fabricModel } from './pilot/fabric-three.js';
import { Kit, stacks, stationKit } from './pilot/station-kit.js';
import { landNow } from './land-now.js';
import { railModel, type RailScene } from './campaign-rail.js';

const size = SHENZHEN.cell_m;
const centre = (sc: Scene, cell: number) => planToWorld(cellCentrePlan(...cellFromIndex(cell, sc.state.grid)), size);
const ink = '#273f43', chalk = '#fff6d6';
const directions = [[1, 0], [0, 1], [-1, 0], [0, -1]] as const;

// Same R16 site plan, palette and construction stage, without fine trim or tile runs.
export const walls = ['#d5c3a2', '#b98970', '#c5b9a4', '#d8cbad', '#bca58a', '#c0baa6'];
export const tiles = ['#646968', '#775e55', '#556266', '#966450', '#706e61', '#738487'];
// One flat-shaded batch for pitched roofs and paired lights on all elevations.
// Single-sided quads avoid paying for six faces per window in the distance.
class Facades {
  positions: number[] = [];
  colors: number[] = [];
  indices: number[] = [];
  tint = new T.Color();

  finish(group: T.Group, material: T.Material, shadow = true) {
    if (!this.indices.length) return;
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.Float32BufferAttribute(this.positions, 3));
    geometry.setAttribute('color', new T.Float32BufferAttribute(this.colors, 3));
    geometry.setIndex(this.indices);
    geometry.computeVertexNormals();
    const mesh = new T.Mesh(geometry, material);
    mesh.castShadow = shadow;
    mesh.receiveShadow = true;
    group.add(mesh);
  }
}

// One floor level per building, a little above its middle, on a plinth where the slope falls away.
function footing(x: number, z: number, w: number, d: number, yaw: number) {
  const c = Math.cos(yaw), s = Math.sin(yaw), corners: number[] = [];
  for (const u of [-w / 2, w / 2]) for (const v of [-d / 2, d / 2]) corners.push(surface(x + c * u - s * v, z + s * u + c * v));
  const level = (surface(x, z) + Math.max(...corners)) / 2;
  return { level, drop: level - Math.min(...corners) };
}

function plinth(kit: Kit, x: number, z: number, w: number, d: number, yaw: number, least = .5) {
  const { level, drop } = footing(x, z, w, d, yaw);
  kit.sit(level);
  if (drop > least) kit.box('#928977', x, -drop / 2, z, w, drop, d, -yaw);
  return level;
}

/** Pieces smaller than this many pixels are left off the roof. */
const ROOF_PX = 3.5;
function roofPieces(kit: Kit, arch: ResolvedArchitecture, id: string, x: number, z: number, w: number, d: number, yaw: number,
  top: number, scale: number, marked: boolean, court = false) {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  const original = rooftop(id, arch.familyId, w, d, top, marked);
  const pieces = court ? courtStairs(original, w, d) : original;
  for (let i = 0; i < pieces.length; i++) {
    // Preserve the existing visibility threshold when widening a stair head.
    const before = original[i]!, r = pieces[i]!;
    if (Math.max(before.w, before.d) * scale < ROOF_PX) continue;
    const color = r.part === 'tank' || r.part === 'vent' ? ROOF_TONES[r.part]
      : r.part === 'stair' && r !== before ? arch.trim : arch.wall;
    kit.box(color, x + c * r.x - s * r.z, top + .3 + r.h / 2, z + s * r.x + c * r.z, r.w, r.h, r.d, -yaw);
  }
}

// Keep the same projection on the seated Kit across all live detail bands.
// The far shell merges the recess into the sheet, replacing its old single box.
function drawHallCrown(kit: Kit, p: LivePlot, crown: HallCrown, far: boolean) {
  const { runs, halfDepth, capThickness, recessHeight } = crown;
  const thickness = far ? capThickness + recessHeight : capThickness;
  const layout = fabricLayout(p.id), c = Math.cos(p.yaw), s = Math.sin(p.yaw);
  const v = p.depth * layout.z, top = p.height + crown.top;
  for (const [left, right] of runs) {
    const u = p.width * layout.x + (left + right) / 2;
    const x = p.centre[0] + c * u - s * v, z = p.centre[1] + s * u + c * v;
    // A 12 cm lip shades the unlit recess. Only the upper sheet receives rain.
    if (!far) kit.box('#434d4e', x, top - capThickness - recessHeight / 2, z, right - left - .24, recessHeight, 2 * halfDepth - .24, -p.yaw);
    kit.box('#818883', x, top - thickness / 2, z, right - left, thickness, 2 * halfDepth, -p.yaw, SurfaceRole.Roof);
  }
}

// Physical windows project 4.5 cm or more. Keep the bay finish behind them
// and the doors, using the non-shadow-casting opening batch.
function stairStrips(openings: Facades, p: LivePlot, arch: ResolvedArchitecture, level: number) {
  if (!arch.stairBay) return;
  const shape = fabricLayout(p.id), c = Math.cos(p.yaw), s = Math.sin(p.yaw);
  const w = p.width * shape.w, bays = Math.max(2, Math.round(w / arch.bayM));
  const tint = openings.tint.set(arch.wall).multiplyScalar(.60);
  for (let j = 0; j < bays; j += arch.stairBay) {
    const bx = p.width * shape.x + shape.side * w * ((j + .5) / bays - .5);
    for (const sign of [-1, 1]) {
      const base = openings.positions.length / 3;
      const z = p.depth * shape.z + sign * (p.depth * shape.d / 2 + .02);
      for (const i of [0, 1, 2, 3]) {
        const x = bx + sign * (i === 0 || i === 3 ? -.37 : .37) * w / bays;
        openings.positions.push(p.centre[0] + c * x - s * z, level + (i < 2 ? .49 : p.height - .2), p.centre[1] + s * x + c * z);
        openings.colors.push(tint.r, tint.g, tint.b);
      }
      openings.indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
    }
  }
}

function silhouette(kit: Kit, faces: Facades, openings: Facades, wallBatch: WallBatch | undefined, p: LivePlot,
  arch: ResolvedArchitecture, level: number, far: boolean, scale: number, hasDoor: boolean, marked: boolean, glow: number,
  useVectorAo: boolean, crowned: boolean, court: boolean, baysEnabled: boolean) {
  const layout = fabricLayout(p.id), c = Math.cos(p.yaw), s = Math.sin(p.yaw);
  const u = p.width * layout.x, v = p.depth * layout.z;
  const x = p.centre[0] + c * u - s * v, z = p.centre[1] + s * u + c * v;
  const w = p.width * layout.w, d = p.depth * layout.d, h = p.height;
  if (p.stage === 'yard' || p.stage === 'frame') {
    // Graded ground, then the ground slab, then the floors poured so far on their columns.
    kit.cap(SITE.earth, p.centre[0], .1, p.centre[1], p.width * .96, p.depth * .96, -p.yaw);
    kit.box(SITE.slab, x, .2, z, w * (p.stage === 'yard' ? .84 : 1), .3, d * (p.stage === 'yard' ? .84 : 1), -p.yaw);
    if (p.stage === 'yard') return;
    const floors = pouredFloors(h), up = floors[floors.length - 1]!;
    const shown = far ? floors.filter((_, i) => i === floors.length - 1 || i === Math.floor((floors.length - 1) / 2)) : floors;
    for (const y of shown) kit.box(SITE.slab, x, y, z, w, .4, d, -p.yaw);
    for (const a of far ? [-.46, .46] : [-.46, 0, .46]) for (const b of [-.44, .44]) {
      kit.box(SITE.column, x + c * a * w - s * b * d, up / 2, z + s * a * w + c * b * d, .6, up, .6, -p.yaw);
    }
    return;
  }
  const shaded = !!wallBatch;
  if (wallBatch) {
    wallBatch.box(x, level, z, w, h, d, p.yaw, {
      wall: arch.wall, glazing: arch.glazing, trim: arch.trim,
      bayM: arch.bayM, floorM: arch.floorM,
      winWidthRatio: arch.winWidthRatio, winHeightRatio: arch.winHeightRatio,
      bandMode: arch.bandMode, podiumBandM: arch.podiumBandM,
      stairBay: arch.stairBay, stairSide: baysEnabled ? layout.side : undefined, seed: arch.seed,
      solidEnds: hasIndustrialGables(arch, p),
      glow,
    }, useVectorAo ? `p:${p.id}` : undefined);
  } else {
    kit.wall(arch.wall, x, h / 2, z, w, h, d, -p.yaw);
  }
  const terrace = p.roof === 'terrace', tile = arch.roof;
  function face(target: Facades, color: string, ...xyz: number[]) {
    const base = target.positions.length / 3, tint = target.tint.set(color);
    for (let i = 0; i < xyz.length; i += 3) {
      const a = xyz[i]!, b = xyz[i + 2]!;
      target.positions.push(x + c * a - s * b, level + xyz[i + 1]!, z + s * a + c * b);
      target.colors.push(tint.r, tint.g, tint.b);
    }
    target.indices.push(base, base + 1, base + 2);
    if (xyz.length === 12) target.indices.push(base, base + 2, base + 3);
  }
  if (terrace) {
    if (far) kit.cap(tile, x, h + .04, z, w + .6, d + .6, -p.yaw, SurfaceRole.Roof);
    else {
      kit.box(tile, x, h + .2, z, w + .6, .5, d + .6, -p.yaw, SurfaceRole.Roof);
      if (arch.parapetBreak) kit.box(arch.trim, x, h + .52, z, w + .78, .22, d + .78, -p.yaw, SurfaceRole.Roof);
    }
    roofPieces(kit, arch, p.id, x, z, w, d, p.yaw, h, scale, marked, court);
  } else {
    const a = w / 2 + .36, b = d / 2 + .35, lean = p.roof === 'lean';
    const ridge = lean ? -b : 0;
    const top = h + (lean ? Math.min(1.6, d * .17) : Math.min(2.6, d * (p.roof === 'monitor' ? .12 : .23)));
    face(faces, tile, -a, top, ridge, -a, h, b, a, h, b, a, top, ridge);
    if (lean) face(faces, tile, a, h, -b, -a, h, -b, -a, top, -b, a, top, -b);
    else face(faces, tile, a, top, 0, a, h, -b, -a, h, -b, -a, top, 0);
    for (const sign of [-1, 1]) {
      const end = sign * w / 2;
      face(faces, arch.wall, end, h, sign * b, end, h, -sign * b, end, top, ridge);
    }
    if (p.roof === 'monitor' && !crowned) kit.box(arch.glazing, x, top + .35, z, w * .82, 1.2, 1.5, -p.yaw);
  }
  if (!shaded) {
    const frontSign = -s * eye[0] + c * eye[2] > 0 ? 1 : -1;
    const sideSign = c * eye[0] + s * eye[2] > 0 ? 1 : -1;
    const front = frontSign * (d / 2 + .09), side = sideSign * (w / 2 + .09);
    if (!far) {
      const floors = Math.max(1, Math.round(h / arch.floorM));
      for (let i = 0; i < floors; i++) {
        const y = (i + .55) * h / floors;
        for (const bay of [-.22, .22]) {
          const l = w * bay - frontSign * .96, r = w * bay + frontSign * .96;
          const m = d * bay + sideSign * .89, n = d * bay - sideSign * .89;
          face(openings, arch.glazing, l, y - .57, front, r, y - .57, front, r, y + .57, front, l, y + .57, front);
          face(openings, arch.glazing, side, y - .53, m, side, y - .53, n, side, y + .53, n, side, y + .53, m);
        }
      }
    } else if (h * scale >= 6) {
      // At default zoom (1.24 px/m), keep inexpensive horizontal storefront/window bands on
      // readable façades while preserving far-zoom savings on tiny distant buildings.
      if (w * scale >= 12) {
        const l = -frontSign * w * .38, r = frontSign * w * .38;
        const bands = h >= 8 && h * scale >= 11 ? [h * .28, h * .68] : [h * .52];
        for (const y of bands) {
          face(openings, arch.glazing, l, y - .58, front, r, y - .58, front, r, y + .58, front, l, y + .58, front);
        }
      }
      if (d * scale >= 11) {
        const m = sideSign * d * .35, n = -sideSign * d * .35, y = h * .55;
        face(openings, arch.glazing, side, y - .55, m, side, y - .55, n, side, y + .55, n, side, y + .55, m);
      }
    }
  }
  if (!hasDoor && ((layout.key & 6) === 2 || p.roof === 'lean' || p.roof === 'monitor')) {
    const front = d / 2;
    face(faces, arch.accent, -w * .42, 2.6, front, -w * .42, 2.2, front + 1.6,
      w * .42, 2.2, front + 1.6, w * .42, 2.6, front);
  }
  if (p.stage === 'extended') {
    const a = p.width * (layout.court - layout.x), b = d / 2 - p.depth * layout.annex / 2 + .46;
    const rise = Math.min(3.6, h * .68);
    kit.wall('#b49579', x + c * a - s * b, rise / 2, z + s * a + c * b, p.width * .205, rise, p.depth * layout.annex, -p.yaw);
    if (far) kit.cap('#77807b', x + c * a - s * b, rise + .04, z + s * a + c * b, p.width * .25, p.depth * layout.annex + .44, -p.yaw);
    else kit.box('#77807b', x + c * a - s * b, rise + .24, z + s * a + c * b, p.width * .25, .48, p.depth * layout.annex + .44, -p.yaw);
  }
}

// Reuse the façade batches and the shell's plinth height. The detailed kit
// already includes awnings on shops and workshops, and a centred door elsewhere.
function streetDoor(kit: Kit, faces: Facades, openings: Facades, p: LivePlot, arch: ResolvedArchitecture,
  level: number, detailed: boolean, nearBand: boolean) {
  const loading = p.builtUse === 'industrial' && !arch.retrofitShopfront;
  const shop = p.builtUse === 'commercial' || arch.retrofitShopfront;
  const shape = p.form ? undefined : fabricLayout(p.id);
  const w = p.width * (shape?.w ?? 1), c = Math.cos(p.yaw), s = Math.sin(p.yaw);
  const front = p.depth * (shape ? shape.z + shape.d / 2 : .5);
  const axis = p.width * (shape?.x ?? 0);
  const half = detailed ? 1 : Math.min(w * .35, loading ? 3.4 : shop ? 3 : 1.1);
  const height = detailed ? 2.4 : Math.min(p.height - .4, loading ? 3.8 : shop ? 2.8 : 2.4);

  // Part 3: bounded commercial entrance steps inside the cleared apron when footing stands above grade.
  if (shop && nearBand) {
    const dx = p.centre[0] + c * axis - s * (front + .6), dz = p.centre[1] + s * axis + c * (front + .6);
    const rise = Math.min(1.6, Math.max(p.form ? .34 : 0, level - surface(dx, dz)));
    if (rise > .24) {
      const treads = rise > .75 ? 3 : rise > .42 ? 2 : 1;
      const span = Math.min(w * .45, Math.max(2.6, half * 1.4));
      kit.sit(level);
      for (let i = 0; i < treads; i++) {
        const stepH = rise * (1 - i / treads), depth = .52;
        const off = front + .26 + i * depth;
        kit.box('#c7beab', p.centre[0] + c * axis - s * off, -rise + stepH / 2, p.centre[1] + s * axis + c * off,
          span + i * .3, stepH, depth, -p.yaw);
      }
    }
  }
  if (detailed && (loading || shop)) return;

  function panel(batch: Facades, color: string, span: number, y0: number, z0: number, y1: number, z1: number) {
    const base = batch.positions.length / 3, tint = batch.tint.set(color);
    for (const i of [0, 1, 2, 3]) {
      const x = axis + (i === 0 || i === 3 ? -span : span), z = front + (i < 2 ? z0 : z1);
      batch.positions.push(p.centre[0] + c * x - s * z, level + (i < 2 ? y0 : y1), p.centre[1] + s * x + c * z);
      batch.colors.push(tint.r, tint.g, tint.b);
    }
    batch.indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
  if (!detailed) {
    panel(openings, '#303c3b', half, 0, .16, height, .16);
    if (loading) panel(openings, '#85918e', half * .96, height * .38, .2, height, .2);
  }
  // Start at the outside lip and wind back to the wall so the top faces up.
  const color = shop ? arch.accent : loading ? '#586969' : arch.trim;
  panel(faces, color, half + .26, height - .25, shop ? 1.8 : 1.2, height, 0);
}

export const glass = ['#7c97a1', '#8ea5a7', '#6e8893', '#a3b0ae', '#87959f', '#78908c'];
export const paint = ['#d8cdb8', '#c9b8a2', '#cfd0c6', '#dccfb4', '#bfb9ad', '#d2c1ab'];
export const tiled = ['#e3dccd', '#d9c9c0', '#cfd6d2', '#e6d9bf', '#c9bdb0', '#dcd3c9'];
/** A dense cell's building: a block, or a podium and its tower. The fixed camera sees two faces of each. */
function tall(kit: Kit, faces: Facades, wallBatch: WallBatch | undefined, p: LivePlot, arch: ResolvedArchitecture, level: number, scale: number, marked: boolean, glow: number,
  useVectorAo: boolean, cap: ReturnType<typeof luohuCap>) {
  const c = Math.cos(p.yaw), s = Math.sin(p.yaw), [x, z] = p.centre;
  const shaft = (w: number, d: number, from: number, to: number, wall: string, ink: string, strips: number,
    upright: boolean, podiumBandM: number, stairBay: number, bandMode: ResolvedArchitecture['bandMode'], parapet: boolean) => {
    if (wallBatch) {
      wallBatch.box(x, level + from, z, w, to - from, d, p.yaw, {
        wall, glazing: ink, trim: arch.trim,
        bayM: arch.bayM, floorM: arch.floorM,
        winWidthRatio: arch.winWidthRatio, winHeightRatio: arch.winHeightRatio,
        bandMode, podiumBandM, stairBay, seed: arch.seed, glow,
      }, from === 0 && useVectorAo ? `p:${p.id}` : undefined);
    } else {
      kit.box(wall, x, (from + to) / 2, z, w, to - from, d, -p.yaw);
    }
    if (cap) {
      for (const part of cap) kit.box(part.color, x, to + part.y, z, part.w, part.h, part.d, -p.yaw, SurfaceRole.Roof);
    } else kit.box(arch.roof, x, to + (parapet ? .38 : .3), z, w + (parapet ? 1.15 : .8), parapet ? .88 : .7, d + (parapet ? 1.15 : .8), -p.yaw, SurfaceRole.Roof);
    if (wallBatch) return;
    const tint = faces.tint.set(ink);
    // Along each face: its outward normal, its half length and its distance from the middle.
    for (const [nx, nz, half, out] of [[0, 1, w / 2, d / 2], [0, -1, w / 2, d / 2], [1, 0, d / 2, w / 2], [-1, 0, d / 2, w / 2]] as const) {
      const ax = c * nx - s * nz, az = s * nx + c * nz;             // the normal in the world
      if (ax * eye[0] + az * eye[2] <= 0) continue;
      const at = (t: number, y: number) => faces.positions.push(x + ax * (out + .12) + az * t, level + y, z + az * (out + .12) - ax * t);
      for (let i = 0; i < strips; i++) {
        const base = faces.positions.length / 3;
        const low = from + 1.4, high = to - 1.4, a = upright ? half * (2 * (i + .2) / strips - 1) : half * .92 * -1, b = upright ? half * (2 * (i + .8) / strips - 1) : half * .92;
        const y0 = upright ? low : low + (high - low) * (i + .25) / strips, y1 = upright ? high : low + (high - low) * (i + .75) / strips;
        at(a, y0); at(b, y0); at(b, y1); at(a, y1);
        for (let k = 0; k < 4; k++) faces.colors.push(tint.r, tint.g, tint.b);
        faces.indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
      }
    }
  };
  if (p.form === 'rental') {
    // A rebuilt village house: pale tile, a window band on each floor, a stair head and a water tank on the roof.
    shaft(p.width, p.depth, 0, p.height, arch.wall, arch.glazing, Math.round(p.height / 3), false, 0, 0, arch.bandMode, arch.parapetBreak);
    const side = p.palette % 2 ? 1 : -1, u = side * p.width * .24;
    kit.box(arch.trim, x + c * u, p.height + 1.6, z + s * u, p.width * .36, 2.4, p.depth * .4, -p.yaw);
    kit.box(arch.accent, x - c * u, p.height + 1.2, z - s * u, 2.2, 1.6, 2.2, -p.yaw);
    return;
  }
  const office = p.palette % 2 === 0, storeys = (h: number, most: number) => Math.min(most, Math.max(2, Math.round(h / arch.floorM)));
  shaft(p.width, p.depth, 0, p.height, arch.podiumWall, arch.glazing, storeys(p.height, 10), false,
    arch.podiumBandM, arch.stairBay, arch.bandMode, arch.parapetBreak);
  if (!p.tower) { roofPieces(kit, arch, p.id, x, z, p.width, p.depth, p.yaw, p.height, scale, marked); return; }
  const { width, depth, height } = p.tower;
  shaft(width, depth, p.height, height, office ? arch.towerWall : arch.wall, arch.towerGlazing,
    office ? 6 : storeys(height - p.height, 14), office, 0, arch.stairBay, office ? 'curtain' : arch.bandMode, false);
  if (height > 90) kit.box('#8c9494', x, height + 2.4, z, width * .5, 4, depth * .5, -p.yaw);
  else roofPieces(kit, arch, p.id, x, z, width, depth, p.yaw, height, scale, false);
}

// Borrow the Economy drawer's area-level delivery signal, not individual connections.
// One warm pair of side windows fits the same bays on the detailed and coarse shells.
function windowLight(sc: Scene, slice: Slice, plots: LivePlot[], kit: Kit) {
  if (!plots.length) return;
  const areas = new Set(powerView(sc.state, slice).areas.filter(a => a.delivered > 0 && a.share > 0).map(a => a.id));
  if (!areas.size) return;
  for (const p of plots) {
    if (p.form || (p.stage !== 'settled' && p.stage !== 'extended')) continue;
    const area = playableAreaOf(sc.state, p.cell);
    if (area === undefined || !areas.has(area)) continue;
    const layout = fabricLayout(p.id);
    if (noise(layout.key, sc.state.date) > .22) continue;
    const u = p.width * layout.x, v = p.depth * (layout.z + layout.d * .23);
    const c = Math.cos(p.yaw), s = Math.sin(p.yaw);
    const floors = Math.max(1, Math.round(p.height / 3.3));
    kit.sit(footing(...p.centre, p.width, p.depth, p.yaw).level);
    kit.box('#ffd583', p.centre[0] + c * u - s * v, p.height * (1 - .45 / floors),
      p.centre[1] + s * u + c * v, p.width * layout.w + .26, .9, 1.45, -p.yaw);
  }
}

// The park's orchard and the municipal compound (city-building.md, "Public places").
function publicPlaces(sc: Scene, slice: Slice, lod: CampaignLod, kit: Kit, trees: Trees, occupied: Set<number>, walls: Shade[]) {
  const places = civicPlaces(sc.state, slice, noise);
  for (const cells of [places.park, places.civic]) for (const cell of cells) occupied.add(cell);
  places.trees.forEach((t, i) => {
    if (lod.band === 'far' && i % 2) return;
    trees.add(t.x, t.z, t.radius, false, t.lychee ? 'lychee' : undefined);
  });
  for (const b of places.boxes) {
    if (!lod.includes([b.x, b.z], Math.hypot(b.w, b.d) / 2 + b.to)) continue;
    if (b.from === 0 && b.to >= 1.5 && b.part !== 'hedge') walls.push({ centre: [b.x, b.z], yaw: 0, width: b.w, depth: b.d });
    const long = b.w >= b.d, h = b.to - b.from;
    const small = b.part === 'wall' || b.part === 'hedge' || b.part === 'post' || b.part === 'canopy';
    if (small) kit.sit(null); else plinth(kit, b.x, b.z, b.w, b.d, 0);
    const wall = { office: '#e6e0d2', wing: '#ded6c4', dorm: '#c9bda8', canopy: '#eee9dd', post: '#d8d2c4', wall: '#ddd5c3', hedge: '#5f7f45' }[b.part];
    kit.box(wall, b.x, b.from + h / 2, b.z, b.w, h, b.d);
    if (small) continue;
    kit.box('#b3aa97', b.x, b.to + .35, b.z, b.w + .9, .7, b.d + .9);
    const floors = Math.round(h / 3.3);
    for (let i = 0; i < floors; i++) {
      const y = (i + .56) * h / floors;
      // One unbroken band on the office. The dormitories show walls between their windows.
      if (b.part !== 'dorm') kit.box('#4d6468', b.x, y, b.z, long ? b.w - 3 : b.w + .3, 1.5, long ? b.d + .3 : b.d - 3);
      else for (let k = 0; k < 5; k++) {
        const t = ((k + .5) / 5 - .5) * Math.max(b.w, b.d);
        kit.box('#5a6a68', b.x + (long ? t : 0), y, b.z + (long ? 0 : t), long ? 6 : b.w + .3, 1.3, long ? b.d + .3 : 6);
      }
    }
  }
  kit.sit(null);
}

// Trees and small things on spare land (city-building.md, "Spare land"). The ground texture carries the rest.
function spareGround(sc: Scene, slice: Slice, city: LiveCity, lod: CampaignLod, kit: Kit, trees: Trees, occupied: Set<number>) {
  const far = lod.band === 'far';
  for (const [cell, use] of spareLand(sc, slice, city, noise)) {
    occupied.add(cell);
    const [x, z] = centre(sc, cell), r = (k: number) => noise(cell, 330 + k);
    if (!lod.includes([x, z], 71)) continue;
    const count = { garden: 13, court: 9, nursery: 0, yard: 2, green: 8 }[use];
    for (let i = 0; i < count; i += far && use === 'green' ? 2 : 1) {
      // Gardens and courts are planted round the edge, open grass anywhere.
      const a = (i + r(i) * .8) / count * Math.PI * 2, d = use === 'green' ? 12 + 30 * r(i + 20) : 33 + 9 * r(i + 20);
      trees.add(x + Math.cos(a) * d, z + Math.sin(a) * d, 2.8 + 2.4 * r(i + 40), false, use === 'garden' && r(i + 60) < .25 ? 'flower' : undefined);
    }
    if (use === 'nursery') for (let i = 0; i < 24; i += far ? 3 : 1) {
      trees.add(x - 36 + i % 6 * 14.4 + 2 * r(i), z - 32 + Math.floor(i / 6) * 16, 1.3 + .8 * r(i + 40));
    }
    if (use === 'garden' && r(1) < .6) {
      // A small pavilion inside the ring path.
      kit.drum('#cfc3a8', x, .2, z, 4.6, .4);
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) kit.box('#8c3b2c', x + a * 2.6, 1.9, z + b * 2.6, .4, 3.2, .4);
      kit.drum('#5f6d62', x, 4.4, z, 5, 1.8, .28);
    } else if (use === 'court' && !far) {
      for (const side of [-1, 1]) for (const end of [-1, 1]) {
        kit.box('#6b6f6c', x + side * 18, 1.9, z + end * 13.4, .3, 3.8, .3);
        kit.box('#efe4cd', x + side * 18, 3.6, z + end * 13, 1.9, 1.2, .2);
      }
    } else if (use === 'nursery') {
      kit.box('#b9a27c', x + 40, 1.5, z + 41, 9, 3, 6);
      kit.box('#7d6a57', x + 40, 3.2, z + 41, 10, .5, 7);
    } else if (use === 'yard') {
      for (let i = 0; i < 5; i++) {
        const u = x - 30 + 60 * r(i), v = z - 30 + 60 * r(i + 20);
        if (i % 2) kit.box(i === 1 ? '#a5583f' : '#a08a6a', u, 1.1, v, 7, 2.2, 3.4, r(i + 9) * 3);
        else kit.drum(i ? '#c7b48c' : '#a49a88', u, 1.5, v, 5 + 2 * r(i + 3), 3, .28);
      }
      kit.box('#8f9a94', x + 28, 1.6, z - 34, 14, 3.2, 6);
      kit.box('#5e7f8c', x + 28, 3.4, z - 34, 15, .4, 7);
    }
  }
}

/**
 * A clinic or police station on the ground floor of a block that already stands (needs-and-mood.md §7): a white front with a red or blue line, a
 * hanging sign on the side of its road, and a mark on the roof: the cross of every health building, or a blue board.
 */
function clinicSigns(kit: Kit, sc: Scene, plots: readonly LivePlot[], levels: ReadonlyMap<LivePlot, number>) {
  for (const s of sc.structures) {
    if (!s.hosted || !s.built) continue;
    const road = centre(sc, sc.state.structures.find(q => q.cell === s.cell)!.attach);
    const police = s.facility === 'police_station', line = police ? '#2c4f8c' : '#b8332a';
    const away = (p: LivePlot) => Math.hypot(p.centre[0] - road[0], p.centre[1] - road[1]);
    const host = plots.filter(p => p.cell === s.cell && p.stage !== 'yard' && p.stage !== 'frame').sort((a, b) => away(a) - away(b))[0];
    if (!host) continue;
    const c = Math.cos(host.yaw), n = Math.sin(host.yaw), shape = host.form ? undefined : fabricLayout(host.id);
    const u = host.width * (shape?.x ?? 0), v = host.depth * (shape?.z ?? 0), w = host.width * (shape?.w ?? 1), d = host.depth * (shape?.d ?? 1);
    const x = host.centre[0] + c * u - n * v, z = host.centre[1] + n * u + c * v;
    // the wall that looks most towards the road: its normal in the plot's own axes, its half length and its distance out
    const [nx, nz, half, out] = ([[0, 1, w / 2, d / 2], [0, -1, w / 2, d / 2], [1, 0, d / 2, w / 2], [-1, 0, d / 2, w / 2]] as const)
      .map(f => ({ f, dot: (c * f[0] - n * f[1]) * (road[0] - x) + (n * f[0] + c * f[1]) * (road[1] - z) })).sort((a, b) => b.dot - a.dot)[0]!.f;
    kit.sit(levels.get(host)!);
    /** A box `t` along the wall and `o` out from it. */
    const box = (color: string, t: number, y: number, o: number, long: number, high: number, deep: number) => {
      const a = nx * (out + o) - nz * t, b = nz * (out + o) + nx * t;
      kit.box(color, x + c * a - n * b, y, z + n * a + c * b, nx ? deep : long, high, nx ? long : deep, -host.yaw);
    };
    const front = Math.min(half * 1.7, 16);
    box('#f2efe6', 0, 1.7, .25, front, 3.2, .5);
    box('#5d706f', 0, 1.3, .55, front * .7, 1.9, .2);
    box(line, 0, 3.6, .5, front + .6, .7, 1);
    const side = front / 2 - .6;
    box('#f2efe6', side, 6.4, 1.7, .7, 4.4, 3.4);
    if (police) box(line, side, 6.4, 1.7, .9, 3, 2.2);
    else {
      box(line, side, 6.4, 1.7, .9, 2.8, .9);
      box(line, side, 6.4, 1.7, .9, .9, 2.6);
    }
    if (host.form === 'podium' || host.tower) continue;
    // a clinic's cross or a station's board on the roof, seen from every side
    if (police) {
      kit.box('#f2efe6', x, host.height + 1, z, 7.4, .7, 6, -host.yaw);
      kit.box(line, x, host.height + 1.2, z, 6, .7, 4.6, -host.yaw);
    } else for (const [long, wide] of [[7, 2.2], [2.2, 7]] as const) kit.box(line, x, host.height + 1, z, long, .7, wide, -host.yaw);
  }
}

/** Metres of the plain block that stands for each other facility. */
const FACILITY_HEIGHT: Readonly<Record<string, number>> = { clinic: 8, hospital: 26, library: 14, cultural_centre: 20, police_station: 11 };
/** A school's blocks at each size: middle, length, depth, storeys. Enlarged once it gains a wing across the yard; twice, more floors. */
export const schoolBlocks = (size = 1): readonly (readonly [number, number, number, number, number])[] => [
  [-4, -26, 62, 11, size > 2 ? 5 : 4], [32, 2, 11, 36, size > 2 ? 5 : 3], ...(size > 1 ? [[-36, 2, 8, 36, size > 2 ? 5 : 3] as const] : [])];
/** A generic school. It rises with the works and faces the road it is attached to. */
function school(kit: Kit, walls: Shade[], x: number, z: number, front: Pair, progress: number, grown = 1) {
  const { at, size } = facing(x, z, front);
  const box = (color: string, u: number, y: number, v: number, w: number, h: number, d: number) => {
    const [bx, bz] = at(u, v), [bw, bd] = size(w, d);
    kit.box(color, bx, y, bz, bw, h, bd);
  };
  // The yard is level with the highest corner, so the slope never breaks through it.
  const { level, drop } = footing(x, z, 82, 74, 0), rise = Math.max(0, level - surface(x, z));
  kit.sit(level + rise);
  kit.box('#928977', x, -(drop + rise) / 2, z, 82, drop + rise, 74);
  box('#c2ac84', 0, .25, 0, 82, .5, 74);
  // Open corridors face the yard.
  for (const [u, v, w, d, storeys] of schoolBlocks(grown)) {
    const h = Math.max(1, storeys * 3.5 * progress), floors = Math.max(1, Math.round(h / 3.5)), side = w < d, yard = u < 0 ? 1 : -1;
    const [width, depth] = size(w, d);
    if (h > 1.5) walls.push({ centre: at(u, v), yaw: 0, width, depth });
    box('#e2d3ae', u, h / 2, v, w, h, d);
    if (progress < 1) continue;
    box('#a89f8c', u, h + .3, v, w + 1, .6, d + 1);
    for (let i = 0; i < floors; i++) {
      const y = i * 3.5;
      if (side) { box('#56635f', u + yard * w / 2, y + 2, v, .5, 1.9, d - 3); box('#f0e6cc', u + yard * (w / 2 + .5), y + .7, v, .6, 1.1, d); }
      else { box('#56635f', u, y + 2, v + d / 2, w - 3, 1.9, .5); box('#f0e6cc', u, y + .7, v + d / 2 + .5, w, 1.1, .6); }
      box('#5d706f', u, y + 2, side ? v : v - d / 2, side ? w + .3 : w - 6, 1.4, side ? d - 6 : .4);
    }
  }
  if (progress < 1) return;
  box('#b5775a', -14, .56, 8, 34, .14, 20);
  for (const u of [-31, -14, 3]) box('#efe4cd', u, .66, 8, .5, .08, 20);
  for (const v of [-2, 18]) box('#efe4cd', -14, .66, v, 34, .08, .5);
  for (const u of [-30, 2]) { box('#6b6f6c', u, 2.2, 8, .4, 3.6, .4); box('#efe4cd', u, 3.7, 8, .3, 1.5, 2.4); }
  box('#c9ccc8', 14, 6, -14, .35, 12, .35);
  box('#b8332a', 15.4, 11, -14, 2.6, 1.7, .15);
  for (const [u, w] of [[-24, 34], [24, 34]] as const) box('#d9cba9', u, 1.2, 36.4, w, 1.6, .6);
  for (const u of [-6.4, 6.4]) box('#cdbb94', u, 2, 36.4, 1.6, 3.2, 1.6);
}

/** An archway where the village street leaves the road, and a banyan and stalls on the forecourt (city-building.md, "Village entrances"). */
function entrance(kit: Kit, trees: Trees, e: Entrance, city: LiveCity) {
  const [ax, az] = e.along, yaw = Math.atan2(-ax, -az), boxes = [...city.plots, ...city.houses];
  const at = ([x, z]: Pair, ahead: number, side: number): Pair => [x + ax * ahead - az * side, z + az * ahead + ax * side];
  const free = ([x, z]: Pair, room: number) => boxes.every(b => {
    const dx = x - b.centre[0], dz = z - b.centre[1], c = Math.cos(b.yaw), s = Math.sin(b.yaw);
    return Math.abs(c * dx + s * dz) > b.width / 2 + room || Math.abs(c * dz - s * dx) > b.depth / 2 + room;
  });
  if (e.gate) {
    const [a, b] = e.path as [Pair, Pair], here = at(a, Math.min(10, Math.hypot(b[0] - a[0], b[1] - a[1]) / 2), 0);
    for (const side of [-7.6, -4.2, 4.2, 7.6]) {
      const [x, z] = at(here, 0, side), tall = Math.abs(side) < 5 ? 9 : 6.6;
      kit.box('#cfc6b2', x, tall / 2, z, 1, tall, 1, yaw);
      kit.box('#a79d88', x, .6, z, 1.7, 1.2, 2.2, yaw);
    }
    kit.box('#b3392c', here[0], 7.4, here[1], 8.4, 1.5, .7, yaw);
    // Three roofs, the middle one highest.
    for (const [side, w, y] of [[0, 11, 9.4], [-6.4, 5, 7], [6.4, 5, 7]] as const) {
      const [x, z] = at(here, 0, side);
      kit.box('#3f6b52', x, y, z, w, .6, 3.4, yaw);
      kit.box('#4d7d61', x, y + .6, z, w * .82, .7, 1.8, yaw);
      kit.box('#c9a24a', x, y + 1.1, z, w * .74, .3, .5, yaw);
    }
  }
  const shade = [-12, 12].map(side => at(e.centre, -2, side)).find(p => free(p, 4));
  if (shade) trees.add(...shade, 5.6, false, 'banyan');
  for (const [i, side] of [-8.5, 8.5].entries()) {
    const p = at(e.centre, 2, side);
    if (!free(p, 2.4) || (shade && Math.hypot(p[0] - shade[0], p[1] - shade[1]) < 5)) continue;
    kit.box('#7a5a3c', p[0], .9, p[1], 2, .9, 3.4, yaw);
    kit.box(i ? '#c4553f' : '#4a7d8c', p[0], 2.7, p[1], 3, .2, 4.2, yaw);
  }
}

/** Named buildings (docs/design/landmarks.md). They join the ordinary batch, so they add no draw of their own. */
function landmarks(kit: Kit, sites: LandmarkSite[], lod: CampaignLod) {
  for (const l of sites) {
    // The railway batch seats the truss and its rails on the same grade as the trains.
    if (l.kit === 'luohu-rail-bridge') continue;
    const [x, z] = l.centre;
    if (!lod.includes(l.centre, landmarkRadius(l))) continue;
    if (l.size) {
      const turned = Math.abs(Math.sin(l.yaw)) > .5;
      plinth(kit, x, z, turned ? l.size.depth : l.size.width, turned ? l.size.width : l.size.depth, 0);
    } else kit.sit(surface(x, z));
    const plain = lod.band === 'far' && /^(watchtower|shenzhen-theatre)/.test(l.kit);
    for (const p of landmarkParts(plain ? `${l.kit}-overview` : l.kit)) kit.piece(p, x, z, l.yaw);
  }
  kit.sit(null);
}

/** The new station stands or rises only where the city earned it. Until then the old house stays. */
const stationNow = (city: LiveCity) => {
  const kind = city.landmarks.find(l => l.id === 'station-1991')?.kit;
  return kind === undefined ? 'old' : kind.includes('-works') ? 'works' : 'open';
};

/** Initial loads and direct jumps consume the same sequence in one pass. */
export function cityModel(...args: Parameters<typeof cityModelSteps>) {
  const steps = cityModelSteps(...args);
  let step = steps.next();
  while (!step.done) step = steps.next();
  return step.value;
}

/** Keep the whole group private until return. Yield between CPU batches so an
 * interrupted pan can drop the draft before any of it reaches the renderer. */
export function* cityModelSteps(sc: Scene, slice: Slice, city: LiveCity, lod: CampaignLod, rail: RailScene, useWallShader = true, ambientMode: AmbientMode = 'none', ambientFocus?: Pair, emitSurfaceRoles = false, preparedLayout?: ReturnType<typeof frontageLayout>): Generator<void, T.Group> {
  const model = new T.Group(), kit = new Kit(surface, emitSurfaceRoles), lit = powerGlow(sc.state, slice), lamps: Lamp[] = [];
  model.userData.lamps = lamps;                         // the evening view lights the ground under these
  const cells = new Set(city.cells.filter(cell => lod.includes(centre(sc, cell), size / Math.SQRT2)));
  const layout = preparedLayout ?? frontageLayout(sc, slice, city), market = marketFronts(sc, slice, city);
  yield;
  const clearance = landmarkClearance(city.landmarks, placeDirectory(sc.state, slice));
  // Keep only the handful of non-fabric footprints whose placement is known here.
  const walls: Shade[] = [...clearance.walls];
  model.userData.walls = walls;
  const trees = new Trees(lod, city.plots, city.entrances, [
    ...clearance.planting,
    ...layout.paving, ...layout.gates.map(g => corners([-4, -1, 4, 1], 0, g)),
    ...layout.shelters.map(p => corners([-4.5, -1.75, 4.5, 1.75], 0, p)), ...market.thresholds,
    ...layout.benches.map(p => corners([-1.5, -.4, 1.5, .4], 0, p)),
    ...layout.yardDetails.map(({ centre, kind }) => corners(kind === 'wall' ? [-6, -.25, 6, .25] : [-2, -1.2, 2, 1.2], 0, centre)),
  ], layout.shadeTrees);
  yield;
  if (lod.band !== 'far') for (const { centre, kind } of layout.yardDetails) {
    if (!lod.includes(centre, kind === 'wall' ? 7 : 3)) continue;
    const [x, z] = centre, variation = noise(x, z);
    if (kind === 'wall') {
      walls.push({ centre, yaw: 0, width: 12, depth: .4 });
      const h = 1.6 + variation * .45;
      kit.lay(variation < .5 ? '#af8b73' : '#b9aa90', x, h / 2 - .1, z, 12, h + .2, .4);
      if (lod.band === 'near') kit.lay('#766b5f', x, h + .06, z, 12, .14, .5);
    } else {
      // Stack the bundles level, with a skirt extending to the lowest corner.
      const { level, drop } = footing(x, z, 4, 2.4, 0), h = .85 + variation * .55;
      kit.sit(level);
      kit.box(variation < .5 ? '#a86948' : '#ac8b61', x, (h - drop) / 2, z, 4, h + drop, 2.4);
      if (lod.band === 'near') {
        kit.box('#c19c70', x, h + .19, z, 3.9, .38, 2.3);
        for (const u of [x - 1.2, x + 1.2]) kit.box('#53594f', u, h + .39, z, .12, .04, 2.32);
      }
      kit.sit(null);
    }
  }
  // The cycle shelter has a level sheet roof and four legs cut to the ground.
  if (lod.band !== 'far') for (const shelter of layout.shelters) {
    if (!lod.includes(shelter, 5)) continue;
    const [x, z] = shelter, legs = corners([-4, -1.35, 4, 1.35], 0, shelter);
    const roof = Math.max(surface(x, z), ...legs.map(p => surface(...p))) + 2.35;
    kit.sit(0);
    kit.box('#788c88', x, roof + .09, z, 9, .18, 3.5);
    for (const [u, v] of legs) {
      const base = surface(u, v);
      kit.wall('#4f5a57', u, (base + roof) / 2, v, .16, roof - base, .16);
    }
    if (lod.band === 'near') {
      const bar = surface(x, z + .65) + .8;
      kit.box('#515956', x, bar, z + .65, 7.2, .11, .11);
      for (let i = -4; i <= 4; i++) {
        const u = x + .88 * i, base = surface(u, z + .65);
        if (base < bar) kit.wall('#636865', u, (base + bar) / 2, z + .65, .09, bar - base, .09);
      }
    }
    kit.sit(null);
  }
  if (lod.band === 'near') for (const seat of layout.benches) {
    if (!lod.includes(seat, 2)) continue;
    const [x, z] = seat, y = Math.max(surface(x - 1, z), surface(x + 1, z)) + .46;
    kit.sit(0);
    kit.box('#9a7250', x, y + .07, z, 3, .14, .72);
    for (const u of [x - 1, x + 1]) {
      const base = surface(u, z);
      kit.wall('#827c70', u, (base + y) / 2, z, .26, y - base, .58);
    }
    kit.sit(null);
  }
  // Sample each pier at its own ground level and keep the loading lane open.
  if (lod.band !== 'far') for (const gate of layout.gates) {
    if (!lod.includes(gate, 5)) continue;
    const [x, z] = gate;
    for (const u of [x - 3.15, x + 3.15]) {
      kit.wall('#d4c7a9', u, 1.25, z, .86, 2.5, .86);
      kit.box('#596463', u, 2.63, z, 1, .26, 1);
      if (lod.band === 'near') kit.wall('#a34230', u, 1.65, z, .89, .32, .89);
    }
  }
  yield;
  const occupied = transport(sc, slice, cells, kit, trees, noise, lod.scale, lamps);
  yield;
  for (const w of sc.state.cellWorks) if (w.workDone > 0) occupied.add(w.cell);
  publicPlaces(sc, slice, lod, kit, trees, occupied, walls);
  spareGround(sc, slice, city, lod, kit, trees, occupied);
  yield;
  for (const e of city.entrances) if (lod.includes(e.centre, 60)) entrance(kit, trees, e, city);
  landmarks(kit, city.landmarks, lod);
  for (const l of city.landmarks) if (l.clearsSquares) for (const cell of l.cells) occupied.add(cell);
  for (const s of sc.structures) {
    if (s.hosted) continue;                             // drawn on its block, once the blocks stand
    occupied.add(s.cell);
    if (!cells.has(s.cell)) continue;
    const [x, z] = centre(sc, s.cell);
    const order = sc.state.worksOrders.find(o => liveOrder(o) && o.placement?.cell === s.cell);
    const progress = s.built ? 1 : order ? order.unitsDone / order.unitsTotal : 0;
    if (s.kind === 'power_station' || s.kind === 'gas_turbine') {
      const station = stationKit(progress, false);
      station.position.set(x, plinth(kit, x, z, 60, 40, 0), z);
      kit.sit(null);
      // The gate is on local -Z. Only the campaign's recorded attachment can
      // turn the compound or draw an approach to a neighbouring road.
      const attach = order?.placement?.attach ?? sc.state.structures.find(q => q.cell === s.cell)?.attach;
      if (attach !== undefined && attach !== s.cell) {
        const [ax, az] = centre(sc, attach);
        const dx = (ax - x) / size, dz = (az - z) / size;
        station.rotation.y = Math.atan2(-dx, -dz);
        if (sc.roads.includes(attach) || slice.startNetwork.routes.some(r => r.kind === 'road' && r.cells.includes(attach))) {
          const at = (d: number, side = 0): Pair => [x + dx * d - dz * side, z + dz * d + dx * side];
          kit.stripe('#b89d78', at(20), at(90), .25, 11);
          kit.stripe('#847765', at(20), at(90), .32, 7);
          for (const side of [-2, 2]) kit.stripe('#aa987e', at(21, side), at(89, side), .39, .9);
          for (const d of [32, 46, 60, 74]) trees.add(...at(d, 9), 3 + noise(s.cell, d));
        }
      }
      const yaw = station.rotation.y;
      if (progress > 0) walls.push({ centre: turn([-6, 7], yaw, [x, z]), yaw: -yaw, width: 38, depth: 18 });
      for (const sx of stacks) walls.push({ centre: turn([sx, 10], yaw, [x, z]), yaw: -yaw, width: 7, depth: 12 });
      model.add(station);
      continue;
    }
    if (s.kind === 'facility' && (order?.placement?.facility ?? sc.state.structures.find(q => q.cell === s.cell)?.facility) === 'school') {
      const attach = order?.placement?.attach ?? sc.state.structures.find(q => q.cell === s.cell)?.attach;
      const [ax, az] = attach === undefined || attach === s.cell ? [x, z + size] : centre(sc, attach);
      school(kit, walls, x, z, Math.abs(ax - x) > Math.abs(az - z) ? [Math.sign(ax - x), 0] : [0, Math.sign(az - z)], progress, s.size);
      continue;
    }
    const type = s.kind === 'facility' ? order?.placement?.facility ?? sc.state.structures.find(q => q.cell === s.cell)?.facility : undefined;
    if (type === 'park') {
      plinth(kit, x, z, 84, 84, 0);
      kit.box('#8fa66a', x, .3, z, 84, .6, 84);
      for (const [w, d] of [[84, 5], [5, 84]] as const) kit.box('#d9cba9', x, .62, z, w, .1, d);
      if (progress === 1) {
        kit.box('#b8332a', x, 4.6, z, 9, .8, 9);
        for (const u of [-3.4, 3.4]) for (const w of [-3.4, 3.4]) kit.box('#c9ccc8', x + u, 2.4, z + w, .5, 4, .5);
        for (let i = 0; i < 12; i++) {
          const [sx, sz] = [i % 2 ? 1 : -1, i % 4 < 2 ? 1 : -1];
          trees.add(x + sx * (10 + 26 * noise(s.cell, 500 + i)), z + sz * (10 + 26 * noise(s.cell, 520 + i)), 3 + 2 * noise(s.cell, 540 + i));
        }
      }
      continue;
    }
    plinth(kit, x, z, 68, 58, 0);
    kit.box('#a68d70', x, .25, z, 68, .5, 58);
    const facility = s.kind === 'facility', h = 1 + progress * (facility ? (FACILITY_HEIGHT[type ?? ''] ?? 14) + 4 * ((s.size ?? 1) - 1) : 8);
    const health = type === 'clinic' || type === 'hospital';
    const accent = health ? '#a89f8c' : type === 'police_station' ? '#2c4f8c' : facility ? '#918b83' : s.kind === 'water_source' ? '#69858a' : '#bba273';
    for (const side of [-1, 1]) {
      const bx = x + side * 16;
      const tank = s.kind === 'water_source';
      if (h > 1.5) walls.push({ centre: [bx, z], yaw: 0, width: tank ? 26 : 25, depth: tank ? 26 : 34 });
      if (s.kind === 'water_source') {
        kit.drum('#e1d0af', bx, h / 2, z, 13, h);
        kit.drum(accent, bx, h, z, 12, 1);
      } else {
        kit.box(health ? '#e6e0d2' : '#e2c9a4', bx, h / 2, z, 25, h, 34);
        kit.box(accent, bx, h, z, 26, .9, 35);
        for (let level = 3; level < h; level += 4) kit.box(ink, bx, level, z, 20, 1.5, 34.4);
        // A clinic carries its cross on one wing. Which one, and what stands on the other, differs from clinic to clinic.
        if (type === 'clinic' && progress === 1) {
          const look = Math.floor(noise(s.cell, 601) * 3), crossed = look === 1 ? 1 : -1;
          if (side !== crossed) {
            kit.box('#e6e0d2', bx, h + 1.5, z - 9, 6, 2.6, 5);
            if (look === 2) kit.box(ROOF_TONES.tank, bx, h + 1.2, z + 6, 4, 1.8, 4);
            else for (const v of [2, 9]) kit.box('#c9d2cd', bx, h + .7, z + v, 16, .5, 2.4);
            continue;
          }
          kit.box('#cfc8b8', x, 3, z + 4, 9, .4, 5);     // the covered way between the wings
        }
        if (health && progress === 1) for (const [w, d] of [[9, 3], [3, 9]] as const) kit.box('#b8332a', bx, h + .7, z, w, .6, d);
        if (!facility) for (let i = -1; i <= 1; i++) {
          kit.drum(ink, bx + i * 7, h + 2, z, 1.7, 4);
          kit.box('#b9aca1', bx + i * 7, h + 4, z, .6, .6, 24);
        }
      }
    }
  }
  kit.sit(null);
  yield;
  // Nothing grows in the packed market. Its neighbours keep trees between their houses.
  for (const h of city.houses) if (h.market) occupied.add(h.cell);
  trees.plant(slice, sc.state.grid, cells, occupied, [...city.plots,
    ...city.houses.filter(h => !h.market).map(h => ({ ...h, id: `site:${h.id}` }))]);
  yield;
  // Plant the four green corners. The centre and its entrance walks stay open.
  for (const cell of new Set(city.plots.filter(p => p.court && p.stage !== 'yard' && p.stage !== 'frame').map(p => p.cell))) {
    const [x, z] = centre(sc, cell);
    for (let i = 0; i < 4; i++) {
      if (noise(cell, 350 + i) < .18) continue;
      const u = x + (i & 1 ? 1 : -1) * (12 + 7 * noise(cell, 360 + i));
      const v = z + (i & 2 ? 1 : -1) * (14 + 6 * noise(cell, 370 + i));
      if (trees.open(cell, u, v, 2)) trees.add(u, v, 2.8 + 1.8 * noise(cell, 380 + i));
    }
  }
  const shopDoors = mixedDoors(layout.doors);
  const plots = city.plots.filter(p => lod.includes(p.centre, plotRadius(p)));
  const near = lod.detailed(plots.filter(p => !p.form));
  windowLight(sc, slice, plots, kit);
  const useVectorAo = lod.band !== 'far' && (ambientMode === 'vector' || ambientMode === 'selective');
  const instances = useVectorAo ? new InstanceWalls() : undefined;
  const faces = new Facades(), openings = new Facades();
  const wallBatch = useWallShader ? new WallBatch() : undefined;
  const levels = new Map<LivePlot, number>();
  const styles = new Map<LivePlot, ResolvedArchitecture>();
  const far = lod.band === 'far', nearBand = lod.band === 'near';
  const hosts = new Set(sc.structures.filter(s => s.hosted && s.built).map(s => s.cell));
  const hallCrowns = true;
  const courtTrial = false;
  const courtBays = true;
  const luohuCaps = true;
  const excluded = architectureReservations(sc, city, plots, p => (hallCrowns && p.sheds) || ((courtTrial || courtBays) && p.court)
    || (luohuCaps && !far && p.form === 'block'));
  const crowned = hallCrowns && excluded && near.size ? new Set<LivePlot>() : undefined;
  const courts = courtTrial && excluded && near.size ? new Set<LivePlot>() : undefined;
  for (const [index, p] of plots.entries()) {
    if (index % 32 === 0) yield;
    const level = plinth(kit, ...p.centre, p.width, p.depth, p.yaw, far ? 1.8 : .5);
    const arch = resolvePlotArchitecture(p, playableAreaOf(sc.state, p.cell), shopDoors.has(p), excluded);
    levels.set(p, level);
    styles.set(p, arch);
    const eligible = (courtTrial || courtBays) && !!p.court && !!excluded && eligibleCourt(p, arch, excluded.has(p.cell) || shopDoors.has(p));
    const court = courtTrial && eligible, baysEnabled = courtBays && eligible;
    if (court && near.has(p)) courts?.add(p);
    if (baysEnabled && (near.has(p) || !wallBatch)) stairStrips(openings, p, arch, level);
    const crown = hallCrowns && p.sheds && excluded && hallCrown(p, arch, excluded.has(p.cell) || shopDoors.has(p));
    if (crown) {
      drawHallCrown(kit, p, crown, far);
      if (near.has(p)) crowned?.add(p);
    }
    const door = !far && layout.doors.has(p);
    if (p.form) {
      const cap = luohuCaps && !far && excluded ? luohuCap(p, arch, excluded.has(p.cell) || shopDoors.has(p)) : undefined;
      tall(kit, openings, wallBatch, p, arch, level, lod.scale, hosts.has(p.cell), lit(...p.centre), useVectorAo, cap);
    } else if (!near.has(p)) silhouette(kit, faces, openings, wallBatch, p, arch, level, far, lod.scale, door, hosts.has(p.cell), lit(...p.centre), useVectorAo, !!crown, court, baysEnabled);
    if (door) streetDoor(kit, faces, openings, p, arch, level, near.has(p), nearBand);
  }
  clinicSigns(kit, sc, plots, levels);
  kit.sit(null);
  yield;
  const facadeMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .9 });
  const shafts = wallBatch?.finish(model, true, useVectorAo);
  faces.finish(model, facadeMat, true);
  openings.finish(model, facadeMat, false);
  yield;
  const houses = houseModel(city.houses, lod, market.shops, cell => playableAreaOf(sc.state, cell), lit, instances);
  yield;
  const buildings = kit.finish(undefined, (color, x, z) => partGlow(color, lit(x, z)));
  yield;
  const tracks = railModel(sc, rail, lod, stationNow(city), walls);
  yield;
  const fabric = fabricModel([...near], p => levels.get(p)!, layout.doors, p => styles.get(p), p => hosts.has(p.cell), lit, instances, crowned, courts);
  yield;
  model.add(buildings, tracks, fabric, trees.finish(), houses);
  // Time the spatial index, queries and attribute packing together, outside ordinary geometry construction.
  if (instances) {
    const start = performance.now();
    // Bound the rays by their emitted receivers. The ground mask can reach
    // beyond the visible walls, so retain its whole snapped footprint too.
    const bounds = ambientMode === 'selective' && !ambientFocus ? undefined : new AmbientBounds();
    if (bounds) {
      wallBatch?.includeReceivers(bounds);
      instances.includeReceivers(bounds);
      if (ambientMode === 'selective' && ambientFocus) bounds.includePatch(ambientFocus);
    }
    const index = new VectorAmbientIndex(collectOccluders(city, walls, bounds));
    if (shafts) wallBatch?.shade(shafts, index);
    instances.shade(model, index, lod);
    model.userData.ambientBakeMs = performance.now() - start;
    if (ambientMode === 'selective') model.userData.ambientOccluders = index.occluders;
  }
  return model;
}

// A single ordered transparent batch. All marks are registered to the picked plane,
// including when a tall roof or a bridge occludes that plane.
class Ink {
  private positions: number[] = [];
  private colors: number[] = [];
  private tint = new T.Color();
  /** `ground` ink is a wash just above the ground: buildings stand in front of it. */
  constructor(private ground = false) {}
  line(color: string | number, a: Pair, b: Pair, width: number, opacity = 1) {
    const dx = b[0] - a[0], dz = b[1] - a[1], length = Math.hypot(dx, dz);
    if (!length) return;
    const u = -dz * width / (2 * length), v = dx * width / (2 * length);
    const { r, g, b: blue } = this.tint.set(color);
    // Split long or wide marks so they follow the slope instead of cutting through it.
    const steps = Math.ceil(length / LATTICE), lanes = Math.ceil(width / LATTICE);
    for (let i = 0; i < steps; i++) for (let j = 0; j < lanes; j++) {
      for (const corner of [0, 1, 2, 2, 1, 3]) {
        const t = (i + (corner < 2 ? 0 : 1)) / steps, sign = 2 * (j + corner % 2) / lanes - 1;
        const x = a[0] + dx * t + sign * u, z = a[1] + dz * t + sign * v;
        this.positions.push(x, surface(x, z) + (this.ground ? 1.5 : 0), z);
        this.colors.push(r, g, blue, opacity);
      }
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
      depthTest: this.ground, depthWrite: false, fog: false });
    material.forceSinglePass = true;
    return group.add(new T.Mesh(geometry, material));
  }
}

export interface InkPresentation {
  mode: CityPresentation;
  showZones: boolean;
}

const ZONE_IDS = new WeakMap<GameState, Map<number, number>>();
function zoneIdsOf(state: GameState): Map<number, number> {
  let map = ZONE_IDS.get(state);
  if (!map) {
    map = new Map();
    for (const z of state.zones) for (const c of cellsOfRuns(z.runs, state.grid)) map.set(c, z.id);
    ZONE_IDS.set(state, map);
  }
  return map;
}

/**
 * Plan perimeter edges in world metres, emitted once wherever zone IDs differ (including adjacent
 * zones of the same use and edges against unzoned or excluded land). Consults neighbours outside
 * the visible board so shared borders never appear or drop across the board edge.
 */
export function planPerimeterEdges(
  state: GameState,
  visibleCells: ReadonlySet<number>,
  excluded: ReadonlySet<number>,
): { a: Pair; b: Pair }[] {
  const zoneAt = zoneIdsOf(state), { width: W, height: H } = state.grid;
  const owner = (c: number) => (excluded.has(c) ? undefined : zoneAt.get(c));
  const out: { a: Pair; b: Pair }[] = [];
  for (const cell of visibleCells) {
    const id = owner(cell);
    if (id === undefined) continue;
    const col = cell % W, row = Math.floor(cell / W);
    const [x, z] = planToWorld(cellCentrePlan(col, row), size);
    const sides: readonly [number, Pair, Pair][] = [
      [row > 0 ? cell - W : -1, [x - 50, z - 50], [x + 50, z - 50]],
      [row + 1 < H ? cell + W : -1, [x - 50, z + 50], [x + 50, z + 50]],
      [col > 0 ? cell - 1 : -1, [x - 50, z - 50], [x - 50, z + 50]],
      [col + 1 < W ? cell + 1 : -1, [x + 50, z - 50], [x + 50, z + 50]],
    ];
    for (const [nb, a, b] of sides) {
      const nid = nb >= 0 ? owner(nb) : undefined;
      if (nid === id) continue;
      // Draw shared borders between two visible zones once (from the smaller cell index).
      if (nid !== undefined && visibleCells.has(nb) && cell > nb) continue;
      out.push({ a, b });
    }
  }
  return out;
}

const isSimWater = (cover: NonNullable<Slice['tick']['landcover']>, c: number) => {
  const k = landCoverAt(cover, c);
  return k === 'water' || k === 'pond';
};

export function planningInk(sc: Scene, slice: Slice, cells: Set<number>, draw: boolean, zoning: boolean,
  ghost: Parameters<SliceMap['setGhost']>[0], lod?: CampaignLod,
  presentation: InkPresentation = { mode: 'planning', showZones: true }, city?: LiveCity) {
  const pen = new Ink(), wash = new Ink(true), cover = landNow(sc.state, slice);
  const { width: W, height: H } = sc.state.grid;
  // Public places and schools are drawn as what they are, so the plain land-use colour would only veil them.
  const drawn = new Set([...sc.structures.filter(x => x.kind === 'facility' && !x.hosted).map(x => x.cell),
    ...sc.state.zones.filter(z => z.protected && (z.use === 'park' || z.use === 'civic')).flatMap(z => cellsOfRuns(z.runs, sc.state.grid)), ...parkCells(sc.state)]);
  const landUse = (px: Uint8ClampedArray, p: number) => Object.values(USE_COLOR).some(c => c.every((v, i) => px[p + i] === v));
  const visibleGround = new Set<number>();
  const showWash = presentation.mode === 'planning';
  for (const cell of cells) {
    const [x, z] = centre(sc, cell), p = cell * 4;
    if (lod && !lod.includes([x, z], size / Math.SQRT2)) continue;
    // Marks ignore depth so roofs never cover them; the area wash stays on the ground. Ground behind a ridge must not show through.
    if (behindRidge(x, z)) continue;
    visibleGround.add(cell);
    if (showWash) {
      if (presentation.showZones) {
        const a = sc.zones[p + 3]!;
        if (a && !drawn.has(cell)) {
          wash.line((sc.zones[p]! << 16) | (sc.zones[p + 1]! << 8) | sc.zones[p + 2]!,
            [x - 50, z], [x + 50, z], 100, .12 + a / 480);
        }
      } else {
        const px = sc.overlay;
        if (px?.[p + 3] && !(drawn.has(cell) && landUse(px, p))) {
          wash.line((px[p]! << 16) | (px[p + 1]! << 8) | px[p + 2]!,
            [x - 50, z], [x + 50, z], 100, px[p + 3]! / 480);
        }
      }
    }
    if (draw || zoning) {
      pen.line(ink, [x - 50, z - 50], [x + 50, z - 50], 1.2, .4);
      pen.line(ink, [x - 50, z - 50], [x - 50, z + 50], 1.2, .4);
      if (cover && isSimWater(cover, cell)) {
        const col = cell % W, row = Math.floor(cell / W);
        const edges: readonly [number, Pair, Pair][] = [
          [row > 0 ? cell - W : -1, [x - 50, z - 50], [x + 50, z - 50]],
          [row + 1 < H ? cell + W : -1, [x - 50, z + 50], [x + 50, z + 50]],
          [col > 0 ? cell - 1 : -1, [x - 50, z - 50], [x - 50, z + 50]],
          [col + 1 < W ? cell + 1 : -1, [x + 50, z - 50], [x + 50, z + 50]],
        ];
        for (const [nb, a, b] of edges) {
          if (nb < 0 || !isSimWater(cover, nb)) wash.line('#304f40', a, b, 3.2, .85);
        }
      }
    }
    if (zoning && cover && !isFormable(cover, cell)) {
      for (const side of [-1, 1]) pen.line('#8e3029', [x - 23, z + side * 23], [x + 23, z - side * 23], 4, .7);
    }
  }
  // The board's own edge, while a tool is out: nothing can be placed past it.
  if (draw || zoning) for (const cell of cells) {
    const col = cell % W, row = Math.floor(cell / W), [x, z] = centre(sc, cell);
    for (const [dx, dz] of directions) {
      if (col + dx < 0 || row + dz < 0 || col + dx >= W || row + dz >= H || cells.has(cell + dx + dz * W) || behindRidge(x, z)) continue;
      const side = (t: number): Pair => [x + 50 * dx - t * dz, z + 50 * dz + t * dx];
      pen.line(ink, side(-50), side(50), 9, .7);
      pen.line(chalk, side(-36), side(36), 4.5, .95);
    }
  }
  // semi-independent-zones.md §7: somebody else's land is striped on the ground, and its dashed edge shows through roofs
  for (const n of sc.neighbours) {
    for (const cell of n.cells) if (cells.has(cell)) {
      const [x, z] = centre(sc, cell);
      if (!behindRidge(x, z)) wash.line('#563468', [x - 50, z + 50], [x + 50, z - 50], 11, .42);
    }
    for (const { cell, a, b } of n.edges) if (cells.has(cell)) {
      const from = planToWorld(a, size), to = planToWorld(b, size), at = (t: number): Pair => [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t];
      pen.line('#f3ecd8', at(.2), at(.8), 9, .8);
      pen.line('#563468', at(.2), at(.8), 5);
    }
  }
  if (showWash && presentation.showZones) {
    for (const { a, b } of planPerimeterEdges(sc.state, visibleGround, drawn)) {
      wash.line('#563a32', a, b, 2.8, .78);
    }
  }
  for (const bus of sc.buses) {
    const seq = bus.path ?? bus.stops;
    for (let i = 1; i < seq.length; i++) {
      const a = seq[i - 1]!, b = seq[i]!;
      if (!cells.has(a) && !cells.has(b)) continue;
      const pa = centre(sc, a), pb = centre(sc, b);
      pen.line('#fffcf0', pa, pb, 7, .92);
      pen.line(bus.color, pa, pb, 4, .95);
    }
    for (const stop of bus.stops) if (cells.has(stop)) {
      const p = centre(sc, stop);
      pen.frame(p, 16, '#fffcf0', 6);
      pen.frame(p, 16, bus.color, 3.5);
    }
  }
  // In City view, a reservation should leave the occupied roofs legible.
  const quiet = new Set<number>();
  if (city && !showWash && !draw && !zoning && sc.planned.length) {
    const plans = new Set(sc.planned);
    for (const h of city.houses) if (!h.market && plans.has(h.cell)) quiet.add(h.cell);
    for (const p of city.plots) if (plans.has(p.cell) && p.id.startsWith('site:')) quiet.add(p.cell);
  }
  function progress(cell: number, fraction: number, order?: WorksOrder) {
    if (!cells.has(cell)) return;
    const [x, z] = centre(sc, cell);
    const paused = order?.paused || order?.waiting === 'paused';
    const color = paused ? '#ed926a' : order?.waiting ? '#ffcb49' : '#8ce0c4';
    if (fraction || !quiet.has(cell)) pen.line(ink, [x - 34, z + 28], [x + 34, z + 28], 12);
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
  const standing = new Set(sc.structures.filter(x => x.built && !x.hosted).map(x => x.cell));
  function hatch(cell: number, color: string) {
    const [x, z] = centre(sc, cell);
    const subtle = quiet.has(cell);
    for (let i = -2; i <= 2; i++) {
      pen.line(color, [x - 35, z + i * 10], [x + 35, z + i * 10 - 15], subtle ? 1 : 4, subtle ? .28 : .56);
    }
  }
  // Planned includes untouched village road segments and free-standing sites.
  for (const cell of sc.planned) if (cells.has(cell) && !standing.has(cell)) hatch(cell, ink);
  for (const w of sc.state.cellWorks) {
    if (!cells.has(w.cell) || w.stage === 'serviced') continue;
    // Under a finished building, show the bar once work starts, and never hatch its roofs.
    if (standing.has(w.cell) && !w.workDone) continue;
    if (!standing.has(w.cell) && w.stage !== 'planned') hatch(w.cell, '#efb04d');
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
    for (const [cell, share] of ghost.reach ?? []) if (cells.has(cell)) {
      const [x, z] = centre(sc, cell), half = 15 + 20 * share;
      pen.line('#146e96', [x - half, z], [x + half, z], 2 * half, share === 1 ? .62 : .15 + .3 * share);
    }
    preview(ghost.cell, ghost.ok);
    const p = centre(sc, ghost.cell);
    pen.frame(p, 24, chalk, 3);
    if (ghost.attach) {
      const to = planToWorld(cellCentrePlan(...ghost.attach), size);
      pen.line(chalk, p, to, 9);
      pen.line(ghost.ok ? '#08775f' : '#bc3121', p, to, 5);
    }
  }
  for (const { cell, a, b } of sc.block) if (cells.has(cell)) {
    const [from, to] = [planToWorld([...a], size), planToWorld([...b], size)] as [Pair, Pair];
    pen.line(chalk, from, to, 9);
    pen.line('#a6221e', from, to, 5);
  }
  if (sc.selected) {
    const cell = sc.selected.y * sc.state.grid.width + sc.selected.x;
    if (cells.has(cell)) {
      const p = centre(sc, cell);
      pen.frame(p, 49, ink, 5);
      pen.frame(p, 49, '#fff6a1', 2.8);
    }
  }
  if (sc.tutorial) {
    for (const cell of sc.tutorial.cells) if (cells.has(cell)) {
      const p = centre(sc, cell), [x, z] = p;
      pen.line('#e2c07a', [x - 44, z], [x + 44, z], 88, .28);
      pen.frame(p, 46, '#a8322d', 5, true);
    }
  }
  if (sc.review) drawReview(sc.state, sc.review, (a, b, width, color) => {
    pen.line(color, planToWorld(a, size), planToWorld(b, size), width * size);
  }, cells);
  return wash.finish().add(pen.finish());
}
