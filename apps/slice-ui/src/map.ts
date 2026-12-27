/** Planning atlas and campaign interaction ink share one pan/zoom transform. */
import {prepareAtlas, type Subject} from './atlas.js';
import { FACILITY_MARK } from './facility-marks.js';
import { isFormable, landCoverAt, openingProtectedCells, type GameState, type LandCover, type Slice } from '@sz/sim-core';
import { cellCentrePlan, cellFromIndex, pickPlan, type GridSize, type Pair } from '@sz/spatial';
import type { NeighbourMark } from './neighbour-view.js';
import type { L } from './strings.js';
import { drawReview, type ReviewInk } from './scene.js';
import { areaAt, areaBox, playableBox, sliceBox, type HistoricalRoad, type HistoricalZone } from './views.js';
import { landNow } from './land-now.js';

/** The present-day Shenzhen limit, loaded from data/starts/slice_city_border.json (reference only). */
export interface CityBorder {
  readonly source: string;
  readonly reference: string;
  readonly rings: readonly (readonly (readonly [number, number])[])[];
}

export interface Cell { x: number; y: number; area: number }
export interface PointSample { x: number; y: number; time: number; frame: symbol; pointerType: string }
export interface MapHandlers {
  /** `away`: the pointer is on the map but past the 3D view's detailed squares, so there is no cell to build on. */
  hover(cell: Cell | null, client: { x: number; y: number }, away?: boolean): void;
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
  structures: readonly Structure[];
  kept: readonly number[];                 // plots waiting for a block's school (needs-and-mood §18)
  queued: readonly number[];               // cells this turn's queue would touch, drawn dashed
  preview: { cells: readonly number[]; ok: boolean } | null;
  review?: ReviewInk | null;
  guide: readonly number[] | null;         // the fallback historical footprint; commits nothing
  historical: readonly HistoricalZone[] | null;   // the shown plan's named zones
  historicalRoads: readonly HistoricalRoad[] | null;   // and its roads
  selected: { x: number; y: number } | null;
  block: readonly { cell: number; a: readonly [number, number]; b: readonly [number, number] }[];   // the selected cell's zone, outlined
  tutorial: { cells: readonly number[]; label: string } | null;   // R11.1: the suggested first block
  floor: ReadonlyMap<number, number>;      // core zoom: each developable cell's share of its zone's floor
  floorUse: ReadonlyMap<number, string>;
  zoneLabels: readonly { name: L; x: number; y: number }[];   // R13 C2: designated parks
  neighbours: readonly NeighbourMark[];    // semi-independent-zones.md §7: land somebody else runs, striped
  villages: ReadonlyMap<number, number>;   // core zoom: village floor over footprint, by area
  buses: readonly BusInk[];                // the bus lines, on the rush-hour layer and under the bus tool
}
/** `size`: how many times its first size it has grown to, when more than one; `growing`: being enlarged. */
/** A placed building, or one under way. `hosted`: inside a block that stands (needs-and-mood §7). */
export interface Structure { cell: number; kind: string; built: boolean; facility?: string; hosted?: true; size?: number; growing?: true }
/** The tool's building before the click. `reach`: how readily people along each road would come to it, 0 to 1. */
export interface Ghost { cell: number; ok: boolean; attach?: readonly [number, number]; reach?: ReadonlyMap<number, number> }
/** A bus line's road, or straight dashes between its stops until it has run a month. `draft`: still being drawn. */
export interface BusInk { stops: readonly number[]; path?: readonly number[]; color: string; name?: string; draft?: boolean }

const layerOf = (W: number, H: number, px: Uint8ClampedArray) => {
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  c.getContext('2d')!.putImageData(new ImageData(new Uint8ClampedArray(px), W, H), 0, 0);
  return c;
};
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

  subject: Subject = 'city';
  modern = false;
  analytic = false;
  private paint?: ReturnType<typeof prepareAtlas>;
  private nonFormable = new Map<number, 'village' | 'hill' | 'other'>();   // a zone cannot form here
  private marked?: LandCover | undefined;
  private overlay: HTMLCanvasElement | null = null;
  private scene: Scene | null = null;
  private pending = false;
  /** R13 B3: the structure tool's hover ghost, drawn before the click. */
  private ghost: Ghost | null = null;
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
    this.stand(slice);
    this.markGround(s);
    this.resize(); this.frame('basin');
    addEventListener('resize', () => { this.resize(); this.request(); });
    this.bind();
  }
  /** Take the land from `slice` from now on. The next scene marks its ground. */
  stand(slice: Slice, modern = false): void {
    this.modern = modern;
    this.slice = slice;
    this.paint = undefined;
    this.marked = undefined;
    this.nonFormable.clear();
  }
  /** Which cells no zone can use: again whenever water may be filled, or has been. */
  private markGround(s: GameState) {
    const lc = landNow(s, this.slice);
    if (lc && lc === this.marked) return;
    this.marked = lc;
    this.nonFormable.clear();
    if (lc) for (let c = 0; c < lc.classOf.length; c++) {
      const k = landCoverAt(lc, c);
      if (k !== undefined && !isFormable(lc, c)) this.nonFormable.set(c, k === 'village' ? 'village' : k === 'hill' ? 'hill' : 'other');
    }
    for (const c of openingProtectedCells(this.slice.tick.landmarks)) this.nonFormable.set(c, 'other');
  }
  frame(key: 'basin'|'old'|'example') {
    this.points.invalidate();
    const [x,y,w,h] = { basin: innerWidth<700 ? [383,371,55,68] : [382,371,83,66],
      old:[388.17,375.08,9,6.35], example:[354.5,373,38,28] }[key] as [number,number,number,number];
    const scale = this.dpr*Math.max(.45,Math.min((innerWidth-90)/w,(innerHeight-125)/h,120));
    this.view={scale, ox:this.canvas.width/2 + 22*this.dpr-x*scale, oy:this.canvas.height/2-y*scale};
    this.request();
  }
  centre(): [number, number] {
    const [x,y]=viewportToPlan([innerWidth/2,innerHeight/2],this.view,this.dpr);
    const grid=this.scene!.state.grid;
    return [Math.max(0,Math.min(grid.width-1,Math.floor(x))),Math.max(0,Math.min(grid.height-1,Math.floor(y)))];
  }
  setScene(sc: Scene) {
    const { width: W, height: H } = sc.state.grid;
    if (sc.state !== this.scene?.state) this.paint = undefined;
    if (!this.analytic) this.overlay = null;
    else if (!this.overlay || sc.overlay !== this.scene?.overlay) this.overlay = sc.overlay ? layerOf(W,H,sc.overlay) : null;
    this.scene = sc;
    this.markGround(sc.state);
    this.request();
  }
  setDrawMode(on: boolean) { this.drawMode = on; this.canvas.classList.toggle('drawing', on); }
  setPointMode(on: boolean) { this.points.setMode(on); }
  /** R13 B3: the hover ghost for a single-click structure tool; null clears it. */
  setGhost(g: Ghost | null) {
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
    // Keep the site the player located in view.
    if (this.cellPx < 4.4) this.frame('basin');
    if (this.cellPx < 9) this.zoomBy(9 / this.cellPx);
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
    ctx.setTransform(this.dpr,0,0,this.dpr,0,0);
    const w=this.canvas.width/this.dpr,h=this.canvas.height/this.dpr;
    this.paint ??= prepareAtlas(sc,this.slice,this.modern);
    this.paint(ctx,w,h,this.cellPx,(this.canvas.width/2-view.ox)/view.scale,(this.canvas.height/2-view.oy)/view.scale,
      this.subject,sc.historical && {zones:sc.historical,roads:sc.historicalRoads ?? []},this.drawMode || this.zoneMode,sc.selected,this.overlay,() => {
        ctx.save();
        ctx.setTransform(view.scale,0,0,view.scale,view.ox,view.oy);
        this.drawNonFormable();
        ctx.restore();
      });
    ctx.setTransform(view.scale,0,0,view.scale,view.ox,view.oy);
    if (this.cellPx < 4.4) this.drawCityBorder();
    const at = (c: number) => cellFromIndex(c, sc.state.grid);
    if (this.cellPx >= 5) {                                    // planned cells hatched
      ctx.strokeStyle = 'rgba(20,30,60,.7)'; ctx.lineWidth = Math.max(px, 0.06);
      ctx.beginPath();
      for (const c of sc.planned) { const [x, y] = at(c); ctx.moveTo(x, y + 1); ctx.lineTo(x + 1, y); ctx.moveTo(x, y + .5); ctx.lineTo(x + .5, y); ctx.moveTo(x + .5, y + 1); ctx.lineTo(x + 1, y + .5); }
      ctx.stroke();
    }
    this.drawNeighbours(sc);
    this.drawStructures(sc);
    this.drawBuses(sc);
    const outline = (cells: readonly number[], color: string, dash: number[]) => {
      ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = Math.max(px * 1.5, 0.08); ctx.setLineDash(dash.map((d) => d * px));
      for (const c of cells) { const [x, y] = at(c); ctx.strokeRect(x + .08, y + .08, .84, .84); }
      ctx.restore();
    };
    if (sc.guide) { ctx.fillStyle = 'rgba(255,120,220,.25)'; for (const c of sc.guide) { const [x, y] = at(c); ctx.fillRect(x, y, 1, 1); } }
    outline(sc.queued, 'rgba(167,45,33,.95)', [4, 3]);
    if (sc.preview) {
      ctx.fillStyle = sc.preview.ok ? 'rgba(167,45,33,.34)' : 'rgba(255,90,80,.55)';
      for (const c of sc.preview.cells) { const [x, y] = at(c); ctx.fillRect(x, y, 1, 1); }
      if (!sc.preview.ok) {                                    // refused cells are crossed, not only red
        ctx.save(); ctx.strokeStyle = 'rgba(92,20,20,.9)'; ctx.lineWidth = Math.max(1.5 * px, .07); ctx.setLineDash([]); ctx.beginPath();
        for (const c of sc.preview.cells) { const [x, y] = at(c); ctx.moveTo(x + .2, y + .2); ctx.lineTo(x + .8, y + .8); ctx.moveTo(x + .8, y + .2); ctx.lineTo(x + .2, y + .8); }
        ctx.stroke(); ctx.restore();
      }
    }
    if (sc.block.length) {
      ctx.save(); ctx.setLineDash([]); ctx.lineCap = 'square'; ctx.beginPath();
      for (const { a, b } of sc.block) { ctx.moveTo(...a); ctx.lineTo(...b); }
      ctx.strokeStyle = '#f3ecd8'; ctx.lineWidth = Math.max(4.5 * px, .16); ctx.stroke();
      ctx.strokeStyle = '#a6221e'; ctx.lineWidth = Math.max(2.5 * px, .09); ctx.stroke();
      ctx.restore();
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
      // the roads people would come along: solid from within its best distance, thinner to where nobody comes
      ctx.lineCap = 'butt';
      for (const [c, share] of g.reach ?? []) {
        const [x, y] = at(c), wide = .3 + .4 * share;
        ctx.fillStyle = `rgba(20,110,150,${share === 1 ? .85 : .2 + .45 * share})`;
        ctx.fillRect(x + (1 - wide) / 2, y + (1 - wide) / 2, wide, wide);
      }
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

  /** Mark cells that cannot be zoned. */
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
  /** Land somebody else runs: stripes across it, a dashed edge, and its name in both languages (place labels stay bilingual). */
  private drawNeighbours(sc: Scene) {
    if (!sc.neighbours.length) return;
    const { ctx } = this, px = devicePixelRatio / this.view.scale;
    ctx.save(); ctx.lineCap = 'butt';
    for (const n of sc.neighbours) {
      const every = this.cellPx >= 5 ? 1 : 2;                  // one stripe a cell, or every other cell from far away
      ctx.setLineDash([]); ctx.beginPath();
      for (const c of n.cells) { const [x, y] = cellFromIndex(c, sc.state.grid); if ((x + y) % every === 0) { ctx.moveTo(x, y + 1); ctx.lineTo(x + 1, y); } }
      ctx.strokeStyle = 'rgba(86,52,104,.5)'; ctx.lineWidth = Math.min(Math.max(1.3 * px, .1), .3); ctx.stroke();
      ctx.beginPath();
      for (const { a, b } of n.edges) { ctx.moveTo(...a); ctx.lineTo(...b); }
      ctx.strokeStyle = 'rgba(243,236,216,.8)'; ctx.lineWidth = Math.max(4 * px, .14); ctx.stroke();
      ctx.setLineDash([.55, .45]);
      ctx.strokeStyle = 'rgb(86,52,104)'; ctx.lineWidth = Math.max(2.2 * px, .08); ctx.stroke();
      if (this.cellPx < 2.5) continue;
      ctx.setLineDash([]); ctx.textAlign = 'center'; ctx.lineJoin = 'round';
      ctx.font = `bold ${12 * px}px "Courier New", Courier, ui-monospace, SimHei, "Heiti SC", "Microsoft YaHei", sans-serif`;
      ctx.lineWidth = 4 * px; ctx.strokeStyle = 'rgba(243,236,216,.95)'; ctx.fillStyle = 'rgb(86,52,104)';
      [n.name.zh, n.name.en].forEach((text, i) => { const y = n.at[1] + (i * 15 - 2) * px; ctx.strokeText(text, n.at[0], y); ctx.fillText(text, n.at[0], y); });
    }
    ctx.restore();
  }

  private drawStructures(sc: Scene) {
    const { ctx } = this, px = devicePixelRatio / this.view.scale;
    const color: Record<string, string> = { power_source: '#ffd83c', power_substation: '#ffd83c', power_station: '#ff963c', gas_turbine: '#ff6428', water_source: '#50aaff', facility: '#c878ff' };
    ctx.save();
    // needs-and-mood §18: a plot kept for a block's school: the school's sign, faint, in a dashed square
    for (const c of sc.kept) {
      const [x, y] = centreAt(c, sc.state.grid), mark = FACILITY_MARK.school!, size = Math.max(.7, 5 * px);
      ctx.globalAlpha = .6; ctx.strokeStyle = mark.color; ctx.lineWidth = Math.max(px, .05); ctx.setLineDash([3 * px, 2 * px]);
      ctx.strokeRect(x - size / 2, y - size / 2, size, size); ctx.setLineDash([]);
      if (size / px >= 11) {
        ctx.save(); ctx.translate(x - size / 2, y - size / 2); ctx.scale(size / 24, size / 24);
        ctx.fillStyle = mark.color; ctx.fill(new Path2D(mark.sign), 'evenodd'); ctx.restore();
      }
      ctx.globalAlpha = 1;
    }
    for (const s of sc.structures) {
      const [x, y] = centreAt(s.cell, sc.state.grid), size = Math.max(s.hosted ? .5 : .7, 5 * px);
      const mark = s.kind === 'facility' ? FACILITY_MARK[s.facility ?? ''] : undefined;
      if (mark) {
        // a public building: a paper plate with its own sign, plain colour once too small to read
        const readable = size / px >= 11;
        ctx.lineWidth = Math.max(px, .05); ctx.strokeStyle = mark.color;
        ctx.fillStyle = !s.built || readable ? '#fffaf0' : mark.color;
        ctx.setLineDash(s.built ? [] : [3 * px, 2 * px]);
        if (s.growing) ctx.setLineDash([3 * px, 2 * px]);
        ctx.fillRect(x - size / 2, y - size / 2, size, size); ctx.strokeRect(x - size / 2, y - size / 2, size, size);
        ctx.setLineDash([]);
        // one more line under the plate for each time it has been enlarged
        for (let k = 1; k < (s.size ?? 1); k++) { ctx.fillStyle = mark.color; ctx.fillRect(x - size / 2, y + size * (.5 + .13 * k), size, size * .08); }
        if (readable) {
          ctx.save();
          ctx.translate(x - size / 2, y - size / 2); ctx.scale(size / 24, size / 24);
          ctx.fillStyle = mark.color; ctx.fill(new Path2D(mark.sign), 'evenodd');
          ctx.restore();
        }
        continue;
      }
      ctx.fillStyle = color[s.kind] ?? '#fff';
      if (s.built) ctx.fillRect(x - size / 2, y - size / 2, size, size);
      else { ctx.strokeStyle = color[s.kind] ?? '#fff'; ctx.lineWidth = Math.max(px, .05); ctx.strokeRect(x - size / 2, y - size / 2, size, size); }
    }
    ctx.restore();
  }
  private drawBuses(sc: Scene) {
    const { ctx } = this, px = devicePixelRatio / this.view.scale, at = (c: number) => centreAt(c, sc.state.grid);
    ctx.save();
    ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const b of sc.buses) {
      const cells = b.path ?? b.stops;
      for (const [color, width] of [['rgba(255,252,240,.95)', 5.5], [b.color, 3]] as const) {
        ctx.setLineDash(b.path ? [] : [6 * px, 5 * px]);
        ctx.strokeStyle = color; ctx.lineWidth = width * px;
        ctx.beginPath();
        cells.forEach((c, i) => { const [x, y] = at(c); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
        ctx.stroke();
      }
      ctx.setLineDash([]);
      const r = (b.draft ? 8 : 4.5) * px;
      b.stops.forEach((c, i) => {
        const [x, y] = at(c);
        ctx.beginPath(); ctx.arc(x, y, r, 0, 2 * Math.PI);
        ctx.fillStyle = b.draft ? b.color : '#fffcf0'; ctx.fill();
        ctx.lineWidth = 2 * px; ctx.strokeStyle = b.draft ? '#fffcf0' : b.color; ctx.stroke();
        if (b.draft) { ctx.fillStyle = '#fffcf0'; ctx.font = `bold ${10 * px}px sans-serif`; ctx.fillText(String(i + 1), x, y); }
      });
    }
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
