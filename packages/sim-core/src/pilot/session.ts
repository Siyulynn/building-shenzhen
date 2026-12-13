/** Construction-only fixture. The ordinary game never receives these pathless orders. */
import { cellIndex, pickWorld, type Pair } from '@sz/spatial';
import type { Slice } from '../content.js';
import { moneyForProjects, post } from '../fiscal.js';
import { isFormable, landCoverAt } from '../landcover.js';
import { allocateUtility } from '../network.js';
import type { WorksContent } from '../orders.js';
import type { SaveContent } from '../save.js';
import { cloneState, createInitialState, type GameState } from '../state.js';
import { allocatePool } from '../systems/projects.js';
import { liveOrder, spatialViews, type WorksOrder } from '../works.js';
import { cellsOfRuns, runsOfCells } from '../zones.js';
import {
  PILOT, type PilotCommand, type PilotInput, type PilotOrder, type PilotPreview, type PilotProposal,
  type PilotResult, type PilotScenario, type PilotView,
} from './contract.js';
import { validateGeometry } from './geometry.js';
import { addRoad, progressRoad, reachableWork, refreshGraph, removeUnbuilt, rooted, type PilotGraph } from './graph.js';

export interface PilotSession {
  state: GameState;
  graph: PilotGraph;
  scenario: PilotScenario;
  content: WorksContent;
  hashes: SaveContent;
  inputs: readonly PilotInput[];
  revision: number;
}

export function createPilot(slice: Slice): PilotSession {
  const { fiscal, works } = slice.params, { landcover } = slice.tick;
  if (!works || !landcover) throw new Error('The pilot needs municipal works and land cover');
  const params = { ...slice.params, fiscal: { ...fiscal,
    start_balances: { ...fiscal.start_balances, general: PILOT.openingGeneral } } };
  const state = createInitialState({ ...slice.init, params });
  const network = slice.startNetwork;
  const gateway = cellIndex(...PILOT.gatewayCell, state.grid), load = cellIndex(...PILOT.loadCell, state.grid);
  const roads = new Set(network.routes.filter(r => r.kind === 'road').flatMap(r => r.cells));
  const area = state.areas.find(a => a.access === 'playable' && a.cells.includes(load));
  if (!roads.has(gateway) || !area) throw new Error('Missing pilot gateway or load area');
  state.zones.push({ id: state.nextZoneId++, use: 'industrial', name: { kind: 'generic' }, area: area.id,
    runs: runsOfCells([load], state.grid.width), cellCount: 1, created: state.date, servicedShare: 1 });
  state.servicedLand = runsOfCells([load], state.grid.width);

  const allowedCells: number[] = [];
  const { minX, maxX, minY, maxY } = PILOT.bounds;
  for (let y = minY; y <= maxY; y++) for (let x = minX; x <= maxX; x++) {
    const c = cellIndex(x, y, state.grid);
    if (c === load || (roads.has(c) && c !== gateway)) continue;
    if (isFormable(landcover, c) && landCoverAt(landcover, c) !== 'pond') allowedCells.push(c);
  }
  const graph: PilotGraph = {
    nodes: [{ id: 1, gateway: true, point: PILOT.gateway }], edges: [], stations: [],
    nextNode: 2, nextEdge: 1, nextStation: 1, gatewayOnline: true,
  };
  const { demandKw, roadEnd, stationAnchor, stationRotation } = PILOT;
  return { state, graph, content: { params, network, works }, revision: 0,
    hashes: { ...slice.content }, inputs: [],
    scenario: { allowedCells, gateway: PILOT.gateway, load: PILOT.load, demandKw, roadEnd, stationAnchor, stationRotation } };
}

const copyPoint = ([x, y]: Pair): Pair => [x, y];
function copyGraph(g: PilotGraph): PilotGraph {
  return { ...g,
    nodes: g.nodes.map(n => ({ ...n, point: copyPoint(n.point) })),
    edges: g.edges.map(e => ({ ...e, a: copyPoint(e.a), b: copyPoint(e.b), span: copyPoint(e.span) })),
    stations: g.stations.map(s => ({ ...s, anchor: copyPoint(s.anchor), entrance: copyPoint(s.entrance),
      outline: s.outline.map(copyPoint), connector: [copyPoint(s.connector[0]), copyPoint(s.connector[1])] })),
  };
}

// A preview is structurally a proposal. Journal only the requested fields.
function copyInput(input: PilotInput): PilotInput {
  const { kind } = input;
  if (kind === 'advance') return { kind, months: input.months };
  if (kind === 'control') {
    const c = input.command;
    return { kind, command: c.kind === 'gateway'
      ? { kind: c.kind, online: c.online } : { kind: c.kind, orderId: c.orderId } };
  }
  const p = input.proposal;
  return { kind, proposal: p.kind === 'road'
    ? { kind: p.kind, points: p.points.map(copyPoint), ...(p.junctions ? { junctions: [...p.junctions] } : {}) }
    : { kind: p.kind, anchor: copyPoint(p.anchor), rotation: p.rotation, edgeId: p.edgeId } };
}

function fork(s: PilotSession, input: PilotInput): PilotSession {
  return { ...s, graph: copyGraph(s.graph), state: cloneState(s.state), revision: s.revision + 1,
    hashes: { ...s.hashes }, inputs: [...s.inputs.map(copyInput), copyInput(input)] };
}

export function inspectPilot({ state, graph, content, scenario, revision }: PilotSession): PilotView {
  const { nodes, edges, stations, gatewayOnline } = copyGraph(graph);
  const queue = state.worksOrders.map((o): PilotOrder => {
    const station = stations.find(s => s.orderId === o.id);
    return { ...o, kind: o.kind === 'road' ? 'road' : 'structure',
      ...(station ? { dependency: station.dependency } : {}) };
  });
  let nameplateKw = 0, connectedKw = 0;
  for (const s of stations) if (s.built) {
    nameplateKw += s.capacityKw;
    if (s.connected) connectedKw += s.capacityKw;
  }
  const { roads, frontage } = spatialViews(state, content.network);
  const gateway = cellIndex(...PILOT.gatewayCell, state.grid), load = cellIndex(...PILOT.loadCell, state.grid);
  const demand = cellsOfRuns(state.servicedLand, state.grid).includes(load) ? scenario.demandKw : 0;
  const supply = allocateUtility(roads, frontage, new Map([[gateway, connectedKw]]), new Map([[load, demand]]));
  const { general, forex } = state.fiscal.balances;
  return { revision, month: state.date - state.scenario.start, gatewayOnline, general, forexUsd: forex,
    scenario: { ...scenario, allowedCells: [...scenario.allowedCells], gateway: copyPoint(scenario.gateway),
      load: copyPoint(scenario.load), roadEnd: copyPoint(scenario.roadEnd), stationAnchor: copyPoint(scenario.stationAnchor) },
    nodes, edges, stations, queue, power: { nameplateKw, connectedKw, deliveredKw: supply.get(load) ?? 0 } };
}

export function previewPilot(session: PilotSession, proposal: PilotProposal): PilotPreview {
  const { state, content, revision, graph, scenario } = session;
  const { geometry, code } = validateGeometry({ ...graph, scenario }, proposal);
  // The existing graph is rooted even during outages. A validated split also joins that graph.
  const isolated = geometry.kind === 'road' && !geometry.junctions?.length
    && !geometry.points.some(([x, y]) => graph.nodes.some(n => n.point[0] === x && n.point[1] === y));
  const w = content.works, station = w.structures.power_station;
  const metres = geometry.kind === 'road' ? Math.ceil(geometry.length) : 0;
  const street = w.roads?.classes.street ?? w.road;
  const units = geometry.kind === 'road' ? Math.ceil(metres * street.units_per_cell / 100) : station.units;
  const cost = geometry.kind === 'road' ? Math.ceil(metres * w.road.yuan_per_cell / 100) : station.yuan;
  const forexUsd = geometry.kind === 'road' ? 0 : station.forex_usd ?? 0;
  const crewPerMonth = Math.min(w.crew_per_front, geometry.kind === 'road' ? units : Math.ceil(units / station.build_months));
  const months = Math.ceil(units / Math.max(1, crewPerMonth));
  const refusal = code ?? (isolated ? 'no_access' : forexUsd > state.fiscal.balances.forex ? 'forex'
    : cost > moneyForProjects(state, content.params) ? 'finance' : undefined);
  // Snapping can return an existing node's point; do not expose it to the caller.
  const shape = geometry.kind === 'road' ? { ...geometry, points: geometry.points.map(copyPoint) } : geometry;
  const preview = { ...shape, revision, units, cost, forexUsd, crewPerMonth, months };
  return refusal ? { ...preview, ok: false, code: refusal } : { ...preview, ok: true };
}

function usable({ graph, content }: PilotSession, o: WorksOrder): number {
  if (!graph.gatewayOnline) return 0;
  if (o.kind === 'road') return reachableWork(graph, o.id);
  const station = graph.stations.find(s => s.orderId === o.id)!;
  if (!graph.edges.some(e => e.id === station.edgeId && e.connected)) return 0;
  return Math.min(o.unitsTotal - o.unitsDone, Math.ceil(o.unitsTotal / content.works.structures.power_station.build_months));
}

/** Controls take effect immediately, including while the clock is stopped. */
function refresh(session: PilotSession): void {
  refreshGraph(session.graph);
  for (const o of session.state.worksOrders) if (liveOrder(o)) {
    if (o.paused) o.waiting = 'paused';
    else if (!usable(session, o)) o.waiting = 'access';
    else if (o.waiting === 'paused' || o.waiting === 'access') delete o.waiting;
  }
}

export function commitPilot(session: PilotSession, proposal: PilotProposal, revision: number): PilotResult<PilotSession> {
  if (revision !== session.revision) return { ok: false, session, code: 'stale' };
  const p = previewPilot(session, proposal);
  if (!p.ok) return { ok: false, session, code: p.code };
  const next = fork(session, { kind: 'commit', proposal }), { state, graph, content } = next;
  const id = state.nextOrderId++;
  const order: WorksOrder = { id, kind: p.kind === 'road' ? 'road' : 'structure', committed: state.date,
    priority: 'normal', paused: false, stage: 'queued', unitsTotal: p.units, unitsDone: 0, budget: p.cost, spent: 0 };
  if (p.kind === 'road') addRoad(graph, p, order);
  else {
    const { kind, anchor, rotation, edgeId, outline, entrance, connector, along, dependency } = p;
    if (!connector || along === undefined || dependency === undefined) return { ok: false, session, code: 'entrance_miss' };
    graph.stations.push({ id: graph.nextStation++, orderId: id, kind, anchor, rotation, edgeId, outline, entrance,
      connector, along, dependency, built: false, connected: false, capacityKw: content.works.structures.power_station.capacity });
  }
  if (p.forexUsd) post(state, 'import', 'forex', -p.forexUsd, `works.${id}`);
  state.worksOrders.push(order);
  refresh(next);
  return { ok: true, session: next, orderId: id };
}

export function controlPilot(session: PilotSession, command: PilotCommand): PilotResult<PilotSession> {
  const next = fork(session, { kind: 'control', command }), { state, graph } = next;
  if (command.kind === 'gateway') graph.gatewayOnline = command.online;
  else {
    const o = state.worksOrders.find(x => x.id === command.orderId);
    if (!o) return { ok: false, session, code: 'unknown_order' };
    if (!liveOrder(o)) return { ok: false, session, code: 'not_live' };
    if (command.kind === 'cancel') {
      removeUnbuilt(graph, o.id);
      if (!rooted(graph) || graph.stations.some(s => !graph.edges.some(e => e.id === s.edgeId))) {
        return { ok: false, session, code: 'has_dependents' };
      }
      if (o.kind === 'structure' && !o.unitsDone) {
        const ref = `works.${o.id}`;
        const refund = state.fiscal.ledger.reduce((n, l) => l.ref === ref && l.account === 'forex' ? n - l.amount : n, 0);
        if (refund > 0) post(state, 'import', 'forex', refund, `cancel:${ref}`);
      }
      // Only live orders reserve funds. Preserve the original quote and sunk work for inspection.
      o.stage = 'cancelled';
      delete o.waiting;
    } else o.paused = command.kind === 'pause';
  }
  refresh(next);
  return { ok: true, session: next };
}

export function advancePilot(session: PilotSession, months = 1): PilotSession {
  if (!Number.isSafeInteger(months) || months < 0) throw new RangeError('Expected whole non-negative months');
  if (!months) return session;
  const next = fork(session, { kind: 'advance', months }), { state, graph, content } = next;
  next.revision = session.revision + months;
  for (let i = 0; i < months; i++) {
    const access = new Map(state.worksOrders.filter(liveOrder).map(o => [o.id, usable(next, o)]));
    allocatePool({ state, events: [] }, content.params, { ...content, vector: {
      area(o) {
        const point = o.kind === 'road' ? graph.edges.find(e => e.orderId === o.id && !e.built)?.a
          : graph.stations.find(s => s.orderId === o.id)?.anchor;
        const cell = point && pickWorld(point, state.grid, 100);
        return cell ? state.areas.find(a => a.access === 'playable' && a.cells.includes(cell.index))?.id : undefined;
      },
      usable: o => access.get(o.id) ?? 0,
      progress(o, units, pay) {
        if (o.kind === 'road') progressRoad(graph, o.id, units, pay);
        else if (o.unitsDone === o.unitsTotal) graph.stations.find(s => s.orderId === o.id)!.built = true;
      },
    } });
    refreshGraph(graph);
    state.date++;
  }
  return next;
}
