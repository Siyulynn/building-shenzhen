/**
 * Part 5 · WallBatch and fwidth-filtered wall material (docs/design/systems/campaign-3d.md §5).
 *
 * Emits upright wall faces once with local wall coordinates in metres, bay/floor spacing,
 * stable seed and separated wall/glazing/trim colour roles. Keeps Three.js hemisphere lighting,
 * directional sun, cached shadows, fog and tone mapping intact on both shaded and simple paths.
 */
import * as T from 'three';
import { solidEndWall, type BandMode } from './campaign-architecture.js';
import type { CampaignLod } from './campaign-lod.js';
import { applyVectorAmbient, WALL_TAPER_M, type AmbientBounds, type VectorAmbientIndex } from './campaign-ambient.js';
import { eye } from './campaign-relief.js';

export interface WallStyleSpec {
  readonly wall: string;
  readonly glazing: string;
  readonly trim: string;
  readonly bayM: number;
  readonly floorM: number;
  readonly winWidthRatio: number;
  readonly winHeightRatio: number;
  readonly bandMode: BandMode;
  readonly podiumBandM: number;
  readonly stairBay: number;
  /** Physical court bay order on both long faces, matching fabricLayout.side. */
  readonly stairSide?: number;
  readonly seed: number;
  /** Keep the two short local ±X end walls solid (e.g. pitched/monitor industrial workshop gables). */
  readonly solidEnds?: boolean;
  /** How brightly its windows are lit in the evening view, 0 to 1. */
  readonly glow?: number;
}

const BAND_CODE: Readonly<Record<BandMode, number>> = {
  punched: 0,
  ribbon: 1,
  curtain: 2,
};

/** GLSL vertex declaration injected into MeshStandardMaterial via onBeforeCompile. */
export const WALL_VERTEX_PARS = /* glsl */ `
attribute vec2 aWall;
attribute vec4 aGrid;
attribute vec4 aStyle;
attribute vec3 aGlassCol;
attribute vec3 aTrimCol;
varying vec2 vWall;
varying vec4 vGrid;
varying vec4 vStyle;
varying vec3 vGlassCol;
varying vec3 vTrimCol;
`;

export const WALL_VERTEX_BODY = /* glsl */ `
vWall = aWall;
vGrid = aGrid;
vStyle = aStyle;
vGlassCol = aGlassCol;
vTrimCol = aTrimCol;
`;

/** GLSL fragment declaration and colour-role shader.
 * Derivatives (fwidth) are evaluated unconditionally on continuous local coordinates before
 * fract() or any fragment-divergent branch, keeping zoom transitions shimmer-free. */
export const WALL_FRAGMENT_PARS = /* glsl */ `
varying vec2 vWall;
varying vec4 vGrid;
varying vec4 vStyle;
varying vec3 vGlassCol;
varying vec3 vTrimCol;
`;

/** Previous isotropic WallBatch filter retained for isolated C2 control comparison (`--c2-control`). */
export const WALL_FRAGMENT_COLOR_LEGACY = /* glsl */ `
{
  // Unconditional derivatives on continuous local coordinates (GLSL ES safe).
  vec2 szCell = vec2(vWall.x / max(vGrid.x, 0.5), vWall.y / max(vGrid.y, 0.5));
  vec2 szFw = fwidth(szCell);
  float szMaxFw = max(szFw.x, szFw.y);
  float szWallFwY = fwidth(vWall.y);
  float szNear = 1.0 - smoothstep(0.28, 0.72, szMaxFw);
  float szFine = 1.0 - smoothstep(0.14, 0.42, szMaxFw);

  vec2 szFrac = fract(szCell);
  float szBayIdx = floor(szCell.x);

  float szHalfW = clamp(vGrid.z * 0.5, 0.05, 0.46);
  float szHalfH = clamp(vGrid.w * 0.5, 0.05, 0.44);
  float szEdgeX = max(0.03, szFw.x * 0.75);
  float szEdgeY = max(0.03, szFw.y * 0.75);

  float szWinY = smoothstep(0.52 - szHalfH - szEdgeY, 0.52 - szHalfH + szEdgeY, szFrac.y)
    * (1.0 - smoothstep(0.52 + szHalfH - szEdgeY, 0.52 + szHalfH + szEdgeY, szFrac.y));
  float szWinX = smoothstep(0.5 - szHalfW - szEdgeX, 0.5 - szHalfW + szEdgeX, szFrac.x)
    * (1.0 - smoothstep(0.5 + szHalfW - szEdgeX, 0.5 + szHalfW + szEdgeX, szFrac.x));

  // Ribbon mode (Shangbu workshops / Luohu commercial bands): continuous glazing with narrow structural piers.
  float szRibX = smoothstep(0.04, 0.09, szFrac.x) * (1.0 - smoothstep(0.91, 0.96, szFrac.x));
  // Curtain mode (tall glazed shafts): broad vertical mullions with crisp floor spandrels.
  float szCurtY = smoothstep(0.14, 0.22, szFrac.y) * (1.0 - smoothstep(0.84, 0.92, szFrac.y));

  float szBand = vStyle.z > 2.5 ? 0.0 : vStyle.z;
  float szGlass = szBand < 0.5 ? (szWinX * szWinY)
    : (szBand < 1.5 ? (szRibX * szWinY) : (szRibX * szCurtY));

  // Subtle sill below punched/ribbon windows and thin central mullion at close zoom.
  float szSillY = smoothstep(0.52 - szHalfH - 0.11, 0.52 - szHalfH - 0.05, szFrac.y)
    * (1.0 - smoothstep(0.52 - szHalfH - 0.02, 0.52 - szHalfH + 0.02, szFrac.y));
  float szTrim = szSillY * (szBand < 0.5 ? szWinX : szRibX) * szFine;
  float szMullion = (1.0 - smoothstep(0.015, 0.045, abs(szFrac.x - 0.5))) * szGlass * szFine;
  szGlass *= (1.0 - 0.45 * szMullion);
  szTrim = max(szTrim, szMullion * 0.65);

  // Repeating vertical stair-landing bays (Yuanling planned housing courts/rows).
  if (vStyle.y > 0.5) {
    float szStairCol = 1.0 - step(0.5, mod(szBayIdx + (vStyle.z > 2.5 ? 0.0 : floor(vStyle.w * vStyle.y)), vStyle.y));
    float szStairY = fract(szCell.y + 0.5);
    float szStairWin = smoothstep(0.24, 0.32, szFrac.x) * (1.0 - smoothstep(0.68, 0.76, szFrac.x))
      * smoothstep(0.18, 0.26, szStairY) * (1.0 - smoothstep(0.76, 0.84, szStairY));
    float szStairFrame = smoothstep(0.14, 0.2, szFrac.x) * (1.0 - smoothstep(0.8, 0.86, szFrac.x));
    szGlass = mix(szGlass, szStairWin, szStairCol);
    szTrim = mix(szTrim, max(szTrim, szStairFrame * 0.45), szStairCol * szFine);
  }

  // Ground-floor commercial podium or Huaqiangbei shallow shopfront band.
  if (vStyle.x > 0.5) {
    float szBandEdge = max(0.12, szWallFwY * 1.1);
    float szInPodium = 1.0 - smoothstep(vStyle.x - szBandEdge, vStyle.x + szBandEdge, vWall.y);
    float szFascia = smoothstep(vStyle.x - 0.68, vStyle.x - 0.52, vWall.y)
      * (1.0 - smoothstep(vStyle.x - 0.14, vStyle.x, vWall.y));
    float szShopGlass = smoothstep(0.08, 0.14, szFrac.x) * (1.0 - smoothstep(0.86, 0.92, szFrac.x))
      * smoothstep(0.25, 0.45, vWall.y)
      * (1.0 - smoothstep(vStyle.x - 0.82, vStyle.x - 0.64, vWall.y));
    szGlass = mix(szGlass, szShopGlass, szInPodium);
    szTrim = mix(szTrim, max(szTrim, szFascia), szInPodium);
  }

  // Analytical far average avoids subpixel shimmer across zoom transitions.
  float szAvgGlass = clamp(vGrid.z * vGrid.w * (szBand > 0.5 ? 1.12 : 0.9), 0.12, 0.68);
  float szGlassRole = mix(szAvgGlass * 0.72, szGlass, szNear);
  float szTrimRole = szTrim * szFine;

  // Gentle plaster variation (fades out at distance) and restrained footing contact shade.
  float szGrain = 0.98 + 0.04 * fract(sin(dot(floor(vWall * 0.5), vec2(12.9898, 78.233)) + vStyle.w * 43.1) * 43758.5453);
  float szContact = 0.89 + 0.11 * smoothstep(0.0, 2.4, vWall.y);
  vec3 szWallRole = diffuseColor.rgb * mix(1.0, szGrain, szFine) * szContact;

  vec3 szOut = mix(szWallRole, vTrimCol, clamp(szTrimRole * 0.82, 0.0, 0.85));
  szOut = mix(szOut, vGlassCol, clamp(szGlassRole * 0.88, 0.0, 0.9));
  diffuseColor.rgb = szOut;
}
`;

/**
 * C2 multi-scale anisotropic wall filter (`docs/design/systems/campaign-c2-architecture.md`).
 * Evaluates all screen-space derivatives unconditionally on continuous local coordinates before
 * fract() or any fragment branch. Separates horizontal bays, vertical floor ribbons, broad
 * stair-column groups and commercial podium breaks so each structural cue fades cleanly into
 * its exact analytical linear mean before aliasing, while preserving Evening pane eligibility.
 */
export const WALL_FRAGMENT_COLOR = /* glsl */ `
{
  // Unconditional derivatives on continuous local coordinates (GLSL ES safe).
  vec2 szCell = vec2(vWall.x / max(vGrid.x, 0.5), vWall.y / max(vGrid.y, 0.5));
  vec2 szFw = fwidth(szCell);
  float szMaxFw = max(szFw.x, szFw.y);
  float szWallFwY = fwidth(vWall.y);
  float szStairPeriod = max(vStyle.y, 1.0);
  float szStairCoordX = (szCell.x + (vStyle.z > 2.5 ? 0.0 : floor(vStyle.w * szStairPeriod))) / szStairPeriod;
  float szStairFwX = fwidth(szStairCoordX);

  float szHasOpenings = step(0.01, vGrid.z) * step(0.01, vGrid.w);
  float szVisX = 1.0 - smoothstep(0.26, 0.68, szFw.x);
  float szVisY = 1.0 - smoothstep(0.26, 0.68, szFw.y);
  float szNear = 1.0 - smoothstep(0.28, 0.72, szMaxFw);
  float szFine = 1.0 - smoothstep(0.14, 0.42, szMaxFw);
  float szVisStair = 1.0 - smoothstep(0.22, 0.58, szStairFwX);
  float szPodiumH = max(vStyle.x, 0.5);
  float szVisPodium = 1.0 - smoothstep(0.26, 0.70, szWallFwY / szPodiumH);

  vec2 szFrac = fract(szCell);
  float szW = clamp(vGrid.z, 0.10, 0.92);
  float szH = clamp(vGrid.w, 0.10, 0.88);
  float szHalfW = szW * 0.5;
  float szHalfH = szH * 0.5;
  float szEdgeX = max(0.03, szFw.x * 0.75);
  float szEdgeY = max(0.03, szFw.y * 0.75);

  float szWinY = smoothstep(0.52 - szHalfH - szEdgeY, 0.52 - szHalfH + szEdgeY, szFrac.y)
    * (1.0 - smoothstep(0.52 + szHalfH - szEdgeY, 0.52 + szHalfH + szEdgeY, szFrac.y));
  float szWinX = smoothstep(0.5 - szHalfW - szEdgeX, 0.5 - szHalfW + szEdgeX, szFrac.x)
    * (1.0 - smoothstep(0.5 + szHalfW - szEdgeX, 0.5 + szHalfW + szEdgeX, szFrac.x));

  // Ribbon mode (Shangbu workshops / Luohu commercial bands): continuous glazing across [0.065, 0.935] (span 0.87).
  float szRibEdgeX = max(0.025, szFw.x * 0.75);
  float szRibX = smoothstep(0.065 - szRibEdgeX, 0.065 + szRibEdgeX, szFrac.x)
    * (1.0 - smoothstep(0.935 - szRibEdgeX, 0.935 + szRibEdgeX, szFrac.x));
  // Curtain mode (tall glazed shafts): crisp vertical structural fins across [0.10, 0.90] (span 0.80)
  // and narrow floor spandrels across [0.12, 0.88] (height 0.76) so vertical emphasis survives at mid zoom.
  float szCurtEdgeX = max(0.03, szFw.x * 0.75);
  float szCurtX = smoothstep(0.10 - szCurtEdgeX, 0.10 + szCurtEdgeX, szFrac.x)
    * (1.0 - smoothstep(0.90 - szCurtEdgeX, 0.90 + szCurtEdgeX, szFrac.x));
  float szCurtEdgeY = max(0.025, szFw.y * 0.75);
  float szCurtY = smoothstep(0.12 - szCurtEdgeY, 0.12 + szCurtEdgeY, szFrac.y)
    * (1.0 - smoothstep(0.88 - szCurtEdgeY, 0.88 + szCurtEdgeY, szFrac.y));

  float szBand = vStyle.z > 2.5 ? 0.0 : vStyle.z;
  // Crisp individual-pane mask (close details + Evening pane eligibility).
  float szGlass = szBand < 0.5 ? (szWinX * szWinY)
    : (szBand < 1.5 ? (szRibX * szWinY) : (szCurtX * szCurtY));

  // Anisotropic diffuse glazing: X bays and Y floor bands fade independently to their exact area means.
  float szWinXFilt = mix(szW, szWinX, szVisX);
  float szWinYFilt = mix(szH, szWinY, szVisY);
  float szRibXFilt = mix(0.87, szRibX, szVisX);
  float szCurtXFilt = mix(0.80, szCurtX, szVisX);
  float szCurtYFilt = mix(0.76, szCurtY, szVisY);
  float szDiffuseGlass = szBand < 0.5 ? (szWinXFilt * szWinYFilt)
    : (szBand < 1.5 ? (szRibXFilt * szWinYFilt) : (szCurtXFilt * szCurtYFilt));

  // Subtle sill below punched/ribbon windows and thin central mullion at close zoom.
  float szSillY = smoothstep(0.52 - szHalfH - 0.11, 0.52 - szHalfH - 0.05, szFrac.y)
    * (1.0 - smoothstep(0.52 - szHalfH - 0.02, 0.52 - szHalfH + 0.02, szFrac.y));
  float szTrim = szSillY * (szBand < 0.5 ? szWinX : szRibX) * szFine;
  float szMullion = (1.0 - smoothstep(0.015, 0.045, abs(szFrac.x - 0.5))) * szGlass * szFine;
  szGlass *= (1.0 - 0.45 * szMullion);
  szDiffuseGlass *= (1.0 - 0.45 * szMullion);
  szTrim = max(szTrim, szMullion * 0.65);

  float szWallMod = 1.0;

  // Repeating vertical stair-landing bays (Yuanling planned housing courts).
  // Filtered by the broad stair-group period (stairBay * bayM) so vertical stair divisions stay
  // readable after individual apartment panes soften, with zero mean brightness shift at distance.
  if (vStyle.y > 0.5) {
    float szStairWidth = 1.0 / szStairPeriod;
    float szStairEdge = max(0.02, szStairFwX * 0.75);
    float szStairFrac = fract(szStairCoordX);
    float szInStair = clamp(
      smoothstep(-szStairEdge, szStairEdge, szStairFrac)
        * (1.0 - smoothstep(szStairWidth - szStairEdge, szStairWidth + szStairEdge, szStairFrac))
        + smoothstep(1.0 - szStairEdge, 1.0 + szStairEdge, szStairFrac),
      0.0, 1.0
    );
    float szStairY = fract(szCell.y + 0.5);
    float szStairWin = smoothstep(0.24 - szEdgeX, 0.24 + szEdgeX, szFrac.x)
      * (1.0 - smoothstep(0.76 - szEdgeX, 0.76 + szEdgeX, szFrac.x))
      * smoothstep(0.18 - szEdgeY, 0.18 + szEdgeY, szStairY)
      * (1.0 - smoothstep(0.80 - szEdgeY, 0.80 + szEdgeY, szStairY));
    float szStairFrame = smoothstep(0.12, 0.18, szFrac.x) * (1.0 - smoothstep(0.82, 0.88, szFrac.x));

    float szRelief = (szInStair - szStairWidth) / max(1.0 - szStairWidth, 0.25);
    szWallMod *= 1.0 - 0.14 * szRelief * szVisStair;
    // Code 3 is punched housing with the same unseeded stair columns as the close model.
    if (vStyle.z > 2.5) {
      float band = smoothstep(0.06, 0.20, szFrac.x) * (1.0 - smoothstep(0.80, 0.94, szFrac.x));
      szWallMod *= 1.0 - 0.42 * szInStair * mix(0.75, band, szVisX) * szVisStair;
    }

    float szStairGlassFilt = mix(0.52 * 0.62, szStairWin, szVisX * szVisY);
    szGlass = mix(szGlass, szStairWin, szInStair);
    szDiffuseGlass = mix(szDiffuseGlass, mix(szDiffuseGlass, szStairGlassFilt, szVisStair), szInStair);
    szTrim = mix(szTrim, max(szTrim, szStairFrame * 0.55), szInStair * szFine);
  }

  // Ground-floor commercial podium or Huaqiangbei shallow shopfront band.
  // Visibility tracks podiumBandM height (szVisPodium) rather than small upper bays.
  float szPodiumTrim = 0.0;
  if (vStyle.x > 0.5) {
    float szBandEdge = max(0.12, szWallFwY * 0.9);
    float szInPodium = 1.0 - smoothstep(vStyle.x - szBandEdge, vStyle.x + szBandEdge, vWall.y);
    float szFasciaEdge = max(0.08, szWallFwY * 0.75);
    float szFascia = smoothstep(vStyle.x - 0.72 - szFasciaEdge, vStyle.x - 0.72 + szFasciaEdge, vWall.y)
      * (1.0 - smoothstep(vStyle.x - 0.08 - szFasciaEdge, vStyle.x - 0.08 + szFasciaEdge, vWall.y));
    float szShopEdgeX = max(0.03, szFw.x * 0.75);
    float szShopX = smoothstep(0.08 - szShopEdgeX, 0.08 + szShopEdgeX, szFrac.x)
      * (1.0 - smoothstep(0.92 - szShopEdgeX, 0.92 + szShopEdgeX, szFrac.x));
    float szShopY = smoothstep(0.24 - szFasciaEdge, 0.24 + szFasciaEdge, vWall.y)
      * (1.0 - smoothstep(vStyle.x - 0.82 - szFasciaEdge, vStyle.x - 0.82 + szFasciaEdge, vWall.y));
    float szShopGlass = szShopX * szShopY;
    float szShopGlassFilt = mix(0.84, szShopX, szVisX) * szShopY;
    szGlass = mix(szGlass, szShopGlass, szInPodium);
    szDiffuseGlass = mix(szDiffuseGlass, mix(szDiffuseGlass, szShopGlassFilt, szVisPodium), szInPodium);
    szPodiumTrim = szFascia * szInPodium * szVisPodium;
    float szUnderLip = smoothstep(vStyle.x - 1.05 - szFasciaEdge, vStyle.x - 0.92 + szFasciaEdge, vWall.y)
      * (1.0 - smoothstep(vStyle.x - 0.72 - szFasciaEdge, vStyle.x - 0.68 + szFasciaEdge, vWall.y));
    szWallMod *= 1.0 - 0.14 * szUnderLip * szVisPodium;
  }

  szDiffuseGlass *= szHasOpenings;
  // Evening emission mask keeps the existing restrained pane fraction and fades ribbons smoothly
  // without feeding softened daylight bands into continuous luminous stripes.
  float szLegacyAvg = clamp(vGrid.z * vGrid.w * (szBand > 0.5 ? 1.12 : 0.9), 0.12, 0.68);
  float szGlassRole = mix(szLegacyAvg * 0.72, szGlass, szNear) * szHasOpenings;
  float szTrimRole = max(szTrim * szFine, szPodiumTrim) * szHasOpenings;

  // Gentle plaster variation (fades out at distance) and restrained footing contact shade.
  float szGrain = 0.98 + 0.04 * fract(sin(dot(floor(vWall * 0.5), vec2(12.9898, 78.233)) + vStyle.w * 43.1) * 43758.5453);
  float szContact = 0.89 + 0.11 * smoothstep(0.0, 2.4, vWall.y);
  vec3 szWallRole = diffuseColor.rgb * mix(1.0, szGrain, szFine) * szContact * szWallMod;

  vec3 szOut = mix(szWallRole, vTrimCol, clamp(szTrimRole * 0.82, 0.0, 0.85));
  szOut = mix(szOut, vGlassCol, clamp(szDiffuseGlass * 0.88, 0.0, 0.9));
  diffuseColor.rgb = szOut;
}
`;

export function createWallMaterial(useShader = true, useVectorAmbient = false, legacyFilter = false): T.MeshStandardMaterial {
  const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0.02 });
  if (!useShader) {
    if (useVectorAmbient) applyVectorAmbient(mat, { wallCoord: false });
    return mat;
  }
  const fragColor = legacyFilter ? WALL_FRAGMENT_COLOR_LEGACY : WALL_FRAGMENT_COLOR;
  mat.customProgramCacheKey = () => legacyFilter ? 'campaign-walls-legacy-v1' : 'campaign-walls-v1';
  mat.onBeforeCompile = (shader) => {
    const vert = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${WALL_VERTEX_PARS}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${WALL_VERTEX_BODY}`);
    const frag = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${WALL_FRAGMENT_PARS}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n${fragColor}`);
    // Fail safe to standard vertex-coloured material if Three.js shader hooks ever drift.
    if (vert === shader.vertexShader || frag === shader.fragmentShader) return;
    shader.vertexShader = vert;
    shader.fragmentShader = frag;
  };
  if (useVectorAmbient) applyVectorAmbient(mat, { wallCoord: true });
  return mat;
}

/**
 * Single batched geometry for architectural wall faces.
 * Emits all four vertical elevations of each rectangular shaft with continuous local coordinates.
 */
export class WallBatch {
  private positions: number[] = [];
  private normals: number[] = [];
  private colors: number[] = [];
  private wallCoords: number[] = [];
  private grid: number[] = [];
  private style: number[] = [];
  private glassColors: number[] = [];
  private trimColors: number[] = [];
  private indices: number[] = [];
  private glow: number[] = [];
  private receivers?: Map<number, string>;
  private wallTint = new T.Color();
  private glassTint = new T.Color();
  private trimTint = new T.Color();

  get triangles() {
    return this.indices.length / 3;
  }

  /**
   * Add the four vertical walls of an axis-aligned local box rotated by `yaw` (same convention as LivePlot).
   * `bottomY` is world Y of the wall's base; `height` is its vertical rise in metres.
   * Local `up` starts at `0` at `bottomY` (so podiums and towers each measure from their own base).
   */
  box(
    cx: number,
    bottomY: number,
    cz: number,
    width: number,
    height: number,
    depth: number,
    yaw: number,
    spec: WallStyleSpec,
    receiverId?: string,
  ) {
    if (width <= 0 || height <= 0 || depth <= 0) return;
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const hw = width / 2, hd = depth / 2;
    const wall = this.wallTint.set(spec.wall);
    const glass = this.glassTint.set(spec.glazing);
    const trim = this.trimTint.set(spec.trim);
    const bandCode = BAND_CODE[spec.bandMode];

    // Four faces in counter-clockwise outward winding: +Z front, +X right, -Z back, -X left.
    const faces: readonly [number, number, number, number, number, number, number][] = [
      [-hw, hd, hw, hd, 0, 1, width],
      [hw, hd, hw, -hd, 1, 0, depth],
      [hw, -hd, -hw, -hd, 0, -1, width],
      [-hw, -hd, -hw, hd, -1, 0, depth],
    ];

    for (let f = 0; f < faces.length; f++) {
      const [u0, v0, u1, v1, nlx, nlz, len] = faces[f]!;
      const endFace = f === 1 || f === 3;
      // +Z runs from -X to +X, whereas the opposite face winds in reverse.
      const court = !endFace && spec.bandMode === 'punched' && spec.stairBay > 0
        && (spec.stairSide === 1 || spec.stairSide === -1);
      const reverse = court && (f === 0 ? spec.stairSide === -1 : spec.stairSide === 1);
      const pitch = court ? width / Math.max(2, Math.round(width / spec.bayM)) : spec.bayM;
      const solidFace = endFace && solidEndWall(len, spec.bayM, spec.podiumBandM, spec.solidEnds);
      const base = this.positions.length / 3;
      const x0 = cx + c * u0 - s * v0, z0 = cz + s * u0 + c * v0;
      const x1 = cx + c * u1 - s * v1, z1 = cz + s * u1 + c * v1;
      const nx = c * nlx - s * nlz, nz = s * nlx + c * nlz;
      if (receiverId && nx * eye[0] + nz * eye[2] > 0) (this.receivers ??= new Map()).set(base, receiverId);
      const verts: readonly [number, number, number, number, number][] = [
        [x0, bottomY, z0, 0, 0],
        [x1, bottomY, z1, len, 0],
        [x1, bottomY + height, z1, len, height],
        [x0, bottomY + height, z0, 0, height],
      ];
      for (const [vx, vy, vz, along, up] of verts) {
        this.positions.push(vx, vy, vz);
        this.normals.push(nx, 0, nz);
        this.colors.push(wall.r, wall.g, wall.b);
        this.wallCoords.push(reverse ? len - along : along, up);
        this.grid.push(pitch, spec.floorM, solidFace ? 0 : spec.winWidthRatio, solidFace ? 0 : spec.winHeightRatio);
        this.style.push(solidFace ? 0 : spec.podiumBandM, solidFace ? 0 : spec.stairBay, court ? 3 : bandCode, spec.seed);
        this.glassColors.push(glass.r, glass.g, glass.b);
        this.trimColors.push(trim.r, trim.g, trim.b);
        this.glow.push(solidFace ? 0 : (spec.glow ?? 0));
      }
      this.indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
    }
  }

  includeReceivers(bounds: AmbientBounds) {
    this.receivers?.forEach((_, base) => {
      const k = base * 3, pos = this.positions;
      bounds.include((pos[k]! + pos[k + 3]!) / 2, (pos[k + 2]! + pos[k + 5]!) / 2, 0);
    });
  }

  /** Sample the middle of each visible elevation, matching the detailed instanced shell. */
  shade(mesh: T.Mesh, index: VectorAmbientIndex) {
    const ao = new Float32Array(this.positions.length / 3).fill(1);
    this.receivers?.forEach((id, base) => {
      const k = base * 3, pos = this.positions;
      const x = (pos[k]! + pos[k + 3]!) / 2, z = (pos[k + 2]! + pos[k + 5]!) / 2;
      const value = index.wallOpenness(x, pos[k + 1]!, z, this.normals[k]!, this.normals[k + 2]!, id);
      ao.fill(value, base, base + 4);
    });
    mesh.geometry.setAttribute('aAo', new T.BufferAttribute(ao, 1));
  }

  finish(group: T.Group, useShader = true, useVectorAmbient = false, legacyFilter = false): T.Mesh | undefined {
    if (!this.indices.length) return undefined;
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.Float32BufferAttribute(this.positions, 3));
    geometry.setAttribute('normal', new T.Float32BufferAttribute(this.normals, 3));
    geometry.setAttribute('color', new T.Float32BufferAttribute(this.colors, 3));
    geometry.setAttribute('aWall', new T.Float32BufferAttribute(this.wallCoords, 2));
    geometry.setAttribute('aGrid', new T.Float32BufferAttribute(this.grid, 4));
    geometry.setAttribute('aStyle', new T.Float32BufferAttribute(this.style, 4));
    geometry.setAttribute('aGlassCol', new T.Float32BufferAttribute(this.glassColors, 3));
    geometry.setAttribute('aTrimCol', new T.Float32BufferAttribute(this.trimColors, 3));
    geometry.setAttribute('aGlow', new T.Float32BufferAttribute(this.glow, 1));
    geometry.setIndex(this.indices);
    const mesh = new T.Mesh(geometry, createWallMaterial(useShader, useVectorAmbient, legacyFilter));
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  }
}


/** Match the two camera-visible faces of each upright box. Unmarked instances
 * (glass, roofs, trim and other kits) share the program with neutral values. */
export class InstanceWalls {
  private shells = new Map<T.InstancedMesh, { ids: Map<number, string>; centered: boolean }>();

  register(mesh: T.InstancedMesh, ids: Map<number, string>, centered: boolean) {
    this.shells.set(mesh, { ids, centered });
  }

  includeReceivers(bounds: AmbientBounds) {
    for (const [mesh, shell] of this.shells) {
      const m = mesh.instanceMatrix.array;
      shell.ids.forEach((_, i) => {
        const k = i * 16;
        // The two sample points are half a local X or Z column from the centre.
        const radius = Math.hypot(m[k]!, m[k + 2]!, m[k + 8]!, m[k + 10]!) / 2;
        bounds.include(m[k + 12]!, m[k + 14]!, radius);
      });
    }
  }

  shade(model: T.Group, index: VectorAmbientIndex, lod?: CampaignLod) {
    const dressed = new Set<T.MeshStandardMaterial>();
    const matrix = new T.Matrix4();
    model.traverse(mesh => {
      if (!(mesh instanceof T.InstancedMesh) || !mesh.instanceColor || !(mesh.material instanceof T.MeshStandardMaterial)) return;
      const shell = this.shells.get(mesh);
      if (!dressed.has(mesh.material)) {
        applyVectorAmbient(mesh.material, { instanced: true, centered: !!shell?.centered });
        dressed.add(mesh.material);
      }
      const ao = new Float32Array(mesh.count * 2).fill(1);
      shell?.ids.forEach((id, i) => {
        mesh.getMatrixAt(i, matrix);
        const m = matrix.elements;
        const y = m[13] - (shell.centered ? m[5] / 2 : 0);
        if (lod && !lod.seesWallBase(m[12], y, m[14], Math.hypot(m[0], m[2], m[8], m[10]) / 2, WALL_TAPER_M)) return;
        // The box's Z and X columns already contain its oriented depth and width.
        for (let face = 0; face < 2; face++) {
          const col = face === 0 ? 8 : 0;
          const dx = m[col]!, dz = m[col + 2]!;
          const sign = dx * eye[0] + dz * eye[2] > 0 ? 1 : -1;
          const inv = sign / Math.hypot(dx, dz);
          ao[2 * i + face] = index.wallOpenness(m[12] + dx * sign / 2, y, m[14] + dz * sign / 2,
            dx * inv, dz * inv, id);
        }
      });
      mesh.geometry.setAttribute('aAo', new T.InstancedBufferAttribute(ao, 2));
    });
  }
}
