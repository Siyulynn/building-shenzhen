/**
 * Filling water (docs/design/systems/land-reclamation.md). content/slice/fill.yaml lists the water that can be filled.
 * The ordinary site-formation order does the work, once an event unlocks it. New ground then settles before it counts
 * as prepared land; paying to firm it shortens the wait. The land-cover layer itself never changes: `GameState.filled`
 * holds the cells that are land now.
 */
import { addObligation, addServicedLand, buildPrices } from './fiscal.js';
import { setLandTier } from './floor.js';
import { FORMABLE_CLASSES, LAND_COVER_CLASSES, landCoverAt, needsBridge, type LandCover } from './landcover.js';
import type { FillParams, WorksParams } from './params.js';
import type { AreasContent, CellRuns, GameState } from './state.js';
import { SimValidationError } from './validation.js';
import type { CellWork } from './works.js';
import { cellsOfRuns, runsOfCells } from './zones.js';

/** The kinds of water that can be filled, each opened by its own unlock key. */
export const FILL_KINDS = ['wetland', 'sea'] as const;
export type FillKind = (typeof FILL_KINDS)[number];
/** Which water can be filled, which of it is nature reserve, and the unlock key that lets the city start on each kind. */
export interface FillLayer { opens: Readonly<Record<FillKind, string>>; kinds: ReadonlyMap<number, FillKind>; reserve: ReadonlySet<number> }
/** Filled ground that is still settling: prepared land from `ready`. */
export interface SettlingCell { cell: number; ready: number; kind: FillKind; tier?: 'low' | 'high'; firmed?: true }

/** Compile content/slice/fill.yaml: every cell once, in an area, and water or tidal flat on the land-cover layer. */
export function compileFill(raw: unknown, areas: AreasContent, lc: LandCover): FillLayer {
  const r = raw as { opens?: Partial<Record<FillKind, unknown>>; reserve?: CellRuns } & Partial<Record<FillKind, CellRuns>>;
  const opens = {} as Record<FillKind, string>;
  for (const kind of FILL_KINDS) {
    const key = r?.opens?.[kind];
    if (typeof key !== 'string' || !key) throw new Error(`fill: opens names an unlock key for ${kind}`);
    opens[kind] = key;
  }
  const kinds = new Map<number, FillKind>();
  for (const kind of FILL_KINDS) for (const c of cellsOfRuns(r[kind] ?? [], areas.grid)) {
    const cover = landCoverAt(lc, c);
    if (cover !== 'water' && cover !== 'tidal_flat') throw new Error(`fill: cell ${c} is ${cover ?? 'outside every area'}, not water`);
    if (kinds.has(c)) throw new Error(`fill: cell ${c} is listed twice`);
    kinds.set(c, kind);
  }
  const reserve = new Set(cellsOfRuns(r.reserve ?? [], areas.grid));
  for (const c of reserve) if (!kinds.has(c)) throw new Error(`fill: reserve cell ${c} can't be filled`);
  return { opens, kinds, reserve };
}

const isFilled = (s: Pick<GameState, 'filled'>, cell: number) => !!s.filled?.includes(cell);
/** The kind of water at a cell that the city may fill now, or undefined: not listed, still locked, or filled already. */
export function fillableNow(s: Pick<GameState, 'events' | 'filled'>, lc: LandCover | undefined, cell: number): FillKind | undefined {
  const kind = lc?.fill?.kinds.get(cell);
  return kind && s.events.unlocked.includes(lc!.fill!.opens[kind]) && !isFilled(s, cell) ? kind : undefined;
}
/** A road here is a bridge: over water nobody has filled. */
export const bridgeAt = (s: Pick<GameState, 'filled'>, lc: LandCover, cell: number): boolean => needsBridge(lc, cell) && !isFilled(s, cell);

/**
 * The sea among these cells that can't be filled from the shore: fill goes out from dry land, or from ground already
 * filled, through cells of the same order.
 */
export function offshore(s: Pick<GameState, 'filled' | 'grid'>, lc: LandCover, cells: readonly number[]): Set<number> {
  const sea = new Set(cells.filter((c) => lc.fill?.kinds.get(c) === 'sea' && !isFilled(s, c)));
  if (!sea.size) return sea;
  const w = s.grid.width, order = new Set(cells), filled = new Set(s.filled);
  const near = (c: number) => [c - w, c + w, ...(c % w ? [c - 1] : []), ...((c + 1) % w ? [c + 1] : [])];
  const shore = (c: number) => { const k = landCoverAt(lc, c); return filled.has(c) || (k !== undefined && k !== 'water' && k !== 'tidal_flat') || (order.has(c) && !sea.has(c)); };
  const queue = [...sea].filter((c) => near(c).some(shore));
  for (const c of queue) sea.delete(c);
  for (const c of queue) for (const n of near(c)) if (sea.delete(n)) queue.push(n);
  return sea;
}

const MERGED = new WeakMap<readonly number[], { base: Uint32Array; cells: Uint32Array }>();
/** The buildable cells with the filled ones among them. A run that has filled nothing gets its own layer back. */
export function buildableNow<T extends { cells: Uint32Array }>(s: Pick<GameState, 'filled'>, layer: T): T;
export function buildableNow<T extends { cells: Uint32Array }>(s: Pick<GameState, 'filled'>, layer: T | undefined): T | undefined;
export function buildableNow<T extends { cells: Uint32Array }>(s: Pick<GameState, 'filled'>, layer: T | undefined): T | undefined {
  if (!layer || !s.filled?.length) return layer;
  let m = MERGED.get(s.filled);
  if (m?.base !== layer.cells) {
    m = { base: layer.cells, cells: Uint32Array.from(new Set([...layer.cells, ...s.filled])).sort() };
    MERGED.set(s.filled, m);
  }
  return { ...layer, cells: m!.cells };
}

const DRY = LAND_COVER_CLASSES.indexOf('lowland_farm');
/**
 * The land cover as it stands now, for drawing and for the tools: filled water reads as flat land, and water the city
 * may fill counts as formable. Without either it is the layer itself.
 */
export function landCoverNow(s: Pick<GameState, 'events' | 'filled'>, lc: LandCover): LandCover {
  const open = FILL_KINDS.filter((k) => lc.fill && s.events.unlocked.includes(lc.fill.opens[k]));
  if (!open.length && !s.filled?.length) return lc;
  const classOf = lc.classOf.slice();
  for (const c of s.filled ?? []) classOf[c] = DRY;
  const extra = new Set([...[...(lc.fill?.kinds ?? [])].flatMap(([c, k]) => (open.includes(k) ? [c] : [])), ...(s.filled ?? [])]);
  return { ...lc, classOf, formable: Uint32Array.from([...lc.formable, ...extra]).sort(), extra };
}
/** Whether site formation can work a cell now. */
export const formableNow = (s: Pick<GameState, 'events' | 'filled'>, lc: LandCover, cell: number): boolean =>
  FORMABLE_CLASSES.includes(landCoverAt(lc, cell)!) || isFilled(s, cell) || fillableNow(s, lc, cell) !== undefined;

/** Cells whose fill just finished: they become land, and wait to settle. */
export function startSettling(s: GameState, P: Record<FillKind, FillParams>, done: readonly CellWork[]): void {
  s.filled = [...(s.filled ?? []), ...done.map((w) => w.cell)].sort((a, b) => a - b);
  s.settling = [...(s.settling ?? []), ...done.map((w): SettlingCell => ({ cell: w.cell, kind: w.fill!, ready: s.date + P[w.fill!].settle_months,
    ...(w.tier && w.tier !== 'standard' ? { tier: w.tier } : {}) }))].sort((a, b) => a.cell - b.cell);
}
/** Ground that has settled by this month joins the prepared land. */
export function finishSettling(s: GameState): number {
  const ready = (s.settling ?? []).filter((x) => x.ready <= s.date);
  if (!ready.length) return 0;
  const left = s.settling!.filter((x) => x.ready > s.date);
  if (left.length) s.settling = left; else delete s.settling;
  addServicedLand(s, runsOfCells(ready.map((x) => x.cell), s.grid.width));
  for (const tier of ['low', 'standard', 'high'] as const) setLandTier(s, ready.filter((x) => (x.tier ?? 'standard') === tier).map((x) => x.cell), tier);
  return ready.length;
}

/** What firming a block's settling ground costs now, and when it would be ready. Undefined when nothing would be ready sooner. */
export function firmQuote(s: GameState, zone: number, W: WorksParams): { cells: number[]; yuan: number; ready: number } | undefined {
  const z = s.zones.find((q) => q.id === zone), P = W.fill;
  if (!z || !P) return undefined;
  const inside = new Set(cellsOfRuns(z.runs, s.grid));
  const soon = (s.settling ?? []).filter((x) => inside.has(x.cell) && !x.firmed && x.ready > s.date + P[x.kind].firm_months);
  if (!soon.length) return undefined;
  const yuan = soon.reduce((n, x) => n + W.service.yuan_per_cell * P[x.kind].cost, 0) * P.firm_cost * buildPrices(s, W);
  return { cells: soon.map((x) => x.cell), yuan: Math.round(yuan), ready: Math.max(...soon.map((x) => s.date + P[x.kind].firm_months)) };
}
/** Pay to firm a block's settling ground. The bill falls due next month. */
export function firmGround(s: GameState, zone: number, W: WorksParams): void {
  const q = firmQuote(s, zone, W);
  if (!q) throw new SimValidationError('nothing_to_firm', `zone ${zone} has no ground that firming would ready sooner`, { zone });
  const cells = new Set(q.cells);
  s.settling = s.settling!.map((x) => (cells.has(x.cell) ? { ...x, firmed: true as const, ready: s.date + W.fill![x.kind].firm_months } : x));
  addObligation(s, { kind: 'compensation', perMonth: q.yuan, index: 'none', from: s.date + 1, until: s.date + 1, createdBy: `firm_ground.${zone}` });
}
