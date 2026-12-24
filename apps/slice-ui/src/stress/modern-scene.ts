/**
 * Modern Core-Basin Vector 3D Stress-Test Scene (internal engine benchmark).
 *
 * Consumes `/modern/core-basin-modern.json` (real OSM footprints + heights + curved/diagonal/elevated
 * roads + parks + water in @sz/spatial world metres) and Copernicus GLO-30 relief (`campaign-relief.ts`),
 * rendering all 8,312 buildings and 7,689 road segments in ~10 draw calls with a seeded `fwidth`
 * procedural facade shader to stress-test curved roads, grade separation, tall skylines, and steep slopes.
 */
import * as T from 'three';
import { surface as engineSurface } from '../campaign-relief.js';

export interface ModernBuilding {
  r: [number, number][];
  h: number;
  m?: number;
  k: 's' | 'c' | 'v' | 'r' | 'i' | 'g';
  col?: string;
  d?: number;
}
export interface ModernRoad {
  p: [number, number][];
  c: string;
  b: '' | 'b' | 't';
  l: number;
  r: number;
}
export interface ModernAudit {
  extent: { cells: [number, number, number, number]; worldM: [number, number, number, number]; widthKm: number; heightKm: number; areaKm2: number };
  buildings: {
    total: number; explicitHeight: number; over50m: number; over100m: number; over200m: number;
    maxHeightM: number; footprintKm2: number; floorMillionM2: number;
    slopeDropOver3m: number; slopeDropOver6m: number; maxPlinthDropM: number;
  };
  roads: {
    totalSegments: number; roadKmTotal: number; roadDensityKmPerKm2: number;
    nonOrthogonalKm: number; nonOrthogonalShare: number;
    bridgeSegments: number; bridgeKm: number; tunnelSegments: number; tunnelKm: number;
    kmByClass: Record<string, number>;
  };
  hectareCollisions: {
    playableCoreCells: number; roadAndBuildingSameCell: number;
    bridgeAndBuildingSameCell: number; railAndRoadSameCell: number; tripleRoadBuildingParkOrWater: number;
  };
  polygons: { water: number; parksAndGreen: number; landuse: number; pois: number };
}
export interface ModernDataset {
  source: string;
  bounds: { wx0: number; wz0: number; wx1: number; wz1: number; cells: [number, number, number, number] };
  audit: ModernAudit;
  buildings: ModernBuilding[];
  roads: ModernRoad[];
  water: [number, number][][];
  parks: { k: string; r: [number, number][] }[];
  pois: { x: number; z: number; zh: string; en: string; c: string }[];
}

export type ReliefMode = 'real' | 'engine' | 'flat';

export interface ModernPreset {
  id: string;
  zh: string;
  en: string;
  target: [number, number];
  dist: number;
  yaw: number;
  pitch: number;
}

export const MODERN_PRESETS: readonly ModernPreset[] = [
  { id: 'kk100', zh: '蔡屋围 · 京基100 & 地王', en: 'Caiwuwei · KK100 & Diwang', target: [37850, 37650], dist: 1400, yaw: 0.55, pitch: 0.58 },
  { id: 'luohu', zh: '罗湖口岸 · 国贸', en: 'Luohu Station & Guomao', target: [38750, 38150], dist: 1350, yaw: 0.45, pitch: 0.62 },
  { id: 'dongmen', zh: '东门 · 深圳墟', en: 'Dongmen / Shenzhenxu', target: [38950, 37450], dist: 1000, yaw: 0.35, pitch: 0.68 },
  { id: 'huaqiang', zh: '华强北 · 赛格广场', en: 'Huaqiangbei & SEG Plaza', target: [35750, 37550], dist: 1350, yaw: 0.6, pitch: 0.58 },
  { id: 'nigang', zh: '泥岗立交（曲线与立交）', en: 'Nigang Interchange (Curves/Bridges)', target: [37100, 35350], dist: 1200, yaw: 0.5, pitch: 0.65 },
  { id: 'sungang', zh: '笋岗 · 洪湖公园', en: 'Sungang & Honghu Park', target: [38650, 35900], dist: 1600, yaw: 0.4, pitch: 0.58 },
  { id: 'yinhu', zh: '银湖 · 笔架山坡地', en: 'Yinhu / Bijia Hill (Spare Terrain)', target: [35900, 34400], dist: 1850, yaw: 0.72, pitch: 0.52 },
  { id: 'basin', zh: '全核心盆地全景', en: 'Full Core Basin Overview', target: [38100, 36500], dist: 5600, yaw: 0.42, pitch: 0.62 },
];

export const KEY_PINS: readonly { wx: number; wz: number; h: number; zh: string; en: string }[] = [
  { wx: 37810, wz: 37610, h: 445, zh: '京基100 (442m)', en: 'KK100 (442m)' },
  { wx: 38120, wz: 37720, h: 386, zh: '地王大厦 (384m)', en: 'Diwang (384m)' },
  { wx: 35740, wz: 37670, h: 358, zh: '赛格广场 (356m)', en: 'SEG Plaza (356m)' },
  { wx: 38920, wz: 37950, h: 165, zh: '国贸大厦', en: 'Guomao' },
  { wx: 38650, wz: 38850, h: 35, zh: '罗湖火车站', en: 'Luohu Station' },
  { wx: 38950, wz: 37450, h: 45, zh: '东门/深圳墟', en: 'Dongmen / Shenzhenxu' },
  { wx: 37000, wz: 37620, h: 25, zh: '荔枝公园', en: 'Lizhi Park' },
  { wx: 39150, wz: 35850, h: 25, zh: '洪湖公园', en: 'Honghu Park' },
  { wx: 37100, wz: 35350, h: 45, zh: '泥岗立交', en: 'Nigang Interchange' },
];

const KIND_ID: Record<ModernBuilding['k'], number> = { s: 0, c: 1, r: 2, v: 3, i: 4, g: 5 };
const KIND_COLOR: Record<ModernBuilding['k'], readonly [number, number, number]> = {
  s: [0.58, 0.72, 0.84],   // glass supertall
  c: [0.76, 0.79, 0.82],   // commercial office
  r: [0.85, 0.81, 0.74],   // residential tower
  v: [0.79, 0.72, 0.63],   // urban village
  i: [0.68, 0.70, 0.73],   // industrial / logistics
  g: [0.82, 0.78, 0.72],   // civic / hospital / school
};

const ROAD_WIDTH: Record<string, number> = {
  motorway: 26, trunk: 22, primary: 18, secondary: 13, tertiary: 9.5, minor: 6.5, service: 4.5, rail: 8, transit: 7,
};

function hash2(a: number, b: number): number {
  let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function reliefHeight(mode: ReliefMode): (x: number, z: number) => number {
  if (mode === 'flat') return () => 0;
  if (mode === 'engine') return engineSurface;
  // Approximate true 1x height by inverting campaign-relief.ts's 2.4x low-hill stretch
  return (x: number, z: number) => {
    const s = engineSurface(x, z);
    return s / (2.4 - s / 640);
  };
}

/** Seeded `fwidth` procedural facade shader (zero facade texture atlas, anti-aliased from 50 m to 5 km). */
export function createFacadeMaterial(): T.ShaderMaterial {
  return new T.ShaderMaterial({
    uniforms: {
      uSunDir: { value: new T.Vector3(-0.55, 0.72, -0.42).normalize() },
      uSlopeHighlight: { value: 0.0 },
      uFogColor: { value: new T.Color('#bfd2db') },
      uFogNear: { value: 2600 },
      uFogFar: { value: 11000 },
    },
    vertexShader: /* glsl */ `
      attribute vec4 aMeta; // x=kind, y=seed, z=height, w=slopeDrop
      attribute vec2 aWallUV; // x=along-wall metres, y=height-from-base metres (negative => roof)
      varying vec3 vNormal;
      varying vec3 vColor;
      varying vec4 vMeta;
      varying vec2 vWallUV;
      varying float vFogDepth;
      void main() {
        vNormal = normalize(normal);
        vColor = color;
        vMeta = aMeta;
        vWallUV = aWallUV;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vFogDepth = -mv.z;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uSunDir;
      uniform float uSlopeHighlight;
      uniform vec3 uFogColor;
      uniform float uFogNear;
      uniform float uFogFar;
      varying vec3 vNormal;
      varying vec3 vColor;
      varying vec4 vMeta;
      varying vec2 vWallUV;
      varying float vFogDepth;

      void main() {
        vec3 n = normalize(vNormal);
        float kind = vMeta.x;
        float seed = vMeta.y;
        float drop = vMeta.w;
        vec3 base = vColor;

        // Procedural facade bands on walls (aWallUV.y >= 0.0)
        if (vWallUV.y >= 0.0) {
          float flH = kind < 1.5 ? 3.8 : (kind < 3.5 ? 3.0 : 4.2);
          float bayW = kind < 0.5 ? 2.4 : (kind < 1.5 ? 3.2 : (kind < 3.5 ? 2.8 : 4.5));
          float fy = fract(vWallUV.y / flH);
          float fx = fract(vWallUV.x / bayW);
          // Fade fine mullions out cleanly using screen-space derivatives (fwidth)
          float fw = max(fwidth(vWallUV.x / bayW), fwidth(vWallUV.y / flH));
          float detail = 1.0 - smoothstep(0.28, 0.75, fw);
          float winY = smoothstep(0.18, 0.24, fy) * (1.0 - smoothstep(0.76, 0.82, fy));
          float winX = smoothstep(0.14, 0.20, fx) * (1.0 - smoothstep(0.80, 0.86, fx));
          float win = winY * winX * detail;

          vec3 glass = kind < 0.5
            ? vec3(0.24, 0.42, 0.56) + 0.08 * seed
            : (kind < 1.5 ? vec3(0.28, 0.38, 0.48) : vec3(0.26, 0.31, 0.34));
          // Podium ground floor band on commercial/supertall
          if (kind < 1.5 && vWallUV.y < 8.0) {
            base = mix(base, vec3(0.74, 0.71, 0.66), 0.35);
          }
          // Subtle horizontal floor slab shadow even at distance
          float slab = (1.0 - detail) * 0.09 * sin(vWallUV.y / flH * 6.28318);
          base = mix(base - slab, glass, win * (kind < 0.5 ? 0.78 : 0.62));
        } else {
          // Roof slight darkening + rooftop equipment tint
          base *= 0.88;
        }

        // Slope drop diagnostic overlay (>3m amber, >6m red)
        if (uSlopeHighlight > 0.5) {
          if (drop > 6.0) base = mix(base, vec3(0.95, 0.22, 0.16), 0.78);
          else if (drop > 3.0) base = mix(base, vec3(0.96, 0.68, 0.18), 0.68);
          else base = mix(base, vec3(0.32, 0.38, 0.42), 0.45);
        }

        float ndl = max(dot(n, normalize(uSunDir)), 0.0);
        float hemi = 0.52 + 0.48 * n.y;
        vec3 lit = base * (0.42 * hemi + 0.72 * ndl);
        float fogT = smoothstep(uFogNear, uFogFar, vFogDepth);
        gl_FragColor = vec4(mix(lit, uFogColor, fogT), 1.0);
      }
    `,
    vertexColors: true,
  });
}

function buildTerrain(data: ModernDataset, hAt: (x: number, z: number) => number): T.Group {
  const group = new T.Group();
  const { wx0, wz0, wx1, wz1 } = data.bounds;
  const w = wx1 - wx0, d = wz1 - wz0;
  const segX = Math.round(w / 50), segZ = Math.round(d / 50);
  const geo = new T.PlaneGeometry(w, d, segX, segZ);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.getAttribute('position') as T.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);
  const cx = (wx0 + wx1) / 2, cz = (wz0 + wz1) / 2;
  const tmp = new T.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) + cx, z = pos.getZ(i) + cz;
    const y = hAt(x, z);
    pos.setY(i, y);
    // Urban valley beige-grey -> hillside olive -> mountain deep green
    if (y < 14) tmp.setRGB(0.75, 0.74, 0.68);
    else if (y < 42) {
      const t = (y - 14) / 28;
      tmp.setRGB(0.75 - 0.25 * t, 0.74 - 0.14 * t, 0.68 - 0.26 * t);
    } else {
      const t = Math.min(1, (y - 42) / 140);
      tmp.setRGB(0.50 - 0.18 * t, 0.60 - 0.14 * t, 0.42 - 0.12 * t);
    }
    colors[i * 3] = tmp.r; colors[i * 3 + 1] = tmp.g; colors[i * 3 + 2] = tmp.b;
  }
  geo.setAttribute('color', new T.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  const mesh = new T.Mesh(geo, new T.MeshLambertMaterial({ vertexColors: true }));
  mesh.position.set(cx, 0, cz);
  group.add(mesh);
  return group;
}

function buildFlatPolys(
  polys: { ring: [number, number][]; color: [number, number, number] }[],
  hAt: (x: number, z: number) => number,
  yOffset: number,
): T.Mesh {
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];
  let vBase = 0;
  for (const { ring, color } of polys) {
    if (ring.length < 3) continue;
    const pts = ring.map(([x, z]) => new T.Vector2(x, z));
    const tris = T.ShapeUtils.triangulateShape(pts, []);
    if (!tris.length) continue;
    for (const [x, z] of ring) {
      positions.push(x, hAt(x, z) + yOffset, z);
      colors.push(color[0], color[1], color[2]);
    }
    for (const tri of tris) {
      // ShapeUtils returns CCW in XY; mapped to (x, z), winding (a, c, b) faces +Y
      indices.push(vBase + tri[0]!, vBase + tri[2]!, vBase + tri[1]!);
    }
    vBase += ring.length;
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return new T.Mesh(geo, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }));
}

function buildBuildings(data: ModernDataset, hAt: (x: number, z: number) => number, material: T.ShaderMaterial): T.Mesh {
  const positions: number[] = [];
  const colors: number[] = [];
  const metas: number[] = [];
  const wallUVs: number[] = [];
  const indices: number[] = [];
  const tmpColor = new T.Color();
  let vBase = 0;

  for (const b of data.buildings) {
    const ring = b.r;
    if (ring.length < 3) continue;
    const n = ring.length;
    let minY = Infinity, maxY = -Infinity, sx = 0, sz = 0;
    for (const [x, z] of ring) {
      const y = hAt(x, z);
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      sx += x; sz += z;
    }
    const groundY = (minY + maxY) * 0.5;
    const baseY = b.m ? groundY + b.m : minY - 2.0; // plinth skirt reaches below lowest corner
    const topY = groundY + b.h;
    if (topY <= baseY + 0.5) continue;

    const kindId = KIND_ID[b.k];
    const seed = hash2(Math.round(sx / n), Math.round(sz / n));
    const drop = b.d ?? (maxY - minY);
    if (b.col) {
      tmpColor.set(b.col);
    } else {
      const [cr, cg, cb] = KIND_COLOR[b.k];
      const v = 0.88 + 0.22 * seed;
      tmpColor.setRGB(Math.min(1, cr * v), Math.min(1, cg * v), Math.min(1, cb * v));
    }

    // Ensure consistent CCW orientation in (x, z) so outward wall normals face out
    let area2 = 0;
    for (let i = 0; i < n; i++) {
      const [x0, z0] = ring[i]!, [x1, z1] = ring[(i + 1) % n]!;
      area2 += x0 * z1 - x1 * z0;
    }
    const pts = area2 < 0 ? [...ring].reverse() : ring;

    // Walls (4 vertices per edge for sharp normals & clean UVs)
    let along = 0;
    const wallH = topY - baseY;
    for (let i = 0; i < n; i++) {
      const [x0, z0] = pts[i]!, [x1, z1] = pts[(i + 1) % n]!;
      const len = Math.hypot(x1 - x0, z1 - z0);
      if (len < 0.1) continue;
      positions.push(
        x0, baseY, z0,
        x1, baseY, z1,
        x1, topY, z1,
        x0, topY, z0,
      );
      for (let k = 0; k < 4; k++) {
        colors.push(tmpColor.r, tmpColor.g, tmpColor.b);
        metas.push(kindId, seed, b.h, drop);
      }
      wallUVs.push(along, 0, along + len, 0, along + len, wallH, along, wallH);
      // With area2 > 0 in (x, z) and +Y up, (0, 2, 1) and (0, 3, 2) produce outward-facing wall normals
      indices.push(vBase, vBase + 2, vBase + 1, vBase, vBase + 3, vBase + 2);
      vBase += 4;
      along += len;
    }

    // Roof cap
    const v2 = pts.map(([x, z]) => new T.Vector2(x, z));
    const tris = T.ShapeUtils.triangulateShape(v2, []);
    if (tris.length) {
      for (const [x, z] of pts) {
        positions.push(x, topY, z);
        colors.push(tmpColor.r, tmpColor.g, tmpColor.b);
        metas.push(kindId, seed, b.h, drop);
        wallUVs.push(0, -1);
      }
      for (const tri of tris) {
        indices.push(vBase + tri[0]!, vBase + tri[2]!, vBase + tri[1]!);
      }
      vBase += n;
    }
  }

  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  geo.setAttribute('aMeta', new T.Float32BufferAttribute(metas, 4));
  geo.setAttribute('aWallUV', new T.Float32BufferAttribute(wallUVs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return new T.Mesh(geo, material);
}

function buildRoads(
  data: ModernDataset,
  hAt: (x: number, z: number) => number,
  gradeSeparated: boolean,
): { surface: T.Group; bridges: T.Group; tunnels: T.Group; rail: T.Group } {
  const makeBuf = () => ({ pos: [] as number[], col: [] as number[], idx: [] as number[], v: 0 });
  const surfaceBuf = makeBuf(), bridgeBuf = makeBuf(), tunnelBuf = makeBuf(), railBuf = makeBuf();
  const piers: [number, number, number, number][] = []; // x, z, bottomY, topY

  function pushRibbon(
    buf: ReturnType<typeof makeBuf>,
    pts: [number, number][],
    halfW: number,
    yLift: number,
    rgb: readonly [number, number, number],
    addPiers = false,
  ) {
    if (pts.length < 2) return;
    let distSincePier = 20;
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, z0] = pts[i]!, [x1, z1] = pts[i + 1]!;
      const dx = x1 - x0, dz = z1 - z0, len = Math.hypot(dx, dz);
      if (len < 0.5) continue;
      const nx = (-dz / len) * halfW, nz = (dx / len) * halfW;
      const g0 = hAt(x0, z0), g1 = hAt(x1, z1);
      const y0 = g0 + yLift, y1 = g1 + yLift;
      buf.pos.push(
        x0 + nx, y0, z0 + nz,
        x0 - nx, y0, z0 - nz,
        x1 - nx, y1, z1 - nz,
        x1 + nx, y1, z1 + nz,
      );
      for (let k = 0; k < 4; k++) buf.col.push(rgb[0], rgb[1], rgb[2]);
      const v = buf.v;
      buf.idx.push(v, v + 1, v + 2, v, v + 2, v + 3);
      buf.v += 4;
      if (addPiers && yLift > 3.0) {
        distSincePier += len;
        if (distSincePier >= 42) {
          distSincePier = 0;
          const mx = (x0 + x1) * 0.5, mz = (z0 + z1) * 0.5, mg = hAt(mx, mz);
          piers.push([mx, mz, mg - 1, mg + yLift - 0.4]);
        }
      }
    }
  }

  for (const rd of data.roads) {
    const w = ROAD_WIDTH[rd.c] ?? 8;
    const isRail = rd.c === 'rail' || rd.c === 'transit';
    const isTunnel = rd.b === 't' || rd.l < 0;
    const isBridge = !isTunnel && (rd.b === 'b' || rd.l > 0);
    if (isRail) {
      const lift = gradeSeparated && isBridge ? Math.max(1, rd.l) * 6.5 : 0.7;
      pushRibbon(railBuf, rd.p, w * 0.5, lift, rd.c === 'rail' ? [0.46, 0.30, 0.25] : [0.22, 0.56, 0.64], gradeSeparated && isBridge);
      continue;
    }
    if (isTunnel) {
      pushRibbon(tunnelBuf, rd.p, w * 0.45, 0.45, [0.24, 0.72, 0.85]);
      continue;
    }
    if (isBridge && gradeSeparated) {
      const lift = Math.max(1, Math.min(4, rd.l || 1)) * 6.5;
      pushRibbon(bridgeBuf, rd.p, w * 0.5, lift, rd.c === 'motorway' || rd.c === 'trunk' ? [0.78, 0.64, 0.44] : [0.68, 0.66, 0.60], true);
      continue;
    }
    const rgb: readonly [number, number, number] =
      rd.c === 'motorway' || rd.c === 'trunk' ? [0.30, 0.34, 0.38]
        : rd.c === 'primary' || rd.c === 'secondary' ? [0.36, 0.39, 0.42]
          : [0.54, 0.55, 0.56];
    const lift = rd.c === 'motorway' || rd.c === 'trunk' ? 1.15 : rd.c === 'primary' || rd.c === 'secondary' ? 0.95 : 0.72;
    pushRibbon(surfaceBuf, rd.p, w * 0.5, lift, rgb);
  }

  const toMesh = (buf: ReturnType<typeof makeBuf>, opacity = 1) => {
    const g = new T.Group();
    if (!buf.idx.length) return g;
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(buf.pos, 3));
    geo.setAttribute('color', new T.Float32BufferAttribute(buf.col, 3));
    geo.setIndex(buf.idx);
    geo.computeVertexNormals();
    const mat = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide, transparent: opacity < 1, opacity });
    g.add(new T.Mesh(geo, mat));
    return g;
  };

  const bridges = toMesh(bridgeBuf);
  if (piers.length) {
    const pGeo = new T.CylinderGeometry(1.1, 1.4, 1, 6);
    const pMat = new T.MeshLambertMaterial({ color: '#9c978b' });
    const inst = new T.InstancedMesh(pGeo, pMat, piers.length);
    const m = new T.Object3D();
    piers.forEach(([x, z, y0, y1], i) => {
      const h = Math.max(1, y1 - y0);
      m.position.set(x, y0 + h * 0.5, z);
      m.scale.set(1, h, 1);
      m.updateMatrix();
      inst.setMatrixAt(i, m.matrix);
    });
    bridges.add(inst);
  }

  return {
    surface: toMesh(surfaceBuf),
    bridges,
    tunnels: toMesh(tunnelBuf, 0.55),
    rail: toMesh(railBuf),
  };
}

/** 100 m engine cell grid draped over the terrain so cell-vs-vector collisions are immediately visible. */
function buildGridOverlay(data: ModernDataset, hAt: (x: number, z: number) => number, stepM: number, color: string): T.LineSegments {
  const { wx0, wz0, wx1, wz1 } = data.bounds;
  const xStart = Math.ceil((wx0 + 50) / stepM) * stepM - 50;
  const zStart = Math.ceil((wz0 + 50) / stepM) * stepM - 50;
  const pts: number[] = [];
  const sample = 100;
  for (let x = xStart; x <= wx1; x += stepM) {
    for (let z = wz0; z < wz1; z += sample) {
      const z2 = Math.min(wz1, z + sample);
      pts.push(x, hAt(x, z) + 2.2, z, x, hAt(x, z2) + 2.2, z2);
    }
  }
  for (let z = zStart; z <= wz1; z += stepM) {
    for (let x = wx0; x < wx1; x += sample) {
      const x2 = Math.min(wx1, x + sample);
      pts.push(x, hAt(x, z) + 2.2, z, x2, hAt(x2, z) + 2.2, z);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
  return new T.LineSegments(geo, new T.LineBasicMaterial({ color, transparent: true, opacity: 0.55 }));
}

export interface ModernSceneRig {
  root: T.Group;
  facadeMat: T.ShaderMaterial;
  layers: {
    buildings: T.Object3D;
    roadsSurface: T.Object3D;
    roadsBridges: T.Object3D;
    roadsTunnels: T.Object3D;
    rail: T.Object3D;
    parksAndWater: T.Object3D;
    grid100: T.Object3D;
  };
  dispose(): void;
}

export function buildModernScene(data: ModernDataset, relief: ReliefMode, gradeSeparated: boolean): ModernSceneRig {
  const hAt = reliefHeight(relief);
  const root = new T.Group();
  const terrain = buildTerrain(data, hAt);
  root.add(terrain);

  const parksAndWater = new T.Group();
  const parkMeshes = buildFlatPolys(
    data.parks.map((p) => ({
      ring: p.r,
      color: p.k === 'wood' ? [0.34, 0.52, 0.30] : [0.44, 0.64, 0.36],
    })),
    hAt,
    0.35,
  );
  const waterMeshes = buildFlatPolys(
    data.water.map((r) => ({ ring: r, color: [0.22, 0.50, 0.62] })),
    hAt,
    0.55,
  );
  parksAndWater.add(parkMeshes, waterMeshes);
  root.add(parksAndWater);

  const facadeMat = createFacadeMaterial();
  const buildings = buildBuildings(data, hAt, facadeMat);
  root.add(buildings);

  const roads = buildRoads(data, hAt, gradeSeparated);
  root.add(roads.surface, roads.bridges, roads.tunnels, roads.rail);

  const grid100 = buildGridOverlay(data, hAt, 100, '#ffcf5c');
  grid100.visible = false;
  root.add(grid100);

  return {
    root,
    facadeMat,
    layers: {
      buildings,
      roadsSurface: roads.surface,
      roadsBridges: roads.bridges,
      roadsTunnels: roads.tunnels,
      rail: roads.rail,
      parksAndWater,
      grid100,
    },
    dispose() {
      root.traverse((obj) => {
        if (obj instanceof T.Mesh || obj instanceof T.LineSegments) {
          if (obj instanceof T.InstancedMesh) obj.dispose();
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
    },
  };
}
