import type { SurfaceConsumer } from './campaign-surface-view.js';
import * as T from 'three';
import type { Slice } from '@sz/sim-core';
import { cellCentrePlan, pickWorld, planToWorld, worldToPlan, SHENZHEN, type GridSize } from '@sz/spatial';
import { createInset } from './campaign-inset.js';
import { PointInput, type Cell, type MapHandlers, type Scene, type SliceMap } from './map.js';
import type { XY } from './tools.js';
import { areaAt } from './views.js';
import { villageOrderScene } from './campaign-village-orders.js';
import { deriveLiveCity, LIVE_RADIUS } from './live-city.js';
import { cityModelSteps, cityModel, planningInk, type InkPresentation } from './campaign-model.js';
import { Crowd, StreetClock } from './campaign-crowd.js';
import { lampWalls, landmarkClearance } from './campaign-solids.js';
import { placeDirectory } from './places.js';
import { RAIL_PILOT, RAIL_PREVIEW, railScene, Trains, type RailScene } from './campaign-rail.js';
import { previewBuildings } from './campaign-distance.js';
import { TerrainBaker } from './campaign-terrain-baker.js';
import { boardMesh, noise, replayGround, terrain, terrainSteps } from './campaign-ground.js';
import { DEFAULT_CROWD_STYLE, type CrowdStyle } from './street-colours.js';
import { streetLife, type StreetLife } from './street-life.js';
import { combineStreetLife, neighborhoodLife, neighborhoodLifeSteps } from './neighborhood-life.js';
import { eye as towards, flat, lookAt, strike, surface, type Height } from './campaign-relief.js';
import { daylightPreset, DEFAULT_DAYLIGHT, fogPlanes, initialFogPlanes, type DaylightPresetId } from './campaign-daylight.js';
import type { Lamp } from './campaign-lamps.js';
import { lampMap, Night, powerGlow, type Shade } from './campaign-night.js';
import { bakeAmbientPatch, bakeSelectiveGround, collectOccluders, PatchAmbient, type AmbientMode, type Occluder } from './campaign-ambient.js';
import { Rain } from './campaign-rain.js';
import { Weather } from './campaign-weather.js';
import { Horizon, NavigationBackdrop } from './campaign-horizon.js';
import { CampaignLod } from './campaign-lod.js';

export interface LiveView extends Pick<SliceMap, 'setScene' | 'setDrawMode' | 'setPointMode' | 'setZoneMode' |
  'setGhost' | 'isDragging' | 'cancelDrag'> {
  /** Programmatic captures need an exact frame. UI zoom controls may preview while moving. */
  zoomBy(factor: number, interactive?: boolean): void;
  /** Keep moving right and down the screen, each from -1 to 1. Zero stops and settles. */
  steer(right: number, down: number): void;
  jump(focus: XY): void;
  setActive(active: boolean): void;
  setCrowdStyle(style: CrowdStyle): void;
  setPresentation(next: InkPresentation): void;
  /** Change the light. Nothing is rebuilt. */
  setDaylight(id: DaylightPresetId): void;
  dispose(): void;
}

const cacheNavigationGround = true;
const warmNavigationShaders = true;
const metre = SHENZHEN.cell_m;
const clamp = T.MathUtils.clamp;
const eye = new T.Vector3(...towards);
const distance = eye.length();

type Point = { x: number; y: number; z: number };

/** Camera centre in continuous cell coordinates. CSS scale is independent of DPR and resize. */
export class CampaignCamera {
  readonly camera = new T.OrthographicCamera(-1, 1, 1, -1, -3000, 9000);
  private ray = new T.Raycaster();
  private width = 1;
  private height = 1;
  private scale = 1.24;
  // `ground` is what a click lands on; `aim` is the slower height the camera follows.
  constructor(private centre: XY, private ground: Height = flat, private aim: Height = flat) { this.update(); }

  get focus(): XY { return [Math.round(this.centre[0]), Math.round(this.centre[1])]; }
  get lod() { return new CampaignLod(this.camera, this.scale, this.ground); }
  jump(target: XY) { this.centre = target; this.update(); }
  resize(width: number, height: number) {
    this.width = width;
    this.height = height;
    this.update();
  }
  private update() {
    const c = this.camera, [x, z] = planToWorld(cellCentrePlan(...this.centre), metre);
    c.right = this.width / (2 * this.scale);
    c.left = -c.right;
    c.top = this.height / (2 * this.scale);
    c.bottom = -c.top;
    const y = this.aim(x, z);
    c.position.set(x, y, z).add(eye);
    c.lookAt(x, y, z);
    c.updateProjectionMatrix();
    c.updateMatrixWorld();
  }
  private world([x, y]: XY) {
    this.ray.setFromCamera(new T.Vector2(2 * x / this.width - 1, 1 - 2 * y / this.height), this.camera);
    return strike(this.ray.ray.origin, this.ray.ray.direction, this.ground);
  }
  /** Plan positions of the viewport corners on the same surface used for picking. */
  footprint(): XY[] {
    const corners: XY[] = [[0, 0], [this.width, 0], [this.width, this.height], [0, this.height]];
    const points: XY[] = [];
    for (const corner of corners) {
      const hit = this.world(corner);
      if (!hit) return [];
      points.push(worldToPlan([hit.x, hit.z], metre));
    }
    return points;
  }
  pick(point: XY, grid: GridSize, window: XY) {
    const p = this.world(point);
    const hit = p && pickWorld([p.x, p.z], grid, metre);
    return hit && Math.abs(hit.x - window[0]) <= LIVE_RADIUS && Math.abs(hit.y - window[1]) <= LIVE_RADIUS
      ? hit : null;
  }
  /** On the map, but on the scenery past the board. */
  beyond(point: XY, grid: GridSize, window: XY) {
    const p = this.world(point);
    return !!p && !!pickWorld([p.x, p.z], grid, metre) && !this.pick(point, grid, window);
  }
  // Slide at the grabbed point's own height. The camera's height changes as it moves, so settle in a few steps.
  anchor(before: Point | null, point: XY, grid: GridSize) {
    if (!before) return false;
    let clamped = false;
    for (let i = 0; i < 6; i++) {
      this.ray.setFromCamera(new T.Vector2(2 * point[0] / this.width - 1, 1 - 2 * point[1] / this.height), this.camera);
      const { origin: o, direction: d } = this.ray.ray, t = (before.y - o.y) / d.y;
      const dx = before.x - o.x - d.x * t, dz = before.z - o.z - d.z * t;
      const x = this.centre[0] + dx / metre, z = this.centre[1] + dz / metre;
      if (x < 0 || x > grid.width - 1 || z < 0 || z > grid.height - 1) clamped = true;
      this.jump([clamp(x, 0, grid.width - 1), clamp(z, 0, grid.height - 1)]);
      if (Math.abs(dx) + Math.abs(dz) < .01) break;
    }
    return clamped;
  }
  /** Ground covered by a step across the screen, in cells. */
  across(right: number, down: number): XY {
    const m = this.camera.matrixWorld.elements, run = Math.hypot(eye.x, eye.z);
    const u = right / this.scale, v = down / this.scale * distance / eye.y;
    return [(m[0]! * u + eye.x / run * v) / metre, (m[2]! * u + eye.z / run * v) / metre];
  }
  slide(right: number, down: number, grid: GridSize) {
    const [x, y] = this.across(right, down);
    this.jump([clamp(this.centre[0] + x, 0, grid.width - 1), clamp(this.centre[1] + y, 0, grid.height - 1)]);
  }
  /** The same camera over another cell. */
  over(centre: XY) {
    const other = new CampaignCamera(centre, this.ground, this.aim);
    Object.assign(other, { width: this.width, height: this.height, scale: this.scale });
    other.update();
    return other;
  }
  grab(point: XY) { return this.world(point); }
  pan(from: XY, to: XY, grid: GridSize) { this.anchor(this.world(from), to, grid); }
  zoom(factor: number, grid: GridSize, point: XY = [this.width / 2, this.height / 2]) {
    const before = this.world(point);
    this.scale = clamp(this.scale * factor, 0.48, 5);
    this.update();
    this.anchor(before, point, grid);
  }
}

/** Hold a single terrain hit across frames. At the map edge re-grab so reversing has no dead zone. */
export class CameraPan {
  private hit: Point | null;
  private pending?: XY;
  moved = false;
  constructor(private view: CampaignCamera, private start: XY) { this.hit = view.grab(start); }
  move(point: XY) {
    if (Math.hypot(point[0] - this.start[0], point[1] - this.start[1]) >= 4) this.moved = true;
    if (this.moved) this.pending = point;
  }
  flush(grid: GridSize) {
    if (!this.pending) return;
    if (this.view.anchor(this.hit, this.pending, grid)) this.hit = this.view.grab(this.pending);
    this.pending = undefined;
  }
}

/** What the next frame owes the camera. Only `exact` may rebuild the city in one go.
 * A drag that rests fills in like a finished one. A new press holds the work until it moves or lifts.
 * Held keys keep the preview up, and the next board is made ready underneath. */
export function cameraPhase(s: { current: boolean; exact: boolean; quiet: boolean; settling: boolean; steering?: boolean; pan?: { moved: boolean } | null }):
  'exact' | 'preview' | 'hold' | 'settle' {
  if (!s.current || s.exact) return 'exact';
  if (s.steering || s.quiet || (s.pan?.moved && !s.settling)) return 'preview';
  if (!s.settling) return 'exact';
  return s.pan && !s.pan.moved ? 'hold' : 'settle';
}

/** Screen pixels a second under a held key, and how far ahead the next board is made. */
const KEY_SPEED = 560, LEAD_S = 1.2, LEAD_CELLS = 6;

/** The cell a moving camera should reach as its next board is ready. None while the board in hand still serves. */
export function boardAhead(centre: XY, perSecond: XY, board: XY, grid: GridSize): XY | undefined {
  const far = Math.max(Math.abs(perSecond[0]), Math.abs(perSecond[1])) * LEAD_S;
  const lead = LEAD_S * Math.min(1, LEAD_CELLS / Math.max(far, 1e-6));
  const at: XY = [clamp(Math.round(centre[0] + perSecond[0] * lead), 0, grid.width - 1),
    clamp(Math.round(centre[1] + perSecond[1] * lead), 0, grid.height - 1)];
  return Math.max(Math.abs(at[0] - board[0]), Math.abs(at[1] - board[1])) < 2 ? undefined : at;
}

function release(group: T.Group) {
  group.removeFromParent();
  const materials = new Set<T.Material>();
  group.traverse(obj => {
    if (!(obj instanceof T.Mesh)) return;
    if (obj instanceof T.InstancedMesh) obj.dispose();
    obj.geometry.dispose();
    materials.add(obj.material);
  });
  for (const m of materials) {
    if (m instanceof T.MeshStandardMaterial) m.map?.dispose();
    m.dispose();
  }
}

const _dir = new T.Vector3(), _corner = new T.Vector3();

/**
 * Conservative orthographic coverage test: returns true only when every viewport corner
 * projected onto BOTH the lowest and highest terrain planes [yMin, yMax] lies strictly inside
 * the 25 × 25 live board. Whenever coverage is uncertain on uneven slopes, keep the horizon ring.
 */
export function boardCoversViewport(camera: T.OrthographicCamera, boardCentre: XY, yRange: readonly [number, number]): boolean {
  const [bx, bz] = boardCentre, limit = LIVE_RADIUS - .5;
  return coversRelief(camera, yRange[0], yRange[1], (x, z) => {
    const [px, pz] = worldToPlan([x, z], metre);
    return Math.abs(px - bx) <= limit && Math.abs(pz - bz) <= limit &&
      px >= 0 && pz >= 0 && px <= SHENZHEN.width && pz <= SHENZHEN.height;
  });
}

function coversRelief(camera: T.OrthographicCamera, low: number, high: number, inside: (x: number, z: number) => boolean) {
  camera.getWorldDirection(_dir);
  if (Math.abs(_dir.y) < 1e-6) return false;
  for (const nx of [-1, 1]) for (const ny of [-1, 1]) {
    _corner.set(nx, ny, 0).unproject(camera);
    for (const y of [low, high]) {
      const t = (y - _corner.y) / _dir.y;
      if (!inside(_corner.x + _dir.x * t, _corner.z + _dir.z * t)) return false;
    }
  }
  return true;
}

// Extra shadow-map reach for ground that rises or falls within the view.
function relief({ camera, focus }: CampaignCamera) {
  const [x, z] = planToWorld(cellCentrePlan(...focus), metre), y = camera.position.y - eye.y;
  let most = 0;
  for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++)
    most = Math.max(most, Math.abs(surface(x + i * camera.right / 2, z + j * camera.top / 2) - y));
  return most;
}

export function createLiveView(canvas: HTMLCanvasElement, slice: Slice, handlers: MapHandlers,
  focus: XY, unavailable: () => void, initialCrowdStyle: CrowdStyle = DEFAULT_CROWD_STYLE,
  daylightId: DaylightPresetId = DEFAULT_DAYLIGHT, ambientMode: AmbientMode = 'none', surfaces?: SurfaceConsumer): LiveView {
  // Construction errors propagate to the lazy opener. Subsequent failures use its recovery path.
  const renderer = new T.WebGLRenderer({ canvas, antialias: true });
  const world = new T.Scene(), view = new CampaignCamera(focus, surface, lookAt);
  let daylight = daylightPreset(daylightId);
  if (!surfaces && (daylight.wetness ?? 0) > 0) surfaces = new Weather();
  const background = world.background = new T.Color(daylight.background);
  const horizon = new Horizon(slice, surfaces);
  const backdrop = new NavigationBackdrop(slice);
  // A long pan can pass the refresh threshold while still inside the prepared terrain.
  const coversCamera = ({ min, max }: T.Box3) => coversRelief(view.camera, min.y, max.y,
    (x, z) => x > min.x && x < max.x && z > min.z && z < max.z);
  const preview = new T.Mesh(new T.BufferGeometry(), horizon.wallMaterial);
  preview.visible = false;
  preview.receiveShadow = true;
  world.add(backdrop.mesh, horizon.group, preview);
  let fogState = initialFogPlanes(distance, daylight);
  const haze = new T.Fog(daylight.fog, fogState.near, fogState.far);
  world.fog = haze;
  const sun = new T.DirectionalLight(daylight.sun, daylight.sunIntensity);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1536, 1536);
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = false;
  const sky = new T.HemisphereLight(daylight.sky, daylight.ground, daylight.hemiIntensity);
  world.add(sky, sun, sun.target);
  const night = new Night();
  night.on = !!daylight.night;
  const patchAmbient = ambientMode === 'patch' || ambientMode === 'selective' ? new PatchAmbient() : undefined;
  let lampsOf: number | undefined; // Keep only the model ID so Day can release an old Evening model.

  let scene: Scene | undefined, ghost: Parameters<SliceMap['setGhost']>[0] = null;
  let board: { state: Scene['state']; centre: XY; cells: Set<number>; city: ReturnType<typeof deriveLiveCity>;
    land: T.Group; ambientWalls?: string; localLife?: StreetLife } | undefined;
  let visible: { lod: CampaignLod; model: T.Group; railPreview: T.Object3D | undefined } | undefined;
  // The people and vehicles on the streets move on their own clock, over a city that stays as it is.
  let life: { state: Scene['state']; of: StreetLife; rail: RailScene } | undefined;
  const crowd = new Crowd(initialCrowdStyle), clock = new StreetClock(), calm = matchMedia('(prefers-reduced-motion: reduce)');
  const trains = new Trains(), rain = new Rain();
  // `dirty` is only the ink over the city. `exact` also refuses the moving preview for one frame.
  let ink = new T.Group(), dirty = true, exact = false, frame = 0, asked = true;
  let presentation: InkPresentation = { mode: 'city', showZones: false };
  let active = true, disposed = false, failed = false, draw = false, zoning = false;
  /** Rain falls in the City picture only, and stops while a tool is in hand, so it never covers a plan or a draft. */
  const falling = () => presentation.mode === 'city' && !draw && !zoning ? daylight.streaks ?? 0 : 0;
  const busy = () => crowd.busy || trains.busy || falling() > 0;
  world.add(crowd.group, trains.group, rain.lines);
  surfaces?.daylight?.(daylight);
  night.dress(horizon.group);
  let horizonCache: { key: string; visible: boolean } | undefined;
  const points = new PointInput(handlers);
  let pointer: { id: number; time: number; button: number; pan: CameraPan | null; from: Cell | null; last: Cell | null; picking: boolean } | null = null;
  const enabled = () => active && !disposed && !failed;
  const owns = (e: PointerEvent) => enabled() && pointer?.id === e.pointerId && e.timeStamp >= pointer.time;
  let quietTimer = 0, lastInset = -Infinity;
  let steering: XY | undefined, steeredAt: number | undefined;
  // Prepare the uncropped part of this board after the stationary frame. Nothing
  // is submitted at rest. Replacing the detailed LOD invalidates its complement.
  let previewFrame = 0;
  function queuePreview(sc: Scene, city: ReturnType<typeof deriveLiveCity>, lod: CampaignLod) {
    cancelAnimationFrame(previewFrame);
    preview.geometry.dispose();
    preview.geometry = new T.BufferGeometry();
    const steps = previewBuildings(sc, city, lod, powerGlow(sc.state, slice));
    function advance() {
      previewFrame = 0;
      if (!enabled() || scene?.state !== sc.state || visible?.lod !== lod) return;
      const deadline = performance.now() + 3;
      do {
        const step = steps.next();
        if (step.done) {
          preview.geometry = step.value;
          if (pointer?.pan?.moved || quietTimer || settling) request();
          return;
        }
      } while (performance.now() < deadline);
      previewFrame = requestAnimationFrame(advance);
    }
    previewFrame = requestAnimationFrame(advance);
  }
  let firstModel = true;
  const baker = new TerrainBaker(slice, request);
  baker.load();
  const warm = window.setTimeout(() => { if (enabled() && scene) baker.warm(scene); }, 600);
  function fitShadow(light: T.DirectionalLight, view: CampaignCamera) {
    // Fit the cached map to this batch, including retained pan and caster margins.
    // Near a yard this keeps contact shadows sharp without a larger depth texture.
    const r = Math.hypot(view.camera.right + 40, (view.camera.top + 40) * distance / eye.y) + 64 + relief(view);
    light.target.position.copy(view.camera.position).sub(eye);
    light.position.set(-2300, 1640, -240).add(light.target.position);
    Object.assign(light.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 10, far: 5600 });
    light.shadow.camera.updateProjectionMatrix();
    light.shadow.normalBias = .48 * (2 * r / light.shadow.mapSize.x);
  }

  // Render the new model's shadow into a separate map while terrain is in flight.
  // The 1 px target is private. Its cheap colour pass uses an override material,
  // while the shadow pass still uses the actual casters at full resolution.
  const shadowScene = new T.Scene(), shadowSun = new T.DirectionalLight();
  const shadowTarget = new T.WebGLRenderTarget(1, 1);
  const hidden = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
  shadowScene.overrideMaterial = hidden;
  shadowSun.castShadow = true;
  shadowScene.add(shadowSun, shadowSun.target);
  let stagedModel: T.Group | undefined;
  function prepareShadow(model: T.Group, view: CampaignCamera) {
    stagedModel = model;
    shadowScene.add(model);
    shadowSun.shadow = sun.shadow.clone();
    fitShadow(shadowSun, view);
    renderer.setRenderTarget(shadowTarget);
    renderer.shadowMap.needsUpdate = true;
    try { renderer.render(shadowScene, view.camera); }
    finally {
      renderer.setRenderTarget(null);
      shadowScene.remove(model);
    }
    return shadowSun.shadow;
  }

  // Publish colour, shadow and wet roles only when they describe the same board.
  // A moving camera passes the view it will have, and takes the simple buildings around it in the same swap.
  function* prepare(sc: Scene, centre: XY, from: CampaignCamera, moving: boolean, current: NonNullable<typeof board>,
    old: NonNullable<typeof visible>, rail: RailScene) {
    const target = from.lod;
    const shift = current.centre[0] !== centre[0] || current.centre[1] !== centre[1];
    const early = shift ? yield* baker.bake(sc, centre, !!surfaces) : undefined;
    const city = early?.city ?? (shift ? deriveLiveCity(sc, slice, centre) : current.city);
    // Fit relief while the worker paints. Creating land before walls also
    // preserves the normal opaque material order at shared ground edges.
    let publish: (() => void) | undefined;
    const consumer = surfaces;
    const local = () => terrainSteps(sc, slice, city, consumer && {
      board(grid, mesh) { publish = () => consumer.board(grid, mesh); },
    });
    const canvas = early && document.createElement('canvas');
    if (shift && !canvas) yield;
    let plane = canvas ? boardMesh(sc, city, canvas) : shift ? yield* local() : undefined;
    if (plane) yield;
    const focus = ambientMode === 'selective' ? planToWorld(cellCentrePlan(...centre), metre) : undefined;
    const model = shift || !old.lod.retains(target)
      ? yield* cityModelSteps(sc, slice, city, target, rail, true, ambientMode, focus, true, early?.layout)
      : undefined;
    if (model) yield;
    // Walkers between the buildings belong to the board, so only a new one needs them worked out.
    const localLife = shift ? yield* neighborhoodLifeSteps(sc, slice, city, noise) : undefined;
    if (localLife) yield;
    const shadow = model && prepareShadow(model, from);
    if (shadow) yield;
    const around = moving ? yield* previewBuildings(sc, city, target, powerGlow(sc.state, slice)) : undefined;
    if (!boardCoversViewport(from.camera, centre, horizon.yRange)) {
      yield* horizon.prime(sc, centre, from.camera.right, from.camera.top, renderer);
      yield;
    }
    const baked = early ? yield* baker.pixels() : undefined;
    if (baked && canvas && plane) {
      canvas.width = baked.pixels.width;
      canvas.height = baked.pixels.height;
      canvas.getContext('2d', { willReadFrequently: true })!.putImageData(baked.pixels, 0, 0);
      const grid = baked.grid, ground = plane;
      if (grid) publish = () => consumer?.board(grid, ground);
      yield;
    } else if (early) {
      // The worker stopped between messages. Preserve the layout already
      // used by the new model and rebuild only its missing colour and roles.
      plane = yield* local();
      yield;
    }
    const land = plane && new T.Group().add(plane);
    // The texture upload can flush a large colour canvas. Keep it off the
    // shadow frame and release it explicitly if a new drag cancels the swap.
    if (plane?.material.map) {
      stagedTexture = plane.material.map;
      renderer.initTexture(stagedTexture);
      yield;
    }
    stagedTexture = undefined;
    stagedModel = undefined;
    return { centre, lod: target, city, land, publish, model, shadow, around, localLife };
  }
  let stagedTexture: T.Texture | undefined;
  let settling = false, draft: ReturnType<typeof prepare> | undefined;
  function clearQuiet() {
    settling = false;
    draft = undefined;
    if (stagedModel) {
      release(stagedModel);
      shadowSun.shadow.dispose();
      stagedModel = undefined;
    }
    stagedTexture?.dispose();
    stagedTexture = undefined;
    baker.cancel();
    window.clearTimeout(quietTimer);
    quietTimer = 0;
  }
  function settleSoon(wait = 130) {
    clearQuiet();
    // Held keys go on past a zoom. They settle when they are let go.
    quietTimer = window.setTimeout(() => { quietTimer = 0; settling = !steering; request(); }, wait);
    request();
  }
  function steer(right: number, down: number) {
    const go = enabled() && scene && !pointer && (right || down);
    if (!go) {
      if (!steering) return;
      steering = undefined;
      if (enabled()) settleSoon();
    } else if (steering?.[0] !== right || steering[1] !== down) {
      if (!steering) steeredAt = undefined;
      steering = [right, down];
      points.invalidate();
      clearQuiet(); // the board ahead lies another way now
      request();
    }
  }
  /** Work on a staged board for a few milliseconds. */
  function advance(ms: number) {
    const deadline = performance.now() + ms;
    do {
      const step = draft!.next();
      if (step.done) { draft = undefined; return step.value; }
      if (step.value === 'waiting') return 'waiting';
      if (stagedTexture) break;
    } while (performance.now() < deadline);
    return undefined;
  }
  function fail() {
    if (failed || disposed) return;
    failed = true;
    clearQuiet();
    // The controller must suspend a logical drag before it tears down pointer capture.
    unavailable();
  }
  function drawInk(sc: Scene, at: NonNullable<typeof board>, lod: CampaignLod) {
    release(ink);
    ink = planningInk(sc, slice, at.cells, draw, zoning, ghost, lod, presentation, at.city);
    world.add(ink);
    dirty = false;
  }
  function paint(now: number) {
    let lastAmbientBakeMs = 0;
    let ambientGroundMs = 0;
    frame = 0;
    if (!enabled() || !scene || !canvas.clientWidth || !canvas.clientHeight) return;
    const moves = busy() && !calm.matches && !clock.still;
    if (!asked && !(moves && clock.due(now))) { if (moves) stir(); return; }
    const onlyLife = !asked;
    asked = false;
    try {
      pointer?.pan?.flush(scene.state.grid);
      let spare = 5;
      if (steering) {
        // Fewer frames on a slow computer, so each does more of the board ahead.
        spare = clamp((now - (steeredAt ?? now)) / 6, 5, 20);
        // A long frame moves the camera a little less, never in a leap.
        const step = KEY_SPEED * Math.min(now - (steeredAt ?? now - 16), 60) / 1000;
        view.slide(steering[0] * step, steering[1] * step, scene.state.grid);
        steeredAt = now;
      }
      const centre = view.focus;
      // Orthographic depth from the centre to the far edge on the picked plane.
      const span = view.camera.top * Math.hypot(eye.x, eye.z) / eye.y;
      fogState = fogPlanes(distance, span, daylight, fogState);
      haze.near = fogState.near;
      haze.far = fogState.far;
      const current = board?.state === scene.state && !!visible;
      const phase = cameraPhase({ current, exact, quiet: quietTimer !== 0, settling, steering: !!steering, pan: pointer?.pan });
      let prepared: Exclude<ReturnType<typeof advance>, 'waiting'>;
      if (steering && phase === 'preview' && !quietTimer && board && visible && life?.state === scene.state) {
        const ahead = draft ? undefined : boardAhead(centre, view.across(steering[0] * KEY_SPEED, steering[1] * KEY_SPEED), board.centre, scene.state.grid);
        if (ahead) draft = prepare(scene, ahead, view.over(ahead), true, board, visible, life.rail);
        const step = draft && advance(spare);
        if (step !== 'waiting') prepared = step;
      }
      const moving = !!prepared;
      const ready = !!preview.geometry.getAttribute('position')?.count;
      // A quick flick can finish before the additional buildings are ready.
      const catchUp = settling && ready && !preview.visible;
      if (!moving && phase !== 'exact' && board && visible && (phase === 'preview' || catchUp || dirty)) {
        clock.suspend();
        // A hover or a panel can change the ink at any time. Never drop the staged city for it.
        if (dirty) drawInk(scene, board, visible.lod);
        preview.visible = ready;
        if (visible.railPreview) visible.railPreview.visible = true;
        // Keep the last complete board, detail batches, shadows and matching horizon cut.
        // Newly exposed ground uses coarse relief until the final camera is known.
        backdrop.mesh.visible = !boardCoversViewport(view.camera, board.centre, horizon.yRange);
        if (backdrop.mesh.visible) backdrop.ensure(scene, centre, coversCamera);
        renderer.render(world, view.camera);
        if (phase !== 'preview' || steering) request();
        if (now - lastInset >= 90) {
          inset.paint(scene, centre, view.footprint());
          lastInset = now;
        }
        return;
      }
      // A press may become a reversal on its next event. Do not start
      // another terrain tile or a GPU upload between the press and move.
      if (phase === 'hold') return;
      if (phase === 'settle' && board && visible && life?.state === scene.state) {
        draft ??= prepare(scene, centre, view, false, board, visible, life.rail);
        const step = advance(7);
        if (step === 'waiting') return;
        if (!step) { request(); return; }
        prepared = step;
      }
      if (settling) clearQuiet();
      preview.visible = false;
      if (visible?.railPreview) visible.railPreview.visible = false;
      backdrop.mesh.visible = false;
      if (moves) clock.step(now);
      // Retain shader programs until the replacement has drawn once.
      const retiring: T.Group[] | undefined = prepared ? [] : undefined;
      const retire = (group: T.Group) => {
        if (!retiring) return release(group);
        group.removeFromParent();
        retiring.push(group);
      };
      // Auto may change the light just before setScene replaces the board. Resolve the
      // current generation here, once, instead of replaying the outgoing scene in Settings.
      const firstRain = !surfaces && (daylight.wetness ?? 0) > 0;
      if (firstRain) {
        surfaces = new Weather();
        horizon.attachSurfaces(surfaces);
      }
      const at = prepared?.centre ?? centre;
      if (!board || board.state !== scene.state || board.centre[0] !== at[0] || board.centre[1] !== at[1]) {
        const city = prepared?.city ?? deriveLiveCity(scene, slice, at);
        if (board) retire(board.land);
        if (visible) retire(visible.model);
        visible = undefined;
        prepared?.publish?.();
        const land = prepared?.land ?? new T.Group().add(terrain(scene, slice, city, surfaces));
        horizon.surround(at);
        board = { state: scene.state, centre: at, cells: new Set(city.cells), city, land, localLife: prepared?.localLife };
        if (!patchAmbient) night.dress(land);
        world.add(land);
        dirty = true;
      } else if (firstRain && surfaces) {
        const land = board.land.children[0];
        if (land instanceof T.Mesh) surfaces.board(replayGround(scene, slice, board.city), land);
        if (visible) surfaces.model(visible.model);
      }
      if (firstRain) surfaces?.daylight?.(daylight);
      // Skip the surrounding horizon ring only when the conservative elevation-bounded viewport
      // lies entirely inside the live board. Cached until board or camera changes.
      const footprint = view.footprint();
      const [bx, bz] = board.centre;
      const c = view.camera;
      const hKey = `${bx},${bz},${c.position.x.toFixed(2)},${c.position.y.toFixed(2)},${c.position.z.toFixed(2)},${c.right.toFixed(2)},${c.top.toFixed(2)}`;
      if (horizonCache?.key !== hKey) {
        horizonCache = {
          key: hKey,
          visible: !footprint.length || !boardCoversViewport(c, board.centre, horizon.yRange),
        };
      }
      horizon.group.visible = horizonCache.visible;
      if (horizonCache.visible) horizon.look(scene, board.centre, c.right, c.top);
      const lod = moving && prepared ? prepared.lod : view.lod;
      if (!visible || !visible.lod.retains(lod)) {
        if (visible) retire(visible.model);
        if (life?.state !== scene.state) life = { state: scene.state, of: streetLife(scene, slice, noise), rail: railScene(scene, slice) };
        const ambientFocus = ambientMode === 'selective' ? planToWorld(cellCentrePlan(...board.centre), metre) : undefined;
        // Retain one byte per Kit instance so a light switch never replaces a shadow caster.
        const model = prepared?.model ?? cityModel(scene, slice, board.city, lod, life.rail, true, ambientMode, ambientFocus, true);
        visible = { lod, model, railPreview: RAIL_PILOT ? model.getObjectByName(RAIL_PREVIEW) : undefined };
        // A board replacement invalidates the field. On zoom, retain it unless
        // the extra civic/landmark footprints actually changed with detail.
        if (patchAmbient) {
          const start = performance.now();
          const walls = visible.model.userData.walls as Shade[];
          const key = JSON.stringify(walls);
          if (board.ambientWalls !== key) {
            const worldAt = ambientFocus ?? planToWorld(cellCentrePlan(...board.centre), metre);
            const cached = visible.model.userData.ambientOccluders as Occluder[] | undefined;
            const baked = ambientMode === 'patch'
              ? bakeAmbientPatch(board.city, worldAt, walls)
              : bakeSelectiveGround(cached ?? collectOccluders(board.city, walls), worldAt);
            patchAmbient.update(baked);
            if (baked) patchAmbient.dress(board.land, true);
            board.ambientWalls = key;
          }
          delete visible.model.userData.ambientOccluders;
          ambientGroundMs = performance.now() - start;
          night.dress(board.land);
        }
        if (ambientMode === 'patch') patchAmbient?.dress(visible.model, false);
        lastAmbientBakeMs = ambientGroundMs + (visible.model.userData.ambientBakeMs ?? 0);
        surfaces?.model(visible.model);
        night.dress(visible.model);
        world.add(visible.model);
        if (warmNavigationShaders && firstModel) {
          // Sparse views can cull entire material batches. Queue their links
          // together before the first draw starts checking shader results.
          // Use the live scene's lights and fog, including the immediate zoom
          // fallback which can appear before the cached ground is ready.
          renderer.compile(visible.model, view.camera, world);
          renderer.compile(backdrop.mesh, view.camera, world);
          firstModel = false;
        }
        if (prepared?.around) {
          cancelAnimationFrame(previewFrame);
          previewFrame = 0;
          preview.geometry.dispose();
          preview.geometry = prepared.around;
        } else queuePreview(scene, board.city, lod);
        dirty = true;
        if (prepared?.shadow) {
          sun.shadow.dispose();
          sun.shadow = prepared.shadow;
          sun.target.position.copy(shadowSun.target.position);
          sun.position.copy(shadowSun.position);
        } else {
          fitShadow(sun, view);
          renderer.shadowMap.needsUpdate = true;
        }
        board.localLife ??= neighborhoodLife(scene, slice, board.city, noise);
        crowd.look(combineStreetLife(life.of, board.localLife), scene.bridges, board.cells, lod,
          landmarkClearance(board.city.landmarks, placeDirectory(scene.state, slice)).blocked);
        trains.look(life.rail, lod);
      }
      if (night.on && lampsOf !== visible.model.id) {
        const { id, userData } = visible.model;
        lampsOf = id;
        const lamps = userData.lamps as Lamp[];
        const walls = lamps.length ? lampWalls(board.city, userData.walls as Shade[]) : [];
        night.lamps(lampMap(lamps, surface, powerGlow(scene.state, slice), walls));
      }
      crowd.step(clock.seconds, lod);
      trains.step(clock.seconds, lod);
      // Streaks that can't move would only be scratches on the picture.
      rain.step(clock.seconds, calm.matches || clock.still ? 0 : falling(), view.camera, lod.scale);
      if (dirty) drawInk(scene, board, lod);
      exact = false;
      if (moving) {
        preview.visible = !!preview.geometry.getAttribute('position')?.count;
        if (visible.railPreview) visible.railPreview.visible = true;
        backdrop.mesh.visible = !boardCoversViewport(view.camera, board.centre, horizon.yRange);
        if (backdrop.mesh.visible) backdrop.ensure(scene, centre, coversCamera);
      }
      renderer.render(world, view.camera);
      if (retiring) for (const group of retiring) release(group);
      if (!onlyLife) inset.paint(scene, centre, footprint);
      if (moving) request();
      else {
        if (cacheNavigationGround && !onlyLife && !pointer && !steering && !quietTimer && !settling) {
          const state = scene.state;
          backdrop.prepare(scene, centre, () => enabled() && scene?.state === state && !asked &&
            !pointer && !steering && !quietTimer && !settling && !backdrop.mesh.visible, mesh => {
              night.dress(mesh);
              renderer.initTexture(mesh.material.map!);
              renderer.compile(mesh, view.camera, world);
            });
        }
        stir();
      }
    } catch (error) {
      console.error(error);
      fail();
    }
  }
  function request() {
    if (cacheNavigationGround && (steering || quietTimer || pointer || settling)) backdrop.cancel();
    asked = true;
    if (enabled() && !frame) frame = requestAnimationFrame(paint);
  }
  /** Keep the streets moving, unless nobody is on them, the person asked for less motion, or the computer can't keep up. */
  function stir() {
    if (enabled() && !frame && busy() && !calm.matches && !clock.still) frame = requestAnimationFrame(paint);
  }
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!enabled() || !w || !h) return;
    points.invalidate();
    clearQuiet();
    renderer.setDrawingBufferSize(w, h, Math.min(devicePixelRatio, 2));
    view.resize(w, h);
    request();
  }
  const observer = new ResizeObserver(resize);
  const events = new AbortController(), options = { signal: events.signal };
  const point = (e: MouseEvent): XY => {
    const r = canvas.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  function cellAt(e: MouseEvent): Cell | null {
    if (!scene || !board) return null;
    const hit = view.pick(point(e), scene.state.grid, board.centre);
    return hit && { x: hit.x, y: hit.y, area: areaAt(scene.state, hit.index) };
  }
  const awayAt = (e: MouseEvent) => !!scene && !!board && view.beyond(point(e), scene.state.grid, board.centre);
  function releasePointer() {
    const old = pointer;
    pointer = null;
    canvas.classList.remove('dragging');
    if (old) {
      try { canvas.releasePointerCapture(old.id); } catch { /* capture was already lost */ }
    }
    // Letting go after a rest keeps the work already under way.
    if (old?.pan?.moved && enabled() && !settling) settleSoon();
    else if (old && !old.from) request();
  }
  function cancelDrag() {
    points.invalidate();
    releasePointer();
  }
  function interrupted(e: PointerEvent) {
    if (!owns(e)) return;
    const picking = pointer?.picking;
    cancelDrag();
    if (!picking) handlers.cancel?.();
  }
  canvas.addEventListener('webglcontextlost', fail, options);
  canvas.addEventListener('contextmenu', e => { if (enabled()) e.preventDefault(); }, options);
  function zoom(factor: number, interactive: boolean, at?: XY) {
    if (!enabled() || !scene) return;
    points.invalidate();
    pointer?.pan?.flush(scene.state.grid);
    view.zoom(factor, scene.state.grid, at);
    if (interactive) settleSoon();
    else { clearQuiet(); request(); }
  }
  canvas.addEventListener('wheel', e => {
    if (!enabled() || !scene) return;
    e.preventDefault();
    zoom(Math.exp(-e.deltaY * 0.0015), true, point(e));
  }, { ...options, passive: false });
  canvas.addEventListener('pointerdown', e => {
    if (!enabled() || pointer || !scene) return;
    steer(0, 0);
    const start = point(e), from = draw && !e.button ? cellAt(e) : null;
    canvas.setPointerCapture(e.pointerId);
    // Past the board there is nothing to place, so a press there moves the camera, whatever the tool.
    const away = draw && !e.button && !from && awayAt(e);
    if (away) handlers.hover(null, { x: e.clientX, y: e.clientY }, true);
    const picking = draw && !away && points.begin(e, from);
    const pan = picking || from ? null : new CameraPan(view, start);
    pointer = { id: e.pointerId, time: e.timeStamp, button: e.button, pan, from, last: from, picking };
    if (picking) return;
    if (from) handlers.drag(from, from, false);
    else canvas.classList.add('dragging');
  }, options);
  canvas.addEventListener('pointermove', e => {
    if (!enabled() || !scene || (pointer ? !owns(e) : e.buttons)) return;
    if (pointer?.picking) points.move(e);
    else if (pointer?.pan) {
      const pan = pointer.pan, moved = pan.moved;
      pan.move(point(e));
      if (pan.moved) {
        settleSoon(200);
        if (!moved) handlers.hover(null, { x: e.clientX, y: e.clientY });
      }
      return;
    }
    const cell = cellAt(e);
    handlers.hover(cell, { x: e.clientX, y: e.clientY }, draw && !cell && awayAt(e));
    if (pointer?.from && !pointer.picking && cell && (cell.x !== pointer.last?.x || cell.y !== pointer.last?.y)) {
      pointer.last = cell;
      handlers.drag(pointer.from, cell, false);
    }
  }, options);
  canvas.addEventListener('pointerup', e => {
    if (!pointer || !owns(e)) return;
    const { from, last, pan, button, picking } = pointer;
    if (pan && scene) {
      const before = view.camera.position.clone();
      pan.move(point(e));
      pan.flush(scene.state.grid);
      if (!before.equals(view.camera.position)) clearQuiet();
      if (pan.moved) return releasePointer();
    }
    const cell = cellAt(e) ?? (picking ? null : last);
    releasePointer();
    if (picking) return points.finish(e, cell);
    if (cell && from) handlers.drag(from, cell, true);
    else if (cell && !button && !(draw && !from)) handlers.click(cell);
  }, options);
  canvas.addEventListener('pointercancel', interrupted, options);
  canvas.addEventListener('lostpointercapture', e => {
    if (!canvas.hasPointerCapture(e.pointerId)) interrupted(e);
  }, options);
  canvas.addEventListener('pointerleave', () => {
    if (enabled() && !pointer) handlers.hover(null, { x: 0, y: 0 });
  }, options);
  calm.addEventListener('change', request, options);
  observer.observe(canvas);
  function jump(target: XY) { backdrop.cancel(); points.invalidate(); steering = undefined; clearQuiet(); view.jump(target); request(); }
  const inset = createInset(canvas, slice, target => {
    if (enabled() && !pointer) jump(target);
  });
  resize();
  return {
    setScene(next) {
      if (scene?.state !== next.state) { backdrop.cancel(); clearQuiet(); }
      scene = villageOrderScene(next, slice);
      dirty = true;
      request();
    },
    setPointMode(on) { points.setMode(on); },
    setDrawMode(on) {
      canvas.classList.toggle('drawing', on);
      if (draw !== on) { draw = on; dirty = true; request(); }
    },
    setZoneMode(on) { if (zoning !== on) { zoning = on; dirty = true; request(); } },
    setGhost(next) { if (ghost !== next) { ghost = next; dirty = true; request(); } },
    isDragging: () => !!pointer, cancelDrag,
    zoomBy(factor, interactive = false) { zoom(factor, interactive); },
    steer,
    jump,
    setCrowdStyle(style) {
      crowd.setStyle(style);
      request();
    },
    setPresentation(next) {
      if (presentation.mode === next.mode && presentation.showZones === next.showZones) return;
      presentation = { mode: next.mode, showZones: next.showZones };
      dirty = true;
      request();
    },
    setDaylight(id) {
      const next = daylightPreset(id);
      if (next === daylight) return;
      // A normal light switch only updates uniforms. An in-flight preview
      // needs an exact paint for lazy wet roles and the Evening lamp map.
      if (settling || quietTimer || steering || pointer?.pan?.moved) exact = dirty = true;
      clearQuiet();
      daylight = next;
      background.set(next.background);
      haze.color.set(next.fog);
      sky.color.set(next.sky);
      sky.groundColor.set(next.ground);
      sky.intensity = next.hemiIntensity;
      sun.color.set(next.sun);
      sun.intensity = next.sunIntensity;
      surfaces?.daylight?.(next);
      if (night.on !== !!next.night) {
        night.on = !!next.night;
        for (const g of [backdrop.mesh, horizon.group, board?.land, visible?.model]) if (g) night.dress(g);
      }
      request();
    },
    setActive(on) {
      active = on;
      inset.setActive(on);
      if (on) {
        if (scene && board && visible && !previewFrame && !preview.geometry.hasAttribute('position'))
          queuePreview(scene, board.city, visible.lod);
        resize();
      }
      else {
        steering = undefined;
        backdrop.cancel();
        clearQuiet();
        cancelDrag();
        cancelAnimationFrame(frame);
        frame = 0;
        clock.pause();
        ghost = null;
        dirty = true;
      }
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      window.clearTimeout(warm);
      baker.dispose();
      clearQuiet();
      events.abort();
      inset.dispose();
      observer.disconnect();
      cancelDrag();
      cancelAnimationFrame(frame);
      release(ink);
      if (board) release(board.land);
      if (visible) release(visible.model);
      crowd.dispose();
      trains.dispose();
      rain.dispose();
      surfaces?.dispose();
      horizon.dispose();
      cancelAnimationFrame(previewFrame);
      preview.geometry.dispose();
      backdrop.dispose();
      night.dispose();
      patchAmbient?.dispose();
      sun.shadow.dispose();
      shadowTarget.dispose();
      hidden.dispose();
      renderer.dispose();
    },
  };
}
