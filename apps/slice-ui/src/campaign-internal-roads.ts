import { cellsOfRuns, type Zone } from '@sz/sim-core';
import type { Pair } from '@sz/spatial';
import { surface, type Height } from './campaign-relief.js';
import { corners } from './landmark-sites.js';
import type { LivePlot } from './live-city.js';
import type { Scene } from './map.js';
import { touched } from './places.js';

/** Part 3 has already accepted this north–south spine and any outward drive. */
export interface LoadingLane { cell: number; shared: Pair[]; drive?: Pair[] }
export interface InternalLink {
  readonly id: string;
  readonly kind: 'loading';
  readonly cells: readonly [number, number];
  readonly path: readonly [Pair, Pair];
  readonly width: 5;
  readonly paving: Pair[][];
}

// Fail closed if a later shed layout turns, widens or tapers the lane.
function straight(p: Pair[]) {
  const [a, b, c, d] = p;
  return p.length === 4 && a && b && c && d && b[0] - a[0] === 5 && c[0] === b[0] && d[0] === a[0]
    && a[1] === b[1] && c[1] === d[1] && c[1] > a[1];
}

function gentle(x: number, start: number, end: number, height: Height) {
  for (const u of [x - 2.5, x, x + 2.5]) {
    for (let z = start; z < end; z += 5) {
      const next = Math.min(z + 5, end);
      if (!(Math.abs(height(u, next) - height(u, z)) <= .1 * (next - z))) return false;
    }
  }
  return true;
}

/** One possible opposite end per mouth. Looking south only visits each boundary once.
 * Enclosed pairs may share a lane, but no link confers a public exit. */
export function loadingLinks(scene: Scene, lanes: ReadonlyMap<number, LoadingLane>, clear: (shape: Pair[]) => boolean,
  plots: readonly LivePlot[], height: Height = surface): InternalLink[] {
  if (lanes.size < 2) return [];
  const { state } = scene, { grid } = state;
  const owners = new Map<number, Zone | null>(), served = new Set(cellsOfRuns(state.servicedLand, grid));
  for (const zone of state.zones) for (const cell of cellsOfRuns(zone.runs, grid)) {
    if (lanes.has(cell)) owners.set(cell, owners.has(cell) ? null : zone);
  }
  const busy = new Set(scene.building.map(b => b.cell)), sheds = new Set<number>();
  for (const w of state.cellWorks) if (w.stage !== 'serviced') busy.add(w.cell);
  for (const f of state.floor ?? []) if (f.building && f.m2 > 0) busy.add(f.cell);
  for (const p of plots) {
    if (p.stage === 'yard' || p.stage === 'frame') busy.add(p.cell);
    else if (p.sheds && p.builtUse === 'industrial') sheds.add(p.cell);
  }
  const links: InternalLink[] = [];
  for (const a of [...lanes.keys()].sort((i, j) => i - j)) {
    const b = a + grid.width;
    if (a < 0 || b >= grid.width * grid.height) continue;
    const north = lanes.get(a)!, south = lanes.get(b);
    if (!south || (north.drive && south.drive)) continue;
    const zone = owners.get(a);
    if (!zone || zone !== owners.get(b) || zone.protected || ['reserve', 'civic', 'park'].includes(zone.use)) continue;
    if ([a, b].some(c => !served.has(c) || !sheds.has(c) || busy.has(c) || zone.services?.plots.includes(c))) continue;
    if (!straight(north.shared) || !straight(south.shared)) continue;
    const [right, start] = north.shared[2]!, [edge, end] = south.shared[1]!, x = right - 2.5;
    if (right !== edge || end <= start || end - start > 100) continue;
    const strip = corners([right - 5, start, right, end], 0, [0, 0]);
    const cells = touched(strip, grid.width, grid.height);
    if (cells.length !== 2 || cells[0] !== a || cells[1] !== b || !clear(strip) || !gentle(x, start, end, height)) continue;
    links.push({ id: `loading:${a}:south-${b}:north`, kind: 'loading', cells: [a, b],
      path: [[x, start], [x, end]], width: 5, paving: [strip] });
  }
  return links;
}
