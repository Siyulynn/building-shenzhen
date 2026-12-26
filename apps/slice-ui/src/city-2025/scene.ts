/** Draws the 2025 city from its files: ground, water, green, roads and buildings (docs/design/systems/city-2025.md §3). */
import * as T from 'three';
import { readRoads, readRuns, readShapes, type BaseFile, type Building, type Ground, type Point } from './data.js';

type Rgb = readonly [number, number, number];
const CHUNK_M = 1000;
/** Small, low buildings further off than this are left out: they are a pixel or two high. */
export const FAR_M = 5200;
const BIG_M2 = 1500, TALL_M = 40;

const KIND_RGB: readonly Rgb[] = [
  [142, 170, 190], [186, 194, 200], [214, 202, 184], [196, 174, 150], [170, 174, 180], [212, 188, 160],
];
const GROUND_RGB: readonly Rgb[] = [[205, 200, 186], [134, 152, 104], [82, 112, 74]];
const SHEETS = { lawn: { rgb: [142, 172, 104], lift: .25 }, wood: { rgb: [94, 130, 84], lift: .3 }, water: { rgb: [92, 140, 160], lift: .4 } } as const;
//                 motorway trunk primary secondary tertiary residential unclassified living rail metro
const ROAD_M = [26, 22, 18, 13, 9.5, 6.5, 6.5, 6, 9, 8];
const ROAD_LIFT = [1.2, 1.15, 1.1, 1, .9, .8, .8, .75, .7, .7];

function hash(a: number, b: number): number {
  let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** Walls and roofs in one material. Normals come from the triangle itself, so a building costs 20 bytes a corner. */
export function facade(): T.ShaderMaterial {
  return new T.ShaderMaterial({
    uniforms: {
      uSun: { value: new T.Vector3(-.5, .72, .48).normalize() },
      uGuess: { value: 0 },
      uFog: { value: new T.Color('#cfdde4') },
      uFogFar: { value: 16000 },
    },
    vertexShader: /* glsl */ `
      attribute vec4 aTint;                                   // rgb, and kind + 8 when the height is a guess
      attribute vec2 aWall;                                   // tenths of a metre along the wall and up it; a roof is 65535 up
      varying vec3 vPos; varying vec3 vTint; varying float vKind; varying vec2 vWall;
      void main() {
        vPos = position; vTint = aTint.rgb / 255.0; vKind = aTint.a; vWall = aWall / 10.0;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uSun; uniform float uGuess; uniform vec3 uFog; uniform float uFogFar;
      varying vec3 vPos; varying vec3 vTint; varying float vKind; varying vec2 vWall;
      void main() {
        vec3 n = normalize(cross(dFdx(vPos), dFdy(vPos)));
        vec3 toEye = normalize(cameraPosition - vPos);
        if (dot(n, toEye) < 0.0) n = -n;
        bool guess = vKind > 7.5;
        float kind = guess ? vKind - 8.0 : vKind;
        vec3 c = vTint * vTint;                               // near enough to linear light
        if (vWall.y < 6000.0) {
          float floorM = kind < 1.5 ? 3.9 : 3.1, bay = kind < 0.5 ? 2.2 : kind < 1.5 ? 3.2 : kind < 3.5 ? 3.0 : 4.6;
          vec2 g = vec2(vWall.x / bay, vWall.y / floorM), f = fract(g);
          float fw = max(fwidth(g.x), fwidth(g.y)), near = 1.0 - smoothstep(0.25, 0.7, fw);
          float win = smoothstep(0.2, 0.26, f.y) * (1.0 - smoothstep(0.78, 0.84, f.y));
          if (kind > 0.5) win *= smoothstep(0.16, 0.22, f.x) * (1.0 - smoothstep(0.78, 0.84, f.x));
          float share = kind < 0.5 ? 0.8 : kind < 1.5 ? 0.5 : 0.36;
          vec3 glass = kind < 1.5 ? vec3(0.13, 0.23, 0.31) : vec3(0.12, 0.15, 0.18);
          float shine = pow(1.0 - max(dot(n, toEye), 0.0), 3.0);
          glass = mix(glass, uFog * uFog, 0.15 + 0.5 * shine);
          c = mix(c, glass, mix(share * 0.75, win * 0.9, near));
          c *= 0.62 + 0.38 * smoothstep(0.0, 14.0, vWall.y);  // streets are darker than rooftops
        } else c *= 0.92;
        if (uGuess > 0.5) c = mix(c, guess ? vec3(0.86, 0.42, 0.12) : vec3(0.10, 0.36, 0.46), 0.72);
        vec3 lit = c * (vec3(0.40, 0.46, 0.54) * (0.6 + 0.4 * n.y) + vec3(1.0, 0.92, 0.78) * max(dot(n, uSun), 0.0));
        float d = distance(cameraPosition, vPos);
        gl_FragColor = vec4(mix(lit * 1.15, uFog, 0.85 * smoothstep(uFogFar * 0.15, uFogFar, d)), 1.0);
        #include <colorspace_fragment>
      }`,
    side: T.DoubleSide,
  });
}

export class Mesher {
  pos: number[] = []; tint: number[] = []; wall: number[] = []; index: number[] = [];
  add(x: number, y: number, z: number, rgb: Rgb, kind: number, along = 0, up = 65535): number {
    this.pos.push(x, y, z); this.tint.push(rgb[0], rgb[1], rgb[2], kind); this.wall.push(Math.min(65534, along * 10), up === 65535 ? up : Math.min(59000, up * 10));
    return this.pos.length / 3 - 1;
  }
  mesh(material: T.Material): T.Mesh {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('aTint', new T.BufferAttribute(new Uint8Array(this.tint), 4));
    g.setAttribute('aWall', new T.BufferAttribute(new Uint16Array(this.wall), 2));
    g.setIndex(this.index);
    g.computeBoundingSphere();
    return new T.Mesh(g, material);
  }
}

export function areaOf(ring: readonly Point[]): number {
  let a = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) a += ring[j]![0] * ring[i]![1] - ring[i]![0] * ring[j]![1];
  return a / 2;
}

/** Height a building's own ground is taken at: the middle of its corners. */
export function footing(ring: readonly Point[], ground: Ground): { low: number; mid: number } {
  let low = Infinity, high = -Infinity;
  for (const [x, z] of ring) { const y = ground.at(x, z); low = Math.min(low, y); high = Math.max(high, y); }
  return { low, mid: (low + high) / 2 };
}

function raise(m: Mesher, b: Building, ground: Ground): void {
  const { low, mid } = footing(b.ring, ground), base = b.foot ? mid + b.foot : low - 1, top = mid + b.top;
  const [x0, z0] = b.ring[0]!, shade = .9 + .18 * hash(Math.round(x0), Math.round(z0));
  const rgb = KIND_RGB[b.kind]!.map((v) => Math.min(255, v * shade)) as unknown as Rgb, kind = b.kind + (b.guessed ? 8 : 0);
  let along = 0;
  for (let i = 0; i < b.ring.length; i++) {
    const [ax, az] = b.ring[i]!, [bx, bz] = b.ring[(i + 1) % b.ring.length]!, len = Math.hypot(bx - ax, bz - az);
    const v = m.add(ax, base, az, rgb, kind, along, 0);
    m.add(bx, base, bz, rgb, kind, along + len, 0);
    m.add(bx, top, bz, rgb, kind, along + len, top - base);
    m.add(ax, top, az, rgb, kind, along, top - base);
    m.index.push(v, v + 1, v + 2, v, v + 2, v + 3);
    along += len;
  }
  const first = m.pos.length / 3;
  for (const [x, z] of b.ring) m.add(x, top, z, rgb, kind);
  for (const t of T.ShapeUtils.triangulateShape(b.ring.map(([x, z]) => new T.Vector2(x, z)), [])) m.index.push(first + t[0]!, first + t[1]!, first + t[2]!);
}

export interface BuildingGroup extends T.Group { userData: { small: T.Mesh[] } }

/** One district's buildings in kilometre blocks, the small ones apart so they can be left out from afar. */
export function buildDistrict(buildings: readonly Building[], ground: Ground, material: T.Material): BuildingGroup {
  const blocks = new Map<string, Mesher>(), group = new T.Group() as BuildingGroup;
  group.userData = { small: [] };
  for (const b of buildings) {
    if (b.ring.length < 3 || b.top - b.foot < .5) continue;
    const big = b.top >= TALL_M || Math.abs(areaOf(b.ring)) >= BIG_M2, [x, z] = b.ring[0]!;
    const key = `${Math.floor(x / CHUNK_M)},${Math.floor(z / CHUNK_M)},${big ? 1 : 0}`;
    if (!blocks.has(key)) blocks.set(key, new Mesher());
    raise(blocks.get(key)!, b, ground);
  }
  for (const [key, m] of blocks) {
    const mesh = m.mesh(material);
    group.add(mesh);
    if (key.endsWith('0')) group.userData.small.push(mesh);
  }
  return group;
}

/** Leave out small buildings far from the camera. */
export function thin(group: BuildingGroup, eye: T.Vector3): void {
  for (const m of group.userData.small) {
    const s = m.geometry.boundingSphere!;
    m.visible = s.center.distanceTo(eye) - s.radius < FAR_M;
  }
}

function plain(pos: number[], rgb: number[], index: number[], opts: T.MeshLambertMaterialParameters = {}): T.Mesh {
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new T.BufferAttribute(new Uint8Array(rgb), 3, true));
  g.setIndex(index);
  g.computeVertexNormals();
  const c = g.getAttribute('color') as T.BufferAttribute, k = new T.Color();
  for (let i = 0; i < c.count; i++) {
    k.setRGB(c.getX(i), c.getY(i), c.getZ(i), T.SRGBColorSpace);
    c.setXYZ(i, k.r, k.g, k.b);
  }
  return new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide, ...opts }));
}

export function buildGround(ground: Ground): T.Mesh {
  const { grid } = ground, pos: number[] = [], rgb: number[] = [], index: number[] = [];
  for (let j = 0; j < grid.h; j++) for (let i = 0; i < grid.w; i++) {
    const y = ground.node(i, j), t = Math.max(0, Math.min(1, (y - 14) / 30)), u = Math.max(0, Math.min(1, (y - 60) / 160));
    pos.push(100 * (grid.x + i), y, 100 * (grid.z + j));
    for (let k = 0; k < 3; k++) {
      const low = GROUND_RGB[0]![k]! + (GROUND_RGB[1]![k]! - GROUND_RGB[0]![k]!) * t;
      rgb.push(low + (GROUND_RGB[2]![k]! - low) * u);
    }
    if (i < grid.w - 1 && j < grid.h - 1) {
      const v = j * grid.w + i;
      index.push(v, v + grid.w, v + 1, v + 1, v + grid.w, v + grid.w + 1);
    }
  }
  return plain(pos, rgb, index);
}

export function buildSheets(base: BaseFile, ground: Ground): T.Group {
  const group = new T.Group(), { grid } = ground;
  for (const name of ['lawn', 'wood', 'water'] as const) {
    const { rgb, lift } = SHEETS[name], pos: number[] = [], col: number[] = [], index: number[] = [];
    const put = (x: number, z: number) => { pos.push(x, ground.at(x, z) + lift, z); col.push(...rgb); };
    for (const code of readRuns(base.sheets[name].whole)) {
      const cell = code >> 1, x = 100 * (grid.x + cell % grid.w), z = 100 * (grid.z + Math.floor(cell / grid.w)), v = pos.length / 3;
      if (code & 1) { put(x + 100, z + 100); put(x + 100, z); put(x, z + 100); } else { put(x, z); put(x, z + 100); put(x + 100, z); }
      index.push(v, v + 1, v + 2);
    }
    for (const rings of readShapes(base.sheets[name].cut)) {
      const v = pos.length / 3, flat = rings.map((r) => r.map(([x, z]) => new T.Vector2(x, z)));
      for (const r of rings) for (const [x, z] of r) put(x, z);
      for (const t of T.ShapeUtils.triangulateShape(flat[0]!, flat.slice(1))) index.push(v + t[0]!, v + t[2]!, v + t[1]!);
    }
    const mesh = plain(pos, col, index, { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
    (mesh.geometry.getAttribute('normal') as T.BufferAttribute).array.forEach((_, i, a) => { if (name === 'water') (a as Float32Array)[i] = i % 3 === 1 ? 1 : 0; });
    group.add(mesh);
  }
  return group;
}

export interface RoadLayers { ground: T.Mesh; raised: T.Group; rail: T.Mesh; under: T.Mesh }

export function buildRoads(roads: ReturnType<typeof readRoads>, ground: Ground): RoadLayers {
  const make = () => ({ pos: [] as number[], rgb: [] as number[], index: [] as number[] });
  const buf = { ground: make(), raised: make(), rail: make(), under: make() }, piers: [number, number, number, number][] = [];
  for (const r of roads) {
    const rail = r.cls >= 8, b = r.under === 2 ? buf.under : r.under === 1 ? buf.raised : rail ? buf.rail : buf.ground, half = ROAD_M[r.cls]! / 2;
    const rgb: Rgb = r.under === 2 ? [88, 176, 200] : r.cls === 8 ? [128, 104, 92] : r.cls === 9 ? [98, 134, 146]
      : r.under === 1 ? [150, 150, 148] : r.cls < 2 ? [104, 110, 116] : r.cls < 5 ? [118, 122, 126] : [156, 156, 152];
    const n = r.line.length;
    let since = 20, prev = -1;
    for (let i = 0; i < n; i++) {
      const [x, z] = r.line[i]!, [ax, az] = r.line[Math.max(0, i - 1)]!, [cx, cz] = r.line[Math.min(n - 1, i + 1)]!;
      const l1 = Math.hypot(x - ax, z - az) || 1, l2 = Math.hypot(cx - x, cz - z) || 1;
      let nx = (i ? -(z - az) / l1 : 0) + (i < n - 1 ? -(cz - z) / l2 : 0), nz = (i ? (x - ax) / l1 : 0) + (i < n - 1 ? (cx - x) / l2 : 0);
      const len = Math.hypot(nx, nz) || 1, bend = i && i < n - 1 ? Math.max(.6, len / 2) : 1;
      nx *= half / len / bend; nz *= half / len / bend;
      const g = ground.at(x, z), y = g + r.up[i]! + ROAD_LIFT[r.cls]!, sides = r.up[i]! > .5 || r.under === 1;
      const skirt = r.under === 1 ? y - 1.3 : g - .5;
      const v = b.pos.length / 3;
      b.pos.push(x + nx, y, z + nz, x - nx, y, z - nz, x + nx, sides ? skirt : y, z + nz, x - nx, sides ? skirt : y, z - nz);
      for (let k = 0; k < 4; k++) { const s = k < 2 ? 1 : .72; b.rgb.push(rgb[0] * s, rgb[1] * s, rgb[2] * s); }
      if (prev >= 0) {
        b.index.push(prev, prev + 1, v + 1, prev, v + 1, v);
        if (sides || r.up[i - 1]! > .5) b.index.push(prev, v, v + 2, prev, v + 2, prev + 2, prev + 1, prev + 3, v + 3, prev + 1, v + 3, v + 1);
        since += l1;
        if (r.under === 1 && r.up[i]! > 4 && since > 38) { since = 0; piers.push([x, z, g - 1, y - 1.2]); }
      }
      prev = v;
    }
  }
  const mesh = (b: ReturnType<typeof make>, o?: T.MeshLambertMaterialParameters) => plain(b.pos, b.rgb, b.index, o);
  const raised = new T.Group();
  raised.add(mesh(buf.raised));
  const posts = new T.InstancedMesh(new T.CylinderGeometry(1, 1.2, 1, 6), new T.MeshLambertMaterial({ color: '#a5a49e' }), piers.length), o = new T.Object3D();
  piers.forEach(([x, z, y0, y1], i) => { o.position.set(x, (y0 + y1) / 2, z); o.scale.set(1, Math.max(1, y1 - y0), 1); o.updateMatrix(); posts.setMatrixAt(i, o.matrix); });
  raised.add(posts);
  return { ground: mesh(buf.ground), raised, rail: mesh(buf.rail), under: mesh(buf.under, { transparent: true, opacity: .6 }) };
}

/** The game's 100 m squares around `at`, laid on the ground. */
export function buildGrid(ground: Ground, at: Point): T.LineSegments {
  const pos: number[] = [], x0 = Math.round(at[0] / 100) * 100 - 2050, z0 = Math.round(at[1] / 100) * 100 - 2050;
  const put = (x: number, z: number) => pos.push(x, ground.at(x, z) + 2, z);
  for (let a = 0; a <= 41; a++) for (let b = 0; b < 82; b++) {
    put(x0 + a * 100, z0 + b * 50); put(x0 + a * 100, z0 + b * 50 + 50);
    put(x0 + b * 50, z0 + a * 100); put(x0 + b * 50 + 50, z0 + a * 100);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  return new T.LineSegments(g, new T.LineBasicMaterial({ color: '#a8641c', transparent: true, opacity: .6 }));
}

export function discard(root: T.Object3D): void {
  root.traverse((o) => {
    if (!(o instanceof T.Mesh || o instanceof T.LineSegments)) return;
    if (o instanceof T.InstancedMesh) o.dispose();
    o.geometry.dispose();
    for (const m of Array.isArray(o.material) ? o.material : [o.material]) m.dispose();
  });
}
