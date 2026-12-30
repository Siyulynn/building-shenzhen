import { parseYM, type GameState, type Slice } from '@sz/sim-core';
import { SHENZHEN, type Pair } from '@sz/spatial';
import {
  corners, landmarkContent, landmarkSites, turn, type Catalogue, type CatalogueEntry, type Edge, type History, type LandmarkSite, type Placement, type PlaceKind,
} from './landmark-sites.js';

// The named places in the current city (docs/design/systems/campaign-landmarks.md). Read-only: nothing here reaches
// the sim, costs, picks or saves, and nothing here reads the camera or a mesh.

/** A stretch of a host's wall, from its left end as seen from the street. Metres in the world. */
export interface Frontage { from: Pair; to: Pair; edge: Edge; storeys?: readonly [number, number] }
export interface Place {
  id: string; name: { zh: string; en: string }; kind: PlaceKind; placement: Placement;
  stage: 'works' | 'built';
  /** The playable or closed area its entry square lies in; 0 when it has none. */
  area: number;
  host?: string;
  /** The square Locate goes to. Always one of `cells`. */
  cell: number;
  /** Every square its walls or its bays stand on, in order. A shared edge is not enough. */
  cells: readonly number[];
  centre: Pair; yaw: number;
  /** Its walls on the ground, as corners. A tenant has none of its own. */
  outline: readonly Pair[];
  frontage?: Frontage;
  /** Where a later camera should look: the middle of its front or of its bays. */
  target: Pair;
  /** Only what has already happened by now. */
  history?: History;
  /** What the 3D view draws. A tenant's is only its signs, set on its building. */
  site?: LandmarkSite;
}
export interface Directory { places: readonly Place[]; byId: ReadonlyMap<string, Place>; byCell: ReadonlyMap<number, readonly Place[]> }

type Box = readonly [left: number, back: number, right: number, front: number];
const M = SHENZHEN.cell_m, EPS = 1e-6;
const mid = (a: Pair, b: Pair): Pair => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];

const axesOf = (shape: readonly Pair[]) => [1, 3].map((i): Pair => {
  const dx = shape[i]![0] - shape[0]![0], dz = shape[i]![1] - shape[0]![1], l = Math.hypot(dx, dz) || 1;
  return [dx / l, dz / l];
});
const span = (points: readonly Pair[], [ax, az]: Pair) => {
  const v = points.map(([x, z]) => x * ax + z * az);
  return [Math.min(...v), Math.max(...v)] as const;
};
/** Do two turned rectangles share some ground? Touching along an edge is not enough. */
export const overlap = (a: readonly Pair[], b: readonly Pair[]) => [...axesOf(a), ...axesOf(b)].every(axis => {
  const s = span(a, axis), o = span(b, axis);
  return Math.min(s[1], o[1]) - Math.max(s[0], o[0]) > EPS;
});

/** Squares a turned rectangle covers some ground of. */
export function touched(shape: readonly Pair[], width: number, height: number): number[] {
  const own = ([[1, 0], [0, 1]] as Pair[]).map(a => span(shape, a)), out: number[] = [];
  const range = ([lo, hi]: readonly [number, number], most: number) => [Math.max(0, Math.floor(lo / M + .5)), Math.min(most - 1, Math.floor(hi / M + .5))] as const;
  const [x0, x1] = range(own[0]!, width), [z0, z1] = range(own[1]!, height);
  for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) {
    if (overlap(corners([-M / 2, -M / 2, M / 2, M / 2], 0, [x * M, z * M]), shape)) out.push(z * width + x);
  }
  return out;
}

const boxOf = (w: number, d: number): Box => [-w / 2, -d / 2, w / 2, d / 2];
const edgeLength = (edge: Edge, size: { width: number; depth: number }) => (edge === 'front' || edge === 'back' ? size.width : size.depth);
/** A point `along` a wall from its left end, `deep` metres behind it, in the building's own axes. */
function onEdge(edge: Edge, { width: w, depth: d }: { width: number; depth: number }, along: number, deep = 0): Pair {
  switch (edge) {
    case 'front': return [along - w / 2, d / 2 - deep];
    case 'right': return [w / 2 - deep, d / 2 - along];
    case 'back': return [w / 2 - along, deep - d / 2];
    case 'left': return [deep - w / 2, along - d / 2];
  }
}

const areaAt = (s: GameState, cell: number) => s.areas.find(a => a.cells.includes(cell))?.id ?? 0;
const nearest = (cells: readonly number[], [x, z]: Pair, width: number) => cells.reduce((best, c) => {
  const far = (q: number) => Math.hypot(q % width * M - x, Math.floor(q / width) * M - z);
  return far(c) < far(best) ? c : best;
});
/** History is told only once its month has come, so the register never gives away what is still to happen. */
const known = (s: GameState, e: CatalogueEntry) => (e.history && e.from && s.date >= parseYM(e.from) ? { history: e.history } : {});

/** Pure: the places standing now, from the resolved buildings and the catalogue that names them. */
export function resolvePlaces(s: GameState, sites: readonly LandmarkSite[], content: Catalogue): Directory {
  const { width, height } = s.grid, places: Place[] = [], byId = new Map<string, Place>(), byCell = new Map<number, Place[]>();
  const add = (p: Place) => {
    if (!p.cells.length || byId.has(p.id)) return;
    places.push(p);
    byId.set(p.id, p);
    for (const c of p.cells) byCell.set(c, [...byCell.get(c) ?? [], p]);
  };
  const outlines = new Map(content.standing.map(e => [e.id, e.outline as unknown as Box]));
  const entries = new Map<string, CatalogueEntry>([...content.standing, ...content.earned, ...content.public].map(e => [e.id, e]));
  for (const site of sites) {
    const e = entries.get(site.id);
    if (!e) continue;
    const box = site.size ? boxOf(site.size.width, site.size.depth) : outlines.get(site.id)!;
    const outline = corners(box, site.yaw, site.centre), cells = touched(outline, width, height);
    if (!cells.length) continue;
    const cell = cells.includes(site.cell) ? site.cell : nearest(cells, site.centre, width);
    add({ id: e.id, name: e.name, kind: e.kind, placement: e.placement, stage: site.stage, area: areaAt(s, cell), cell, cells,
      centre: site.centre, yaw: site.yaw, outline, target: mid(outline[2]!, outline[3]!), site, ...known(s, e) });
  }
  for (const e of content.hosted) {
    // A date alone never opens a shop, and a shop never moves next door when its building is missing.
    const host = byId.get(e.host), size = host?.site?.size;
    if (!host || !size || host.stage !== 'built') continue;
    if ((e.from && s.date < parseYM(e.from)) || (e.until && s.date >= parseYM(e.until))) continue;
    const [a, b] = e.bays as [number, number], at = (along: number, deep = 0) => turn(onEdge(e.edge, size, along, deep), host.yaw, host.centre);
    const from = at(a), to = at(b), cells = touched([from, to, at(b, 1), at(a, 1)], width, height), centre = mid(from, to);
    if (!cells.length) continue;
    const cell = nearest(cells, centre, width);
    add({ id: e.id, name: e.name, kind: e.kind, placement: 'hosted', stage: 'built', area: areaAt(s, cell), host: host.id, cell, cells,
      centre, yaw: host.yaw, outline: [], target: centre,
      ...(e.kit ? { site: { id: e.id, name: e.name, kit: e.kit, centre: host.centre, yaw: host.yaw, cell: host.cell, cells: [host.cell], clearsSquares: false, stage: 'built' as const } } : {}),
      frontage: { from, to, edge: e.edge, ...(e.storeys ? { storeys: e.storeys as unknown as readonly [number, number] } : {}) }, ...known(s, e) });
  }
  return { places, byId, byCell };
}

const cache = new WeakMap<GameState, WeakMap<Slice, Directory>>();
/** One list for the panel, the register and both maps, worked out once for a state. */
export function placeDirectory(s: GameState, slice: Slice): Directory {
  let bySlice = cache.get(s);
  if (!bySlice) cache.set(s, bySlice = new WeakMap());
  let found = bySlice.get(slice);
  if (!found) bySlice.set(slice, found = resolvePlaces(s, landmarkSites(s, slice), landmarkContent));
  return found;
}

/** Everything wrong with a catalogue, one line each. Empty when it is sound. */
export function catalogueErrors(c: Catalogue, claims?: ReadonlySet<string>): string[] {
  const out: string[] = [], seen = new Set<string>(), hosts = new Map([...c.standing, ...c.earned, ...c.public].map(e => [e.id, e]));
  const all: CatalogueEntry[] = [...c.standing, ...c.earned, ...c.public, ...c.hosted], hosted = new Map(c.hosted.map(e => [e.id, e]));
  for (const e of all) {
    if (seen.has(e.id)) out.push(`${e.id}: this ID is used twice`);
    seen.add(e.id);
    if (!e.name?.zh?.trim() || !e.name?.en?.trim()) out.push(`${e.id}: needs a Chinese and an English name`);
    if (!e.claims?.length) out.push(`${e.id}: cites no claim`);
    for (const id of claims ? e.claims ?? [] : []) if (!claims!.has(id)) out.push(`${e.id}: claim ${id} is not in the register`);
    if ((e.placement === 'hosted') !== hosted.has(e.id)) out.push(`${e.id}: a place inside a building belongs in "hosted", and nothing else does`);
    const h = e.history, shape = { day: /^\d{4}-\d\d-\d\d$/, month: /^\d{4}-\d\d$/, year: /^\d{4}$/ };
    if (h && !shape[h.precision]?.test(h.date)) out.push(`${e.id}: history date ${h.date} does not fit its precision, ${h.precision}`);
    if (h && !e.claims?.includes(h.claim)) out.push(`${e.id}: the history claim is not one of its claims`);
    if (h && (!e.from || !e.from.startsWith(h.date.slice(0, h.precision === 'year' ? 4 : 7)))) out.push(`${e.id}: "from" and its history date disagree`);
  }
  for (const e of c.standing) {
    const [l, b, r, f] = e.outline ?? [];
    if (!(l! < r! && b! < f!)) out.push(`${e.id}: its outline is empty`);
    if (e.size && (e.size[0] !== r! - l! || e.size[1] !== f! - b!)) out.push(`${e.id}: its size and its outline disagree`);
  }
  for (const e of c.hosted) {
    for (let at: string | undefined = e.host, path = [e.id]; at && hosted.has(at); at = hosted.get(at)!.host) {
      if (path.includes(at)) { out.push(`${e.id}: its hosts go round in a circle (${[...path, at].join(' > ')})`); break; }
      path = [...path, at];
    }
    const host = hosts.get(e.host), [a, b] = e.bays ?? [];
    if (!host?.size) { out.push(`${e.id}: host ${e.host} is not a building in the catalogue with a size`); continue; }
    const long = edgeLength(e.edge, { width: host.size[0]!, depth: host.size[1]! });
    if (!(a! >= 0 && b! > a! && b! <= long)) out.push(`${e.id}: bays ${a} to ${b} m do not fit the ${e.edge} of ${e.host}, ${long} m long`);
    if (e.storeys && !(Number.isInteger(e.storeys[0]) && Number.isInteger(e.storeys[1]) && e.storeys[0]! >= 1 && e.storeys[1]! >= e.storeys[0]!)) {
      out.push(`${e.id}: storeys ${e.storeys.join(' to ')} are not a range`);
    }
  }
  c.hosted.forEach((e, i) => c.hosted.slice(i + 1).forEach(o => {
    if (o.host !== e.host || o.edge !== e.edge) return;
    const bays = Math.min(e.bays[1]!, o.bays[1]!) - Math.max(e.bays[0]!, o.bays[0]!) > EPS;
    // An unknown storey could be any of them, so it may not share bays.
    const floors = !e.storeys || !o.storeys || Math.min(e.storeys[1]!, o.storeys[1]!) >= Math.max(e.storeys[0]!, o.storeys[0]!);
    const times = (!e.until || !o.from || e.until > o.from) && (!o.until || !e.from || o.until > e.from);
    if (bays && floors && times) out.push(`${e.id} and ${o.id}: both claim the same bays and storeys of ${e.host}`);
  }));
  return out;
}
