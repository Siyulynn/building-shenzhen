import type { Pair } from '@sz/spatial';
import type { WorksOrder } from '../works.js';
import type { PilotEdge, PilotNode, PilotRoadProposal, PilotStation } from './contract.js';

export interface PilotGraph {
  nodes: PilotNode[];
  edges: PilotEdge[];
  stations: PilotStation[];
  nextNode: number;
  nextEdge: number;
  nextStation: number;
  gatewayOnline: boolean;
}

const distance = (a: Pair, b: Pair) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const remaining = (e: PilotEdge) => e.unitsTotal - e.unitsDone;

/** Inputs in ascending edge ID order. Cap sunk shares at their corresponding total shares. */
function shares(total: number, weights: number[], caps?: number[]): number[] {
  const sum = weights.reduce((a, b) => a + b, 0);
  if (!sum) {
    if (total) throw new Error('pilot allocation without work');
    return weights.map(() => 0);
  }
  const parts = weights.map(w => Math.floor(total * w / sum));
  let rest = total - parts.reduce((a, b) => a + b, 0);
  for (let i = 0; rest > 0; i = (i + 1) % parts.length) {
    if (weights[i]! > 0 && (!caps || parts[i]! < caps[i]!)) {
      parts[i]!++;
      rest--;
    }
  }
  return parts;
}

function inside(e: PilotEdge, [x, y]: Pair): boolean {
  const dx = e.b[0] - e.a[0], dy = e.b[1] - e.a[1];
  const u = x - e.a[0], v = y - e.a[1];
  const dot = u * dx + v * dy;
  return u * dy === v * dx && dot > 0 && dot < dx * dx + dy * dy;
}

function split(g: PilotGraph, e: PilotEdge, cuts: PilotNode[]): PilotEdge[] {
  cuts.sort((p, q) => distance(e.a, p.point) - distance(e.a, q.point));
  const points = [e.a, ...cuts.map(n => n.point), e.b];
  const ids = [e.from, ...cuts.map(n => n.id), e.to];
  const offsets = points.map(p => distance(e.a, p));
  // Collinear integer deltas give exact proportional weights even for a diagonal.
  const axis = e.a[0] === e.b[0] ? 1 : 0;
  const weights = points.slice(1).map((p, i) => Math.abs(p[axis] - points[i]![axis]));
  const units = shares(e.unitsTotal, weights), budgets = shares(e.budget, weights);
  const done = shares(e.unitsDone, weights, units), spent = shares(e.spent, weights, budgets);
  const children = weights.map((_, i): PilotEdge => ({
    ...e, id: g.nextEdge++, parentId: e.id,
    from: ids[i]!, to: ids[i + 1]!, a: points[i]!, b: points[i + 1]!,
    span: [e.span[0] + offsets[i]!, i === cuts.length ? e.span[1] : e.span[0] + offsets[i + 1]!],
    unitsTotal: units[i]!, unitsDone: done[i]!, budget: budgets[i]!, spent: spent[i]!,
  }));
  for (const station of g.stations) {
    if (station.edgeId !== e.id) continue;
    // An attachment exactly at a cut goes to the lower ID.
    const i = cuts.filter((_, j) => offsets[j + 1]! < station.along).length;
    station.edgeId = children[i]!.id;
    station.along -= offsets[i]!;
  }
  return children;
}

/** Commit an already validated, snapped proposal to the session's graph copy. */
export function addRoad(g: PilotGraph, road: PilotRoadProposal, order: WorksOrder): void {
  const nodes = road.points.map(point => {
    const found = g.nodes.find(n => n.point[0] === point[0] && n.point[1] === point[1]);
    if (found) return found;
    const node = { id: g.nextNode++, point, gateway: false };
    g.nodes.push(node);
    return node;
  });
  const junctions = nodes.filter((_, i) => road.junctions?.includes(i));
  g.edges = g.edges.flatMap(e => {
    const cuts = junctions.filter(n => inside(e, n.point));
    return cuts.length ? split(g, e, cuts) : [e];
  });
  const lengths = nodes.slice(1).map((n, i) => distance(nodes[i]!.point, n.point));
  const units = shares(order.unitsTotal, lengths), budgets = shares(order.budget, lengths);
  lengths.forEach((length, i) => {
    const a = nodes[i]!, b = nodes[i + 1]!, id = g.nextEdge++;
    g.edges.push({
      id, from: a.id, to: b.id, a: a.point, b: b.point, orderId: order.id,
      rootId: id, span: [0, length], built: false, connected: false,
      unitsTotal: units[i]!, unitsDone: 0, budget: budgets[i]!, spent: 0,
    });
  });
  g.edges.sort((a, b) => a.id - b.id);
  refreshGraph(g);
}

function reachable(g: PilotGraph, include: (e: PilotEdge) => boolean): Set<number> {
  const seen = new Set(g.nodes.filter(n => n.gateway).map(n => n.id));
  const exits = new Map(g.nodes.map(n => [n.id, [] as number[]]));
  for (const e of g.edges) {
    if (!include(e)) continue;
    exits.get(e.from)!.push(e.to);
    exits.get(e.to)!.push(e.from);
  }
  for (const id of seen) for (const next of exits.get(id)!) seen.add(next);
  return seen;
}

export function refreshGraph(g: PilotGraph): void {
  const seen = reachable(g, e => e.built);
  const online = new Set<number>();
  for (const e of g.edges) {
    e.connected = g.gatewayOnline && e.built && seen.has(e.from);
    if (e.connected) online.add(e.id);
  }
  for (const s of g.stations) s.connected = s.built && online.has(s.edgeId);
}

export function rooted(g: PilotGraph): boolean {
  const seen = reachable(g, () => true);
  return g.edges.every(e => seen.has(e.from));
}

export function removeUnbuilt(g: PilotGraph, orderId: number): void {
  g.edges = g.edges.filter(e => e.orderId !== orderId || e.built);
  g.stations = g.stations.filter(s => s.orderId !== orderId || s.built);
  const used = new Set(g.edges.flatMap(e => [e.from, e.to]));
  g.nodes = g.nodes.filter(n => n.gateway || used.has(n.id));
  refreshGraph(g);
}

export function reachableWork(g: PilotGraph, orderId: number): number {
  if (!g.gatewayOnline) return 0;
  const seen = reachable(g, e => e.built || e.orderId === orderId);
  return g.edges.reduce((sum, e) =>
    e.orderId === orderId && seen.has(e.from) ? sum + remaining(e) : sum, 0);
}

/** Work in ID order among accessible fronts. A split can leave a fully credited piece
 * behind another piece; open it only when construction actually reaches it. */
export function progressRoad(g: PilotGraph, orderId: number, units: number, pay: number): void {
  if (!g.gatewayOnline || units > reachableWork(g, orderId)) return;
  const edges = g.edges.filter(e => e.orderId === orderId);
  const taken = edges.map(() => 0);
  let seen = reachable(g, e => e.built);
  for (;;) {
    const i = edges.findIndex(e => !e.built && (units > 0 || remaining(e) === 0)
      && (seen.has(e.from) || seen.has(e.to)));
    if (i < 0) break;
    const e = edges[i]!;
    const take = Math.min(units, remaining(e));
    taken[i] = take;
    units -= take;
    e.unitsDone += take;
    if (remaining(e) === 0) {
      e.built = true;
      seen = reachable(g, edge => edge.built);
    }
  }
  // The queue rounds one cumulative bill. Redistribute only the unpaid commitment
  // so a short piece's rounded work can never overdraw its length-based estimate.
  if (pay > 0) {
    const charges = shares(pay, taken);
    edges.forEach((e, i) => { e.spent += charges[i]!; });
  }
  const unpaid = edges.reduce((sum, e) => sum + e.budget - e.spent, 0);
  const balances = shares(unpaid, edges.map(remaining));
  edges.forEach((e, i) => { e.budget = e.spent + balances[i]!; });
  refreshGraph(g);
}
