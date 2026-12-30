import { cellsOfRuns, landCoverAt, parkCells, playableAreaOf, type GameState, type Slice } from '@sz/sim-core';
import { planToWorld, SHENZHEN, worldToPlan, type Pair } from '@sz/spatial';
import { riverClearance } from './campaign-river.js';
import type { Scene } from './map.js';
import { currentJoins, roadPieces, sampleLine, trackJoins } from './road-geometry.js';
import { isGrowthUse } from './views.js';
import market from './xu.json';
import around from './xu-around.json';

// Scenery only (city-building.md R21). The market town and the settlements beside it come from the
// atlas at `lead`. They never reach the sim, land cover, costs, picks or saves.

const metre = SHENZHEN.cell_m, width = SHENZHEN.width;
const world = (p: readonly number[]) => planToWorld([p[0]!, p[1]!], metre) as Pair;
const cellOf = (p: readonly number[]) => Math.floor(p[1]!) * width + Math.floor(p[0]!);

/** Cosmetic refurbishment stage driven purely by live economic/village state (Phase B1). */
export type HouseRefit = 'facade' | 'parapet';

/** One house. Width runs along the ridge and the front faces local +depth. Metres, except `plan`. */
export interface OldHouse {
  id: string; cell: number; plan: Pair; centre: Pair; yaw: number; width: number; depth: number;
  floors: number; palette: number; market: boolean; arcade: boolean;
  /** A traced secondary street frontage. Interior rows remain plain. */
  streetShop?: true;
  /** Rebuilt with a flat roof. */
  flat?: boolean;
  /** Cosmetic facade or street-facing parapet refurbishment on the existing shell. */
  refit?: HouseRefit;
}

type Row = readonly (number | string)[];
function house(id: string, i: number, row: Row, floors: number, isMarket: boolean): OldHouse {
  const [x, y, yaw, w, d] = row as readonly number[], plan: Pair = [x!, y!];
  return { id: `${id}:${i}`, cell: cellOf(plan), plan, centre: world(plan), yaw: yaw!, width: w! * metre, depth: d! * metre,
    floors, palette: i % 7, market: isMarket, arcade: row[5] === 'frontage_main',
    ...(row[5] === 'frontage_street' ? { streetShop: true as const } : {}) };
}
const marketHouses = (market.roofs as Row[]).map((r, i) => house('market', i, r, r[6] as number, true));
export const marketRows: readonly OldHouse[] = marketHouses;
const nearby = around.settlements.flatMap(s =>
  (s.houses as Row[]).map((r, i) => house(s.id, i, r, r[5] as number, false)));

export const marketRing = market.ring as unknown as Pair[];
export const settlementRings = around.settlements.map(s => s.ring as unknown as Pair[]);
/** The lanes between the houses beside the market: a line and half its width, in plan units. */
export const nearLanes = around.settlements.flatMap(s => s.lanes) as unknown as { half: number; points: Pair[] }[];
/** Trodden ground round a house, `reach` metres past its walls, as a plan outline. Together they are a settlement's ground. */
export function yardOf(h: OldHouse, reach = 6): Pair[] {
  const c = Math.cos(h.yaw), s = Math.sin(h.yaw), a = (h.width / 2 + reach) / metre, b = (h.depth / 2 + reach) / metre;
  return [[-a, -b], [a, -b], [a, b], [-a, b]].map(([u, v]): Pair => [h.plan[0] + c * u! - s * v!, h.plan[1] + s * u! + c * v!]);
}
export const marketLanes = market.lanes as unknown as Pair[][];
export const marketTheatre = market.theatre as unknown as Pair[];
// Where each main street leaves the houses, and the square side where the road outside begins.
const joins: { to: Pair; along: Pair; half: number }[] = [{ to: [392, 375.5], along: [1, 0], half: .11 }, { to: [387.5, 377], along: [0, 1], half: .06 }];
function joinLine(points: readonly Pair[], { to, along }: { to: Pair; along: Pair }): Pair[] {
  const a = points.at(-1)!, b = points.at(-2)!, l = Math.hypot(a[0] - b[0], a[1] - b[1]);
  const h = Math.hypot(to[0] - a[0], to[1] - a[1]) * .4;
  return sampleLine([a, [a[0] + (a[0] - b[0]) / l * h, a[1] + (a[1] - b[1]) / l * h], [to[0] - along[0] * h, to[1] - along[1] * h], to]);
}
const mainPoints = market.main.map(s => s.points as unknown as Pair[]);
const joinLines = mainPoints.map((p, i) => joinLine(p, joins[i]!));
/** The two main streets, carried out to the roads they join. 解放路 also runs to the western approach. */
export const marketStreets = mainPoints.map((p, i) => [...(i ? [] : [[384.5, 376.5] as Pair]), ...p, ...joinLines[i]!.slice(1)]);
/** The last stretch of each street, widening from its own width to the road's, as outlines. */
export const marketMouths = joinLines.map((line, m) => {
  const last = line.at(-1)!, left: Pair[] = [], right: Pair[] = [];
  line.forEach(([x, y], i) => {
    const a = line[Math.max(0, i - 1)]!, b = line[Math.min(line.length - 1, i + 1)]!, l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const near = Math.max(0, 1 - Math.hypot(last[0] - x, last[1] - y) / .45), half = .038 + (joins[m]!.half - .038) * near * near;
    left.push([x - (b[1] - a[1]) / l * half, y + (b[0] - a[0]) / l * half]);
    right.push([x + (b[1] - a[1]) / l * half, y - (b[0] - a[0]) / l * half]);
  });
  return [...left, ...right.reverse()];
});

// The opening roads these streets stand in for, and the road square that meets each one.
const at = (x: number, y: number) => y * width + x;
const standIns = [
  { cells: [386, 387, 388, 389, 390, 391].map(x => at(x, 375)), entry: at(392, 375) },
  { cells: [373, 374, 375, 376].map(y => at(387, y)), entry: at(387, 377) },
];
const streetCells = new Set(standIns.flatMap(s => s.cells));
/** Opening road squares whose traced street is drawn instead: all of a street's, or none once any is built on. */
export function heldRoads(scene: Scene): Set<number> {
  const built = developedCells(scene.state), taken = (c: number) => built.has(c) || scene.building.some(b => b.cell === c);
  const [kept, lost] = [standIns.filter(s => !s.cells.some(taken)), standIns.filter(s => s.cells.some(taken))];
  const gone = new Set(lost.flatMap(s => s.cells));
  return new Set(kept.flatMap(s => s.cells).filter(c => !gone.has(c)));
}
/** The traced streets now standing in for opening roads: those roads' squares, and the line drawn instead. */
export const heldStreets = (held: ReadonlySet<number>) =>
  standIns.flatMap(({ cells }, i) => cells.every(c => held.has(c)) ? [{ cells, line: marketStreets[i]! }] : []);
/** Half a traced street's width, in metres. */
export const TRACED_HALF = 3.8;
/** Is this an opening road on a traced street's line? */
export const onMainStreet = (cell: number) => streetCells.has(cell);
/** Road joins as drawn: held squares drop out, except where the road meets a street's mouth. */
export function drawnJoins(links: ReadonlyMap<number, readonly number[]>, held: ReadonlySet<number>): ReadonlyMap<number, readonly number[]> {
  if (!held.size) return links;
  const meets = (c: number, n: number) => standIns.some(s => s.entry === c && s.cells.includes(n));
  return new Map([...links].filter(([c]) => !held.has(c)).map(([c, ns]) => [c, ns.filter(n => !held.has(n) || meets(c, n))]));
}

export function insideRing([x, y]: Pair, ring: readonly Pair[]) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [a, b] = ring[i]!, [c, d] = ring[j]!;
    if ((b > y) !== (d > y) && x < (c - a) * (y - b) / (d - b) + a) inside = !inside;
  }
  return inside;
}
export const inMarket = (p: Pair) => insideRing(p, marketRing);
/** The same test for a position in world metres. */
export const marketAt = (x: number, z: number) => inMarket(worldToPlan([x, z], metre));

/** Cells at least half covered by the traced settlements. Generic village houses stay off them. */
export const tracedCells = (() => {
  const cells = new Set<number>(), rings = [marketRing, ...settlementRings], n = 5;
  const xs = rings.flat().map(p => p[0]), ys = rings.flat().map(p => p[1]);
  for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) for (let x = Math.floor(Math.min(...xs)); x <= Math.max(...xs); x++) {
    let hits = 0;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      if (rings.some(r => insideRing([x + (i + .5) / n, y + (j + .5) / n], r))) hits++;
    }
    if (hits * 2 >= n * n) cells.add(y * width + x);
  }
  return cells;
})();
export const inTraced = (p: Pair) => inMarket(p) || settlementRings.some(r => insideRing(p, r));

/** The market, held roads and landmarks retain the original zoning veto. */
export function developedCells(s: GameState) {
  return new Set([...cellsOfRuns(s.servicedLand, s.grid), ...s.roads, ...s.zones.flatMap(z => cellsOfRuns(z.runs, s.grid))]);
}

/** Ordinary settlements keep their homes, yards and lanes until work reaches each cell.
 * Detached work still counts. Road works and free-standing sites already occupy drawn ground. */
export function villageClearance(scene: Scene): ReadonlySet<number> {
  const s = scene.state;
  const gone = parkCells(s);
  for (const cell of cellsOfRuns(s.servicedLand, s.grid)) gone.add(cell);
  for (const cell of s.roads) gone.add(cell);
  for (const b of scene.building) gone.add(b.cell);
  for (const p of scene.structures) if (!p.hosted) gone.add(p.cell);
  for (const w of s.cellWorks) if (w.workDone > 0) gone.add(w.cell);
  for (const r of s.floor ?? []) if (r.m2 > 0) gone.add(r.cell);
  for (const z of s.zones) if (z.protected && !isGrowthUse(z.use)) {
    for (const cell of cellsOfRuns(z.runs, s.grid)) gone.add(cell);
  }
  return gone;
}

/** Houses beside the market that stand clear of the opening roads, the railway and water. */
const standing = new WeakMap<Slice['startNetwork'], OldHouse[]>();
function clearOfRoutes(slice: Slice) {
  const known = standing.get(slice.startNetwork);
  if (known) return known;
  const { routes } = slice.startNetwork, lines = new Map<number, [Pair, Pair][]>();
  const roads = new Set(routes.filter(r => r.kind === 'road').flatMap(r => r.cells));
  for (const links of [currentJoins(roads, width), trackJoins(routes)]) {
    for (const piece of roadPieces(links, width, () => 'street')) for (const line of piece.lines) {
      const points = sampleLine(line).map(world), row = lines.get(piece.cell) ?? [];
      for (let i = 1; i < points.length; i++) row.push([points[i - 1]!, points[i]!]);
      lines.set(piece.cell, row);
    }
  }
  const cover = slice.tick.landcover;
  const houses = nearby.filter(h => {
    const land = cover && landCoverAt(cover, h.cell);
    if (land === 'pond' || land === 'water' || inMarket(h.plan)) return false;
    const [x, z] = h.centre, reach = Math.hypot(h.width, h.depth) / 2;
    if (riverClearance(x, z) <= reach) return false;
    for (const dy of [-width, 0, width]) for (const dx of [-1, 0, 1]) for (const [a, b] of lines.get(h.cell + dx + dy) ?? []) {
      const u = b[0] - a[0], v = b[1] - a[1];
      const t = Math.max(0, Math.min(1, ((x - a[0]) * u + (z - a[1]) * v) / (u * u + v * v || 1)));
      if (Math.hypot(x - a[0] - t * u, z - a[1] - t * v) < 11 + reach) return false;
    }
    return true;
  });
  standing.set(slice.startNetwork, houses);
  return houses;
}

/** Traced market houses that stand on a street's join, or on an opening road that clips the outline. */
const onJoins = new WeakMap<Slice['startNetwork'], Set<number>>();
export function clearedRoofs(slice: Slice): Set<number> {
  const known = onJoins.get(slice.startNetwork);
  if (known) return known;
  const roads = new Set(slice.startNetwork.routes.filter(r => r.kind === 'road').flatMap(r => r.cells));
  const lines: { line: Pair[]; half: (i: number, n: number) => number }[] = joinLines.map(line => ({ line, half: (i, n) => 4.6 + 7 * Math.max(0, i / n - .5) * 2 }));
  for (const piece of roadPieces(drawnJoins(currentJoins(roads, width), streetCells), width, () => 'street'))
    for (const line of piece.lines) lines.push({ line: sampleLine(line), half: () => 11.5 });
  const points = lines.flatMap(({ line, half }) => line.slice(1).flatMap((b, i) => Array.from({ length: 13 }, (_, k) => {
    const a = line[i]!, t = k / 12;
    return { x: (a[0] + (b[0] - a[0]) * t) * metre, y: (a[1] + (b[1] - a[1]) * t) * metre, half: half(i + t, line.length - 1) };
  }))).filter(p => p.x > 38300 && p.x < 39300 && p.y > 37100 && p.y < 37900);
  const cleared = new Set<number>();
  marketHouses.forEach((h, i) => {
    const c = Math.cos(h.yaw), s = Math.sin(h.yaw);
    if (points.some(p => {
      const dx = p.x - h.plan[0] * metre, dy = p.y - h.plan[1] * metre;
      return Math.hypot(Math.max(0, Math.abs(c * dx + s * dy) - h.width / 2), Math.max(0, Math.abs(c * dy - s * dx) - h.depth / 2)) < p.half;
    })) cleared.add(i);
  });
  onJoins.set(slice.startNetwork, cleared);
  return cleared;
}

// Village plots carry about 1.6 floors when the game starts.
const OPENING_FLOORS = 1.65, ALL_REBUILT = 5, MOST_FLOORS = 8;
// Area 1 is a neighbourhood proxy. The surviving market anchors have no shop records of their own.
// The drawing cap keeps the late checkpoint near 95% without letting distant shops refit Dongmen.
const MARKET_AREA = 1, FULL_REFIT_SHOP_M2 = 475_000;

/** Completed local shop floor only. Plans, offices and village rebuilding do not dress a market row. */
export function marketVitality(s: GameState): number {
  let shopM2 = 0;
  for (const r of s.floor ?? []) {
    if (!r.building && r.m2 > 0 && r.use === 'shop' && playableAreaOf(s, r.cell) === MARKET_AREA) shopM2 += r.m2;
  }
  return Math.min(1, shopM2 / FULL_REFIT_SHOP_M2);
}

function marketSample(id: string): number {
  let k = 2166136261;
  for (let i = 0; i < id.length; i++) k = Math.imul(k ^ id.charCodeAt(i), 16777619);
  k = Math.imul(k ^ (k >>> 16), 0x85ebca6b);
  k = Math.imul(k ^ (k >>> 13), 0xc2b2ae35);
  return ((k ^ (k >>> 16)) >>> 0) / 4294967296;
}

/**
 * Deterministic, monotonic cosmetic refurbishment for a surviving Dongmen market row,
 * prioritised by street frontage (`arcade > streetShop > interior`).
 */
export function marketRefit(
  h: Pick<OldHouse, 'id' | 'market' | 'arcade' | 'streetShop'>,
  vitality: number,
): HouseRefit | undefined {
  if (!h.market || vitality <= 0) return undefined;
  const u = marketSample(h.id);
  if (h.arcade) {
    if (vitality > 0.18 && u < (vitality - 0.18) * 0.68) return 'parapet';
    if (u < vitality * 0.85) return 'facade';
    return undefined;
  }
  if (h.streetShop) {
    if (vitality > 0.38 && u < (vitality - 0.38) * 0.42) return 'parapet';
    if (vitality > 0.12 && u < (vitality - 0.12) * 0.68) return 'facade';
    return undefined;
  }
  if (vitality > 0.45 && u < (vitality - 0.45) * 0.32) return 'facade';
  return undefined;
}

/**
 * Intermediate cosmetic refurbishment for an autonomous village house ahead of its
 * flat-roof rebuilding threshold. Strictly monotonic: `undefined -> 'facade' -> flat`.
 */
export function villageRefit(ratio: number, turn: number): 'facade' | undefined {
  if (ratio <= OPENING_FLOORS) return undefined;
  const liftAt = OPENING_FLOORS + (ALL_REBUILT - OPENING_FLOORS) * turn;
  if (ratio > liftAt) return undefined;
  return ratio > OPENING_FLOORS + (ALL_REBUILT - OPENING_FLOORS) * turn * 0.55 ? 'facade' : undefined;
}

/**
 * Storeys of a village house once rebuilt, or undefined while the old one stands (city-building.md, R21).
 * `ratio` is the area's village floor over its plot footprint; `turn` and `luck` are fixed for each house, 0 to 1.
 */
export function rebuiltFloors(ratio: number, turn: number, luck: number): number | undefined {
  if (ratio <= OPENING_FLOORS + (ALL_REBUILT - OPENING_FLOORS) * turn) return undefined;
  return Math.min(MOST_FLOORS, Math.max(2, Math.floor(ratio - .5 + luck)));
}
function lifted(h: OldHouse, signal: number, allowRefit: boolean): OldHouse {
  let k = 7;
  for (const c of h.id) k = Math.imul(k ^ c.charCodeAt(0), 16777619);
  k >>>= 0;
  const turn = (k % 997) / 997, luck = (Math.floor(k / 997) % 991) / 991;
  const floors = rebuiltFloors(signal, turn, luck);
  if (floors !== undefined) return { ...h, floors: Math.max(h.floors, floors), flat: true };
  if (!allowRefit) return h;
  const refit = villageRefit(signal, turn);
  return refit ? { ...h, refit } : h;
}

// Memoize refitted market row objects per GameState so board refills preserve exact OldHouse identity.
const derivedMarketCache = new WeakMap<GameState, readonly OldHouse[]>();
function derivedMarket(s: GameState, allowRefit: boolean): readonly OldHouse[] {
  if (!allowRefit) return marketHouses;
  const cached = derivedMarketCache.get(s);
  if (cached) return cached;
  const vitality = marketVitality(s);
  const out = vitality <= 0 ? marketHouses : marketHouses.map(h => {
    const refit = marketRefit(h, vitality);
    return refit ? { ...h, refit } : h;
  });
  derivedMarketCache.set(s, out);
  return out;
}

/** The traced houses still standing, in the whole basin or in a window of cells. */
export function oldHouses(scene: Scene, slice: Slice, window?: ReadonlySet<number>, allowRefit = true,
  villageGone = villageClearance(scene)): OldHouse[] {
  const s = scene.state, gone = developedCells(s);
  for (const { cell } of [...scene.building, ...scene.structures, ...s.cellWorks]) gone.add(cell);
  const inWindow = (h: OldHouse) => !window || window.has(h.cell);
  const area = new Map<number, number>();
  for (const a of s.areas) for (const c of a.cells) if (tracedCells.has(c)) area.set(c, a.id);
  const cleared = clearedRoofs(slice);
  return [...derivedMarket(s, allowRefit).filter((h, i) => !cleared.has(i) && !gone.has(h.cell) && inWindow(h)),
    ...clearOfRoutes(slice).filter(h => !villageGone.has(h.cell) && inWindow(h))
      .map(h => lifted(h, scene.villages.get(area.get(h.cell) ?? -1) ?? 0, allowRefit))];
}
