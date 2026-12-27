import { cellsOfRuns, parkCells, developableCells, isFormable, landCoverAt, netLand, playableAreaOf, zoneBuiltM2, type Slice } from '@sz/sim-core';
import { cellCentrePlan, cellFromIndex, cellIndex, planToWorld, SHENZHEN, worldToPlan, type Pair } from '@sz/spatial';
import type { Scene } from './map.js';
import { addFloorRecord, emptyFloorSummary, mergeFloorSummaries, resolveCellFloor, type FloorSummary, type ShellUse } from './floor-class.js';
import { DENSE, zoneDensity } from './town-ground.js';
import { riverClearance } from './campaign-river.js';
import type { FabricPlot } from './pilot/fabric.js';
import { centrelines, PAVEMENT } from './campaign-streets.js';
import { sampleLine } from './road-geometry.js';
import { inTraced, oldHouses, rebuiltFloors, villageRefit, type OldHouse } from './old-town.js';
import { entrances, type Entrance } from './entrances.js';
import type { XY } from './tools.js';
import { corners, type LandmarkSite } from './landmark-sites.js';
import { overlap, placeDirectory } from './places.js';
import { landNow } from './land-now.js';
import { isGrowthUse } from './views.js';

export const LIVE_RADIUS = 12;
export interface LivePlot extends FabricPlot {
  cell: number;
  /** Resolved use of this shell, including secondary frontage on mixed plots. */
  builtUse?: ShellUse;
  /** A dense cell's building. Its height comes from the zone's density (city-building.md, "Height from density"). */
  form?: 'block' | 'podium' | 'rental';
  tower?: { width: number; depth: number; height: number };
  /** Stands round a shared green in the middle of its cell. */
  court?: true;
  /** Part of a planned group of industrial sheds. */
  sheds?: true;
  /** Shallow street-front commercial retrofit on a surviving industrial shell (real mixed completed floor only). */
  mixedFrontage?: 'commercial';
  /** Intermediate cosmetic refurbishment on an autonomous village house ahead of flat-roof rebuilding. */
  refit?: 'facade';
}
/** `houses` is the traced old fabric. `plots` holds growth and the generic villages elsewhere. */
interface FabricWindow { cells: number[]; plots: LivePlot[]; houses: OldHouse[] }
export interface LiveCity extends FabricWindow {
  entrances: Entrance[];
  landmarks: LandmarkSite[];
  /** Board plus one neighbouring cell on every side, for clearance queries only. */
  halo?: FabricWindow;
}

// Local illustration noise: dropping one candidate never advances another's sequence.
function sample(key: string): number {
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 16777619);
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

// Shared portals are keyed by the edge, not either cell's occupancy. Both the
// ground painter and the plot walk use these same world-space polylines.
type Lane = [Pair, Pair, Pair];
export function settlementLanes(site: string, [x, z]: Pair): Lane[] {
  const turn = sample(site + ':axis') < .5;
  const point = (a: number, b: number): Pair => turn ? [x - b, z + a] : [x + a, z + b];
  const offset = (a: number, b: number) => sample(`${site}:${point(a, b)}`) - .5;
  const lanes = [-22, 22].map<Lane>(b => [
    point(-50, b + 20 * offset(-50, b)),
    point(24 * offset(1, b), b + 18 * offset(0, b)),
    point(50, b + 20 * offset(50, b)),
  ]);
  const fork = 57 * offset(0, 0);
  lanes.push([point(56 * offset(0, -50), -50), point(fork, 0), point(56 * offset(0, 50), 50)]);
  return lanes;
}

type Box = Pick<LivePlot, 'centre' | 'yaw' | 'width' | 'depth'>;

function overlaps(a: Box, b: Box) {
  const dx = a.centre[0] - b.centre[0], dz = a.centre[1] - b.centre[1];
  const c = Math.abs(Math.cos(a.yaw - b.yaw)), s = Math.abs(Math.sin(a.yaw - b.yaw));
  function separated(p: Box, q: Box) {
    const u = Math.cos(p.yaw), v = Math.sin(p.yaw);
    return 2 * Math.abs(u * dx + v * dz) >= p.width + c * q.width + s * q.depth ||
      2 * Math.abs(u * dz - v * dx) >= p.depth + s * q.width + c * q.depth;
  }
  return !separated(a, b) && !separated(b, a);
}

function settlement(city: LiveCity, cell: number, origin: Pair, site: string, key: string, signal: number, ratio = 0, allowRefit = true) {
  const runs = settlementLanes(site, origin).flatMap(line => line.slice(1).map(([x, z], i) => {
    const [a, b] = line[i]!, dx = x - a, dz = z - b;
    return { centre: [(x + a) / 2, (z + b) / 2] as Pair, yaw: Math.atan2(dz, dx),
      width: Math.hypot(dx, dz), depth: 3.6 };
  }));
  const reserved: Box[] = [...runs];
  // Give the cross lane first choice on some blocks, making short returns
  // around the courts. Walk past junctions and retry smaller plots in gaps.
  if (sample(key + ':return') < .45) runs.reverse();
  for (const [i, run] of runs.entries()) for (const side of [-1, 1]) {
    const c = Math.cos(run.yaw), s = Math.sin(run.yaw);
    let edge = -run.width / 2 - 4;
    for (let slot = 0; edge < run.width / 2 - 5; slot++) {
      const id = `${key}:${i}:${side}:${slot}`;
      const width = 10 + sample(id + ':width') * 7, depth = 11 + sample(id + ':depth') * 7;
      const u = edge + width / 2, v = side * (depth / 2 + 2 + 4 * sample(id + ':court') ** 3);
      const x = run.centre[0] + c * u - s * v, z = run.centre[1] + s * u + c * v;
      const box: Box = { centre: [x, z], width, depth, yaw: run.yaw + (side > 0 ? Math.PI : 0) };
      edge += 2;
      if (2 * Math.abs(x - origin[0]) + Math.abs(c) * width + Math.abs(s) * depth > 100 ||
          2 * Math.abs(z - origin[1]) + Math.abs(s) * width + Math.abs(c) * depth > 100 ||
          reserved.some(other => overlaps(box, other))) continue;
      reserved.push(box);
      edge += width - 2 + .2 + 5 * sample(id + ':gap') ** 4;
      const progress = (signal - 1.4 * sample(id + ':start')) / (.32 * (.5 + sample(id + ':pace')));
      if (progress < 0 || !dry(box)) continue;
      const roof = sample(id + ':roof');
      const old = roof < .09 ? 3 : 3 * (1 + Math.floor(3 * sample(id + ':height') ** 2.4));
      const turn = sample(id + ':turn');
      const floors = rebuiltFloors(ratio, turn, sample(id + ':luck'));
      if (floors !== undefined) {
        const height = Math.max(old, 3 * floors);
        city.plots.push({ ...box, cell, id, palette: Math.floor(6 * sample(id + ':paint')), stage: 'settled', roof: 'terrace', height,
          ...(height >= 12 ? { form: 'rental' as const } : {}) });
        continue;
      }
      const refit = allowRefit ? villageRefit(ratio, turn) : undefined;
      city.plots.push({ ...box, cell, id, palette: Math.floor(6 * sample(id + ':paint')),
        stage: progress < .2 ? 'yard' : progress < .8 ? 'frame' : progress < 3 ? 'settled' : 'extended',
        roof: roof < .09 ? 'lean' : roof < .82 ? 'gable' : 'terrace',
        height: old, ...(refit ? { refit } : {}) });
    }
  }
}

// The river is scenery: the illustrative fringe leaves its channel clear.
function dry({ centre: [x, z], width, depth }: Box) {
  return riverClearance(x, z) > Math.hypot(width, depth) / 2;
}

type Use = ShellUse;

// Two offset lanes per hectare. Each bank has its own start and setbacks; the
// outer margin leaves room to rotate the whole group without crossing a cell.
function group(city: LiveCity, cell: number, xy: XY, key: string, use: Use, signal: number, forcedStage?: 'yard' | 'frame', mixedFrontage?: 'commercial') {
  const [x, y] = planToWorld(cellCentrePlan(...xy), SHENZHEN.cell_m);
  const factory = use === 'industrial';
  const angle = Math.floor(sample(key + ':axis') * 2) * Math.PI / 2 + (sample(key + ':bend') - .5) * .24;
  const c = Math.cos(angle), s = Math.sin(angle);
  for (let row = 0; row < 4; row++) {
    const bank = `${key}:${row}`, side = row % 2 ? 1 : -1;
    const count = (factory ? 2 : 3) + Math.floor(sample(bank + ':count') * 2);
    const pitch = 80 / count, offset = (sample(bank + ':offset') - .5) * 6;
    for (let i = 0; i < count; i++) {
      const id = `${bank}:${i}`;
      const width = pitch * (.66 + .24 * sample(id + ':width'));
      const depth = 11 + sample(id + ':depth') * 6;
      const u = (i + .5) * pitch - 40 + offset;
      const v = (row < 2 ? -22 : 22) + side * (10 + sample(id + ':setback') * 2);
      raise(city, cell, id, { width, depth, centre: [x + c * u - s * v, y + s * u + c * v],
        yaw: angle + (side > 0 ? Math.PI : 0) + (sample(id + ':turn') - .5) * .09 }, use, signal, 'plots', forcedStage, mixedFrontage);
    }
  }
}

/** Put a building on a plot once the zone has grown enough for it. */
function raise(city: LiveCity, cell: number, id: string, box: Box, use: Use, signal: number, layout: Layout = 'plots', forcedStage?: 'yard' | 'frame', mixedFrontage?: 'commercial') {
  // Signals are area floor ratios or total zone m², never a per-cell
  // allocation. Stagger starts and durations even along the same bank.
  const phase = sample(id + ':start'), pace = .5 + sample(id + ':pace');
  const start = 1 + phase ** 3 * 40_000 / (1 - phase);
  const progress = (signal - start) / (pace * (5_000 + start * .5));
  if (progress < 0) return;
  const factory = use === 'industrial', neutral = use === 'neutral', roof = sample(id + ':roof');
  // A planned group is built to one height.
  const h = layout === 'plots' ? sample(id + ':height') : .35 + .5 * sample(`${cell}:${layout}:height`);
  const stage = forcedStage ?? (progress < .2 ? 'yard' : progress < .8 ? 'frame' : progress < 3 ? 'settled' : 'extended');
  city.plots.push({ ...box, id, cell, builtUse: use, stage,
    roof: neutral ? 'terrace' : layout === 'sheds' ? 'monitor' : layout !== 'plots' ? 'terrace' : factory && roof < .66 ? 'monitor' : roof < .08 ? 'lean' : roof < .36 ? 'gable' : 'terrace',
    height: neutral ? 6 + Math.floor(4 * h) : factory ? 6 + Math.floor(6 * h) : 3 * (1 + Math.floor((use === 'commercial' ? 10 : 7) * h ** 1.6)),
    palette: neutral ? 2 : Math.floor(6 * sample(layout === 'plots' ? id + ':paint' : `${cell}:${layout}:paint`)),
    ...(layout === 'court' ? { court: true as const } : {}),
    ...(layout === 'sheds' ? { sheds: true as const } : {}),
    ...(mixedFrontage && factory ? { mixedFrontage } : {}),
  });
}

const TOWERS = 4, STOREY = 3.2;
type Lot = Box & { id: string };
type Layout = 'plots' | 'rows' | 'court' | 'sheds';

/** One plan for each 3 × 3 patch of a zone (city-building.md, "Layouts"). */
function layoutOf(zone: number, [x, y]: XY, use: Use): Layout {
  const pick = sample(`layout:${zone}:${Math.floor(x / 3)}:${Math.floor(y / 3)}`);
  if (use === 'residential') return pick < .4 ? 'rows' : pick < .65 ? 'court' : 'plots';
  return use === 'industrial' && pick < .5 ? 'sheds' : 'plots';
}

/** The lots of a planned layout, in metres inside the cell. Long sides run east to west, except a court's two ends. */
function planned(xy: XY, key: string, layout: Layout, dense: boolean): Lot[] {
  const [x, y] = planToWorld(cellCentrePlan(...xy), SHENZHEN.cell_m);
  const lot = (i: number, u: number, v: number, width: number, depth: number, yaw = 0): Lot =>
    ({ id: `${key}:${layout}:${i}`, centre: [x + u, y + v], width, depth, yaw });
  if (layout === 'court') {
    const d = dense ? 14 : 18;
    return [lot(0, 0, -39, 62, d), lot(1, 0, 39, 62, d, Math.PI), lot(2, -39, 0, 46, d, -Math.PI / 2), lot(3, 39, 0, 46, d, Math.PI / 2)];
  }
  const shift = 5 * (sample(key + ':shift') - .5);
  if (layout === 'sheds') return [-32, 0, 32].map((v, i) => lot(i, shift, v, 88, dense ? 20 : 28));
  return (dense ? [-33, 0, 33] : [-36, -12, 12, 36]).map((v, i) => lot(i, shift, v, dense ? 76 : 88, dense ? 14 : 19));
}

/** Four large lots on a cell with no road. */
function lots(xy: XY, key: string, towers: boolean): Lot[] {
  const [x, y] = planToWorld(cellCentrePlan(...xy), SHENZHEN.cell_m);
  const angle = Math.floor(sample(key + ':axis') * 2) * Math.PI / 2, c = Math.cos(angle), s = Math.sin(angle);
  return [0, 1, 2, 3].map(i => {
    const id = `${key}:lot:${i}`, u = (i % 2 ? 22 : -22) + 3 * (sample(id + ':u') - .5), v = (i < 2 ? -22 : 22) + 3 * (sample(id + ':v') - .5);
    return { id, width: 34 + 6 * sample(id + ':width'), depth: towers ? 30 + 6 * sample(id + ':depth') : 14 + 4 * sample(id + ':depth'),
      centre: [x + c * u - s * v, y + s * u + c * v], yaw: angle + (i < 2 ? Math.PI : 0) };
  });
}

/** Share a cell's floor between its lots, as blocks or as towers on podiums. */
function rise(city: LiveCity, cell: number, plots: readonly Lot[], use: Use, floor: number, towers: boolean, layout: Layout = 'plots', mixedFrontage?: 'commercial') {
  const base = use === 'commercial' ? 3 : 2, slab = floor > 80_000 ? .88 : .72;   // the densest towers get wider floors, not just more of them
  const plan = plots.map(p => {
    const width = p.width * slab, depth = p.depth * slab;
    return { p, width, depth, plate: towers ? width * depth : p.width * p.depth, pull: .7 + .6 * sample(p.id + ':pull') };
  });
  const above = towers ? floor - plan.reduce((n, { p }) => n + base * p.width * p.depth, 0) : floor;
  const unit = above / plan.reduce((n, l) => n + l.plate * l.pull, 0), cap = use === 'industrial' ? 12 : towers ? 95 : 33;
  for (const { p: { id, ...box }, width, depth, pull } of plan) {
    const storeys = Math.max(towers ? 6 : 3, Math.min(cap, Math.round(unit * pull)));
    const height = (towers ? base : storeys) * STOREY;
    city.plots.push({ ...box, id, cell, builtUse: use, stage: 'settled', roof: 'terrace', height, palette: Math.floor(6 * sample(id + ':paint')),
      form: towers ? 'podium' : 'block', ...(layout === 'court' && !towers ? { court: true as const } : {}),
      ...(layout === 'sheds' && !towers ? { sheds: true as const } : {}),
      ...(mixedFrontage && use === 'industrial' ? { mixedFrontage } : {}),
      ...(towers ? { tower: { width, depth, height: height + storeys * STOREY } } : {}) });
  }
}

/** Lots on both sides of a road that shares their cell. They follow the drawn centreline and stay off every arm. */
function frontages(cell: number, xy: XY, key: string, use: Use, arms: Pair[][], half: number, large = false): Lot[] {
  const found: Lot[] = [];
  const [ox, oz] = planToWorld(cellCentrePlan(...xy), SHENZHEN.cell_m);
  const taken: Box[] = arms.flatMap(points => points.slice(1).map((q, i): Box => {
    const p = points[i]!, dx = q[0] - p[0], dz = q[1] - p[1];
    return { centre: [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], yaw: Math.atan2(dz, dx), width: Math.hypot(dx, dz) + 1, depth: 2 * half + 2 };
  }));
  for (const [a, points] of arms.entries()) {
    const at = (d: number): { p: Pair; yaw: number } => {
      for (let i = 1; ; i++) {
        const p = points[i - 1]!, q = points[i]!, l = Math.hypot(q[0] - p[0], q[1] - p[1]);
        if (d <= l || i === points.length - 1) {
          return { p: [p[0] + (q[0] - p[0]) * d / l, p[1] + (q[1] - p[1]) * d / l], yaw: Math.atan2(q[1] - p[1], q[0] - p[0]) };
        }
        d -= l;
      }
    };
    const length = points.slice(1).reduce((n, q, i) => n + Math.hypot(q[0] - points[i]![0], q[1] - points[i]![1]), 0);
    // The front row is laid first on both sides, so it keeps the street; the back row fills what is left.
    for (const row of large ? [0] : [0, 1]) for (const side of [-1, 1]) {
      let d = 1 + 3 * sample(`${key}:${a}:${side}:${row}:offset`);
      for (let slot = 0; d < length - 6; slot++) {
        const id = `${key}:${a}:${side}:${row}:${slot}`;
        const width = (large ? 24 : use === 'industrial' ? 20 : 13) + 7 * sample(id + ':width'), depth = (large ? 18 : 11) + 4 * sample(id + ':depth');
        const { p, yaw } = at(d + width / 2), v = side * (half + 2 + row * 17 + depth / 2 + sample(id + ':setback'));
        const c = Math.cos(yaw), s = Math.sin(yaw);
        const box: Box = { centre: [p[0] - s * v, p[1] + c * v], width, depth, yaw: yaw + (side > 0 ? Math.PI : 0) };
        const outside = 2 * Math.abs(box.centre[0] - ox) + Math.abs(c) * width + Math.abs(s) * depth > 99
          || 2 * Math.abs(box.centre[1] - oz) + Math.abs(s) * width + Math.abs(c) * depth > 99;
        if (outside || taken.some(t => overlaps(box, t))) { d += 3; continue; }
        taken.push(box);
        d += width + 1.5 + 3 * sample(id + ':gap');
        found.push({ ...box, id });
      }
    }
  }
  return found;
}

const defaultAllowRefit = () =>
  typeof location === 'undefined' || !location.search || new URLSearchParams(location.search).get('refit') !== 'off';

/** The city on the board round `focus`, or on `only` those squares when the scenery beyond the board asks for its own (campaign-horizon.ts). */
export function deriveLiveCity(scene: Scene, slice: Slice, focus: XY, only?: readonly number[], allowRefit = defaultAllowRefit()): LiveCity {
  const { state } = scene, { grid } = state, { buildable } = slice.tick, landcover = landNow(state, slice);
  const city: LiveCity = { cells: [], plots: [], houses: [], entrances: [], landmarks: [] };
  const radius = LIVE_RADIUS + 1, visible = new Set<number>();
  if (only) city.cells.push(...only);
  else for (let y = Math.max(0, focus[1] - radius); y <= Math.min(grid.height - 1, focus[1] + radius); y++) {
    for (let x = Math.max(0, focus[0] - radius); x <= Math.min(grid.width - 1, focus[0] + radius); x++) {
      const cell = cellIndex(x, y, grid);
      city.cells.push(cell);
      if (Math.abs(x - focus[0]) <= LIVE_RADIUS && Math.abs(y - focus[1]) <= LIVE_RADIUS) visible.add(cell);
    }
  }
  const free = new Set(city.cells);
  // Formed land that also carries a road, or will once the crews on it finish (buildings-and-construction §13.4)
  const network = new Set([...slice.startNetwork.routes.filter(r => r.kind === 'road').flatMap(r => r.cells), ...scene.roads,
    ...scene.building.filter(b => !b.bridge).map(b => b.cell)]);
  const closed = new Set([...slice.startNetwork.routes.filter(r => r.kind === 'railway').flatMap(r => r.cells),
    ...scene.structures.filter(x => !x.hosted).map(x => x.cell), ...state.cellWorks.filter(w => w.stage !== 'serviced' && !w.upgrade).map(w => w.cell)]);

  const eligible = developableCells(state, { network: slice.startNetwork, buildable });
  const shared = new Set([...eligible.values()].flat().filter(c => free.has(c) && network.has(c) && !closed.has(c)));
  const drawn = shared.size ? centrelines(scene, slice, network, shared) : undefined;
  const pieces = new Map(drawn?.pieces.map(p => [p.cell, p]));
  for (const route of slice.startNetwork.routes) for (const cell of route.cells) free.delete(cell);
  for (const cell of scene.roads) free.delete(cell);
  for (const { cell } of scene.building) free.delete(cell);
  for (const { cell, hosted } of scene.structures) if (!hosted) free.delete(cell);
  for (const w of state.cellWorks) if (w.stage !== 'serviced' && !w.upgrade) free.delete(w.cell);
  const land = netLand(state, slice.startNetwork), densities = zoneDensity(state, slice);
  // Classify physical floor exhaustively with the inspector's own rules (floor-class.ts).
  const zoneUseByCell = new Map<number, (typeof state.zones)[number]['use']>();
  for (const z of state.zones) for (const c of cellsOfRuns(z.runs, grid)) zoneUseByCell.set(c, z.use);
  const floorByCell = new Map<number, FloorSummary>();
  const completedShopCells = new Set<number>();
  for (const r of state.floor ?? []) {
    if (r.m2 <= 0) continue;
    if (!r.building && r.use === 'shop') completedShopCells.add(r.cell);
    let s = floorByCell.get(r.cell);
    if (!s) { s = emptyFloorSummary(); floorByCell.set(r.cell, s); }
    addFloorRecord(s, r, zoneUseByCell.get(r.cell));
  }
  for (const z of state.zones) {
    if (z.protected && !z.owner) continue;
    const cells = eligible.get(z.id) ?? [];
    const zoneSummary = emptyFloorSummary();
    for (const c of cells) {
      const s = floorByCell.get(c);
      if (s) mergeFloorSummaries(zoneSummary, s);
    }
    const zoneResolved = resolveCellFloor(undefined, zoneSummary, z.use);
    if (!zoneResolved.shell) continue;
    const floor = zoneBuiltM2(state, z.id);
    const density = densities.get(z.id)!;
    for (const cell of cells) {
      const resolved = resolveCellFloor(floorByCell.get(cell), zoneSummary, z.use);
      const use = resolved.shell;
      if (!use) continue;
      const forcedStage: 'yard' | 'frame' | undefined = resolved.constructionOnly
        ? (resolved.buildingM2 < 2_000 ? 'yard' : 'frame') : undefined;
      const mixedFrontage: 'commercial' | undefined = !forcedStage && use === 'industrial'
        && resolved.secondary === 'commercial' && resolved.secondaryShare >= .1
        && completedShopCells.has(cell) ? 'commercial' : undefined;
      const piece = shared.has(cell) ? pieces.get(cell) : undefined;
      const key = `zone:${z.id}:${cell}`, xy = cellFromIndex(cell, grid);
      // Cells with the largest share turn first, so a zone changes over many turns instead of one.
      const rank = sample(key + ':share'), share = density > DENSE * (1.4 - .4 * rank) ? density * (.6 + .8 * rank) : 0;
      const dense = !forcedStage && use !== 'neutral' && share > DENSE;
      const towers = dense && share >= TOWERS && use !== 'industrial';
      if (piece) {
        const arms = piece.lines.map(line => sampleLine(line).map((p): Pair => [...planToWorld(p, SHENZHEN.cell_m)]));
        const half = (PAVEMENT[piece.kind] ?? PAVEMENT.street!) / 2 + 3;
        const large = dense ? frontages(cell, xy, key + ':large', use, arms, half, true) : [];
        if (large.length) rise(city, cell, large, use, share * land(cell), towers, 'plots', mixedFrontage);
        else {
          const slots = frontages(cell, xy, key, use, arms, half);
          const secCount = !forcedStage && resolved.secondary && resolved.secondaryShare >= .1 && slots.length >= 2
            ? Math.max(1, Math.min(slots.length - 1, Math.round(slots.length * resolved.secondaryShare))) : 0;
          slots.forEach(({ id, ...box }, i) =>
            raise(city, cell, id, box, i < secCount ? resolved.secondary! : use, forcedStage ? Math.max(floor, resolved.buildingM2) : floor, 'plots', forcedStage, secCount ? undefined : mixedFrontage));
        }
        continue;
      }
      if (!free.has(cell) || (landcover && !isFormable(landcover, cell))) continue;
      const start = city.plots.length;
      const layout = layoutOf(z.id, xy, use);
      if (dense) rise(city, cell, towers || layout === 'plots' ? lots(xy, key, towers) : planned(xy, key, layout, true), use, share * land(cell), towers, layout, mixedFrontage);
      else if (layout === 'plots') group(city, cell, xy, key, use, forcedStage ? Math.max(floor, resolved.buildingM2) : floor, forcedStage, mixedFrontage);
      else for (const { id, ...box } of planned(xy, key, layout, false)) raise(city, cell, id, box, use, forcedStage ? Math.max(floor, resolved.buildingM2) : floor, layout, forcedStage, mixedFrontage);
      // Growth steps off the channel too, but a developed cell never looks empty because of scenery.
      const grown = city.plots.splice(start), banked = grown.filter(dry);
      city.plots.push(...(banked.length ? banked : grown));
    }
  }

  // Never let the illustrative fringe reclaim formed ground when frontage changes.
  for (const cell of cellsOfRuns(state.servicedLand, grid)) free.delete(cell);
  for (const cell of parkCells(state)) free.delete(cell);
  for (const z of state.zones) if (z.protected && !isGrowthUse(z.use)) for (const cell of cellsOfRuns(z.runs, grid)) free.delete(cell);
  for (const site of slice.startSites) {
    if (site.layer !== 'settlement') continue;
    const floors = scene.villages.get(site.area) ?? 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const x = site.landCell[0] + dx, y = site.landCell[1] + dy;
      if (x < 0 || y < 0 || x >= grid.width || y >= grid.height) continue;
      const cell = cellIndex(x, y, grid);
      if (!free.has(cell) || playableAreaOf(state, cell) !== site.area) continue;
      const cover = landcover && landCoverAt(landcover, cell);
      if (cover === 'pond' || (landcover && cover !== 'village' && !isFormable(landcover, cell))) continue;
      const key = `site:${site.id}:${dx}:${dy}`;
      const core = site.kind === 'town' ? 1.8 : 1.3;
      settlement(city, cell, planToWorld(cellCentrePlan(x, y), SHENZHEN.cell_m), site.id, key,
        core - Math.hypot(dx, dy) * .85 + floors, floors, allowRefit);
      free.delete(cell);
    }
  }
  // Land classed as town or village is built up, beyond the 3×3 patch around each named site.
  // One lane pattern per area, thinner where fewer neighbours are built.
  if (landcover) for (const cell of free) {
    const cover = landCoverAt(landcover, cell);
    if (cover !== 'town' && cover !== 'village') continue;
    const area = playableAreaOf(state, cell), [x, y] = cellFromIndex(cell, grid);
    let near = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (x + dx < 0 || y + dy < 0 || x + dx >= grid.width || y + dy >= grid.height) continue;
      const c = landCoverAt(landcover, cellIndex(x + dx, y + dy, grid));
      if (c === 'town' || c === 'village') near++;
    }
    const core = cover === 'town' ? .8 : .5, floors = area === undefined ? 0 : scene.villages.get(area) ?? 0;
    settlement(city, cell, planToWorld(cellCentrePlan(x, y), SHENZHEN.cell_m), `cover-${area}`,
      `site:cover-${area}:${cell}`, core + near * .1 + floors, floors, allowRefit);
  }
  // The traced town and its neighbours replace the generic houses wherever they stand.
  city.plots = city.plots.filter(p => !p.id.startsWith('site:') || !inTraced(worldToPlan(p.centre, SHENZHEN.cell_m)));
  const window = new Set(city.cells);
  city.houses = oldHouses(scene, slice, window, allowRefit);
  // A landmark takes its whole square from the zone's ordinary buildings, or the few old houses it stands among.
  // One that only reaches into the board is drawn too, whole and once.
  const directory = placeDirectory(state, slice);
  city.landmarks = directory.places.flatMap(p => p.site && [...p.cells, ...p.site.cells].some(c => window.has(c)) ? [p.site] : []);
  const squares = new Set(city.landmarks.filter(l => l.clearsSquares).flatMap(l => l.cells));
  // Hosted signs share their building's footprint and need no clearance of their own.
  const towers = city.landmarks.filter(l => !l.size && !directory.byId.get(l.id)?.host);
  if (squares.size) city.plots = city.plots.filter(p => !squares.has(p.cell));
  city.houses = city.houses.filter(h => !towers.some(({ centre: [x, z] }) => {
    const dx = x - h.centre[0], dz = z - h.centre[1], c = Math.cos(h.yaw), s = Math.sin(h.yaw);
    return Math.abs(c * dx + s * dz) < h.width / 2 + 3.6 && Math.abs(c * dz - s * dx) < h.depth / 2 + 3.6;
  }));
  // One with a plot of its own takes every old house that stands on it.
  const plots = city.landmarks.flatMap(l => l.plot ? [l.plot] : []);
  if (plots.length) city.houses = city.houses.filter(h => {
    const walls = corners([-h.width / 2, -h.depth / 2, h.width / 2, h.depth / 2], -h.yaw, h.centre);
    return !plots.some(p => overlap(walls, p));
  });
  if (only) {
    city.entrances = entrances(scene, slice, city);
    return city;
  }
  // Share plot identities with the clearance index. Entrance selection still uses
  // the original board and its own three-cell inset, never the extra neighbours.
  city.halo = { cells: city.cells, plots: city.plots, houses: city.houses };
  city.cells = [...visible];
  city.plots = city.plots.filter(p => visible.has(p.cell));
  city.houses = city.houses.filter(h => visible.has(h.cell));
  city.landmarks = city.landmarks.filter(l => l.cells.some(c => visible.has(c)) ||
    directory.byId.get(l.id)?.cells.some(c => visible.has(c)));
  city.entrances = entrances(scene, slice, city);
  return city;
}
