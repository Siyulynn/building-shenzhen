import { PILOT, type PilotEdge, type PilotView } from '@sz/sim-core';
import { cellIndex, SHENZHEN, type Pair } from '@sz/spatial';

export interface FabricPlot {
  id: string;
  centre: Pair;
  yaw: number;
  width: number;
  depth: number;
  height: number;
  roof: 'gable' | 'terrace' | 'monitor' | 'lean';
  palette: number;
  stage: 'yard' | 'frame' | 'settled' | 'extended';
}

// Illustration control points in metres from the gateway. Short returns enclose
// shared courts; outlying runs have broader sheds and much more broken frontage.
const lanes: [string, ...Pair[]][] = [
  ['west', [-279, -335], [-194, -315], [-130, -317], [-61, -296]],
  ['court', [-201, -317], [-210, -249], [-143, -240], [-130, -306]],
  ['steps', [-169, -238], [-145, -184], [-71, -172]],
  ['bend', [-108, -448], [-91, -393], [-115, -322]],
  ['orchard', [-295, -108], [-243, -128], [-182, -113], [-161, -42]],
  ['east', [76, -239], [134, -222], [205, -229], [264, -256]],
  ['close', [127, -220], [117, -159], [183, -138], [202, -223]],
  ['fork', [121, -161], [86, -105], [79, -39], [126, 7]],
  ['mill', [87, -452], [156, -473], [202, -430], [217, -360]],
  ['spur', [209, -375], [132, -359], [99, -316]],
  ['bank', [-296, 82], [-212, 57], [-131, 79], [-56, 62]],
  ['south', [41, 122], [122, 87], [214, 98], [252, 163]],
  ['ridge', [-229, -594], [-164, -557], [-56, -577], [16, -555]],
  ['yards', [316, -478], [353, -380], [337, -289]],
  ['outer', [291, -64], [363, -91], [405, -48]],
];

// Local, keyed variation: neither skipping a site nor revealing a new layer
// advances a shared random sequence.
function hash(key: string): number {
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 16777619);
  return h;
}

// Normalised site plan common to both scales. Leave the side court clear for an annex.
export function fabricLayout(id: string) {
  const key = hash(id), side = key & 1 ? 1 : -1;
  return { key, side, x: -side * 0.095, z: -0.105, w: 0.65, d: 0.61,
    court: side * 0.34, annex: key & 128 ? 0.47 : 0.34 };
}

function sample(key: string): number {
  let h = hash(key);
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

type Box = Pick<FabricPlot, 'centre' | 'width' | 'depth' | 'yaw'>;

function corridor(a: Pair, b: Pair, radius: number): Box {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  return {
    centre: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
    width: Math.hypot(dx, dy) + 2 * radius, depth: 2 * radius, yaw: Math.atan2(dy, dx),
  };
}

// Separating axes of both rectangles, including a metre of breathing room.
// Square corridor caps conservatively cover the rounded ends of the reservation.
function overlaps(a: Box, b: Box): boolean {
  const dx = b.centre[0] - a.centre[0], dy = b.centre[1] - a.centre[1];
  const reach = (a.width + a.depth + b.width + b.depth) / 2 + 1;
  if (Math.abs(dx) > reach || Math.abs(dy) > reach) return false;
  const c = Math.abs(Math.cos(a.yaw - b.yaw)), s = Math.abs(Math.sin(a.yaw - b.yaw));
  function onAxes(p: Box, q: Box) {
    const u = Math.cos(p.yaw), v = Math.sin(p.yaw);
    return 2 * Math.abs(dx * u + dy * v) < p.width + c * q.width + s * q.depth + 2
      && 2 * Math.abs(dy * u - dx * v) < p.depth + s * q.width + c * q.depth + 2;
  }
  return onAxes(a, b) && onAxes(b, a);
}

function onLand(plot: FabricPlot, allowed: Set<number>): boolean {
  // Check every cell touched by the enclosing AABB, including across a cell corner.
  const c = Math.abs(Math.cos(plot.yaw)), s = Math.abs(Math.sin(plot.yaw));
  const w = (c * plot.width + s * plot.depth) / 2, d = (s * plot.width + c * plot.depth) / 2;
  const [x, y] = plot.centre;
  const cell = (m: number) => Math.floor(m / SHENZHEN.cell_m + 0.5);
  for (let j = cell(y - d); j <= cell(y + d); j++) {
    for (let i = cell(x - w); i <= cell(x + w); i++) {
      if (!allowed.has(cellIndex(i, j, SHENZHEN))) return false;
    }
  }
  return true;
}

// Walk each side independently. In plan the normal (-sin, cos) points along
// local +depth, so the positive bank turns back to face its access.
function* frontage(key: string, a: Pair, b: Pair, spans?: PilotEdge[]): Generator<FabricPlot> {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const angle = Math.atan2(dy, dx), c = Math.cos(angle), s = Math.sin(angle);
  const start = spans?.[0]?.span[0] ?? 0, end = start + Math.hypot(dx, dy);
  const sparse = !spans && sample(key) < 0.28;
  for (const side of [-1, 1]) {
    let cursor = 2 + Math.floor(sample(`${key}:${side}`) * 7);
    while (cursor < end) {
      const seed = `${key}:${cursor}:${side}`;
      const shed = sample(seed + 'shed') < (sparse ? 0.46 : 0.16);
      const width = (shed ? 20 : 8) + Math.floor(11 * sample(seed + 'width'));
      const along = cursor + width / 2;
      cursor += width + 2 + Math.floor(5 * sample(seed + 'gap'));
      if (along + width / 2 > end || sample(seed + 'open') < (sparse ? 0.29 : 0.1)) continue;
      if (spans && !spans.some(e => e.built && along >= e.span[0] && along < e.span[1])) continue;

      const id = `${key}:${along}:${side}`;
      const depth = (shed ? 15 : 10) + Math.floor(sample(id + 'depth') * (shed ? 16 : 10));
      const setback = spans ? PILOT.roadWidth / 2 + 4 : 2.5;
      const across = side * (depth / 2 + setback + sample(id + 'court') ** 3 * (spans ? 6 : 12));
      const kind = sample(id + 'roof'), storeys = sample(id + 'height');
      yield {
        id, width, depth,
        centre: [a[0] + c * (along - start) - s * across, a[1] + s * (along - start) + c * across],
        yaw: angle + (side > 0 ? Math.PI : 0) + (spans ? 0 : (sample(id + 'turn') - 0.5) * 0.16),
        roof: shed ? 'monitor' : kind < 0.54 ? 'gable' : kind < 0.87 ? 'terrace' : 'lean',
        height: shed ? 5 + Math.floor(storeys * 5) : 3 + 3 * Math.floor(4 * storeys ** 2),
        palette: Math.floor(6 * sample(id + 'paint')),
        stage: spans ? 'yard' : sample(id + 'annex') < 0.32 ? 'extended' : 'settled',
      };
    }
  }
}

function streetStage(plot: FabricPlot, view: PilotView): FabricPlot['stage'] {
  let work = 0;
  for (const station of view.stations) {
    const distance = Math.hypot(station.anchor[0] - plot.centre[0], station.anchor[1] - plot.centre[1]);
    if (distance >= 210) continue;
    const order = view.queue.find(o => o.id === station.orderId);
    const progress = station.built ? 1 : order ? order.unitsDone / order.unitsTotal : 0;
    work = Math.max(work, progress * (1 - (distance / 210) ** 2));
  }
  const phase = sample(plot.id + 'phase');
  if (phase < 0.24) return work > 0.24 + phase * 2 ? 'extended' : 'settled';
  const start = (phase - 0.24) * 0.56;
  if (work < start) return 'yard';
  if (work < start + 0.25) return 'frame';
  return work < start + 0.62 ? 'settled' : 'extended';
}

export function derivePilotFabric(view: PilotView): FabricPlot[] {
  const { gateway, load, roadEnd, stationAnchor, allowedCells } = view.scenario;
  const allowed = new Set(allowedCells);
  const markers = [gateway, load, roadEnd].map(p => corridor(p, p, 18));
  const clearing = [corridor(gateway, roadEnd, 37), corridor(stationAnchor, stationAnchor, 43)];
  const existing: FabricPlot[] = [];
  const world = ([x, y]: Pair): Pair => [gateway[0] + x, gateway[1] + y];
  for (const [name, ...points] of lanes) {
    for (let i = 1; i < points.length; i++) {
      for (const plot of frontage(`existing:${name}:${i}`, world(points[i - 1]!), world(points[i]!))) {
        if (onLand(plot, allowed) && !markers.some(m => overlaps(plot, m))
          && !clearing.some(m => overlaps(plot, m)) && !existing.some(p => overlaps(plot, p))) {
          existing.push(plot);
        }
      }
    }
  }

  const reserved = view.edges.map(e => corridor(e.a, e.b, PILOT.roadWidth / 2 + 2));
  for (const station of view.stations) {
    const xs = station.outline.map(p => p[0]), ys = station.outline.map(p => p[1]);
    reserved.push({
      centre: station.anchor, yaw: 0,
      width: Math.max(...xs) - Math.min(...xs) + 6, depth: Math.max(...ys) - Math.min(...ys) + 6,
    }, corridor(...station.connector, 8));
  }

  // Rejoin collinear children for the layout only. A cut never resets the
  // spacing, direction or identity; its children decide which sites are live.
  const roots = new Map<number, PilotEdge[]>();
  for (const edge of [...view.edges].sort((a, b) => a.rootId - b.rootId || a.span[0] - b.span[0])) {
    const spans = roots.get(edge.rootId);
    if (spans) spans.push(edge);
    else roots.set(edge.rootId, [edge]);
  }
  const result = [...existing], earlier: FabricPlot[] = [];
  for (const [root, spans] of roots) {
    const first = spans[0]!, last = spans[spans.length - 1]!;
    for (const plot of frontage(`road:${root}`, first.a, last.b, spans)) {
      if (!onLand(plot, allowed) || markers.some(m => overlaps(plot, m))
        || existing.some(p => overlaps(plot, p))) continue;
      // Even a losing candidate retains its priority over later neighbours.
      // This prevents a local conflict from propagating down a chain of sites.
      if (!earlier.some(p => overlaps(plot, p))) {
        plot.stage = streetStage(plot, view);
        result.push(plot);
      }
      earlier.push(plot);
    }
  }
  // Mask last: clearing a plot for construction cannot promote a substitute.
  return result.filter(plot => !reserved.some(box => overlaps(plot, box)));
}
