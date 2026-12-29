import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { surface } from './campaign-relief.js';
import type { CampaignLod } from './campaign-lod.js';
import { openBox } from './pilot/station-kit.js';
import {
  DEFAULT_CROWD_STYLE, PERIOD_BUSES, PERIOD_LORRIES, PERIOD_SHIRTS, PERIOD_VANS,
  TRIP_COLOUR, type CrowdStyle,
} from './street-colours.js';
import { FIGURES, MOST_DRAWN, isDrawn, keepShare, poseOf, type Figure, type FigureKind, type StreetLife } from './street-life.js';

/**
 * Multi-part figure blocks: [x, y, z, width, height, length, baseHex, tintWeight].
 * Metres, facing +z, standing on y = 0.
 * `tintWeight = 1` multiplies by the per-instance colour (shirt / vehicle paint / trip tint);
 * `tintWeight = 0` keeps its natural material colour (trousers, skin, wheels, glass, canvas).
 */
type Block = readonly [number, number, number, number, number, number, string, number];

const BLOCKS: Readonly<Record<FigureKind, readonly Block[]>> = {
  // ~2.4 m human silhouette (crisp next to 3.1 m storeys, matching campaign-streets prop feel)
  walker: [
    [0, .54, 0, .54, 1.08, .44, '#32383d', 0],      // dark trousers
    [0, 1.48, 0, .80, .86, .54, '#ffffff', 1],     // shirt (tinted per instance)
    [0, 2.12, 0, .46, .46, .46, '#d69c72', 0],     // head
    [0, 2.38, 0, .68, .15, .68, '#e8cb84', 0],     // sunlit straw hat / cap brim
  ],
  // ~2.35 m bicycle + leaning rider (wheels & frame always stay drawn)
  bike: [
    [0, .44, .78, .16, .88, .88, '#232628', 0],    // front wheel
    [0, .44, -.78, .16, .88, .88, '#232628', 0],   // rear wheel
    [0, .84, 0, .18, .18, 1.56, '#3b4145', 0],     // frame
    [0, 1.52, -.08, .74, .86, .56, '#ffffff', 1],  // rider shirt
    [0, 2.12, .08, .44, .44, .44, '#d69c72', 0],   // head
    [0, 2.36, .08, .76, .15, .76, '#edd086', 0],   // sunlit straw hat
  ],
  // ~5.0 m 1980s minibus / work-unit van
  van: [
    [0, .42, 0, 2.15, .58, 4.35, '#282b2c', 0],    // chassis & tyres
    [0, 1.24, -.08, 2.25, 1.20, 5.00, '#ffffff', 1], // body (tinted)
    [0, 1.60, 2.12, 2.02, .60, .86, '#384850', 0], // windshield
    [0, 1.92, -.12, 2.12, .18, 4.65, '#f0eadb', 0], // sunlit pale roof
  ],
  // ~7.2 m classic Jiefang / Dongfeng cargo lorry (cab + khaki canvas cargo bed)
  lorry: [
    [0, .46, 0, 2.35, .72, 6.65, '#272a2b', 0],    // chassis & tyres
    [0, 1.82, -1.02, 2.58, 1.98, 4.65, '#d9c79e', 0], // sunlit canvas / timber bed
    [0, 1.54, 2.46, 2.38, 1.48, 1.88, '#ffffff', 1], // cab (tinted)
    [0, 1.82, 3.02, 2.14, .56, .82, '#36464e', 0], // cab windshield
  ],
  // ~10.6 m classic 1980s two-tone municipal bus (cream upper, painted skirt, dark window band)
  bus: [
    [0, .50, 0, 2.58, .74, 9.9, '#272a2b', 0],     // chassis & tyres
    [0, 1.36, 0, 2.74, 1.14, 10.6, '#ffffff', 1],  // lower painted skirt (tinted)
    [0, 2.28, 0, 2.76, .72, 10.2, '#33424a', 0],   // dark window band
    [0, 2.84, 0, 2.70, .50, 10.5, '#f0e8d6', 0],   // sunlit cream upper roof
  ],
};

// Footprints and heights for semi-transparent sun-angled ground shadows.
// Matches campaign-three.ts sun position (-2300, 1640, -240): light travels toward (+2300, -1640, +240).
const SUN_LEN = Math.hypot(2300, 240);
const SUN_X = 2300 / SUN_LEN, SUN_Z = 240 / SUN_LEN;
const SUN_YAW = Math.atan2(SUN_X, SUN_Z);
const SHADOW_PER_H = SUN_LEN / 1640; // ~1.41

const KIND_BOX: Readonly<Record<FigureKind, { w: number; l: number; h: number; vehicle: boolean }>> = {
  walker: { w: .80, l: .80, h: 2.40, vehicle: false },
  bike: { w: .92, l: 2.20, h: 2.35, vehicle: false },
  van: { w: 2.32, l: 5.10, h: 2.05, vehicle: true },
  lorry: { w: 2.65, l: 7.30, h: 2.78, vehicle: true },
  bus: { w: 2.82, l: 10.75, h: 3.05, vehicle: true },
};

function solid(blocks: readonly Block[]) {
  const c = new T.Color();
  const parts = blocks.map(([x, y, z, w, h, d, hex, tint]) => {
    const g = openBox(w, h, d).translate(x, y, z);
    c.set(hex);
    const n = g.getAttribute('position').count;
    const cols = new Float32Array(n * 3);
    const tints = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      cols[i * 3] = c.r; cols[i * 3 + 1] = c.g; cols[i * 3 + 2] = c.b;
      tints[i] = tint;
    }
    g.setAttribute('color', new T.BufferAttribute(cols, 3));
    g.setAttribute('aTint', new T.BufferAttribute(tints, 1));
    return g;
  });
  const whole = mergeGeometries(parts);
  for (const p of parts) p.dispose();
  return whole;
}

/** Soft radial oval or rounded-box alpha texture for semi-transparent ground shadows. */
function makeShadowTexture(roundedRect: boolean): T.CanvasTexture {
  const size = 64, canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);
  if (roundedRect) {
    const pad = 10;
    ctx.filter = 'blur(4px)';
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.roundRect(pad, pad, size - 2 * pad, size - 2 * pad, 10);
    ctx.fill();
  } else {
    const g = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2 - 2);
    g.addColorStop(0, 'rgba(0,0,0,0.92)');
    g.addColorStop(0.55, 'rgba(0,0,0,0.52)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new T.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * How much larger than life a figure is drawn at this zoom. The diorama stays close to true scale. The trip lens is a map:
 * its figures grow as the view widens, so the fullest road can still be picked out from far off.
 */
export function zoomBoost(style: CrowdStyle, kind: FigureKind, scale: number): number {
  const clamp = T.MathUtils.clamp;
  if (style === 'lens') return 1 + 1.8 * clamp((2.75 - scale) / 2.27, 0, 1);   // 1x near, about 2.2x at the opening zoom, 2.8x furthest out
  if (kind === 'walker' || kind === 'bike') {
    return 1 + 0.72 * clamp((2.5 - scale) / 2.0, 0, 1);   // 1.0x near -> ~1.45x default (1.24) -> 1.72x max far
  }
  return 1 + 0.32 * clamp((2.1 - scale) / 1.6, 0, 1);     // 1.0x near -> ~1.17x default (1.24) -> 1.32x max far
}

function pick<TVal>(list: readonly TVal[], tone: number): TVal {
  return list[Math.floor(tone * list.length) % list.length]!;
}

function colourFor(style: CrowdStyle, f: Figure): string {
  if (style === 'lens') return TRIP_COLOUR[f.trip];
  // the diorama's mix
  const tone = f.tone ?? f.rank;
  if (f.kind === 'walker' || f.kind === 'bike') return pick(PERIOD_SHIRTS, tone);
  if (f.kind === 'van') return pick(PERIOD_VANS, tone);
  if (f.kind === 'lorry') return pick(PERIOD_LORRIES, tone);
  return pick(PERIOD_BUSES, tone);
}

/** Priority order when sorting visible figures so buses & lorries stay visible while crowds thin fairly across all roads. */
const priorityOf = (k: FigureKind) => (k === 'bus' ? 0 : k === 'lorry' ? 1 : k === 'van' ? 2 : 3);

/** The moving layer: 5 instanced figure meshes + 2 instanced semi-transparent sun-shadow meshes. */
export class Crowd {
  readonly group = new T.Group();
  private style: CrowdStyle = DEFAULT_CROWD_STYLE;
  private tintAllUniform = { value: 0 };
  private material: T.MeshStandardMaterial;
  private meshes: Record<FigureKind, T.InstancedMesh>;
  private ovalShadowTex: T.CanvasTexture;
  private rectShadowTex: T.CanvasTexture;
  private ovalShadowMat: T.MeshBasicMaterial;
  private rectShadowMat: T.MeshBasicMaterial;
  private ovalShadows: T.InstancedMesh;
  private rectShadows: T.InstancedMesh;

  private near: Figure[] = [];
  private keepRoad = 1;
  private keepLocal = 1;
  private life: StreetLife | undefined;
  private bridges: ReadonlySet<number> = new Set();
  private blocked: ((x: number, z: number, margin: number) => boolean) | undefined;
  private onBoard: ReadonlySet<number> = new Set();
  private at = new T.Object3D();
  private tint = new T.Color();

  constructor(initialStyle: CrowdStyle = DEFAULT_CROWD_STYLE, private ground: (x: number, z: number) => number = surface) {
    this.style = initialStyle;
    const tintAll = this.tintAllUniform;
    this.material = new T.MeshStandardMaterial({ vertexColors: true, roughness: .9, metalness: 0 });
    this.material.onBeforeCompile = (shader) => {
      shader.uniforms.uTintAll = tintAll;
      shader.vertexShader = shader.vertexShader
        .replace('#include <color_pars_vertex>', '#include <color_pars_vertex>\nattribute float aTint;\nuniform float uTintAll;')
        .replace(
          '#include <color_vertex>',
          `#if defined( USE_COLOR_ALPHA )
            vColor = vec4( 1.0 );
          #elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
            vColor = vec3( 1.0 );
          #endif
          #ifdef USE_COLOR
            vColor *= color;
          #endif
          #ifdef USE_INSTANCING_COLOR
            vColor.xyz = mix( vColor.xyz * mix( vec3( 1.0 ), instanceColor.xyz, aTint ), instanceColor.xyz, uTintAll );
          #endif`,
        );
    };
    this.material.customProgramCacheKey = () => 'crowd-selective-tint';

    this.meshes = Object.fromEntries(FIGURES.map((k) => {
      const m = new T.InstancedMesh(solid(BLOCKS[k]), this.material, MOST_DRAWN);
      m.setColorAt(0, new T.Color());
      m.count = 0;
      m.frustumCulled = false;
      m.renderOrder = 2;
      this.group.add(m);
      return [k, m];
    })) as unknown as Record<FigureKind, T.InstancedMesh>;

    // Semi-transparent ground shadows matching the scene sun angle.
    const flatQuad = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    this.ovalShadowTex = makeShadowTexture(false);
    this.rectShadowTex = makeShadowTexture(true);
    const makeShadowMat = (map: T.CanvasTexture) => new T.MeshBasicMaterial({
      map, color: '#1b1b16', transparent: true, opacity: .34, depthWrite: false,
      polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    });
    this.ovalShadowMat = makeShadowMat(this.ovalShadowTex);
    this.rectShadowMat = makeShadowMat(this.rectShadowTex);
    this.ovalShadows = new T.InstancedMesh(flatQuad, this.ovalShadowMat, MOST_DRAWN);
    this.rectShadows = new T.InstancedMesh(flatQuad.clone(), this.rectShadowMat, MOST_DRAWN);
    for (const sm of [this.ovalShadows, this.rectShadows]) {
      sm.count = 0;
      sm.frustumCulled = false;
      sm.renderOrder = 1;
      this.group.add(sm);
    }
    this.applyStyle();
  }

  get busy() { return this.near.length > 0; }
  get drawn() { return FIGURES.reduce((n, k) => n + this.meshes[k].count, 0); }
  get currentStyle() { return this.style; }

  setStyle(next: CrowdStyle) {
    if (this.style === next) return;
    this.style = next;
    this.applyStyle();
  }

  private applyStyle() {
    this.tintAllUniform.value = this.style === 'lens' ? .65 : 0;
  }

  /** Choose who could be seen from here. Call it when the city or the camera's view changes. */
  look(life: StreetLife, bridges: ReadonlySet<number>, onBoard: ReadonlySet<number>, lod: CampaignLod,
    blocked?: (x: number, z: number, margin: number) => boolean) {
    this.blocked = blocked;
    [this.life, this.bridges, this.onBoard] = [life, bridges, onBoard];
    const seen = life.lanes.map((l) => l.points.some((p, i) => onBoard.has(l.cells[i]!) && lod.includes(p, 60)));
    const isLocal = (f: Figure) => !!life.lanes[f.lane]?.footpath;
    const inView = life.figures.filter((f) => seen[f.lane]);
    const visibleAt0 = inView.filter((f) => { const p = poseOf(life, f, 0); return onBoard.has(p.cell) && lod.includes([p.x, p.z], 60); });
    const localAt0 = visibleAt0.filter(isLocal);
    const roadAt0 = visibleAt0.filter((f) => !isLocal(f));
    const vehicles = roadAt0.filter((f) => f.kind !== 'walker' && f.kind !== 'bike').length;
    const room = Math.max(0, MOST_DRAWN - vehicles);
    // Reserve a fair share of the pedestrian budget for neighborhood walkways so busy main roads never starve villages and blocks.
    const localBudget = Math.min(localAt0.length, Math.floor(room * .35));
    const roadBudget = Math.max(0, room - localBudget);
    this.keepLocal = localAt0.length ? Math.min(1, localBudget / localAt0.length) : 1;
    this.keepRoad = keepShare(roadAt0, vehicles + roadBudget);
    // Sort by priority (vehicles first), then interleaved rank so both roads and neighborhoods stay within MOST_DRAWN.
    this.near = inView.sort((a, b) => (priorityOf(a.kind) - priorityOf(b.kind)) || (a.rank - b.rank));
  }

  /** Put everyone where they are after `seconds`. */
  step(seconds: number, lod: CampaignLod) {
    const at = this.at, tint = this.tint;
    const count = Object.fromEntries(FIGURES.map((k) => [k, 0])) as Record<FigureKind, number>;
    let all = 0, ovalCount = 0, rectCount = 0;
    const life = this.life!;
    for (const f of this.near) {
      if (all >= MOST_DRAWN) break;
      const keep = life.lanes[f.lane]?.footpath ? this.keepLocal : this.keepRoad;
      if (!isDrawn(f, keep)) continue;
      const p = poseOf(life, f, seconds);
      if (!this.onBoard.has(p.cell) || !lod.includes([p.x, p.z], 0)) continue;
      // Suppress only this pose and its shadow. Keep the lane, clock and deck traffic.
      const deck = this.bridges.has(p.cell) && !p.groundLevel;
      if (!deck && this.blocked?.(p.x, p.z, KIND_BOX[f.kind].w / 2)) continue;
      const lift = deck ? 2.78 : (p.groundLevel || p.oldTown) ? .04 : (f.kind === 'walker' ? .40 : .56);
      const groundY = this.ground(p.x, p.z) + lift;
      const scale = Math.max(.01, p.size) * zoomBoost(this.style, f.kind, lod.scale);

      const mesh = this.meshes[f.kind], i = count[f.kind]++;
      at.position.set(p.x, groundY, p.z);
      at.rotation.set(0, p.yaw, 0);
      at.scale.setScalar(scale);
      at.updateMatrix();
      mesh.setMatrixAt(i, at.matrix);
      mesh.setColorAt(i, tint.set(colourFor(this.style, f)));

      // Grounded semi-transparent sun shadow.
      const box = KIND_BOX[f.kind];
      const shY = groundY + .03;
      if (box.vehicle) {
        const shift = box.h * scale * .32;
        at.position.set(p.x + SUN_X * shift, shY, p.z + SUN_Z * shift);
        at.rotation.set(0, p.yaw, 0);
        at.scale.set(box.w * scale * 1.24, 1, box.l * scale * 1.12);
        at.updateMatrix();
        this.rectShadows.setMatrixAt(rectCount++, at.matrix);
      } else {
        const len = box.h * scale * SHADOW_PER_H * .88;
        const shift = len * .36;
        at.position.set(p.x + SUN_X * shift, shY, p.z + SUN_Z * shift);
        at.rotation.set(0, SUN_YAW, 0);
        at.scale.set(box.w * scale * 1.15, 1, Math.max(box.l * scale, len));
        at.updateMatrix();
        this.ovalShadows.setMatrixAt(ovalCount++, at.matrix);
      }
      all++;
    }
    for (const k of FIGURES) {
      const m = this.meshes[k];
      m.count = count[k];
      m.instanceMatrix.needsUpdate = true;
      m.instanceColor!.needsUpdate = true;
    }
    this.ovalShadows.count = ovalCount;
    this.ovalShadows.instanceMatrix.needsUpdate = true;
    this.rectShadows.count = rectCount;
    this.rectShadows.instanceMatrix.needsUpdate = true;
  }

  dispose() {
    this.group.removeFromParent();
    for (const k of FIGURES) { this.meshes[k].geometry.dispose(); this.meshes[k].dispose(); }
    this.material.dispose();
    this.ovalShadows.geometry.dispose(); this.ovalShadows.dispose();
    this.rectShadows.geometry.dispose(); this.rectShadows.dispose();
    this.ovalShadowMat.dispose(); this.rectShadowMat.dispose();
    this.ovalShadowTex.dispose(); this.rectShadowTex.dispose();
  }
}

/** How often the figures move, and how slow a computer may be before they stand still instead. */
const EVERY_MS = 50, TOO_SLOW_MS = 150, TRIES = 20;
/** The figures' own clock. It asks for a frame only when one is due, and gives up on a computer that cannot keep up. */
export class StreetClock {
  seconds = 0;
  private last: number | undefined;
  private slow = 0;
  get still() { return this.slow >= TRIES; }
  /** True when a step is due at `now`. */
  due(now: number) { return this.last === undefined || now - this.last >= EVERY_MS; }
  step(now: number) {
    const gap = this.last === undefined ? 0 : now - this.last;
    this.last = now;
    // a long gap is a hidden tab or a rebuilt city, not a slow computer
    if (gap > TOO_SLOW_MS && gap < 2000) this.slow++;
    else if (gap && this.slow) this.slow--;
    this.seconds += Math.min(gap, 250) / 1000;
  }
  /** Pause between interaction frames without resetting the slow-computer counter. */
  suspend() { this.last = undefined; }
  /** Coming back to the 3D view gives a slow computer another try. */
  pause() { this.last = undefined; this.slow = 0; }
}
