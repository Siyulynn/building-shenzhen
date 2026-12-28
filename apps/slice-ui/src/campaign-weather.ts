/**
 * Step B3A (docs/design/systems/campaign-b3a-weather.md): how surfaces look when wet.
 *
 * One `Weather` serves one view, as its surface consumer. It reads the shared surface roles and nothing else: no colour,
 * zone, date or forecast. A dry view keeps its own shaders and uploads nothing. The first wet view adds a second version of
 * the tagged materials, and going back to a dry light brings the first version back. A part with no role always stays dry.
 */
import * as T from 'three';
import type { DaylightPreset } from './campaign-daylight.js';
import type { SurfaceConsumer } from './campaign-surface-view.js';
import { SURFACE_ROLES, SurfaceRole, type SurfaceGrid } from './campaign-surfaces.js';

export interface WetLook {
  /** What is left of the dry colour. */
  readonly dim: number;
  /** Share of the surface that shows the sky instead, on average. */
  readonly sheen: number;
  /** How far the sheen gathers into patches: 0 is even, 1 leaves dry-looking gaps. */
  readonly broken: number;
  /** Roughness when wet. 1 leaves the dry value alone. */
  readonly rough: number;
}

const DRY: WetLook = { dim: 1, sheen: 0, broken: 0, rough: 1 };
/** Illustrative, chosen by eye from the fixed camera. Water keeps its own look (campaign-water.md). */
export const WET: Readonly<Record<SurfaceRole, WetLook>> = {
  [SurfaceRole.Unknown]: DRY,
  [SurfaceRole.Water]: DRY,
  [SurfaceRole.Road]: { dim: .58, sheen: .13, broken: .75, rough: .55 },
  [SurfaceRole.Paving]: { dim: .7, sheen: .08, broken: .9, rough: .7 },
  [SurfaceRole.Earth]: { dim: .78, sheen: 0, broken: 0, rough: 1 },
  [SurfaceRole.Vegetation]: { dim: .85, sheen: 0, broken: 0, rough: 1 },
  [SurfaceRole.Flooded]: { dim: .92, sheen: .06, broken: .4, rough: .8 },
  [SurfaceRole.Roof]: { dim: .8, sheen: .06, broken: .5, rough: .75 },
};

const float = (v: number) => v.toFixed(3);
const TABLE = `const vec4 SZ_WET[${SURFACE_ROLES.length}] = vec4[${SURFACE_ROLES.length}](${SURFACE_ROLES
  .map(id => WET[id]).map(w => `vec4(${[w.dim, w.sheen, w.broken, w.rough].map(float).join(', ')})`).join(', ')});`;

const VERTEX_PARS = /* glsl */ `
varying vec3 vWetAt;
varying float vWetUp;
#ifndef SZ_WET_GRID
attribute float aSurfaceRole;
varying float vWetRole;
#endif
`;
const VERTEX_BODY = /* glsl */ `
{
  vec4 szWetAt = vec4(transformed, 1.0);
  #ifdef USE_INSTANCING
    szWetAt = instanceMatrix * szWetAt;
  #endif
  vWetAt = (modelMatrix * szWetAt).xyz;
  // The face as it stands in the world, after the part was turned, tipped and stretched.
  vWetUp = inverseTransformDirection(normalize(transformedNormal), viewMatrix).y;
  #ifndef SZ_WET_GRID
    vWetRole = aSurfaceRole;
  #endif
}
`;
const FRAGMENT_PARS = /* glsl */ `
varying vec3 vWetAt;
varying float vWetUp;
uniform float szWetness;
uniform vec3 szWetSky;
${TABLE}
vec4 szWetOf(float role) { return SZ_WET[clamp(int(role + 0.5), 0, ${SURFACE_ROLES.length - 1})]; }
#ifdef SZ_WET_GRID
uniform sampler2D szRoles;
uniform vec4 szRoleUv;
uniform vec2 szRoleSize;
vec4 szWetTexel(vec2 texel) { return szWetOf(texture2D(szRoles, (texel + 0.5) / szRoleSize).r * 255.0); }
#else
varying float vWetRole;
#endif
float szWetHash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float szWetNoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(szWetHash(i), szWetHash(i + vec2(1.0, 0.0)), f.x),
    mix(szWetHash(i + vec2(0.0, 1.0)), szWetHash(i + 1.0), f.x), f.y);
}
// dim, sheen, broken, roughness of this spot.
vec4 szWetNow = vec4(1.0, 0.0, 0.0, 1.0);
`;
// Roles are looked up one by one and only the looks are blended. The sheen reaches zero at the edge of its own surface, so
// none spills on to the water or soil beside it.
const LOOKUP = /* glsl */ `
#ifdef SZ_WET_GRID
{
  vec2 szTexel = (vMapUv * szRoleUv.xy + szRoleUv.zw) * szRoleSize;
  vec2 szBase = floor(szTexel - 0.5), szPart = szTexel - 0.5 - szBase;
  vec4 szA = szWetTexel(szBase), szB = szWetTexel(szBase + vec2(1.0, 0.0));
  vec4 szC = szWetTexel(szBase + vec2(0.0, 1.0)), szD = szWetTexel(szBase + 1.0);
  // The texel this spot lies in is the nearest of the four.
  vec4 szOwn = szPart.y < 0.5 ? (szPart.x < 0.5 ? szA : szB) : (szPart.x < 0.5 ? szC : szD);
  vec4 szMean = mix(mix(szA, szB, szPart.x), mix(szC, szD, szPart.x), szPart.y);
  szWetNow = szOwn;
  if (szOwn.x < 1.0) {
    szWetNow.x = szMean.x;
    szWetNow.y = clamp(2.0 * szMean.y - szOwn.y, 0.0, szOwn.y);
  }
}
#else
  szWetNow = szWetOf(vWetRole);
#endif
`;
const FRAGMENT_BODY = /* glsl */ `
{
  ${LOOKUP}
  // Taken for every pixel, before anything branches.
  vec2 szWetStep = fwidth(vWetAt.xz);
  float szWide = max(szWetStep.x, szWetStep.y);
  float szUp = smoothstep(0.55, 0.8, vWetUp) * szWetness;
  // Broad wet and drier patches, and finer ones up close. Each melts into its average before it gets smaller than a pixel.
  if (szWetNow.y > 0.0) {
    vec2 szTurned = mat2(0.788, 0.616, -0.616, 0.788) * vWetAt.xz;
    float szPatch = mix(szWetNoise(szTurned / 9.0), 0.5, smoothstep(2.0, 6.0, szWide)) * 0.55
      + mix(szWetNoise(szTurned.yx / 2.6 + 17.0), 0.5, smoothstep(0.5, 1.6, szWide)) * 0.45;
    szWetNow.y *= mix(1.0, 2.0 * smoothstep(0.2, 0.8, szPatch), szWetNow.z) * szUp;
  }
  szWetNow.x = mix(1.0, szWetNow.x, szUp);
  szWetNow.w = mix(1.0, szWetNow.w, szUp);
  diffuseColor.rgb *= szWetNow.x;
}
`;
const ROUGHNESS = 'roughnessFactor *= szWetNow.w;';
// The sky takes the place of the surface's own light, never on top of it, so a wet road can't glow.
const SHEEN = /* glsl */ `
reflectedLight.directDiffuse *= 1.0 - szWetNow.y;
reflectedLight.indirectDiffuse *= 1.0 - szWetNow.y;
reflectedLight.indirectSpecular += szWetSky * szWetNow.y;
`;

/** Add the wet response to a standard material. `grid` reads roles from a ground texture, otherwise from the parts. */
export function wet(shader: { vertexShader: string; fragmentShader: string }, grid: boolean) {
  const define = grid ? '#define SZ_WET_GRID\n' : '';
  const after = (source: string, anchor: string, extra: string) => {
    if (!source.includes(anchor)) throw new Error('No place for the wet surface shader: ' + anchor);
    return source.replace(anchor, () => `${anchor}\n${extra}`);
  };
  let vertex = after(shader.vertexShader, '#include <common>', define + VERTEX_PARS);
  vertex = after(vertex, '#include <project_vertex>', VERTEX_BODY);
  let fragment = after(shader.fragmentShader, '#include <common>', define);
  // The ground reads its roles at the same place as its colours, so the declaration has to follow the map's.
  fragment = after(fragment, '#include <map_pars_fragment>', FRAGMENT_PARS);
  fragment = after(fragment, '#include <color_fragment>', FRAGMENT_BODY);
  fragment = after(fragment, '#include <roughnessmap_fragment>', ROUGHNESS);
  fragment = after(fragment, '#include <aomap_fragment>', SHEEN);
  shader.vertexShader = vertex;
  shader.fragmentShader = fragment;
}

/** A sheet of role bytes: read exactly, never blended or shrunk. */
export function roleTexture(data: Uint8Array, width: number, height: number, repeat = false) {
  const t = new T.DataTexture(data, width, height, T.RedFormat, T.UnsignedByteType);
  t.colorSpace = T.NoColorSpace;
  t.magFilter = t.minFilter = T.NearestFilter;
  t.wrapS = t.wrapT = repeat ? T.RepeatWrapping : T.ClampToEdgeWrapping;
  t.generateMipmaps = false;
  t.unpackAlignment = 1;
  t.needsUpdate = true;
  return t;
}

type Hook = (shader: T.WebGLProgramParametersWithUniforms, renderer: T.WebGLRenderer) => void;
interface Roles { szRoles: { value: T.DataTexture | null }; szRoleUv: { value: T.Vector4 }; szRoleSize: { value: T.Vector2 } }
const roles = (flip: boolean): Roles => ({
  szRoles: { value: null }, szRoleSize: { value: new T.Vector2(1, 1) },
  // The board's canvas is stored upside down and the horizon's sheet is not (campaign-ground-surfaces.md, "Coordinates").
  szRoleUv: { value: flip ? new T.Vector4(1, -1, 0, 1) : new T.Vector4(1, 1, 0, 0) },
});

/** Tiles along each side of the horizon's repeating sheet, and role texels along each side of a tile. */
const SLOTS = 11, TEXELS = 200, SHEET = SLOTS * TEXELS;

/** One view's wet surfaces. Give it to `createLiveView` as the surface consumer. */
export class Weather implements SurfaceConsumer {
  /** Bytes of role data the renderer has taken so far, for the capture runner. */
  readonly uploads = { board: 0, horizon: 0 };
  private wetness = { szWetness: { value: 0 }, szWetSky: { value: new T.Color() } };
  private modes = new WeakMap<T.Material, { wet: boolean }>();
  private near = roles(true);
  private far = roles(false);
  private live: { grid: SurfaceGrid; land: T.Mesh; sent: boolean } | undefined;
  private scenery: T.Mesh | undefined;
  private parts: T.Group | undefined;
  // Tiles wait here until something wet needs them.
  private waiting = new Map<string, { grid: SurfaceGrid; x: number; z: number }>();
  private sheet: Uint8Array | undefined;

  get wet() { return this.wetness.szWetness.value > 0; }

  daylight({ wetness = 0, fog, hemiIntensity }: DaylightPreset) {
    this.wetness.szWetness.value = Number.isFinite(wetness) ? T.MathUtils.clamp(wetness, 0, 1) : 0;
    // Reflected sky is as bright as the haze round the city, and dims with the light.
    this.wetness.szWetSky.value.set(fog).multiplyScalar(Math.min(1, hemiIntensity / 2));
    this.dress();
  }

  board(grid: SurfaceGrid, land: T.Mesh) {
    this.live = { grid, land, sent: false };
    if (this.wet) this.dress();
  }
  horizon(land: T.Mesh) { this.scenery = land; }
  resetHorizon() {
    this.waiting.clear();
    this.sheet?.fill(0);
    if (this.far.szRoles.value) this.far.szRoles.value.needsUpdate = true;
  }
  tile(grid: SurfaceGrid, x: number, z: number) {
    if (grid.width !== TEXELS || grid.height !== TEXELS) throw new RangeError('Unexpected horizon tile size');
    this.waiting.set(`${x},${z}`, { grid, x, z });
    if (this.wet) this.sendTiles();
  }
  model(group: T.Group) {
    this.parts = group;
    if (this.wet) this.dress();
  }

  /** Bring everything in the picture to the wet or the dry version of its material, and send only what is missing. */
  private dress() {
    if (this.wet) {
      this.sendBoard();
      this.sendTiles();
    }
    if (this.live) this.wear(this.live.land, this.near);
    if (this.scenery) this.wear(this.scenery, this.far);
    this.parts?.traverse(o => { if (o instanceof T.Mesh && o.geometry.hasAttribute('aSurfaceRole')) this.wear(o); });
  }

  private sendBoard() {
    if (!this.live || this.live.sent) return;
    const { grid } = this.live, { szRoles, szRoleSize } = this.near, old = szRoles.value;
    if (old && old.image.width === grid.width && old.image.height === grid.height) {
      old.image.data = grid.data;
      old.needsUpdate = true;
    } else {
      old?.dispose();
      szRoles.value = roleTexture(grid.data, grid.width, grid.height);
      szRoles.value.onUpdate = () => { this.uploads.board += grid.data.length; };
      szRoleSize.value.set(grid.width, grid.height);
    }
    this.live.sent = true;
  }

  private sendTiles() {
    const { szRoles, szRoleSize } = this.far;
    if (!szRoles.value) {
      this.sheet = new Uint8Array(SHEET * SHEET);
      szRoles.value = roleTexture(this.sheet, SHEET, SHEET, true);
      szRoles.value.onUpdate = () => { this.uploads.horizon += SHEET * SHEET; };
      szRoleSize.value.set(SHEET, SHEET);
    } else if (!this.waiting.size) return;
    for (const { grid, x, z } of this.waiting.values()) {
      // Whole tiles, zeroes included, so nothing is left of the land this slot held before.
      for (let row = 0; row < TEXELS; row++) this.sheet!.set(grid.data.subarray(row * TEXELS, (row + 1) * TEXELS), (z * TEXELS + row) * SHEET + x * TEXELS);
    }
    this.waiting.clear();
    szRoles.value.needsUpdate = true;
  }

  private wear(mesh: T.Mesh, grid?: Roles) {
    const m: unknown = mesh.material;
    if (!(m instanceof T.MeshStandardMaterial)) return;
    const mode = this.modes.get(m);
    if ((mode?.wet ?? false) === this.wet) return;
    if (mode) mode.wet = this.wet;
    else {
      const hook = m.onBeforeCompile as Hook, plain = m.customProgramCacheKey();
      const before = Object.hasOwn(m, 'customProgramCacheKey') ? m.customProgramCacheKey.bind(m) : () => plain;
      const state = { wet: true }, uniforms = { ...this.wetness, ...grid };
      this.modes.set(m, state);
      m.onBeforeCompile = ((shader, renderer) => {
        hook.call(m, shader, renderer);
        if (state.wet) wet(shader, !!grid);
        // Both versions carry the same live values: Three keeps those of whichever was compiled last (campaign-night.ts).
        Object.assign(shader.uniforms, uniforms);
      }) as Hook;
      m.customProgramCacheKey = () => state.wet ? `${before()}|wet-${grid ? 'ground' : 'parts'}-v1` : before();
    }
    m.needsUpdate = true;
  }

  dispose() {
    this.near.szRoles.value?.dispose();
    this.far.szRoles.value?.dispose();
    this.near.szRoles.value = this.far.szRoles.value = null;
    this.waiting.clear();
    this.live = this.scenery = this.parts = this.sheet = undefined;
  }
}
