/**
 * Step B4A (docs/design/systems/campaign-3d-phase-b.md): the evening view's lit windows and pools of lamp light.
 *
 * Daytime shaders stay exactly as they are. Evening swaps in a second version of the same materials, so the switch
 * rebuilds no building and repaints no ground. Everything here is illustrative: brightness follows an area's recorded
 * power supply, but no single window or lamp says anything about a household, a vacancy or an outage.
 */
import * as T from 'three';
import { playableAreaOf, type GameState, type Slice } from '@sz/sim-core';
import type { Pair } from '@sz/spatial';
import type { Lamp } from './campaign-lamps.js';
import { powerView } from './views.js';

/** How brightly a place is lit: 0 dark, 1 full. `ALWAYS` marks a light that has no dark panes beside it. */
export type Glow = (x: number, z: number) => number;
export const ALWAYS = 2;
/** Land outside the playable areas has no recorded supply. It gets one steady, modest light. */
const UNRECORDED = .7;

const known = new WeakMap<GameState, Glow>();
/** Brightness from each area's share of the power it needs (`powerView`). Worked out once for each state. */
export function powerGlow(s: GameState, slice: Slice): Glow {
  let glow = known.get(s);
  if (!glow) {
    const areas = new Map(powerView(s, slice).areas.map(a => [a.id, a.local + a.delivered > 0 ? .25 + .75 * a.share : 0]));
    const cells = new Map<number, number>(), { width, height } = s.grid;
    glow = (x, z) => {
      const col = Math.round(x / 100), row = Math.round(z / 100), cell = row * width + col;
      if (col < 0 || row < 0 || col >= width || row >= height) return UNRECORDED;
      let v = cells.get(cell);
      if (v === undefined) cells.set(cell, v = areas.get(playableAreaOf(s, cell)) ?? UNRECORDED);
      return v;
    };
    known.set(s, glow);
  }
  return glow;
}

/** Colours the model builders use for glass and nothing else. A part in one of them can light up. */
const GLASS = new Set(['#273f43', '#46585d', '#4d6468', '#5a6a68', '#56635f', '#5d706f', '#7c97a1', '#8ea5a7', '#6e8893', '#87959f', '#78908c',
  // landmark kits
  '#5a6a6b', '#4a5557', '#4d4a44', '#3f4c50', '#3f474a', '#5b7079', '#5f6f77', '#54656d', '#40576b', '#5f7788', '#474c4c']);
export const isGlass = (color: string) => GLASS.has(color);
/** Lamp heads and the lit side windows. */
const LIGHTS = new Set(['#ffd583', '#e9e4d1']);
export const partGlow = (color: string, level: number) => !level ? 0 : LIGHTS.has(color) ? ALWAYS : isGlass(color) ? level : 0;

/** Pixels along each side of the lamp map. */
export const LAMP_MAP = 512;
/** Reach of one lamp's light on the ground, and how far past its post the head hangs, in metres. */
const POOL = 17, ARM = 2.8;

export interface LampMap { data: Uint8Array; /** West and north edge, and metres a side. */ box: readonly [number, number, number]; /** Lowest ground and the rise above it, in metres. */ low: number; rise: number }
/** A wall that stops light: a building's plan. */
export interface Shade { centre: Pair; yaw: number; width: number; depth: number }

/** Project a head and its wall into the wall's axes once per lamp. */
function blocker(s: Shade, x: number, z: number) {
  const c = Math.cos(s.yaw), n = Math.sin(s.yaw), w = s.width / 2, d = s.depth / 2;
  const u = c * (x - s.centre[0]) + n * (z - s.centre[1]);
  const v = c * (z - s.centre[1]) - n * (x - s.centre[0]);
  if (Math.abs(u) > w + POOL || Math.abs(v) > d + POOL) return;
  // Separating axes of a rectangle and segment: both wall axes and the segment normal.
  // Touching the front face alone is allowed. A thin pier anywhere along the ray still blocks.
  return (dx: number, dz: number) => {
    const a = (c * dx + n * dz) / 2, b = (c * dz - n * dx) / 2;
    return Math.abs(u + a) < w + Math.abs(a) && Math.abs(v + b) < d + Math.abs(b)
      && Math.abs(u * b - v * a) < w * Math.abs(b) + d * Math.abs(a);
  };
}

/**
 * Lamp light on the ground, seen from above: red is brightness, green the height of the lit ground. The square covers
 * the lamps in the picture and is anchored in world metres, so light stays under its lamp through a pan.
 * A building between the lamp and a spot keeps the light off it.
 */
export function lampMap(lamps: readonly Lamp[], ground: (x: number, z: number) => number, glow: Glow, shades: readonly Shade[] = [], size = LAMP_MAP): LampMap {
  const data = new Uint8Array(size * size * 4);
  if (!lamps.length) return { data, box: [0, 0, 1], low: 0, rise: 1 };
  const heads = lamps.map(({ at: [x, z], over: [u, v] }) => ({ x: x + u * ARM, z: z + v * ARM, y: ground(x, z), level: Math.min(1, glow(x, z)) }));
  const min = (f: (h: typeof heads[number]) => number) => heads.reduce((n, h) => Math.min(n, f(h)), Infinity), max = (f: (h: typeof heads[number]) => number) => -min(h => -f(h));
  const edge = POOL + 4, x0 = min(h => h.x) - edge, z0 = min(h => h.z) - edge;
  const side = Math.max(max(h => h.x) + edge - x0, max(h => h.z) + edge - z0, 200), step = side / size;
  const low = min(h => h.y), rise = Math.max(1, max(h => h.y) - low);
  // Look buildings up by hectare.
  const near = new Map<string, Shade[]>();
  const bucket = (x: number) => Math.floor(x / 100);
  for (const s of shades) {
    const r = Math.hypot(s.width, s.depth) / 2 + POOL;
    // Include intermediate buckets too, even for halls spanning several hectares.
    for (let i = bucket(s.centre[0] - r); i <= bucket(s.centre[0] + r); i++) {
      for (let j = bucket(s.centre[1] - r); j <= bucket(s.centre[1] + r); j++) {
        const k = i + ',' + j, list = near.get(k);
        if (list) list.push(s);
        else near.set(k, [s]);
      }
    }
  }
  for (const h of heads) {
    if (!h.level) continue;
    const walls = [];
    for (const s of near.get(bucket(h.x) + ',' + bucket(h.z)) ?? []) {
      const blocks = blocker(s, h.x, h.z);
      if (blocks) walls.push(blocks);
    }
    const reach = Math.ceil((POOL + 2 * step) / step), ci = Math.floor((h.x - x0) / step), cj = Math.floor((h.z - z0) / step);
    for (let j = Math.max(0, cj - reach); j <= Math.min(size - 1, cj + reach); j++) for (let i = Math.max(0, ci - reach); i <= Math.min(size - 1, ci + reach); i++) {
      const x = x0 + (i + .5) * step, z = z0 + (j + .5) * step, d = Math.hypot(x - h.x, z - h.z), at = 4 * (j * size + i);
      if (d > POOL + 2 * step) continue;
      if (!data[at]) data[at + 1] = Math.round(255 * (h.y - low) / rise);
      if (d >= POOL) continue;
      // The first wall on the way stays lit, and the ground behind it does not.
      if (walls.some(blocks => blocks(x - h.x, z - h.z))) continue;
      const f = 1 - d * d / (POOL * POOL);
      data[at] = Math.min(255, data[at]! + Math.round(255 * h.level * f * f));
    }
  }
  return { data, box: [x0, z0, side], low, rise };
}

const VERTEX_PARS = /* glsl */ `
varying vec3 vNightAt;
#ifdef SZ_PANES
attribute float aGlow;
varying float vGlow;
varying vec3 vPane;
#endif
`;
// Panes: one for each 3.4 m or so along a wall and each storey up it, whatever part the glass was drawn with.
const VERTEX_BODY = /* glsl */ `
{
  vec4 szAt = vec4(transformed, 1.0);
  #ifdef USE_INSTANCING
    szAt = instanceMatrix * szAt;
  #endif
  vNightAt = (modelMatrix * szAt).xyz;
  #ifdef SZ_PANES
  vGlow = abs(normal.y) > 0.5 ? 0.0 : aGlow;
  #ifdef USE_INSTANCING
    bool szSide = abs(normal.x) > 0.5;
    float szLong = szSide ? length(instanceMatrix[2].xyz) : length(instanceMatrix[0].xyz);
    vPane = vec3(((szSide ? position.z : position.x) + 0.5) * max(1.0, floor(szLong / 3.4 + 0.5)),
      (position.y + 0.5) * max(1.0, floor(length(instanceMatrix[1].xyz) / 3.3 + 0.5)),
      fract(dot(instanceMatrix[3].xyz, vec3(0.137, 0.291, 0.173)) + normal.x * 0.31 + normal.z * 0.17));
  #else
    vPane = vec3(dot(vNightAt.xz, vec2(-normal.z, normal.x)) / 3.6, vNightAt.y / 3.4, 0.0);
  #endif
  #endif
}
`;
const POOL_PARS = /* glsl */ `
varying vec3 vNightAt;
uniform sampler2D szLamps;
uniform vec3 szLampBox;
uniform vec2 szLampRise;
`;
const POOL_BODY = /* glsl */ `
{
  vec2 szUv = (vNightAt.xz - szLampBox.xy) / szLampBox.z;
  vec2 szPool = texture2D(szLamps, szUv).rg;
  if (szUv.x > 0.0 && szUv.y > 0.0 && szUv.x < 1.0 && szUv.y < 1.0) {
    float szHigh = vNightAt.y - (szLampRise.x + szPool.g * szLampRise.y);
    totalEmissiveRadiance += (diffuseColor.rgb + 0.05) * vec3(1.0, 0.72, 0.4) * szPool.r * 1.05 * (1.0 - smoothstep(4.0, 9.0, szHigh));
  }
}
`;
const PANE_PARS = /* glsl */ `
varying float vGlow;
varying vec3 vPane;
float szHash(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
// How clearly panes of this size show in the picture, given how fast they pass from pixel to pixel.
float szSharp(float fw) { return 1.0 - smoothstep(0.35, 0.9, fw); }
// About half the panes are lit. Far away they melt into patches and then their own average, so no block switches on at
// a zoom step.
vec3 szLit(vec2 pane, float fw, float seed) {
  vec3 cell = vec3(floor(pane), floor(seed * 97.0));
  float h = szHash(cell), tone = szHash(cell + 5.0);
  vec3 one = mix(vec3(1.0, 0.62, 0.28), vec3(0.86, 0.88, 0.72), step(0.72, tone)) * (0.55 + 0.45 * tone) * step(0.52, h);
  float some = mix(1.0, 0.25 + 1.5 * szHash(vec3(floor(pane / 4.0), cell.z + 9.0)), szSharp(fw * 0.25));
  return mix(vec3(0.38, 0.25, 0.12) * some, one, szSharp(fw));
}
`;
/** `glass` is how much of this spot is glass, and `pane` which pane it is. The derivative stays outside the branch. */
const panes = (glass: string, pane: string, seed: string) => /* glsl */ `
{
  vec2 szStep = fwidth(${pane});
  float szFast = max(szStep.x, szStep.y);
  if (vGlow > 1.5) totalEmissiveRadiance += vec3(1.0, 0.8, 0.5);
  else if (vGlow > 0.0) totalEmissiveRadiance += szLit(${pane}, szFast, ${seed}) * vGlow * (${glass});
}
`;

type Hook = (shader: T.WebGLProgramParametersWithUniforms, renderer: T.WebGLRenderer) => void;

/** One view's evening: its lamp map, and which materials wear the evening shader. */
export class Night {
  on = false;
  private modes = new WeakMap<T.Material, { evening: boolean }>();
  private texture = this.sheet(new Uint8Array(4), 1);
  private uniforms = { szLamps: { value: this.texture }, szLampBox: { value: new T.Vector3(0, 0, 1) }, szLampRise: { value: new T.Vector2(0, 1) } };

  private sheet(data: Uint8Array, size: number) {
    const t = new T.DataTexture(data, size, size);
    t.magFilter = t.minFilter = T.LinearFilter;
    t.needsUpdate = true;
    return t;
  }

  /** Put new light on the ground. The old picture is let go, so nothing piles up. */
  lamps({ data, box, low, rise }: LampMap) {
    this.texture.dispose();
    this.uniforms.szLamps.value = this.texture = this.sheet(data, Math.sqrt(data.length / 4));
    this.uniforms.szLampBox.value.set(...box);
    this.uniforms.szLampRise.value.set(low, rise);
  }

  /** Give everything in a group its day or evening shader. Only a material that must change is compiled again. */
  dress(root: T.Object3D) {
    root.traverse(o => {
      if (!(o instanceof T.Mesh)) return;
      const m: unknown = o.material;
      if (!(m instanceof T.MeshStandardMaterial || m instanceof T.MeshLambertMaterial)) return;
      const mode = this.modes.get(m);
      if ((mode?.evening ?? false) === this.on) return;
      if (!mode) {
        // An earlier hook may change its own key later (campaign-weather.ts), so ask it each time. Three's default key
        // is the hook's source text, which wrapping would change: read that once.
        const hook = m.onBeforeCompile as Hook, plain = m.customProgramCacheKey();
        const before = Object.hasOwn(m, 'customProgramCacheKey') ? m.customProgramCacheKey.bind(m) : () => plain;
        const windows = 'SZ_PLAIN_WALLS' in (m.defines ?? {}) || !!o.geometry.getAttribute('aGlow');
        const state = { evening: true };
        this.modes.set(m, state);
        // Three keeps the uniforms of the last compiled variant when switching back to a cached
        // program. Both variants need the same live entries even though only Evening samples them.
        m.onBeforeCompile = ((shader, renderer) => {
          hook.call(m, shader, renderer);
          if (state.evening) evening(shader, windows);
          Object.assign(shader.uniforms, this.uniforms);
        }) as Hook;
        m.customProgramCacheKey = () => state.evening ? `${before()}|evening-${windows ? 'panes' : 'pools'}-v1` : before();
      } else mode.evening = this.on;
      m.needsUpdate = true;
    });
  }

  dispose() { this.texture.dispose(); }
}

/** Add the evening to a built-in or wall shader. Without `windows` it gets the lamp light only. */
export function evening(shader: { vertexShader: string; fragmentShader: string }, windows = true) {
  const define = windows ? '#define SZ_PANES\n' : '';
  shader.vertexShader = shader.vertexShader.replace('#include <common>', `#include <common>\n${define}${VERTEX_PARS}`)
    .replace('#include <project_vertex>', `#include <project_vertex>\n${VERTEX_BODY}`);
  let frag = shader.fragmentShader.replace('#include <common>', `#include <common>\n${POOL_PARS}${windows ? PANE_PARS : ''}`);
  // The wall shader already knows where its glass is, bay by bay and floor by floor.
  const walls = frag.includes('diffuseColor.rgb = szOut;');
  if (walls) frag = frag.replace('void main() {', 'float szGlassNow = 0.0;\nvec2 szPaneNow = vec2(0.0);\nvoid main() {')
    .replace('diffuseColor.rgb = szOut;', 'diffuseColor.rgb = szOut;\n  szGlassNow = szGlassRole;\n  szPaneNow = szCell;');
  // Plain distant walls have no glass drawn on them, so one pane in the middle of each bay and storey stands for it.
  const across = (axis: 'x' | 'y', a: number, b: number) =>
    `smoothstep(${a - .04}, ${a + .04}, fract(vPane.${axis})) * (1.0 - smoothstep(${b - .04}, ${b + .04}, fract(vPane.${axis})))`;
  const lit = !windows ? '' : walls ? panes('szGlassNow', 'szPaneNow', 'vStyle.w')
    : `#ifdef SZ_PLAIN_WALLS\n${panes(`mix(0.2, ${across('x', .22, .78)} * ${across('y', .34, .76)}, szSharp(szFast))`, 'vPane.xy', '0.0')}\n#else\n${panes('1.0', 'vPane.xy', 'vPane.z')}\n#endif`;
  shader.fragmentShader = frag.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n${lit}${POOL_BODY}`);
}
