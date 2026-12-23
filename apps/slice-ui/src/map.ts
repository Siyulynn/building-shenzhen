/**
 * The planning map (phase1-slice.md §11.1, §11.2): Spike A's technique, not its code. Each layer is an offscreen
 * canvas at one pixel per 100 m cell, drawn under one pan-and-zoom transform over the whole window. It only reads the
 * scene main.ts hands it (built from sim state and the pure views) and turns pointer events into gestures; it never
 * changes the session. Canvas text is limited to place labels, which stay bilingual (§11.1).
 */
import { isFormable, landCoverAt, openingProtectedCells, type GameState, type Slice, type StartSite } from '@sz/sim-core';
import { cellCentrePlan, cellFromIndex, pickPlan, type GridSize, type Pair } from '@sz/spatial';
import type { L } from './strings.js';
import { drawReview, type ReviewInk } from './scene.js';
import { REFERENCE_COLOR, SHORT_AREA, USE_COLOR, areaAt, areaBox, playableBox, siteName, sliceBox, type HistoricalRoad, type HistoricalZone } from './views.js';

/** The present-day Shenzhen limit, loaded from data/starts/slice_city_border.json (reference only). */
export interface CityBorder {
  readonly source: string;
  readonly reference: string;
  readonly rings: readonly (readonly (readonly [number, number])[])[];
}

export interface Cell { x: number; y: number; area: number }
export interface PointSample { x: number; y: number; time: number; frame: symbol; pointerType: string }
export interface MapHandlers {
  hover(cell: Cell | null, client: { x: number; y: number }): void;
  click(cell: Cell): void;
  point?(cell: Cell, sample: PointSample): void;
  interrupt?(): void;
  /** A drag with a build tool: called as it moves and once when it ends. */
  drag(from: Cell, to: Cell, done: boolean): void;
  /** Unexpected pointer cancellation only; switching views calls cancelDrag silently. */
  cancel?(): void;
}

/** Shared by both cameras. A press never falls back to a drag or the last good pick. */
export class PointInput {
  private enabled = false;
  private frame = Symbol();
  private press: { cell: Cell; x: number; y: number; pointerType: string } | null = null;
  constructor(private handlers: MapHandlers) {}
  setMode(on: boolean) {
    if (this.enabled === on) return;
    this.invalidate();
    this.enabled = on;
  }
  invalidate() {
    this.frame = Symbol();
    this.press = null;
    if (this.enabled) this.handlers.interrupt?.();
  }
  begin(e: PointerEvent, cell: Cell | null) {
    if (!this.enabled) return false;
    if (e.button || e.isPrimary === false || !cell) this.invalidate();
    else this.press = { cell, x: e.clientX, y: e.clientY, pointerType: e.pointerType };
    return !e.button;
  }
  move(e: PointerEvent) {
    const p = this.press;
    if (!p) return;
    const tooFar = (v: PointerEvent) => Math.hypot(v.clientX - p.x, v.clientY - p.y) >= 4;
    if (tooFar(e) || e.getCoalescedEvents?.().some(tooFar)) this.invalidate();
  }
  finish(e: PointerEvent, cell: Cell | null) {
    this.move(e);
    const p = this.press;
    this.press = null;
    if (!p) return;
    if (e.button || e.isPrimary === false || e.pointerType !== p.pointerType ||
        !cell || p.cell.x !== cell.x || p.cell.y !== cell.y) return this.invalidate();
    this.handlers.point?.(cell, { x: e.clientX, y: e.clientY, time: e.timeStamp,
      frame: this.frame, pointerType: e.pointerType });
  }
}
/** What the map draws: all of it read from the state and the views. */
export interface Scene {
  state: GameState;
  overlay: Uint8ClampedArray | null;       // the chosen overlay, one RGBA pixel per cell
  zones: Uint8ClampedArray;                // zones by use and stage, always drawn
  planned: readonly number[];              // works cells not started: hatched at zoom
  roads: readonly number[];                // built road cells (start roads draw as their routes)
  building: readonly { cell: number; bridge: boolean }[];   // live road orders' unbuilt path cells
  bridges: ReadonlySet<number>;            // built road cells off the buildable layer
  structures: readonly { cell: number; kind: string; built: boolean }[];
  queued: readonly number[];               // cells this turn's queue would touch, drawn dashed
  preview: { cells: readonly number[]; ok: boolean } | null;
  review?: ReviewInk | null;
  guide: readonly number[] | null;         // the fallback historical footprint; commits nothing
  historical: readonly HistoricalZone[] | null;   // R11.2: the 1984 proposal's named zones
  historicalRoads: readonly HistoricalRoad[] | null;   // R11.2: the 1984 road plan
  selected: { x: number; y: number } | null;
  tutorial: { cells: readonly number[]; label: string } | null;   // R11.1: the suggested first block
  floor: ReadonlyMap<number, number>;      // core zoom: each developable cell's share of its zone's floor
  floorUse: ReadonlyMap<number, string>;
  zoneLabels: readonly { name: L; x: number; y: number }[];   // R13 C2: designated parks
  villages: ReadonlyMap<number, number>;   // core zoom: village floor over footprint, by area
}

/** R11.2: a 1-cell dark edge around each zone, so zone blocks read at fit-playable zoom. */
function zoneEdgeLayer(W: number, H: number, px: Uint8ClampedArray): HTMLCanvasElement {
  const out = new Uint8ClampedArray(W * H * 4);
  const same = (a: number, b: number) => px[a * 4] === px[b * 4] && px[a * 4 + 1] === px[b * 4 + 1] && px[a * 4 + 2] === px[b * 4 + 2];
  for (let c = 0; c < W * H; c++) {
    if (px[c * 4 + 3] === 0) continue;
    const x = c % W;
    const ns = [x > 0 ? c - 1 : -1, x < W - 1 ? c + 1 : -1, c - W, c + W];
    if (ns.some((n) => n < 0 || n >= W * H || px[n * 4 + 3] === 0 || !same(c, n))) out.set([92, 31, 36, 190], c * 4);
  }
  return layerOf(W, H, out);
}

const layerOf = (W: number, H: number, px: Uint8ClampedArray) => {
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  c.getContext('2d')!.putImageData(new ImageData(new Uint8ClampedArray(px), W, H), 0, 0);
  return c;
};

/** Terrain from the Spike A grid, when it is served and matches the slice's grid; otherwise null. */
async function terrain(W: number, H: number): Promise<HTMLCanvasElement | null> {
  try {
    const meta = await (await fetch('/grid/meta.json')).json() as { width: number; height: number };
    if (meta.width !== W || meta.height !== H) return null;
    const res = await fetch('/grid/grid.bin');
    if (!res.ok) return null;
    const buf = await res.arrayBuffer();
    const n = W * H, elev = new Int16Array(buf, 0, n), water = new Uint8Array(buf, 2 * n, n);
    const px = new Uint8ClampedArray(n * 4);
    for (let i = 0; i < n; i++) {
      const x = i % W;
      const ex = elev[i + (x < W - 1 ? 1 : 0)]! - elev[i - (x > 0 ? 1 : 0)]!;
      const shade = Math.max(0.6, Math.min(1.3, 1 - ex / 160));
      const e = Math.min(1, Math.max(0, elev[i]! / 400));
      const rgb = water[i] ? [44, 78, 104] : [(120 + 60 * e) * shade, (140 + 20 * e) * shade, (100 + 10 * e) * shade];
      px.set([...rgb, 255], i * 4);
    }
    return layerOf(W, H, px);
  } catch { return null; }
}

/** The area outlines, from the state's areas. */
function outlines(s: GameState): HTMLCanvasElement {
  const { width: W, height: H } = s.grid;
  const id = new Uint8Array(W * H);
  for (const a of s.areas) for (const c of a.cells) id[c] = a.id;
  const px = new Uint8ClampedArray(W * H * 4);
  for (let i = 0; i < W * H; i++) {
    const x = i % W;
    const r = x < W - 1 ? id[i + 1]! : id[i]!, d = i + W < W * H ? id[i + W]! : id[i]!;
    if ((id[i] !== r || id[i] !== d) && (id[i]! || r || d)) px.set([168, 50, 45, 170], i * 4);   // the planning red line (红线)
  }
  return layerOf(W, H, px);
}

/**
 * R11.1: the cover over everything that is not playable. Card-only Shekou and Nantou and the wider
 * city stay legible but recede, so the first view cannot be mistaken for nine equal areas.
 */
function shadowLayer(s: GameState): HTMLCanvasElement {
  const { width: W, height: H } = s.grid;
  const playable = new Set<number>();
  for (const a of s.areas) if (a.access === 'playable') for (const c of a.cells) playable.add(c);
  const edge = new Set<number>();
  for (const c of playable) for (const n of [c - 1, c + 1, c - W, c + W]) {
    if (n >= 0 && n < W * H && !playable.has(n)) edge.add(n);
  }
  const px = new Uint8ClampedArray(W * H * 4);
  for (let i = 0; i < W * H; i++) {
    if (playable.has(i)) continue;
    const alpha = edge.has(i) ? 78 : 132;
    px.set([31, 26, 21, alpha], i * 4);
  }
  return layerOf(W, H, px);
}

/** The outer edge of the playable union, drawn as the gold planning edge over the shadow. */
function playableEdgeLayer(s: GameState): HTMLCanvasElement {
  const { width: W, height: H } = s.grid;
  const playable = new Set<number>();
  for (const a of s.areas) if (a.access === 'playable') for (const c of a.cells) playable.add(c);
  const px = new Uint8ClampedArray(W * H * 4);
  for (const c of playable) {
    const x = c % W, y = Math.floor(c / W);
    const out = (n: number) => n < 0 || n >= W * H || !playable.has(n);
    const left = x > 0 ? c - 1 : -1, right = x < W - 1 ? c + 1 : -1;
    if (out(c - W) || out(c + W) || out(left) || out(right)) px.set([92, 31, 36, 235], c * 4);
  }
  return layerOf(W, H, px);
}

/** A cell's fixed pseudo-random numbers for roof layouts: a hash of the index, never the sim's RNG (§11.2). */
function hash(c: number, k: number): number {
  let h = (c * 374761393 + k * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const ROOF: Record<string, string> = { industrial: '#8f6ab0', commercial: '#4f79b8', residential: '#d8c49a' };
/** A cell at least this many screen pixels wide is core zoom. */
export const CORE_ZOOM_PX = 14;

/** Invert the canvas transform: pointer offsets are CSS pixels, pan and scale are backing pixels. */
export function viewportToPlan([x, y]: Pair, { scale, ox, oy }: { scale: number; ox: number; oy: number },
  dpr: number): [number, number] {
  return [(x * dpr - ox) / scale, (y * dpr - oy) / scale];
}

function centreAt(index: number, grid: GridSize) {
  return cellCentrePlan(...cellFromIndex(index, grid));
}

export class SliceMap {
  private ctx: CanvasRenderingContext2D;
  private view = { scale: 1, ox: 0, oy: 0 };
  private active = true;
  private dpr = devicePixelRatio;
  private ground: HTMLCanvasElement | null = null;
  private lines: HTMLCanvasElement;
  private shadow: HTMLCanvasElement;
  private playableEdge: HTMLCanvasElement;
  private farms = new Set<number>();                 // lowland farmland: buildable, but compensation is owed
  private nonFormable = new Map<number, 'village' | 'hill' | 'other'>();   // a zone cannot form here
  private overlay: HTMLCanvasElement | null = null;
  private zones: HTMLCanvasElement | null = null;
  private zoneEdges: HTMLCanvasElement | null = null;
  private scene: Scene | null = null;
  private pending = false;
  /** R13 B3: the structure tool's hover ghost, drawn before the click. */
  private ghost: { cell: number; ok: boolean; attach?: readonly [number, number] } | null = null;
  /** Left drags draw with a build tool; otherwise they pan. Right-drag always pans, even while building (R11.1). */
  drawMode = false;
  private zoneMode = false;
  // R13: the pointer gesture in flight, promoted from bind()'s closures so Escape can cancel it.
  private points: PointInput;
  private down: { x: number; y: number; button: number; time: number; point: boolean } | null = null;
  private from: Cell | null = null;
  private pan: { x: number; y: number } | null = null;
  private last: Cell | null = null;
  private pointerId: number | null = null;

  constructor(private canvas: HTMLCanvasElement, private slice: Slice, s: GameState, private border: CityBorder,
    private h: MapHandlers) {
    this.points = new PointInput(h);
    this.ctx = canvas.getContext('2d')!;
    this.lines = outlines(s);
    this.shadow = shadowLayer(s);
    this.playableEdge = playableEdgeLayer(s);
    const lc = slice.tick.landcover;
    if (lc) for (let c = 0; c < lc.classOf.length; c++) {
      const k = landCoverAt(lc, c);
      if (k === 'lowland_farm') this.farms.add(c);
      else if (k !== undefined && !isFormable(lc, c)) this.nonFormable.set(c, k === 'village' ? 'village' : k === 'hill' ? 'hill' : 'other');
    }
    for (const c of openingProtectedCells(slice.tick.landmarks)) {
      if (!this.nonFormable.has(c)) this.nonFormable.set(c, 'other');
    }
    void terrain(s.grid.width, s.grid.height).then((t) => { this.ground = t; this.request(); });
    this.resize(); this.fitPlayable(s);
    addEventListener('resize', () => { this.resize(); this.request(); });
    this.bind();
  }

  setScene(sc: Scene) {
    const { width: W, height: H } = sc.state.grid;
    if (sc.overlay !== this.scene?.overlay) this.overlay = sc.overlay ? layerOf(W, H, sc.overlay) : null;
    if (sc.zones !== this.scene?.zones) {
      this.zones = layerOf(W, H, sc.zones);
      this.zoneEdges = zoneEdgeLayer(W, H, sc.zones);
    }
    this.scene = sc;
    this.request();
  }
  setDrawMode(on: boolean) { this.drawMode = on; this.canvas.classList.toggle('drawing', on); }
  setPointMode(on: boolean) { this.points.setMode(on); }
  /** R13 B3: the hover ghost for a single-click structure tool; null clears it. */
  setGhost(g: { cell: number; ok: boolean; attach?: readonly [number, number] } | null) {
    this.ghost = g;
    this.request();
  }
  /** R11.1: the Zoning tool marks the land a zone cannot use, like the farmland cover does. */
  setZoneMode(on: boolean) { this.zoneMode = on; this.request(); }
  /** Screen pixels per cell. */
  get cellPx() { return this.view.scale / devicePixelRatio; }

  setActive(on: boolean) {
    if (this.active === on) return;
    this.active = on;
    if (!on) { this.ghost = null; this.cancelDrag(); }
    else this.request();
  }

  /** Keep the same centre cell and CSS zoom, including across display density changes. */
  private resize() {
    this.points.invalidate();
    const { width, height } = this.canvas;
    const ratio = devicePixelRatio / this.dpr;
    this.dpr = devicePixelRatio;
    this.canvas.width = innerWidth * this.dpr;
    this.canvas.height = innerHeight * this.dpr;
    this.view.scale *= ratio;
    this.view.ox = this.canvas.width / 2 + (this.view.ox - width / 2) * ratio;
    this.view.oy = this.canvas.height / 2 + (this.view.oy - height / 2) * ratio;
  }

  /** Fit a cell box into the window at `fill` of the available width or height. */
  private fitBox([x0, y0, x1, y1]: readonly [number, number, number, number], fill = 0.9) {
    this.points.invalidate();
    const w = this.canvas.width, hgt = this.canvas.height;
    this.view.scale = Math.max(1e-3, Math.min(w / (x1 - x0 + 1), hgt / (y1 - y0 + 1)) * fill);
    this.view.ox = (w - (x1 - x0 + 1) * this.view.scale) / 2 - x0 * this.view.scale;
    this.view.oy = (hgt - (y1 - y0 + 1) * this.view.scale) / 2 - y0 * this.view.scale;
    this.request();
  }

  /** R11.1: the opening and "Fit playable" view is the seven playable areas, not the whole territory. */
  fitPlayable(s = this.scene?.state) {
    if (!s) return;
    this.fitBox(playableBox(s));
  }
  /** The whole territory, including card-only Shekou and Nantou and the present-day city limit. */
  fitAll(s = this.scene?.state) {
    if (!s) return;
    this.fitBox(sliceBox(s));
  }
  /** Focus one area from the map key. Card-only areas open at a comfortable scale too. */
  focusArea(id: number) {
    const s = this.scene?.state;
    const box = s ? areaBox(s, id) : undefined;
    if (!box) return;
    this.fitBox(box, 0.78);
  }
  /** Zoom about the canvas centre, for the + / − controls. */
  zoomBy(factor: number) {
    this.points.invalidate();
    const mx = this.canvas.width / 2, my = this.canvas.height / 2;
    const ns = Math.min(90 * devicePixelRatio, Math.max(0.5, this.view.scale * factor));
    this.view.ox = mx - ((mx - this.view.ox) * ns) / this.view.scale;
    this.view.oy = my - ((my - this.view.oy) * ns) / this.view.scale;
    this.view.scale = ns; this.request();
  }
  /** A build tool opens on a readable cell size; panned-away or zoomed-out views are brought back. */
  ensureBuildView() {
    const s = this.scene?.state;
    if (!s) return;
    if (this.cellPx < 9) {
      this.fitPlayable(s);
      // put the core to the right of the open tool flyout instead of under it
      this.panBy(Math.min(140, innerWidth * 0.14), 0);
    }
  }
  panBy(dx: number, dy: number) {
    this.points.invalidate();
    this.view.ox += dx * devicePixelRatio;
    this.view.oy += dy * devicePixelRatio;
    this.request();
  }
  /** R11.1: put a few cells in the clear part of the map, right of the tool flyout. */
  centerOn(cells: readonly (readonly [number, number])[], screenX = innerWidth * 0.66, screenY = innerHeight * 0.58, minCellPx = 10) {
    if (!cells.length) return;
    this.points.invalidate();
    let sx = 0, sy = 0;
    for (const cell of cells) {
      const [x, y] = cellCentrePlan(...cell);
      sx += x; sy += y;
    }
    if (this.cellPx < minCellPx) this.view.scale = minCellPx * devicePixelRatio;
    this.view.ox = screenX * devicePixelRatio - sx / cells.length * this.view.scale;
    this.view.oy = screenY * devicePixelRatio - sy / cells.length * this.view.scale;
    this.request();
  }
  private request() {
    if (!this.active || this.pending) return;
    this.pending = true;
    requestAnimationFrame(() => { this.pending = false; if (this.active) this.draw(); });
  }

  private draw() {
    const sc = this.scene;
    if (!sc) return;
    const { ctx, view } = this, { width: W, height: H } = sc.state.grid;
    const px = devicePixelRatio / view.scale;                  // one screen pixel, in cells
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#cfc3a5'; ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);   // the drafting table
    ctx.setTransform(view.scale, 0, 0, view.scale, view.ox, view.oy);
    ctx.imageSmoothingEnabled = false;
    if (this.ground) ctx.drawImage(this.ground, 0, 0); else { ctx.fillStyle = '#b9ae90'; ctx.fillRect(0, 0, W, H); }
    ctx.drawImage(this.lines, 0, 0);
    if (this.zones) ctx.drawImage(this.zones, 0, 0);
    if (this.overlay) ctx.drawImage(this.overlay, 0, 0);
    if (this.zoneEdges && this.cellPx >= 2) ctx.drawImage(this.zoneEdges, 0, 0);
    this.drawFarms();                    // fields are buildable, but the cover warns before a drag
    this.drawNonFormable();              // Zoning: water, hills and villages cannot be formed
    // R11.1: the city exists around the seven playable areas; only the playable land stays lit.
    ctx.drawImage(this.shadow, 0, 0);
    ctx.drawImage(this.playableEdge, 0, 0);
    this.drawCityBorder();
    this.drawAreaLabels(sc);
    if (this.drawMode) this.drawBuildGrid(sc);
    const at = (c: number) => cellFromIndex(c, sc.state.grid);
    if (this.cellPx >= 5) {                                    // planned cells hatched
      ctx.strokeStyle = 'rgba(20,30,60,.7)'; ctx.lineWidth = Math.max(px, 0.06);
      ctx.beginPath();
      for (const c of sc.planned) { const [x, y] = at(c); ctx.moveTo(x, y + 1); ctx.lineTo(x + 1, y); ctx.moveTo(x, y + .5); ctx.lineTo(x + .5, y); ctx.moveTo(x + .5, y + 1); ctx.lineTo(x + 1, y + .5); }
      ctx.stroke();
    }
    if (this.cellPx >= CORE_ZOOM_PX) this.drawCore(sc);
    this.drawRoutes(sc.state.grid);
    this.drawRoads(sc);
    this.drawStructures(sc);
    this.drawSites(sc);
    this.drawZoneLabels(sc);
    const outline = (cells: readonly number[], color: string, dash: number[]) => {
      ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = Math.max(px * 1.5, 0.08); ctx.setLineDash(dash.map((d) => d * px));
      for (const c of cells) { const [x, y] = at(c); ctx.strokeRect(x + .08, y + .08, .84, .84); }
      ctx.restore();
    };
    if (sc.guide) { ctx.fillStyle = 'rgba(255,120,220,.25)'; for (const c of sc.guide) { const [x, y] = at(c); ctx.fillRect(x, y, 1, 1); } }
    if (sc.historical) this.drawHistorical(sc, sc.historical, sc.historicalRoads);
    outline(sc.queued, 'rgba(120,230,255,.95)', [4, 3]);
    if (sc.preview) {
      ctx.fillStyle = sc.preview.ok ? 'rgba(120,230,255,.55)' : 'rgba(255,90,80,.55)';
      for (const c of sc.preview.cells) { const [x, y] = at(c); ctx.fillRect(x, y, 1, 1); }
      if (!sc.preview.ok) {                                    // refused cells are crossed, not only red
        ctx.save(); ctx.strokeStyle = 'rgba(92,20,20,.9)'; ctx.lineWidth = Math.max(1.5 * px, .07); ctx.setLineDash([]); ctx.beginPath();
        for (const c of sc.preview.cells) { const [x, y] = at(c); ctx.moveTo(x + .2, y + .2); ctx.lineTo(x + .8, y + .8); ctx.moveTo(x + .8, y + .2); ctx.lineTo(x + .2, y + .8); }
        ctx.stroke(); ctx.restore();
      }
    }
    if (sc.selected) {
      ctx.setLineDash([]);
      ctx.strokeStyle = '#f3ecd8'; ctx.lineWidth = Math.max(4 * px, 0.18); ctx.strokeRect(sc.selected.x, sc.selected.y, 1, 1);
      ctx.strokeStyle = '#5c1f24'; ctx.lineWidth = Math.max(2 * px, 0.08); ctx.strokeRect(sc.selected.x, sc.selected.y, 1, 1);
    }
    if (this.ghost) {
      // R13 B3: a translucent footprint and its road attachment, green when it would build, red when refused
      const g = this.ghost, [gx, gy] = at(g.cell);
      ctx.save();
      ctx.fillStyle = g.ok ? 'rgba(120,200,120,.42)' : 'rgba(220,70,60,.42)';
      ctx.fillRect(gx, gy, 1, 1);
      ctx.strokeStyle = g.ok ? '#2f5d34' : '#8f2622';
      ctx.lineWidth = Math.max(3 * px, .1);
      ctx.setLineDash([3 * px, 2 * px]);
      ctx.strokeRect(gx + .06, gy + .06, .88, .88);
      if (g.attach) {
        ctx.setLineDash([]);
        ctx.lineWidth = Math.max(3 * px, .1);
        const [ax, ay] = cellCentrePlan(...g.attach);
        ctx.beginPath(); ctx.moveTo(...cellCentrePlan(gx, gy)); ctx.lineTo(ax, ay); ctx.stroke();
        ctx.fillStyle = g.ok ? '#2f5d34' : '#8f2622';
        ctx.fillRect(ax - .28, ay - .28, .56, .56);
      }
      ctx.restore();
    }
    if (sc.tutorial) {
      // R11.1: the suggested first block, drawn as a gold surveyed outline with its label.
      ctx.save();
      ctx.setLineDash([4 * px, 2.5 * px]);
      ctx.strokeStyle = '#e2c07a'; ctx.lineWidth = Math.max(4 * px, 0.2);
      for (const c of sc.tutorial.cells) { const [x, y] = at(c); ctx.strokeRect(x + .06, y + .06, .88, .88); }
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(226,192,122,.18)';
      for (const c of sc.tutorial.cells) { const [x, y] = at(c); ctx.fillRect(x, y, 1, 1); }
      const first = sc.tutorial.cells[0];
      if (first !== undefined) {
        const [x, y] = at(first);
        ctx.font = `bold ${11 * px}px "Courier New", Courier, ui-monospace, SimHei, "Heiti SC", "Microsoft YaHei", sans-serif`;
        ctx.textAlign = 'center';
        ctx.lineWidth = 3.5 * px; ctx.strokeStyle = 'rgba(243,236,216,.95)'; ctx.lineJoin = 'round';
        ctx.strokeText(sc.tutorial.label, x + 1, y + 1.5);
        ctx.fillStyle = '#5c1f24'; ctx.fillText(sc.tutorial.label, x + 1, y + 1.5);
      }
      ctx.restore();
    }
    if (sc.review) {
      ctx.save();
      ctx.setLineDash([]);
      ctx.lineCap = 'round';
      drawReview(sc.state, sc.review, (a, b, width, color) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = Math.max(width, px * (width >= .15 ? 2 : 1));
        ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke();
      });
      ctx.restore();
    }
  }

  /** R11.1: lowland farmland gets a faint cover; a build tool adds a hatch because compensation is owed. */
  private drawFarms() {
    if (!this.farms.size) return;
    const { ctx } = this, W = this.scene?.state.grid.width ?? 1, px = devicePixelRatio / this.view.scale;
    ctx.save();
    ctx.fillStyle = this.drawMode ? 'rgba(232,190,80,.42)' : 'rgba(232,190,80,.18)';
    for (const c of this.farms) ctx.fillRect(c % W, Math.floor(c / W), 1, 1);
    if (this.drawMode) {
      ctx.strokeStyle = 'rgba(120,80,20,.55)';
      ctx.lineWidth = Math.max(px, 0.025);
      ctx.beginPath();
      for (const c of this.farms) {
        const x = c % W, y = Math.floor(c / W);
        ctx.moveTo(x + .12, y + .88); ctx.lineTo(x + .88, y + .12);
        ctx.moveTo(x + .5, y + .95); ctx.lineTo(x + .95, y + .5);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  /** R11.2: while zoning, red stripes over the beige village cell or the bare hill terrain. */
  private drawNonFormable() {
    if (!this.zoneMode || !this.nonFormable.size) return;
    const { ctx } = this, W = this.scene?.state.grid.width ?? 1, px = devicePixelRatio / this.view.scale;
    ctx.save();
    ctx.fillStyle = 'rgba(224,206,166,.58)';
    for (const [c, kind] of this.nonFormable) if (kind === 'village') ctx.fillRect(c % W, Math.floor(c / W), 1, 1);
    ctx.strokeStyle = 'rgba(166,34,30,.72)';
    ctx.lineWidth = Math.max(px * 1.1, .035);
    ctx.beginPath();
    for (const c of this.nonFormable.keys()) {
      const x = c % W, y = Math.floor(c / W);
      ctx.moveTo(x + .1, y + .9); ctx.lineTo(x + .9, y + .1);
      ctx.moveTo(x + .5, y + .95); ctx.lineTo(x + .95, y + .5);
    }
    ctx.stroke();
    ctx.restore();
  }

  /** R11.2: the 1984 proposal, coloured by use, with works zones hatched and bilingual labels. */
  private drawHistorical(sc: Scene, zones: readonly HistoricalZone[], roads: readonly HistoricalRoad[] | null) {
    const { ctx } = this, W = sc.state.grid.width, px = devicePixelRatio / this.view.scale;
    const playable = new Set<number>();
    for (const a of sc.state.areas) if (a.access === 'playable') for (const c of a.cells) playable.add(c);
    ctx.save();
    ctx.lineJoin = 'round';
    for (const zone of zones) {
      if (zone.stage === 'reference') {                         // R12: park, civic ground and yards; no game effect
        const c = REFERENCE_COLOR[zone.use] ?? [140, 120, 100];
        ctx.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},.4)`;
        for (const i of zone.cells) if (playable.has(i)) ctx.fillRect(i % W, Math.floor(i / W), 1, 1);
        ctx.strokeStyle = `rgba(${c[0] * .6 | 0},${c[1] * .6 | 0},${c[2] * .6 | 0},.85)`;
        ctx.lineWidth = Math.max(px, .05);
        ctx.beginPath();
        for (const i of zone.cells) {
          if (!playable.has(i)) continue;
          const x = i % W, y = Math.floor(i / W);
          if (zone.use === 'park') { ctx.moveTo(x + .5, y + .2); ctx.lineTo(x + .5, y + .8); ctx.moveTo(x + .2, y + .5); ctx.lineTo(x + .8, y + .5); }
          else if (zone.use === 'yard') { ctx.moveTo(x + .15, y + .85); ctx.lineTo(x + .85, y + .15); }
          else ctx.rect(x + .2, y + .2, .6, .6);
        }
        ctx.stroke();
        continue;
      }
      const c = USE_COLOR[zone.use] ?? [140, 120, 100, 180];
      ctx.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},${zone.stage === 'works' ? .35 : .45})`;
      for (const i of zone.cells) if (playable.has(i)) ctx.fillRect(i % W, Math.floor(i / W), 1, 1);
      ctx.strokeStyle = zone.stage === 'works' ? 'rgba(92,31,36,.9)' : 'rgba(36,71,107,.85)';
      ctx.lineWidth = Math.max(px, .06);
      ctx.setLineDash(zone.stage === 'works' ? [2 * px, 1.5 * px] : [4 * px, 2 * px]);
      ctx.beginPath();
      for (const i of zone.cells) {
        if (!playable.has(i)) continue;
        const x = i % W, y = Math.floor(i / W);
        ctx.rect(x + .08, y + .08, .84, .84);
        if (zone.stage === 'works') { ctx.moveTo(x + .15, y + .85); ctx.lineTo(x + .85, y + .15); }
      }
      ctx.stroke();
      ctx.setLineDash([]);
    }
    // Plan roads run through cell centres (fractional plan points, not cell addresses), in the plan's blue: an avenue is
    // a wide double line, a street a single one, a track a thin line. Casings go first, so crossings stay open.
    if (roads) {
      ctx.lineCap = 'butt';
      ctx.lineJoin = 'miter';
      const ranked = [...roads].sort((p, q) => Number(p.class === 'avenue') - Number(q.class === 'avenue'));
      const line = (road: { points: readonly (readonly [number, number])[] }, color: string, width: number) => {
        ctx.beginPath();
        road.points.forEach(([x, y], i) => { if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); });
        ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
      };
      const width = (k: string) => Math.max(k === 'avenue' ? .62 : k === 'street' ? .34 : .16, 2 * px);
      for (const road of ranked) line(road, '#1d4e89', width(road.class));
      for (const road of ranked) if (road.class !== 'track') line(road, road.class === 'avenue' ? '#cfe0f2' : '#e8f0f8', width(road.class) * .62);
      for (const road of ranked) if (road.class === 'avenue') line(road, '#1d4e89', width(road.class) * .12);
    }
    ctx.setLineDash([]);
    for (const zone of zones) {
      if (this.cellPx >= 8 && !this.drawMode) {                 // labels at a readable zoom; the flyout lists them before that
        const [lx, ly] = zone.label;
        this.drawBiLabel(zone.name, lx + .4, ly + .3, px, {
          size: 10, fill: '#5c1f24', stroke: 'rgba(243,236,216,.95)', align: 'left',
        });
      }
    }
    ctx.restore();
  }

  /** R13 A3: stack bilingual place labels (bold ZH above smaller EN) so both languages stay legible without horizontal overlap. */
  private drawBiLabel(name: L, x: number, y: number, px: number,
    opts: { size: number; fill: string; stroke: string; align?: CanvasTextAlign; alpha?: number }) {
    const { ctx } = this;
    const face = '"Courier New", Courier, ui-monospace, SimHei, "Heiti SC", "Microsoft YaHei", sans-serif';
    ctx.save();
    ctx.textAlign = opts.align ?? 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.globalAlpha = opts.alpha ?? 1;
    ctx.strokeStyle = opts.stroke;
    ctx.fillStyle = opts.fill;
    ctx.font = `bold ${opts.size * px}px ${face}`;
    ctx.lineWidth = 3.5 * px;
    ctx.strokeText(name.zh, x, y);
    ctx.fillText(name.zh, x, y);
    if (name.en && name.en !== name.zh) {
      const sub = opts.size * 0.76;
      const dy = opts.size * 0.98 * px;
      ctx.font = `${sub * px}px ${face}`;
      ctx.lineWidth = 2.8 * px;
      ctx.strokeText(name.en, x, y + dy);
      ctx.fillText(name.en, x, y + dy);
    }
    ctx.restore();
  }

  /** R11.1: the present-day city limit, a blue dashed reference line over the shadow. */
  private drawCityBorder() {
    if (!this.border.rings.length) return;
    const { ctx } = this, px = devicePixelRatio / this.view.scale;
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    for (const ring of this.border.rings) {
      if (ring.length < 4) continue;
      ctx.beginPath();
      ring.forEach(([x, y], i) => { if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); });
      ctx.closePath();
      ctx.setLineDash([]);
      ctx.lineWidth = Math.max(3.4 * px, 0.18); ctx.strokeStyle = 'rgba(243,236,216,.72)'; ctx.stroke();
      ctx.setLineDash([7 * px, 4 * px]);
      ctx.lineWidth = Math.max(1.7 * px, 0.09); ctx.strokeStyle = 'rgba(36,71,107,.9)'; ctx.stroke();
    }
    // one bilingual reference label at the northernmost point of the largest ring
    const main = this.border.rings[0];
    if (main && this.cellPx >= 3) {
      const top = main.reduce((a, b) => (b[1] < a[1] ? b : a), main[0]!);
      const label = '深圳市界 Shenzhen city limit';
      ctx.setLineDash([]);
      ctx.font = `italic ${10 * px}px "Courier New", Courier, ui-monospace, SimHei, "Heiti SC", "Microsoft YaHei", sans-serif`;
      ctx.textAlign = 'center';
      ctx.lineWidth = 3 * px; ctx.strokeStyle = 'rgba(243,236,216,.9)'; ctx.lineJoin = 'round';
      ctx.strokeText(label, top[0], top[1] - 0.8);
      ctx.fillStyle = 'rgba(36,71,107,.9)'; ctx.fillText(label, top[0], top[1] - 0.8);
    }
    ctx.restore();
  }

  /** R11.1: every area named on the map, so the player never has to guess what the red lines enclose. */
  private drawAreaLabels(sc: Scene) {
    const { ctx } = this, px = devicePixelRatio / this.view.scale;
    if (this.cellPx < 2.2) return;
    const offset: Record<number, [number, number]> = {
      1: [2, -1], 2: [0, 2], 3: [-3, -1], 4: [3, 0], 5: [-2, -2], 6: [4, -1], 7: [-2, 2], 8: [0, 0], 9: [0, 0],
    };
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const a of sc.state.areas) {
      if (!a.cells.length) continue;
      let sx = 0, sy = 0;
      for (const c of a.cells) { sx += c % sc.state.grid.width; sy += Math.floor(c / sc.state.grid.width); }
      const x = sx / a.cells.length + (offset[a.id]?.[0] ?? 0);
      const y = sy / a.cells.length + (offset[a.id]?.[1] ?? 0);
      const playable = a.access === 'playable';
      const name: L = SHORT_AREA[a.id] ?? a.name ?? { zh: `片区 ${a.id}`, en: `Area ${a.id}` };
      this.drawBiLabel(name, x, y, px, {
        size: playable ? 11.5 : 9.5,
        fill: playable ? '#2b1d17' : '#f0e3c4',
        stroke: playable ? 'rgba(243,236,216,.92)' : 'rgba(31,26,21,.85)',
        align: 'center',
        alpha: playable ? 1 : 0.72,
      });
    }
    ctx.restore();
  }

  /** R13 C2: a designated park's bilingual label, so it is not only a green patch. */
  private drawZoneLabels(sc: Scene) {
    if (this.cellPx < 3 || this.drawMode) return;
    const px = devicePixelRatio / this.view.scale;
    for (const l of sc.zoneLabels) this.drawBiLabel(l.name, l.x, l.y, px, {
      size: 10, fill: '#173d1b', stroke: 'rgba(243,236,216,.95)', align: 'center',
    });
  }

  /** R11.1: a faint 100 m grid while a build tool is open, so a drag can be aimed at cells. */
  private drawBuildGrid(sc: Scene) {
    if (this.cellPx < 4) return;
    const { ctx } = this, px = devicePixelRatio / this.view.scale;
    ctx.save();
    ctx.beginPath();
    for (const a of sc.state.areas) {
      if (a.access !== 'playable') continue;
      for (const c of a.cells) {
        const x = c % sc.state.grid.width, y = Math.floor(c / sc.state.grid.width);
        ctx.moveTo(x, y); ctx.lineTo(x + 1, y);
        ctx.moveTo(x, y); ctx.lineTo(x, y + 1);
      }
    }
    ctx.lineWidth = Math.max(px, 0.03);
    ctx.strokeStyle = 'rgba(243,236,216,.26)';
    ctx.stroke();
    ctx.restore();
  }

  /** The start routes, in their temporary styles (keyed in the overlay switcher). */
  private drawRoutes(grid: GridSize) {
    const { ctx, view } = this, px = devicePixelRatio / view.scale;
    ctx.save();
    ctx.lineJoin = 'round';
    for (const r of this.slice.startNetwork.routes) {
      const rail = r.kind === 'railway', weight = Math.max(.28, 2 * px);
      ctx.beginPath();
      r.cells.forEach((c, i) => {
        const [x, y] = centreAt(c, grid);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.setLineDash([]); ctx.lineWidth = weight + px; ctx.strokeStyle = '#312e31'; ctx.stroke();
      ctx.setLineDash(rail ? [weight * 2, weight] : [weight * 3, weight * 0.8]);
      ctx.lineWidth = weight; ctx.strokeStyle = rail ? '#c6d9ef' : '#eab977'; ctx.stroke();
    }
    ctx.restore();
  }

  /** Built roads autotiled from their four-neighbours; bridges edged; unbuilt path cells dashed. */
  private drawRoads(sc: Scene) {
    const { ctx } = this, W = sc.state.grid.width, px = devicePixelRatio / this.view.scale;
    const start = new Set(this.slice.startNetwork.routes.filter((r) => r.kind === 'road').flatMap((r) => r.cells));
    const all = new Set([...sc.roads, ...start]);
    const half = Math.max(.22, 1.8 * px);
    ctx.save();
    // R11.2: a dark casing and a warm centre, so a built road is not mistaken for a planning boundary.
    for (const casing of [true, false]) {
      const h = casing ? half * 1.35 : half;
      if (!casing) ctx.fillStyle = '#f7edd6';
      for (const c of sc.roads) {
        const [x, y] = centreAt(c, sc.state.grid);
        if (casing) ctx.fillStyle = sc.bridges.has(c) ? '#5a4a3a' : '#4d3c31';
        ctx.fillRect(x - h, y - h, 2 * h, 2 * h);
        if (x > .5 && all.has(c - 1)) ctx.fillRect(x - .5, y - h, .5, 2 * h);
        if (x < W - .5 && all.has(c + 1)) ctx.fillRect(x, y - h, .5, 2 * h);
        if (all.has(c - W)) ctx.fillRect(x - h, y - .5, 2 * h, .5);
        if (all.has(c + W)) ctx.fillRect(x - h, y, 2 * h, .5);
      }
    }
    ctx.strokeStyle = 'rgba(77,60,49,.9)'; ctx.lineWidth = Math.max(px, .05); ctx.setLineDash([3 * px, 2 * px]);
    for (const b of sc.building) {
      const [x, y] = centreAt(b.cell, sc.state.grid);
      ctx.strokeRect(x - half, y - half, 2 * half, 2 * half);
      if (b.bridge) ctx.strokeRect(x - .3, y - .3, .6, .6);
    }
    ctx.restore();
  }

  private drawStructures(sc: Scene) {
    const { ctx } = this, px = devicePixelRatio / this.view.scale;
    const color: Record<string, string> = { power_source: '#ffd83c', power_substation: '#ffd83c', power_station: '#ff963c', water_source: '#50aaff', facility: '#c878ff' };
    ctx.save();
    for (const s of sc.structures) {
      const [x, y] = centreAt(s.cell, sc.state.grid), size = Math.max(.7, 5 * px);
      ctx.fillStyle = color[s.kind] ?? '#fff';
      if (s.built) ctx.fillRect(x - size / 2, y - size / 2, size, size);
      else { ctx.strokeStyle = color[s.kind] ?? '#fff'; ctx.lineWidth = Math.max(px, .05); ctx.strokeRect(x - size / 2, y - size / 2, size, size); }
    }
    ctx.restore();
  }

  /** Core zoom (§11.2): roofs for each cell's share of its zone's floor, and village thickening at settlements. */
  private drawCore(sc: Scene) {
    const { ctx } = this, W = sc.state.grid.width;
    ctx.save();
    for (const [c, share] of sc.floor) {
      const x = c % W, y = Math.floor(c / W), n = Math.max(1, Math.round(share * 6));
      ctx.fillStyle = ROOF[sc.floorUse.get(c) ?? ''] ?? '#ddd';
      for (let k = 0; k < n; k++) {
        const gx = k % 3, gy = Math.floor(k / 3);
        const w = .22 + .08 * hash(c, k), hh = .3 + .1 * hash(c, k + 7);
        ctx.fillRect(x + .06 + gx * .31, y + .08 + gy * .45, w, hh);
      }
      ctx.fillStyle = 'rgba(40,40,40,.35)'; ctx.fillRect(x, y + .47, 1, .04);   // an internal lane
    }
    for (const s of this.slice.startSites) {
      if (s.layer !== 'settlement') continue;
      const floors = sc.villages.get(s.area) ?? 0;
      const ring = Math.min(8, Math.floor(floors * 2));
      const cells = [[0, 0], [1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]].slice(0, 1 + ring);
      for (const [dx, dy] of cells) {
        const x = s.cell[0] + dx!, y = s.cell[1] + dy!, c = y * W + x;
        ctx.fillStyle = '#57473d'; ctx.fillRect(x, y, 1, 1);
        ctx.fillStyle = '#ffc78e';
        const n = 3 + Math.floor(hash(c, 1) * 3);
        for (let k = 0; k < n; k++) ctx.fillRect(x + .05 + hash(c, 10 + k) * .6, y + .05 + hash(c, 20 + k) * .6, .26, .24);
      }
    }
    ctx.restore();
  }

  /** Fixed point symbols for the start anchors; their labels (place names, bilingual) at zoom. */
  private drawSites(sc: Scene) {
    const { ctx, view } = this, px = devicePixelRatio / view.scale;
    ctx.save();
    for (const s of this.slice.startSites as readonly StartSite[]) {
      const [x, y] = cellCentrePlan(...s.cell);
      const size = Math.max(.9, 3 * px);
      ctx.fillStyle = s.layer === 'settlement' ? '#ffc78e' : s.layer === 'landmark' ? '#a3e7ff' : '#c3df92';
      if (!(s.layer === 'settlement' && this.cellPx >= CORE_ZOOM_PX)) ctx.fillRect(x - size / 2, y - size / 2, size, size);
      if (px <= 1 / 20) {
        this.drawBiLabel(siteName(s), x + .6, y - .1, px, {
          size: 11, fill: '#2b1d17', stroke: 'rgba(243,236,216,.92)', align: 'left',
        });
      }
    }
    void sc;
    ctx.restore();
  }

  private cellAt(e: PointerEvent | WheelEvent): Cell | null {
    const s = this.scene?.state;
    if (!s) return null;
    const plan = viewportToPlan([e.offsetX, e.offsetY], this.view, devicePixelRatio);
    const hit = pickPlan(plan, s.grid);
    return hit && { x: hit.x, y: hit.y, area: areaAt(s, hit.index) };
  }

  private bind() {
    const c = this.canvas;
    const owns = (e: PointerEvent) => this.active && this.pointerId === e.pointerId &&
      this.down !== null && e.timeStamp >= this.down.time;
    const acceptsMove = (e: PointerEvent) => this.pointerId === null ? this.active && !e.buttons : owns(e);
    c.addEventListener('wheel', (e) => {
      if (!this.active) return;
      this.points.invalidate();
      e.preventDefault();
      const k = Math.exp(-e.deltaY * 0.0015), mx = e.offsetX * devicePixelRatio, my = e.offsetY * devicePixelRatio;
      const ns = Math.min(90 * devicePixelRatio, Math.max(0.5, this.view.scale * k));
      this.view.ox = mx - ((mx - this.view.ox) * ns) / this.view.scale;
      this.view.oy = my - ((my - this.view.oy) * ns) / this.view.scale;
      this.view.scale = ns; this.request();
    }, { passive: false });
    c.addEventListener('contextmenu', (e) => { if (this.active) e.preventDefault(); });
    c.addEventListener('pointerdown', (e) => {
      if (!this.active || this.pointerId !== null) return;
      c.setPointerCapture(e.pointerId);
      const cell = this.cellAt(e);
      const point = this.drawMode && this.points.begin(e, cell);
      this.down = { x: e.clientX, y: e.clientY, button: e.button, time: e.timeStamp, point };
      this.pointerId = e.pointerId;
      if (point) return;
      // R11.1: left draws, any other button pans, even while a build tool is open.
      if (this.drawMode && e.button === 0 && cell) { this.from = cell; this.last = cell; this.h.drag(cell, cell, false); return; }
      this.pan = { x: e.clientX, y: e.clientY }; c.classList.add('dragging');
    });
    c.addEventListener('pointermove', (e) => {
      if (!acceptsMove(e)) return;
      if (this.down?.point) this.points.move(e);
      const cell = this.cellAt(e);
      this.h.hover(cell, { x: e.clientX, y: e.clientY });
      if (this.from && cell && (cell.x !== this.last?.x || cell.y !== this.last?.y)) { this.last = cell; this.h.drag(this.from, cell, false); return; }
      if (this.pan) {
        this.view.ox += (e.clientX - this.pan.x) * devicePixelRatio; this.view.oy += (e.clientY - this.pan.y) * devicePixelRatio;
        this.pan = { x: e.clientX, y: e.clientY }; this.request();
      }
    });
    c.addEventListener('pointerup', (e) => {
      if (!owns(e)) return;
      const f = this.from, cell = this.cellAt(e) ?? this.last, down = this.down;
      this.release();
      if (down?.point) return this.points.finish(e, cell);
      if (f && cell) { this.h.drag(f, cell, true); return; }
      if (down?.button === 0 && cell && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 4) this.h.click(cell);
    });
    const cancel = (e: PointerEvent) => {
      if (!owns(e)) return;
      const point = this.down?.point;
      this.cancelDrag();
      if (!point) this.h.cancel?.();
    };
    c.addEventListener('pointercancel', cancel);
    c.addEventListener('lostpointercapture', (e) => {
      // A previous capture may report its loss after the mouse has already pressed again.
      if (owns(e) && !c.hasPointerCapture(e.pointerId)) cancel(e);
    });
    c.addEventListener('pointerleave', (e) => { if (acceptsMove(e)) this.h.hover(null, { x: 0, y: 0 }); });
  }

  /** R13: is a build drag or a pan in flight? */
  isDragging(): boolean { return this.pointerId !== null; }
  /** R13: drop the gesture without finishing it: no drag end, no click, and the pointer capture released. */
  cancelDrag(): void {
    this.points.invalidate();
    this.release();
  }
  private release(): void {
    const id = this.pointerId;
    this.pointerId = null;
    this.from = null; this.pan = null; this.last = null; this.down = null;
    this.canvas.classList.remove('dragging');
    if (id !== null) {
      try { this.canvas.releasePointerCapture(id); } catch { /* the browser already released it */ }
    }
  }
}
