/**
 * What the planning map draws (phase1-slice.md §11.2), as a pure function of the session, the UI's choices and the
 * gesture being drawn. No DOM: map.ts only paints this. Nothing here is saved, and the sim never reads it.
 */
import { cellsOfRuns, expandPath, hostedCells, liveOrder, bridgeAt, type GameState, type PlayerAction, type Slice, type Zone } from '@sz/sim-core';
import { cellCentrePlan, cellFromIndex, cellIndex } from '@sz/spatial';
import type { Session } from './controller.js';
import { queueFeedback, type Placement } from './placement.js';
import { neighbourMarks, outlineOf } from './neighbour-view.js';
import { busesNow, type Plan, type XY } from './tools.js';
import type { BusInk, Structure } from './map.js';
import { makesZone,
  USE_COLOR, constraintContext, floorSpread, groundRgba, isBuildable, overlayRgba, villageFloors, zoneName,
  type GroundPhoto, type HistoricalPlan, type OverlayLayer, type RGBA,
} from './views.js';

const MEMO = new WeakMap<GameState, Map<string, Uint8ClampedArray>>();
/** One pixel array per state and layer, so a redraw with the same state reuses it. */
function memo(s: GameState, key: string, f: () => Uint8ClampedArray): Uint8ClampedArray {
  let m = MEMO.get(s);
  if (!m) { m = new Map(); MEMO.set(s, m); }
  let v = m.get(key);
  if (!v) { v = f(); m.set(key, v); }
  return v;
}

/** Zones by use, tinted by works stage: zoned faint, planned and servicing stronger, serviced solid. */
export function zonesRgba(s: GameState, slice: Slice): Uint8ClampedArray {
  const { width: W, height: H } = s.grid, px = new Uint8ClampedArray(W * H * 4);
  const k = constraintContext(s, slice);
  for (const [c, z] of k.zoneAt) {
    const use = USE_COLOR[z.use] ?? [255, 255, 255, 180];
    const w = k.works.get(c);
    // R13 C2: a designated park stays solid green, whether or not it was ever serviced
    const alpha = (z.protected && !z.owner) || k.park.has(c) ? 210 : k.served.has(c) ? 215 : !w ? 70 : w.stage === 'planned' ? 120 : 120 + Math.round(80 * w.workDone / Math.max(1, w.workTotal));
    px.set([use[0], use[1], use[2], alpha], c * 4);
  }
  return px;
}

/** The cells the queued actions touch: their zones, road paths, structures and serviced cells. */
function actionCells(s: GameState, queue: readonly PlayerAction[], actions: readonly PlayerAction[], placements: readonly Placement[]): number[] {
  const zoneRuns = new Map(s.zones.map((z) => [z.id, z.runs]));
  let next = s.nextZoneId;
  for (const a of queue) if (makesZone(a)) zoneRuns.set(next++, a.runs!);
  const out = placements.flatMap(p => p.path?.map(c => cellIndex(...c, s.grid)) ?? []);
  for (const a of actions) {
    if (a.type === 'create_zone') { out.push(...cellsOfRuns(a.runs, s.grid)); if (!queue.includes(a)) zoneRuns.set(next++, a.runs); }
    else if (a.type === 'place_structure') out.push(cellIndex(...a.cell, s.grid));
    else if (a.type === 'commit_works') { const r = a.cells ?? zoneRuns.get(a.zone); if (r) out.push(...cellsOfRuns(r, s.grid)); }
    else if (a.type === 'cancel_works') {
      if (a.cells) out.push(...cellsOfRuns(a.cells, s.grid));
      else { const o = s.worksOrders.find((q) => q.id === a.order); if (o?.placement) out.push(o.placement.cell); }
    } else if (a.type === 'edit_zone') out.push(...cellsOfRuns([...(a.add ?? []), ...(a.remove ?? [])], s.grid));
    else if (a.type === 'change_use' || a.type === 'sell_land') {
      out.push(...cellsOfRuns(a.runs ?? zoneRuns.get(a.zone) ?? [], s.grid));
      if (a.runs && !queue.includes(a)) zoneRuns.set(next++, a.runs);
    } else if (a.type === 'remove_zone') { const r = zoneRuns.get(a.zone); if (r) out.push(...cellsOfRuns(r, s.grid)); }
  }
  return [...new Set(out)];
}

export interface SceneInputs {
  buses?: readonly number[];   // draw the bus lines, and these stops of a line being drawn
  suggestion?: Placement | null;
  review?: { points: readonly XY[]; path: readonly XY[]; hoverPath: readonly XY[]; attach?: XY };
  layer: OverlayLayer; guide: boolean; selected: { x: number; y: number } | null; plan: Plan | null; previewCells?: readonly number[];
  tutorial?: { cells: readonly number[]; label: string } | null;
  ground?: GroundPhoto;                            // the December 1987 photo, for its own layer
  historical?: HistoricalPlan | null;              // R11.2: the 1984 proposal replaces the two pink precedents
}

export interface ReviewInk extends NonNullable<SceneInputs['review']> {
  suggestion?: Placement | null;
  placements: readonly Placement[];
  stripped: readonly number[];
  blocker?: number;
}

/** Shared symbols in plan coordinates. The tentative leg can change independently at paint time. */
export function drawReview(s: GameState, r: ReviewInk,
  line: (a: XY, b: XY, width: number, color: string) => void,
  visible?: ReadonlySet<number>) {
  const dark = '#152937', light = '#fff9d9';
  const shown = (p: XY) => !visible || visible.has(cellIndex(...p, s.grid));
  function stroke(a: XY, b: XY, width: number, color = light) {
    line(a, b, width + .08, dark);
    line(a, b, width, color);
  }
  function box([x, y]: XY, d: number, color: string) {
    const corners: XY[] = [[x - d, y - d], [x + d, y - d], [x + d, y + d], [x - d, y + d]];
    corners.forEach((a, i) => stroke(a, corners[(i + 1) % 4]!, .07, color));
  }
  const centre = (p: XY) => cellCentrePlan(...p);
  const at = (c: number) => cellFromIndex(c, s.grid);
  // Existing, unpriced stretches: a small neutral dash instead of a filled work cell.
  for (const c of r.stripped) if (shown(at(c))) {
    const [x, y] = centre(at(c));
    stroke([x - .23, y], [x + .23, y], .09);
  }
  for (const p of r.placements) {
    for (const c of p.bridges ?? []) if (shown(c)) {
      const [x, y] = centre(c);
      for (const dy of [-.32, .32]) stroke([x - .35, y + dy], [x + .35, y + dy], .08, '#ffdb63');
    }
    for (const c of p.upgrades ?? []) if (shown(c)) {
      const [x, y] = centre(c);
      stroke([x - .35, y + .35], [x + .35, y - .35], .11, '#ff97ee');
    }
  }
  // Smaller squares for generated bends, larger ones for explicit survey points.
  const picks = new Set(r.points.map(c => cellIndex(...c, s.grid)));
  for (const c of r.path) if (shown(c) && !picks.has(cellIndex(...c, s.grid))) box(centre(c), .14, light);
  for (const c of r.points) if (shown(c)) box(centre(c), .29, light);
  function connector(start: XY, attach: XY, color: string) {
    if (!shown(start) && !shown(attach)) return;
    const a = centre(start), b = centre(attach);
    if (a[0] !== b[0] || a[1] !== b[1]) {
      stroke(a, b, .13, color);
      box(b, .18, color);
    }
  }
  if (r.suggestion) connector(r.suggestion.start, r.suggestion.attach, '#8affbc');
  for (const p of r.placements) {
    const color = p.source === 'built' ? '#8affbc' : '#ffce53';
    connector(p.start, p.attach, color);
    if (p.kind !== 'road' || !shown(p.start)) continue;
    const [x, y] = centre(p.start), next = p.path?.[1];
    if (!next) { box([x, y], .16, color); continue; }
    const dx = next[0] - p.start[0], dy = next[1] - p.start[1];
    for (const side of [-.22, .22]) stroke([x + dy * side, y - dx * side], [x + .38 * dx, y + .38 * dy], .1, color);
  }
  if (!r.placements.length && r.attach && r.points[0]) connector(r.points[0], r.attach, '#ff8574');
  if (r.hoverPath.length) {
    const end = r.hoverPath.at(-1)!;
    for (const cell of expandPath(s, r.hoverPath)) if (shown(at(cell))) {
      const [x, y] = centre(at(cell));
      stroke([x - .12, y], [x + .12, y], .17, '#afabff');
    }
    if (shown(end)) box(centre(end), .4, '#afabff');
  }
  if (r.blocker !== undefined && shown(at(r.blocker))) {
    const [x, y] = centre(at(r.blocker));
    box([x, y], .46, '#ff4b29');
    for (const d of [-.33, .33]) stroke([x - d, y - .33], [x + d, y + .33], .14, '#ff4b29');
  }
}

/** The outline of the selected cell's whole zone, as edges in plan coordinates, each with the cell inside it. */
export function blockEdges(s: GameState, z: Zone | undefined): { cell: number; a: XY; b: XY }[] {
  if (!z) return [];
  return outlineOf(new Set(cellsOfRuns(z.runs, s.grid)), s.grid.width);
}

/** Everything map.ts draws, from the session and the UI's choices. */
export const BUS_COLOR = ['#1f5f9e', '#7a3f98', '#b3541e', '#2b7a5b', '#a83264', '#5b6b1f'] as const;
export function sceneOf(x: Session, slice: Slice, ui: SceneInputs) {
  const s = x.state, k = constraintContext(s, slice);
  const floor = floorSpread(s, slice);
  const floorUse = new Map<number, string>();
  for (const c of floor.keys()) { const z = k.zoneAt.get(c); if (z) floorUse.set(c, z.use); }
  const building: { cell: number; bridge: boolean }[] = [];
  // needs-and-mood §7: a clinic inside a standing block leaves the block's homes and shops where they are
  const hosted = hostedCells(s, slice.params.works), inside = (cell: number, facility?: string) => (facility && hosted.has(cell) ? { hosted: true as const } : {});
  const growing = new Set(s.worksOrders.flatMap((o) => (liveOrder(o) && o.placement?.grows ? [o.placement.cell] : [])));
  const grown = (q: GameState['structures'][number]) => {
    const f = q.facility ? slice.params.works?.facilities[q.facility] : undefined, size = f?.grow ? Math.round(q.capacity / f.capacity) : 1;
    return { ...(size > 1 ? { size } : {}), ...(growing.has(q.cell) ? { growing: true as const } : {}) };
  };
  const structures: Structure[] = s.structures.map((q) => ({ cell: q.cell, kind: q.kind, built: true, ...(q.facility ? { facility: q.facility } : {}), ...inside(q.cell, q.facility), ...grown(q) }));
  const built = new Set(s.roads);
  for (const o of s.worksOrders) {
    if (!liveOrder(o)) continue;
    if (o.path) for (const p of o.path) if (!built.has(p.cell)) building.push({ cell: p.cell, bridge: p.bridge });
    if (o.placement && !o.placement.grows) structures.push({ cell: o.placement.cell, kind: o.placement.kind, built: false, ...(o.placement.facility ? { facility: o.placement.facility } : {}), ...inside(o.placement.cell, o.placement.facility) });
  }
  const plan = ui.plan;
  const placements = plan?.kind === 'actions' ? plan.preview.placements ?? [] : [];
  const requested = ui.review?.path.length ? expandPath(s, ui.review.path) : [];
  const previewCells = plan?.kind === 'actions' ? actionCells(s, x.queue, plan.actions, placements)
    : ui.review ? requested : ui.previewCells ?? [];
  const priced = ui.review && plan?.kind === 'actions' ? new Set(previewCells) : null;
  const review: ReviewInk | null = ui.review || ui.suggestion ? {
    ...(ui.review ?? { points: [], path: [], hoverPath: [] }), suggestion: ui.suggestion,
    placements: ui.review ? placements : [], stripped: priced ? requested.filter(c => !priced.has(c)) : [],
    blocker: plan?.kind === 'refused' ? plan.blocker : undefined,
  } : null;
  const historical = (ui.layer === 'plan_1984' || ui.guide) ? ui.historical ?? null : null;
  const guide = ui.guide && !historical ? (slice.tick.precedents ?? []).flatMap((p) => [...p.cells]) : null;
  // R13 C2: a designated site's bilingual label, at its cells' centre
  const zoneLabels = s.zones.filter((z) => (z.protected && !z.owner) || (z.use === 'park' && z.name.kind === 'custom')).map((z) => {
    const cells = cellsOfRuns(z.runs, s.grid);
    let sx = 0, sy = 0;
    for (const c of cells) {
      const [cx, cy] = cellCentrePlan(...cellFromIndex(c, s.grid));
      sx += cx; sy += cy;
    }
    const [x, y]: [number, number] = cells.length ? [sx / cells.length, sy / cells.length] : cellCentrePlan(0, 0);
    return { name: zoneName(s, slice, z.id), x, y };
  });
  return {
    state: s,
    overlay: memo(s, ui.layer, () => ui.layer === 'ground_1987' && ui.ground ? groundRgba(ui.ground, s.grid) : overlayRgba(s, slice, ui.layer)),
    zones: memo(s, '#zones', () => zonesRgba(s, slice)),
    planned: s.cellWorks.filter((w) => w.stage === 'planned').map((w) => w.cell),
    roads: s.roads,
    building,
    bridges: new Set(s.roads.filter((c) => slice.tick.landcover
      ? bridgeAt(s, slice.tick.landcover, c) : !isBuildable(slice, c))),
    structures, kept: s.zones.flatMap((z) => z.services?.plots ?? []).filter((c) => !structures.some((q) => q.cell === c)),
    queued: actionCells(s, x.queue, x.queue, x.queue.some(a => a.type === 'build_road') ? [...queueFeedback(x).values()].flat() : []),
    review,
    preview: plan && plan.kind !== 'none' ? { cells: previewCells, ok: plan.kind !== 'refused' } : null,
    guide, historical: historical?.zones ?? null, historicalRoads: historical?.roads ?? null,
    selected: ui.selected, block: ui.selected ? blockEdges(s, k.zoneAt.get(cellIndex(ui.selected.x, ui.selected.y, s.grid))) : [],
    tutorial: ui.tutorial ?? null,
    floor, floorUse,
    zoneLabels, neighbours: neighbourMarks(s, slice),
    villages: villageFloors(s),
    buses: ui.buses ? [...busesNow(x).lines.map((l, i): BusInk => {
      const month = s.traffic?.buses?.find((m) => m.line === l.id), was = s.buses?.lines.find((q) => q.id === l.id);
      return { stops: l.stops, color: l.active && !month?.severed ? BUS_COLOR[i % BUS_COLOR.length]! : '#8a8578', ...(month && was && month.path.length ? { path: month.path } : {}) };
    }), ...(ui.buses.length ? [{ stops: ui.buses, color: '#a6221e', draft: true }] : [])] : [],
  };
}
export type { RGBA };
