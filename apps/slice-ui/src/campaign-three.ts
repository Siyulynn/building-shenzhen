import * as T from 'three';
import type { Slice } from '@sz/sim-core';
import { cellCentrePlan, pickWorld, planToWorld, worldToPlan, SHENZHEN, type GridSize } from '@sz/spatial';
import { createInset } from './campaign-inset.js';
import { PointInput, type Cell, type MapHandlers, type Scene, type SliceMap } from './map.js';
import type { XY } from './tools.js';
import { areaAt } from './views.js';
import { deriveLiveCity, LIVE_RADIUS } from './live-city.js';
import { cityModel, planningInk, type InkPresentation } from './campaign-model.js';
import { Crowd, StreetClock } from './campaign-crowd.js';
import { landmarkClearance } from './campaign-solids.js';
import { placeDirectory } from './places.js';
import { railScene, Trains, type RailScene } from './campaign-rail.js';
import { noise, terrain } from './campaign-ground.js';
import { DEFAULT_CROWD_STYLE, type CrowdStyle } from './street-colours.js';
import { streetLife, type StreetLife } from './street-life.js';
import { eye as towards, flat, lookAt, strike, surface, type Height } from './campaign-relief.js';
import { daylightPreset, DEFAULT_DAYLIGHT, fogPlanes, initialFogPlanes, type DaylightPresetId } from './campaign-daylight.js';
import { Horizon } from './campaign-horizon.js';
import { CampaignLod } from './campaign-lod.js';

export interface LiveView extends Pick<SliceMap, 'setScene' | 'setDrawMode' | 'setPointMode' | 'setZoneMode' |
  'setGhost' | 'isDragging' | 'cancelDrag' | 'zoomBy'> {
  jump(focus: XY): void;
  setActive(active: boolean): void;
  setCrowdStyle(style: CrowdStyle): void;
  setPresentation(next: InkPresentation): void;
  dispose(): void;
}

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
    const hit = p && pickWorld([p.x, p.z], grid, metre);
    return !!hit && (Math.abs(hit.x - window[0]) > LIVE_RADIUS || Math.abs(hit.y - window[1]) > LIVE_RADIUS);
  }
  // Slide at the grabbed point's own height. The camera's height changes as it moves, so settle in a few steps.
  private anchor(before: Point | null, point: XY, grid: GridSize): boolean {
    if (!before) return false;
    let clamped = false;
    for (let i = 0; i < 6; i++) {
      this.ray.setFromCamera(new T.Vector2(2 * point[0] / this.width - 1, 1 - 2 * point[1] / this.height), this.camera);
      const { origin: o, direction: d } = this.ray.ray, t = (before.y - o.y) / d.y;
      const dx = before.x - o.x - d.x * t, dz = before.z - o.z - d.z * t;
      const rawX = this.centre[0] + dx / metre, rawZ = this.centre[1] + dz / metre;
      const nextX = clamp(rawX, 0, grid.width - 1), nextZ = clamp(rawZ, 0, grid.height - 1);
      if (nextX !== rawX || nextZ !== rawZ) clamped = true;
      this.jump([nextX, nextZ]);
      if (Math.abs(dx) + Math.abs(dz) < .01) break;
    }
    return clamped;
  }
  /** Sample the ground point under a screen coordinate once at the start of a drag. */
  grab(point: XY): Point | null { return this.world(point); }
  /** Slide a previously grabbed ground point under `point`. Returns true if clamped at the map's edge. */
  dragTo(before: Point | null, point: XY, grid: GridSize): boolean { return this.anchor(before, point, grid); }
  pan(from: XY, to: XY, grid: GridSize) { this.anchor(this.world(from), to, grid); }
  zoom(factor: number, grid: GridSize, point: XY = [this.width / 2, this.height / 2]) {
    const before = this.world(point);
    this.scale = clamp(this.scale * factor, 0.48, 5);
    this.update();
    this.anchor(before, point, grid);
  }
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
  camera.getWorldDirection(_dir);
  if (Math.abs(_dir.y) < 1e-6) return false;
  const [bx, bz] = boardCentre, [yMin, yMax] = yRange, limit = LIVE_RADIUS - .5;
  for (const nx of [-1, 1]) for (const ny of [-1, 1]) {
    _corner.set(nx, ny, 0).unproject(camera);
    for (const y of [yMin, yMax]) {
      const t = (y - _corner.y) / _dir.y;
      const [px, pz] = worldToPlan([_corner.x + _dir.x * t, _corner.z + _dir.z * t], metre);
      if (Math.abs(px - bx) > limit || Math.abs(pz - bz) > limit) return false;
      // The board stops at the map's edge.
      if (px < 0 || pz < 0 || px > SHENZHEN.width || pz > SHENZHEN.height) return false;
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
  daylightId: DaylightPresetId = DEFAULT_DAYLIGHT): LiveView {
  // Construction errors propagate to the lazy opener. Subsequent failures use its recovery path.
  const renderer = new T.WebGLRenderer({ canvas, antialias: true });
  const world = new T.Scene(), view = new CampaignCamera(focus, surface, lookAt);
  const daylight = daylightPreset(daylightId);
  world.background = new T.Color(daylight.background);
  const horizon = new Horizon(slice);
  world.add(horizon.group);
  let fogState = initialFogPlanes(distance, daylight);
  const haze = new T.Fog(daylight.fog, fogState.near, fogState.far);
  world.fog = haze;
  const sun = new T.DirectionalLight(daylight.sun, daylight.sunIntensity);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1536, 1536);
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = false;
  world.add(new T.HemisphereLight(daylight.sky, daylight.ground, daylight.hemiIntensity), sun, sun.target);

  let scene: Scene | undefined, ghost: Parameters<SliceMap['setGhost']>[0] = null;
  let board: { state: Scene['state']; centre: XY; cells: Set<number>; city: ReturnType<typeof deriveLiveCity>;
    land: T.Group } | undefined;
  let visible: { lod: CampaignLod; model: T.Group } | undefined;
  // The people and vehicles on the streets move on their own clock, over a city that stays as it is.
  let life: { state: Scene['state']; of: StreetLife; rail: RailScene } | undefined;
  const crowd = new Crowd(initialCrowdStyle), clock = new StreetClock(), calm = matchMedia('(prefers-reduced-motion: reduce)');
  const trains = new Trains(), busy = () => crowd.busy || trains.busy;
  world.add(crowd.group, trains.group);
  let ink = new T.Group(), dirty = true, frame = 0, asked = true;
  let presentation: InkPresentation = { mode: 'city', showZones: false };
  let horizonCache: { key: string; visible: boolean } | undefined;
  let active = true, disposed = false, failed = false, draw = false, zoning = false;
  const points = new PointInput(handlers);
  const SETTLE_DELAY_MS = 140, HOLD_SETTLE_MS = 260, INSET_PAN_MS = 90;
  let rect = { left: 0, top: 0 };
  let pointer: {
    id: number; time: number; button: number; start: XY; prev: XY; from: Cell | null; last: Cell | null;
    picking: boolean; panAnchor: Point | null; pendingPan: XY | null; moved: boolean; hoverCleared: boolean;
  } | null = null;
  let pendingZoom: { factor: number; point: XY } | null = null;
  let zoomActive = false, holdSettling = false, settling = false, modelStale = false, shadowStale = false;
  let settleTimer = 0, holdTimer = 0, lastInsetAt = 0;
  const enabled = () => active && !disposed && !failed;
  const owns = (e: PointerEvent) => enabled() && pointer?.id === e.pointerId && e.timeStamp >= pointer.time;
  function refreshRect() {
    const r = canvas.getBoundingClientRect();
    rect = { left: r.left, top: r.top };
  }
  function clearTimers() {
    if (settleTimer) { clearTimeout(settleTimer); settleTimer = 0; }
    if (holdTimer) { clearTimeout(holdTimer); holdTimer = 0; }
  }
  function pauseSettle() {
    clearTimers();
    settling = false;
  }
  function clearNavigation() {
    clearTimers();
    pendingZoom = null;
    zoomActive = false;
    holdSettling = false;
    settling = false;
  }
  function beginSettle() {
    if (!enabled() || !scene) return;
    zoomActive = false;
    settling = true;
    request();
  }
  function scheduleSettle(delay: number) {
    if (settleTimer) clearTimeout(settleTimer);
    settling = false;
    settleTimer = window.setTimeout(() => {
      settleTimer = 0;
      beginSettle();
    }, delay);
  }
  function applyPendingNavigation() {
    if (!scene) return;
    if (pointer?.pendingPan && !pointer.from && !pointer.picking) {
      const to = pointer.pendingPan;
      pointer.pendingPan = null;
      const clamped = view.dragTo(pointer.panAnchor, to, scene.state.grid);
      if (clamped) pointer.panAnchor = view.grab(to);
      pointer.prev = to;
    }
    if (pendingZoom) {
      const z = pendingZoom;
      pendingZoom = null;
      view.zoom(z.factor, scene.state.grid, z.point);
    }
  }
  function fail() {
    if (failed || disposed) return;
    failed = true;
    clearNavigation();
    // The controller must suspend a logical drag before it tears down pointer capture.
    unavailable();
  }
  function paint(now: number) {
    frame = 0;
    if (!enabled() || !scene || !canvas.clientWidth || !canvas.clientHeight) return;
    const activePan = !!pointer && !pointer.from && !pointer.picking && (pointer.moved || pointer.pendingPan !== null) && !holdSettling;
    const navigating = activePan || zoomActive || pendingZoom !== null || settleTimer !== 0;
    const moves = !navigating && !settling && busy() && !calm.matches && !clock.still;
    if (!asked && !(moves && clock.due(now))) { if (moves) stir(); return; }
    const onlyLife = !asked;
    asked = false;
    try {
      applyPendingNavigation();
      if (moves) clock.step(now);
      else if (navigating || settling) clock.suspend();
      const centre = view.focus;
      const c = view.camera;
      // Orthographic depth from the centre to the far edge on the picked plane.
      const span = c.top * Math.hypot(eye.x, eye.z) / eye.y;
      fogState = fogPlanes(distance, span, daylight, fogState);
      haze.near = fogState.near;
      haze.far = fogState.far;
      const footprint = view.footprint();
      const lod = view.lod;
      const mustInit = !board || board.state !== scene.state;
      const needBoard = mustInit || board!.centre[0] !== centre[0] || board!.centre[1] !== centre[1];
      const needModel = !visible || modelStale || !visible.lod.retains(lod);

      // Decide which heavy rebuilds run on this frame:
      // - While actively panning/zooming (`navigating`), slide over already-loaded buffers with zero rebuilds.
      // - During post-gesture `settling`, time-slice heavy stages across frames (warm horizon -> board+horizon -> model+ink -> shadow).
      // - On direct programmatic updates (`setScene`, `jump`, `zoomBy`, `setPresentation`), run synchronously in one frame.
      let doBoard = false, doHorizonLook = false, doModel = false, doShadow = false, continueSettle = false;

      if (mustInit) {
        doBoard = true;
        doHorizonLook = true;
        doModel = true;
        doShadow = true;
        settling = false;
      } else if (navigating) {
        // Keep the existing board/model/shadow intact during active drag/zoom.
      } else if (settling) {
        if (needBoard) horizon.surround(centre);
        const horizonVisible = !footprint.length || !boardCoversViewport(c, centre, horizon.yRange);
        if (horizonVisible && horizon.needsFill(scene, centre, c.right, c.top)) {
          // Warm a small batch of offscreen 8x8 horizon tiles without stalling the active frame.
          horizon.warm(scene, centre, c.right, c.top, 4);
          request();
          return;
        }
        if (needBoard) {
          doBoard = true;
          doHorizonLook = horizonVisible;
          continueSettle = true;
        } else if (horizonVisible && horizon.isStale(scene.state, board!.centre, c.right, c.top)) {
          doHorizonLook = true;
          continueSettle = needModel || shadowStale;
        } else if (needModel) {
          doModel = true;
          continueSettle = true;
        } else if (shadowStale) {
          doShadow = true;
          settling = false;
        } else {
          settling = false;
        }
        if (!continueSettle && !doShadow) settling = false;
      } else {
        doBoard = needBoard;
        doHorizonLook = true;
        doModel = needBoard || needModel;
        doShadow = doModel || shadowStale;
      }

      if (doBoard) {
        const city = deriveLiveCity(scene, slice, centre);
        if (board) release(board.land);
        if (!settling && visible) {
          release(visible.model);
          visible = undefined;
        }
        const land = new T.Group().add(terrain(scene, slice, city));
        horizon.surround(centre);
        board = { state: scene.state, centre, cells: new Set(city.cells), city, land };
        world.add(land);
        modelStale = true;
        if (!settling) dirty = true;
      }
      if (!board) return;

      // Skip the surrounding horizon ring only when the conservative elevation-bounded viewport
      // lies entirely inside the live board. Cached until board or camera changes.
      const [bx, bz] = board.centre;
      const hKey = `${bx},${bz},${c.position.x.toFixed(2)},${c.position.y.toFixed(2)},${c.position.z.toFixed(2)},${c.right.toFixed(2)},${c.top.toFixed(2)}`;
      if (horizonCache?.key !== hKey) {
        horizonCache = {
          key: hKey,
          visible: !footprint.length || !boardCoversViewport(c, board.centre, horizon.yRange),
        };
      }
      if (navigating) {
        horizon.group.visible = horizon.hasContent(scene.state) && horizonCache.visible;
      } else if (settling) {
        if (doHorizonLook && horizonCache.visible) horizon.look(scene, board.centre, c.right, c.top);
        horizon.group.visible = horizonCache.visible && horizon.hasContent(scene.state);
      } else {
        horizon.group.visible = horizonCache.visible;
        if (horizonCache.visible) horizon.look(scene, board.centre, c.right, c.top);
      }

      if (doModel) {
        if (visible) release(visible.model);
        if (life?.state !== scene.state) life = { state: scene.state, of: streetLife(scene, slice, noise), rail: railScene(scene, slice) };
        visible = { lod, model: cityModel(scene, slice, board.city, lod, life.rail) };
        world.add(visible.model);
        modelStale = false;
        shadowStale = true;
        dirty = true;
        crowd.look(life.of, scene.bridges, board.cells, lod,
          landmarkClearance(board.city.landmarks, placeDirectory(scene.state, slice)).blocked);
        trains.look(life.rail, lod);
      }

      if (doShadow) {
        // Fit the cached map to this batch, including retained pan and caster margins.
        // Near a yard this keeps contact shadows sharp without a larger depth texture.
        const r = Math.hypot(view.camera.right + 40, (view.camera.top + 40) * distance / eye.y) + 64 + relief(view);
        sun.target.position.copy(view.camera.position).sub(eye);
        sun.position.set(-2300, 1640, -240).add(sun.target.position);
        Object.assign(sun.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 10, far: 5600 });
        sun.shadow.camera.updateProjectionMatrix();
        sun.shadow.normalBias = .48 * (2 * r / sun.shadow.mapSize.x);
        renderer.shadowMap.needsUpdate = true;
        shadowStale = false;
      }

      if (!navigating) {
        crowd.step(clock.seconds, lod);
        trains.step(clock.seconds, lod);
      }
      if (dirty && (!navigating || mustInit)) {
        release(ink);
        ink = planningInk(scene, slice, board.cells, draw, zoning, ghost, lod, presentation);
        world.add(ink);
        dirty = false;
      }
      renderer.render(world, view.camera);
      if (!onlyLife && (!navigating || now - lastInsetAt >= INSET_PAN_MS)) {
        lastInsetAt = now;
        inset.paint(scene, centre, footprint);
      }
      if (continueSettle) request();
      else stir();
    } catch (error) {
      console.error(error);
      fail();
    }
  }
  function request() {
    asked = true;
    if (enabled() && !frame) frame = requestAnimationFrame(paint);
  }
  /** Keep the streets moving, unless nobody is on them, the person asked for less motion, or the computer can't keep up. */
  function stir() {
    if (enabled() && !frame && !settling && !zoomActive && !settleTimer && busy() && !calm.matches && !clock.still) {
      frame = requestAnimationFrame(paint);
    }
  }
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!enabled() || !w || !h) return;
    refreshRect();
    points.invalidate();
    clearNavigation();
    renderer.setDrawingBufferSize(w, h, Math.min(devicePixelRatio, 2));
    view.resize(w, h);
    request();
  }
  const observer = new ResizeObserver(resize);
  const events = new AbortController(), options = { signal: events.signal };
  const point = (e: MouseEvent): XY => [e.clientX - rect.left, e.clientY - rect.top];
  function cellAt(e: MouseEvent): Cell | null {
    if (!scene || !board) return null;
    const hit = view.pick(point(e), scene.state.grid, board.centre);
    return hit && { x: hit.x, y: hit.y, area: areaAt(scene.state, hit.index) };
  }
  const awayAt = (e: MouseEvent) => !!scene && !!board && view.beyond(point(e), scene.state.grid, board.centre);
  function releasePointer(deferSettle = false) {
    const old = pointer;
    pointer = null;
    if (holdTimer) { clearTimeout(holdTimer); holdTimer = 0; }
    holdSettling = false;
    canvas.classList.remove('dragging');
    if (old) {
      try { canvas.releasePointerCapture(old.id); } catch { /* capture was already lost */ }
    }
    if (old && !old.from && !deferSettle) request();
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
  canvas.addEventListener('pointerenter', () => { if (enabled()) refreshRect(); }, options);
  canvas.addEventListener('wheel', e => {
    if (!enabled() || !scene) return;
    e.preventDefault();
    refreshRect();
    points.invalidate();
    pauseSettle();
    zoomActive = true;
    const factor = Math.exp(-e.deltaY * 0.0015), at = point(e);
    pendingZoom = pendingZoom ? { factor: pendingZoom.factor * factor, point: at } : { factor, point: at };
    scheduleSettle(SETTLE_DELAY_MS);
    request();
  }, { ...options, passive: false });
  canvas.addEventListener('pointerdown', e => {
    if (!enabled() || pointer || !scene) return;
    refreshRect();
    const start = point(e), from = draw && !e.button ? cellAt(e) : null;
    canvas.setPointerCapture(e.pointerId);
    // Past the board there is nothing to place, so a press there moves the camera, whatever the tool.
    const away = draw && !e.button && !from && awayAt(e);
    if (away) handlers.hover(null, { x: e.clientX, y: e.clientY }, true);
    const picking = draw && !away && points.begin(e, from);
    const panning = !picking && !from;
    if (panning) pauseSettle();
    const panAnchor = panning ? view.grab(start) : null;
    pointer = { id: e.pointerId, time: e.timeStamp, button: e.button, start, prev: start, from, last: from,
      picking, panAnchor, pendingPan: null, moved: false, hoverCleared: false };
    if (picking) return;
    if (from) handlers.drag(from, from, false);
    else canvas.classList.add('dragging');
  }, options);
  canvas.addEventListener('pointermove', e => {
    if (!enabled() || !scene || (pointer ? !owns(e) : e.buttons)) return;
    if (pointer?.picking) points.move(e);
    else if (pointer && !pointer.from) {
      const now = point(e);
      if (!pointer.moved && Math.hypot(now[0] - pointer.start[0], now[1] - pointer.start[1]) >= 4) {
        pointer.moved = true;
      }
      if (pointer.moved && !pointer.hoverCleared) {
        pointer.hoverCleared = true;
        handlers.hover(null, { x: e.clientX, y: e.clientY }, false);
      }
      pointer.pendingPan = now;
      holdSettling = false;
      pauseSettle();
      holdTimer = window.setTimeout(() => {
        holdTimer = 0;
        if (pointer && !pointer.from && !pointer.picking && !pointer.pendingPan) {
          holdSettling = true;
          beginSettle();
        }
      }, HOLD_SETTLE_MS);
      request();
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
    applyPendingNavigation();
    const { from, last, start, button, picking, moved } = pointer;
    const cell = cellAt(e) ?? (picking ? null : last);
    const wasPan = !from && !picking;
    const settledNeeded = wasPan && (moved || !!board && (board.centre[0] !== view.focus[0] || board.centre[1] !== view.focus[1])
      || !!visible && !visible.lod.retains(view.lod) || modelStale || shadowStale);
    releasePointer(settledNeeded);
    if (picking) return points.finish(e, cell);
    if (cell && from) handlers.drag(from, cell, true);
    else if (wasPan && moved) {
      scheduleSettle(SETTLE_DELAY_MS);
      request();
      handlers.hover(cell, { x: e.clientX, y: e.clientY }, draw && !cell && awayAt(e));
    } else {
      if (settledNeeded) scheduleSettle(SETTLE_DELAY_MS);
      if (cell && !button && !(draw && !from) && Math.hypot(point(e)[0] - start[0], point(e)[1] - start[1]) < 4) handlers.click(cell);
    }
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
  function jump(target: XY) { points.invalidate(); clearNavigation(); view.jump(target); request(); }
  const inset = createInset(canvas, slice, target => {
    if (enabled() && !pointer) jump(target);
  });
  resize();
  return {
    setScene(next) { clearNavigation(); scene = next; dirty = true; request(); },
    setPointMode(on) { points.setMode(on); },
    setDrawMode(on) {
      canvas.classList.toggle('drawing', on);
      if (draw !== on) { draw = on; dirty = true; request(); }
    },
    setZoneMode(on) { if (zoning !== on) { zoning = on; dirty = true; request(); } },
    setGhost(next) { if (ghost !== next) { ghost = next; dirty = true; request(); } },
    isDragging: () => !!pointer, cancelDrag,
    zoomBy(factor) { if (enabled() && scene) { points.invalidate(); clearNavigation(); view.zoom(factor, scene.state.grid); request(); } },
    jump,
    setCrowdStyle(style) {
      crowd.setStyle(style);
      request();
    },
    setPresentation(next) {
      if (presentation.mode === next.mode && presentation.showZones === next.showZones) return;
      clearNavigation();
      presentation = { mode: next.mode, showZones: next.showZones };
      dirty = true;
      request();
    },
    setActive(on) {
      active = on;
      inset.setActive(on);
      if (on) resize();
      else {
        clearNavigation();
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
      clearNavigation();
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
      horizon.dispose();
      sun.shadow.dispose();
      renderer.dispose();
    },
  };
}
