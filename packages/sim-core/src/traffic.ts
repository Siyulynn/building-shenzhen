/**
 * Who travels where, how, and how full that leaves the roads (traffic-and-logistics.md §8, step 1). It runs at the tail
 * of tick step 9, reads the finished month and writes only `state.traffic`. With `params.traffic.felt` (step 2) next
 * month's jobs, services, moods and deliveries read it; without, only next month's own estimate does. No RNG.
 */
import { SERVICE_NEEDS, isMigrant, type PopKind, type Sector } from './enums.js';
import { Heap, allocateFreight, areaGrid, firmDemands, firmFreight, freightNetwork, gatewayFor, gatewayOpen, roadClasses, sentOn, type FreightContent } from './freight.js';
import { bridgeAt } from './fill.js';
import type { LandCover } from './landcover.js';
import { catchment, travelDistances } from './needs.js';
import { apartOf, roadJoins, type RoadsApart } from './network.js';
import { FACILITY_STOCK, ROAD_CLASSES, type RoadClass, type SliceParams, type TrafficParams } from './params.js';
import type { GameState, Zone } from './state.js';
import type { TickContext } from './step.js';
import { isOpen } from './systems/industry.js';
import type { BusLine } from './buses.js';
import { LOADS, PERIODS, TRIP_PURPOSES, bikeSlowness, hopSlowness, queueMinutes, type AccessPoint, type CommuteRow, type LineMonth, type LoadKind, type Period, type RoadLoad, type TrafficState, type TravelMode, type TripPurpose } from './traffic-state.js';
import { cellsOfRuns } from './zones.js';

const KM = 0.1;                                              // 100 m cells
const sum = (xs: Iterable<number>) => { let n = 0; for (const x of xs) n += x; return n; };
const gap = (a: number, b: number, w: number) => Math.abs((a % w) - (b % w)) + Math.abs(Math.floor(a / w) - Math.floor(b / w));
/** The cell nearest `to`; the lower cell on a tie. */
function nearest(cells: Iterable<number>, to: number, w: number): number | undefined {
  let best: number | undefined, d = Infinity;
  for (const c of cells) { const n = gap(c, to, w); if (n < d || (n === d && c < best!)) { d = n; best = c; } }
  return best;
}

// ---- the road graph (§4.1) ----

/** A stretch between two nodes. Directed link 2i runs a → b along `cells`; 2i + 1 runs back. */
export interface Stretch { a: number; b: number; cells: number[]; class: RoadClass; km: number }
export interface RoadGraph { cells: number[]; at: ReadonlyMap<number, number>; degree: number[]; stretches: Stretch[]; out: number[][] }
const headOf = (g: RoadGraph, link: number) => (link & 1 ? g.stretches[link >> 1]!.a : g.stretches[link >> 1]!.b);

/** The roads as nodes (crossings, ends, class changes and `stops`) and the stretches between them. */
export function roadGraph(classes: ReadonlyMap<number, RoadClass>, width: number, apart: RoadsApart | undefined, stops: Iterable<number>): RoadGraph {
  const joins = new Map([...classes.keys()].sort((a, b) => a - b).map((c) => [c, roadJoins(classes, c, width, apart).sort((a, b) => a - b)]));
  const nodes = new Set<number>();
  for (const c of stops) if (classes.has(c)) nodes.add(c);
  for (const [c, ns] of joins) if (ns.length !== 2 || ns.some((n) => classes.get(n) !== classes.get(c))) nodes.add(c);
  const seen = new Set<number>();
  const flood = (from: number) => { const q = [from]; seen.add(from); for (const c of q) for (const n of joins.get(c)!) if (!seen.has(n)) { seen.add(n); q.push(n); } };
  for (const c of nodes) if (!seen.has(c)) flood(c);
  for (const c of joins.keys()) if (!seen.has(c)) { nodes.add(c); flood(c); }          // a ring on its own
  const cells = [...nodes].sort((a, b) => a - b), at = new Map(cells.map((c, i) => [c, i]));
  const stretches: Stretch[] = [], out: number[][] = cells.map(() => []);
  for (const [a, start] of cells.entries()) for (const first of joins.get(start)!) {
    const path = [start, first];
    while (!at.has(path.at(-1)!)) path.push(joins.get(path.at(-1)!)!.find((n) => n !== path.at(-2))!);
    const b = at.get(path.at(-1)!)!;
    if (b <= a) continue;                                    // the other end adds it; a loop back to its start goes nowhere
    const k = ROAD_CLASSES[Math.min(...path.map((c) => ROAD_CLASSES.indexOf(classes.get(c)!)))]!;
    out[a]!.push(2 * stretches.length); out[b]!.push(2 * stretches.length + 1);
    stretches.push({ a, b, cells: path, class: k, km: (path.length - 1) * KM });
  }
  return { cells, at, degree: cells.map((c) => joins.get(c)!.length), stretches, out };
}

interface Tree { dist: Float64Array; via: Int32Array }
/** Shortest paths from a node. Ties keep the first way found, and nodes leave the heap lowest cell first. */
function shortest(g: RoadGraph, cost: Float64Array, from: number): Tree {
  const dist = new Float64Array(g.cells.length).fill(Infinity), via = new Int32Array(g.cells.length).fill(-1), heap = new Heap();
  dist[from] = 0; heap.push([0, from]);
  while (heap.size) {
    const [d, n] = heap.pop();
    if (-d > dist[n]!) continue;
    for (const l of g.out[n]!) {
      const m = headOf(g, l), t = dist[n]! + cost[l]!;
      if (t < dist[m]!) { dist[m] = t; via[m] = l; heap.push([-t, m]); }
    }
  }
  return { dist, via };
}
function walkBack(g: RoadGraph, tree: Tree, to: number, visit: (link: number) => void): void {
  for (let n = to; tree.via[n]! >= 0;) { const l = tree.via[n]!; visit(l); n = headOf(g, l ^ 1); }
}

// ---- assignment (§4.4) ----

/** A link's or a crossing's time over its free time, by the volume-delay curve. */
export const slowness = (load: number, capacity: number, d: TrafficParams['delay']) => 1 + d.alpha * Math.min(load / capacity, d.vc_max) ** d.beta;

/** One flow of vehicles: passenger-car units a month from node to node. */
export interface Flow { from: number; to: number; purpose: number; pcu: number }
export interface Assigned { load: Float64Array[]; slow: Float64Array; crossing: Float64Array; delay: Float64Array; cost: Float64Array; minutes(from: number, to: number): number }

/**
 * Successive averages over one period: each pass sends every flow down its quickest way at the last pass's times, and
 * the loads are the average of the passes. `fixed` loads (bicycles) stay where they are. `minutes` is the mean time over
 * the ways the passes used, at the final times.
 */
export function assign(g: RoadGraph, p: TrafficParams, hours: number, flows: readonly Flow[], fixed: Float64Array[]): Assigned {
  const L = g.stretches.length * 2, load = fixed.map((f) => Float64Array.from(f)), moving = fixed.map(() => new Float64Array(L));
  const linkCap = Float64Array.from({ length: L }, (_, l) => p.capacity_pcu_hour[g.stretches[l >> 1]!.class] * hours);
  const crossCap = crossingCapacity(g, linkCap, p);
  const free = Float64Array.from({ length: L }, (_, l) => (60 * g.stretches[l >> 1]!.km) / p.speed_kmh.motor[g.stretches[l >> 1]!.class]);
  const slow = new Float64Array(L).fill(1), crossing = new Float64Array(g.cells.length), delay = new Float64Array(g.cells.length), cost = new Float64Array(L);
  const price = () => {
    crossing.fill(0);
    for (let l = 0; l < L; l++) {
      const v = sum(load.map((x) => x[l]!));
      slow[l] = slowness(v, linkCap[l]!, p.delay);
      crossing[headOf(g, l)]! += v;
    }
    for (let n = 0; n < delay.length; n++) delay[n] = g.degree[n]! < 3 ? 0 : p.crossing.delay_min * slowness(crossing[n]!, crossCap[n]!, p.delay);
    for (let l = 0; l < L; l++) cost[l] = free[l]! * slow[l]! + delay[headOf(g, l)]!;
  };
  const origins = [...new Set(flows.map((f) => f.from))].sort((a, b) => a - b), byOrigin = new Map(origins.map((o) => [o, flows.filter((f) => f.from === o)]));
  const trees = new Map<number, Tree[]>(origins.map((o) => [o, []]));
  for (let k = 1; k <= p.passes; k++) {
    price();
    const next = fixed.map(() => new Float64Array(L));
    for (const o of origins) {
      const tree = shortest(g, cost, o);
      trees.get(o)!.push(tree);
      for (const f of byOrigin.get(o)!) if (tree.dist[f.to]! < Infinity) walkBack(g, tree, f.to, (l) => { next[f.purpose]![l]! += f.pcu; });
    }
    moving.forEach((m, i) => { for (let l = 0; l < L; l++) { m[l]! += (next[i]![l]! - m[l]!) / k; load[i]![l] = fixed[i]![l]! + m[l]!; } });
  }
  price();
  return { load, slow, crossing, delay, cost, minutes: (from, to) => {
    const used = trees.get(from) ?? [shortest(g, cost, from)];
    return sum(used.map((tree) => { if (tree.dist[to] === Infinity) return Infinity; let t = 0; walkBack(g, tree, to, (l) => { t += cost[l]!; }); return t; })) / used.length;
  } };
}

/** A crossing passes a share of what the roads into it could bring. */
function crossingCapacity(g: RoadGraph, linkCap: Float64Array, p: TrafficParams): Float64Array {
  const cap = new Float64Array(g.cells.length);
  linkCap.forEach((c, l) => { cap[headOf(g, l)]! += c * p.crossing.share; });
  return cap;
}

// ---- where journeys start and end (§4.1) ----

/** The month's access points: last month's, less those nothing names any more, plus one for each new area, zone and gateway. */
export function accessPoints(s: GameState, fc: FreightContent): Pick<TrafficState, 'access' | 'nextAccessId'> {
  const w = s.grid.width, access: AccessPoint[] = [];
  let nextAccessId = s.traffic?.nextAccessId ?? 1;
  const old = (match: (a: AccessPoint) => boolean) => s.traffic?.access.find(match);
  const add = (was: AccessPoint | undefined, make: () => Omit<AccessPoint, 'id'>) => { access.push(was ?? { id: nextAccessId++, ...make() }); };
  for (const a of s.areas) if (a.access === 'playable') {
    add(old((x) => x.area === a.id && x.zone === undefined), () => ({ area: a.id, cell: s.blocks.find((b) => b.area === a.id)?.cell ?? a.cells[a.cells.length >> 1]! }));
  }
  const stood = new Set([...s.blocks.flatMap((b) => b.cohorts.map((c) => c.zone)), ...s.firms.map((f) => f.zone)]);   // floor outlives its zone
  for (const x of s.traffic?.access ?? []) if (x.zone !== undefined && !s.zones.some((z) => z.id === x.zone) && stood.has(x.zone)) access.push(x);
  for (const z of s.zones) add(old((x) => x.zone === z.id), () => ({ area: z.area, zone: z.id, cell: middle(z, s) }));
  for (const g of fc.gateways) if (gatewayOpen(s, g)) add(old((x) => x.gateway === g.id), () => ({ gateway: g.id, cell: g.cell }));
  return { nextAccessId, access: access.sort((a, b) => a.id - b.id) };
}
function middle(z: Zone, s: GameState): number {
  const w = s.grid.width, cells = cellsOfRuns(z.runs, s.grid);
  const x = sum(cells.map((c) => c % w)) / cells.length, y = sum(cells.map((c) => Math.floor(c / w))) / cells.length;
  return nearest(cells, Math.round(y) * w + Math.round(x), w)!;
}

/** Steps from a cell over dry land, breadth first and lower cells first: up to `reach` steps, inside `inside`, until `stop` says so. */
function wander(from: number, s: GameState, lc: LandCover | undefined, reach: number, inside: (c: number) => boolean, stop: (c: number) => boolean): Map<number, number> {
  const W = s.grid.width, H = s.grid.height, steps = new Map([[from, 0]]);
  for (let ring = [from], n = 0; ring.length; n++) {
    if (n >= reach || ring.some(stop)) break;
    const next: number[] = [];
    for (const c of ring) for (const m of [c - W, c - 1, c + 1, c + W]) {
      if (m < 0 || m >= W * H || Math.abs((m % W) - (c % W)) > 1 || steps.has(m) || !inside(m) || (!stop(m) && lc && bridgeAt(s, lc, m))) continue;
      steps.set(m, n + 1); next.push(m);
    }
    ring = next.sort((a, b) => a - b);
  }
  return steps;
}
/** Each point's nearest road over dry land: anywhere in its area for an old settlement, within reach for a zone, in the yard for a gateway. */
function attach(s: GameState, p: TrafficParams, fc: FreightContent, points: readonly AccessPoint[], roads: ReadonlyMap<number, unknown>, lc?: LandCover): ({ cell: number; km: number } | undefined)[] {
  const areaOf = areaGrid(s);
  return points.map((x) => {
    if (x.gateway !== undefined) {
      const near = nearest(roads.keys(), x.cell, s.grid.width), n = near === undefined ? Infinity : gap(near, x.cell, s.grid.width);
      return n <= fc.freight.yard_cells ? { cell: near!, km: n * KM } : undefined;
    }
    const old = x.zone === undefined, mine = (c: number) => !old || areaOf[c] === x.area;
    let found: { cell: number; km: number } | undefined;
    for (const [cell, n] of wander(x.cell, s, lc, old ? Infinity : p.access_reach_cells, mine, (c) => roads.has(c) && mine(c))) {
      if (roads.has(cell) && mine(cell) && (!found || n * KM < found.km || (n * KM === found.km && cell < found.cell))) found = { cell, km: n * KM };
    }
    return found;
  });
}

type Weights = Map<number, number>;                          // by index into the access points
const put = (m: Weights, i: number, n: number) => { if (n > 0) m.set(i, (m.get(i) ?? 0) + n); };

/** What stands at each point: homes by who lives in them, and jobs by sector. Floor in no zone is in the old settlement. */
function places(s: GameState, points: readonly AccessPoint[]) {
  const old = new Map(points.flatMap((x, i) => (x.area !== undefined && x.zone === undefined ? [[x.area, i] as const] : [])));
  const zoned = new Map(points.flatMap((x, i) => (x.zone !== undefined ? [[x.zone, i] as const] : [])));
  const spot = (area: number, zone?: number) => (zone !== undefined ? zoned.get(zone) : undefined) ?? old.get(area)!;
  const table = () => new Map([...old.keys()].map((a) => [a, new Map() as Weights]));
  const village = table(), flats = table(), rooms = table(), shops = table(), sites = table(), works = table(), offices = table();
  for (const b of s.blocks) for (const c of b.cohorts) {
    const at = spot(b.area, c.zone);
    if (!old.has(b.area)) continue;
    if (c.stage === 'under_construction') { put(sites.get(b.area)!, at, c.m2); continue; }
    if (c.stage !== 'completed') continue;
    if (c.use === 'residential_owner') put((c.archetype === 'village_house' ? village : flats).get(b.area)!, at, c.m2);
    else if (c.use === 'residential_rental' || (c.use === 'dormitory' && c.zone !== undefined)) put(rooms.get(b.area)!, at, c.m2);
    else if (c.use === 'shop') put(shops.get(b.area)!, at, c.m2);
  }
  for (const f of s.firms) if (isOpen(f, s.date) && old.has(f.area)) {
    put(rooms.get(f.area)!, spot(f.area, f.zone), f.dormM2);
    put((f.sector === 'factory' ? works : offices).get(f.area)!, spot(f.area, f.zone), f.staffed);
  }
  const only = (area: number): Weights => new Map([[old.get(area)!, 1]]);
  const some = (m: Weights | undefined, area: number) => (m && m.size ? m : only(area));
  return {
    spot, shops, sites, only,
    homes: (area: number, kind: PopKind) => some((kind === 'villager' ? village : isMigrant(kind) ? rooms : flats).get(area), area),
    jobs: (area: number, sector: Sector): Weights => {
      if (sector === 'construction') return some(sites.get(area), area);
      if (sector !== 'factory' && sector !== 'services') return only(area);
      const out: Weights = new Map((sector === 'factory' ? works : offices).get(area));
      const rest = Math.max(0, (s.labour.jobs.find((r) => r.area === area && r.sector === sector)?.filled ?? 0) - sum(out.values()));
      const over = sector === 'services' ? some(shops.get(area), area) : only(area), all = sum(over.values());
      for (const [i, n] of over) put(out, i, (rest * n) / all);
      return some(out, area);
    },
  };
}

// ---- journeys (§4.2, §4.3) ----

const MODE = { walk: 0, bike: 1, ride: 2, bus: 3 } as const satisfies Record<TravelMode | 'bus', number>;
type ModeSplit = [number, number, number, number];

/** The tail of step 9: the month's journeys, the roads they fill and the time they take. */
export function traffic(p: SliceParams, fc?: FreightContent, lc?: LandCover) {
  const T = p.traffic;
  return (ctx: TickContext): void => {
    if (!T || !fc) return;
    const s = ctx.state, w = s.grid.width, apart = apartOf(s);
    const classes = roadClasses(s, fc.network), { access, nextAccessId } = accessPoints(s, fc);
    const door = attach(s, T, fc, access, classes, lc);
    const lines = T.bus ? (s.buses?.lines ?? []).filter((l) => l.active) : [];
    const g = roadGraph(classes, w, apart, [...door.flatMap((d) => (d ? [d.cell] : [])), ...lines.flatMap((l) => l.stops)]);
    const node = door.map((d) => (d ? g.at.get(d.cell)! : undefined));
    const L = g.stretches.length * 2, hours = PERIODS.map((k) => T.hours_day[k] * T.days_month);

    // last month's times on the roads that are still there; a new road starts free (§2)
    const before = PERIODS.map((_, k) => lastTimes(s.traffic, g, T, k));
    const byKm = Float64Array.from({ length: L }, (_, l) => g.stretches[l >> 1]!.km);
    const starts = [...new Set([...node, ...lines.flatMap((l) => l.stops.map((c) => g.at.get(c)))].filter((n): n is number => n !== undefined))];
    const shortWay = new Map(starts.map((n) => [n, shortest(g, byKm, n)])), quickWay = before.map((c) => new Map(starts.map((n) => [n, shortest(g, c.cost, n)])));

    const legs = door.map((d) => d?.km ?? 0);
    const fields = new Map<number, Map<number, number>>(), areaOf = areaGrid(s);
    const onFoot = (a: number, b: number) => { if (!fields.has(a)) fields.set(a, wander(access[a]!.cell, s, lc, Infinity, (c) => areaOf[c] === access[a]!.area, () => false)); return fields.get(a)!.get(access[b]!.cell) ?? Infinity; };
    /** The way between two points in km, on foot or by bicycle; across the fields, never across water, inside an area whose roads don't join. */
    const km = (a: number, b: number): number => {
      if (a === b) return T.local_km;
      const d = node[a] !== undefined && node[b] !== undefined ? shortWay.get(node[a]!)!.dist[node[b]!]! + legs[a]! + legs[b]! : Infinity;
      if (d < Infinity) return Math.max(d, T.local_km);
      return access[a]!.area !== undefined && access[a]!.area === access[b]!.area ? Math.max(onFoot(a, b) * KM, T.local_km) : Infinity;
    };
    const onRoad = (a: number, b: number) => a !== b && node[a] !== undefined && node[b] !== undefined && shortWay.get(node[a]!)!.dist[node[b]!]! < Infinity;
    /** Minutes on foot or, for those with a bicycle, by bicycle, slowed by the jams and queues along the shortest road. */
    const ownMinutes = (a: number, b: number, d: number, was: { slow: Float64Array; delay: Float64Array }, bike = true) => {
      if (d < T.bike_from_km || !bike) return (60 * d) / T.speed_kmh.walk;
      let extra = 0, queued = 0;
      if (T.felt && onRoad(a, b)) walkBack(g, shortWay.get(node[a]!)!, node[b]!, (l) => { extra += byKm[l]! * (bikeSlowness(was.slow[l]!, T) - 1); queued += queueMinutes(was.delay[headOf(g, l)]!, T); });
      return (60 * (d + extra)) / T.speed_kmh.bike + queued;
    };

    const service = T.bus ? lines.map((l) => busService(l, g, T, hours, quickWay)) : [];
    const offers = new Map<string, BusTrip | undefined>();
    /** The quickest bus from one point to another, counting the fare: walk, wait, ride and walk, by last month's times. */
    const byBus = (a: number, b: number, k: number, yuanPerMin: number, ticket: boolean): BusTrip | undefined => {
      const key = `${a}:${b}:${k}:${yuanPerMin}:${ticket}`;
      if (!offers.has(key)) offers.set(key, node[a] === undefined || node[b] === undefined ? undefined : bestBus(service, k, T, yuanPerMin, ticket ? T.bus!.ticket : 1,
        (stop) => legs[a]! + shortWay.get(stop)!.dist[node[a]!]!, (stop) => legs[b]! + shortWay.get(stop)!.dist[node[b]!]!));
      return offers.get(key);
    };
    const kinds = lines.length ? LOADS : TRIP_PURPOSES;
    const fixed = PERIODS.map(() => kinds.map(() => new Float64Array(L)));
    for (const x of service) x.legs.forEach((leg, k) => leg.forEach((both) => both.forEach((way) => { for (const l of way.links) fixed[k]![LOADS.indexOf('bus')]![l]! += x.runs[k]! * T.bus!.pcu; })));
    /** Bus journeys wait here until every rider has asked for a seat. */
    const asks: { trip: BusTrip; k: number; go: number; board(share: number): void }[] = [];
    const flows = PERIODS.map(() => new Map<string, Flow>());
    const drive = (k: number, a: number, b: number, purpose: number, pcu: number) => {
      if (!(pcu > 0) || node[a] === node[b]) return;
      const key = `${node[a]}:${node[b]}:${purpose}`, f = flows[k]!.get(key);
      if (f) f.pcu += pcu; else flows[k]!.set(key, { from: node[a]!, to: node[b]!, purpose, pcu });
    };
    const peakShare = (purpose: TripPurpose, k: number) => (k === 0 ? T.peak_share[purpose] : 1 - T.peak_share[purpose]);
    /** `n` people make `trips` round trips a month from a to b. Returns how many of them go each way in the period most travel in. */
    const travel = (a: number, b: number, n: number, trips: number, purpose: TripPurpose, wage: number, bike: boolean): ModeSplit => {
      const d = km(a, b), road = onRoad(a, b), q = TRIP_PURPOSES.indexOf(purpose), main = T.peak_share[purpose] >= 0.5 ? 0 : 1;
      const out: ModeSplit = [0, 0, 0, 0];
      PERIODS.forEach((_, k) => {
        const go = n * trips * peakShare(purpose, k), trip = road && d >= T.bike_from_km && service.length ? byBus(a, b, k, minuteWorth(T, wage), purpose !== 'leisure') : undefined;
        const feels = road && d >= T.bike_from_km ? modeCosts(T, ownMinutes(a, b, d, before[k]!, bike), bike ? d : 0, d, quickWay[k]!.get(node[a]!)!.dist[node[b]!]! + (60 * (legs[a]! + legs[b]!)) / T.speed_kmh.walk, wage) : undefined;
        const ride = feels ? 1 / (1 + Math.exp(T.theta * (feels.ride - feels.own))) : 0;
        /** Once it is known who got on: the rest cycle or ride, in the shares they would have without the bus. */
        const board = (bus: number) => {
          const rest = 1 - bus;
          if (road && d >= T.bike_from_km) for (const [x, y] of [[a, b], [b, a]] as const) {
            if (bike) walkBack(g, shortWay.get(node[x]!)!, node[y]!, (l) => { fixed[k]![q]![l]! += go * rest * (1 - ride) * T.pcu.bike; });
            drive(k, x, y, q, (go * rest * ride * T.pcu.motor) / T.ride.seats);
          }
          if (k === main) { out[MODE.bus] = n * bus; out[MODE.ride] = n * rest * ride; out[d < T.bike_from_km || !bike ? MODE.walk : MODE.bike] = n * rest * (1 - ride); }
        };
        if (!trip) { board(0); return; }
        const bus = 1 / (1 + Math.exp(T.theta * (trip.feels - feels!.own)) + Math.exp(T.theta * (trip.feels - feels!.ride)));
        asks.push({ trip, k, go: go * bus, board: (share) => board(bus * share) });
      });
      return out;
    };

    // to work: last matched homes and jobs, each area's people spread over where its homes and jobs stand
    const at = places(s, access);
    /** Those with a bicycle and those without, as shares. Everyone has one where the params don't say. */
    const cyclists = (kind: PopKind): [boolean, number][] => { const own = T.bike_share?.[kind] ?? 1; return own < 1 ? [[true, own], [false, 1 - own]] : [[true, 1]]; };
    const commutes: { area: number; work: number; a: number; b: number; by: ModeSplit; wage: number; bike: boolean }[] = [], cut = new Map<number, number>();
    const wageOf = new Map(s.pops.map((x) => [`${x.area}|${x.kind}`, x.wage]));
    for (const h of s.labour.held) {
      const pairs = spread(h.n, at.homes(h.home, h.kind), at.jobs(h.area, h.sector), (a, b) => Math.exp(-T.work_decay_per_km * km(a, b)));
      if (!pairs.length) { cut.set(h.home, (cut.get(h.home) ?? 0) + h.n); continue; }
      const wage = wageOf.get(`${h.home}|${h.kind}`) ?? 0;
      for (const x of pairs) for (const [bike, part] of cyclists(h.kind)) commutes.push({ area: h.home, work: h.area, a: x.a, b: x.b, wage, bike, by: travel(x.a, x.b, x.n * part, T.days_month, 'work', wage, bike) });
    }

    // to school, the clinic, the park and the library: the journeys the services already serve (needs-and-mood §7)
    if (p.needs) {
      const wage = s.labour.wage.services;
      const people = new Map<number, Weights>();
      const owners = new Map(s.areas.map((a): [number, [boolean, number][]] => {
        const all = s.pops.filter((x) => x.area === a.id), n = sum(all.map((x) => x.present)), own = n > 0 ? sum(all.map((x) => x.present * (T.bike_share?.[x.kind] ?? 1))) / n : 1;
        return [a.id, own < 1 ? [[true, own], [false, 1 - own]] : [[true, 1]]];
      }));
      for (const x of s.pops) { const all = people.get(x.area) ?? (people.set(x.area, new Map()), people.get(x.area)!), hs = at.homes(x.area, x.kind), n = sum(hs.values()); for (const [i, m] of hs) put(all, i, (x.present * m) / n); }
      for (const need of SERVICE_NEEDS) {
        const distances = travelDistances(s, p, fc.network, need === 'school' ? 'school' : 'leisure');
        const hosts = new Map<number, Weights>();
        const hostsOf = (area: number) => hosts.get(area) ?? (hosts.set(area, serviceSpots(s, p, need, area, access, at)), hosts.get(area)!);
        for (const f of catchment(s, p, need, distances).flows) for (const x of spread(f.n, people.get(f.from) ?? at.only(f.from), hostsOf(f.to), () => 1)) {
          for (const [bike, part] of owners.get(f.from)!) travel(x.a, x.b, x.n * part, T.trips_month[need], need === 'school' ? 'school' : 'leisure', wage, bike);
        }
      }
    }

    // seats, once everyone has asked; whoever finds none cycles or takes a ride
    const seats = seatBook(service, T, asks);
    const takings = new Map(service.map((x) => [x, { riders: 0, refused: 0, fares: 0, load: x.runs.map(() => x.stops.slice(1).map(() => 0)) }]));
    for (const q of asks) {
      const share = seats.share(q.trip, q.k), on = 2 * q.go * share, m = takings.get(q.trip.service)!;
      q.board(share);
      m.riders += on; m.refused += 2 * q.go - on; m.fares += on * q.trip.fare;
      for (let i = Math.min(q.trip.i, q.trip.j); i < Math.max(q.trip.i, q.trip.j); i++) m.load[q.k]![i]! += q.go * share;
    }

    // goods: what the firms made and brought in, and what the works used, by lorry to the gateways and back empty
    const net = freightNetwork(s, fc), yard = new Map(access.flatMap((x, i) => (x.gateway !== undefined ? [[x.gateway, i] as const] : [])));
    const haul = (a: number, gateway: string | undefined, t: number) => {
      const b = gateway === undefined ? undefined : yard.get(gateway);
      if (b === undefined || !onRoad(a, b)) return;
      PERIODS.forEach((_, k) => { for (const [x, y] of [[a, b], [b, a]] as const) drive(k, x, y, TRIP_PURPOSES.indexOf('goods'), (t / T.truck_t) * T.pcu.truck * peakShare('goods', k)); });
    };
    const sent = allocateFreight(fc, net, firmDemands(s, p, fc, new Map(s.firms.map((f) => [f, f.staffed]))));
    for (const f of s.firms) {
      const fr = firmFreight(f, fc.freight), o = p.industry.by_ownership[f.ownership];
      if (!fr || f.staffed <= 0) continue;
      const made = f.staffed * o.output_per_job_month * fr.t_per_yuan, out = made * o.export_share;
      const spot = at.spot(f.area, f.zone), gate = gatewayFor(fc, net, f.area, 'hong_kong', fr.mode)?.id;
      const t = out * (1 + fr.input_ratio) + made * (o.import_share ?? 0), on = gate === undefined ? [] : sentOn(sent, f.area, gate);
      haul(spot, gate, t * (1 - sum(on.map((x) => x.share))));
      for (const x of on) haul(spot, x.gateway, t * x.share);
    }
    for (const e of ctx.events) if (e.step === 'construction' && e.kind === 'crew') {
      const area = e.detail!.area as number, to = at.sites.get(area)?.size ? at.sites.get(area)! : at.only(area), all = sum(to.values());
      for (const [i, m] of to) haul(i, gatewayFor(fc, net, area, 'mainland', 'rail')?.id, ((e.detail!.units as number) * fc.freight.t_per_crew_month * m) / all);
    }

    const done = PERIODS.map((_, k) => assign(g, T, hours[k]!, [...flows[k]!.values()], fixed[k]!));
    /** The fullest road or crossing, either way, on the quickest way from a point to a gateway. */
    const trees = new Map<string, Tree>();
    const worst = (k: number, a: number, b: number) => {
      const key = `${k}:${node[a]}`, d = done[k]!;
      if (!trees.has(key)) trees.set(key, shortest(g, d.cost, node[a]!));
      let ratio = 0;
      walkBack(g, trees.get(key)!, node[b]!, (l) => {
        const cap = T.capacity_pcu_hour[g.stretches[l >> 1]!.class] * hours[k]!, n = headOf(g, l);
        ratio = Math.max(ratio, sum(d.load.map((q) => q[l]!)) / cap, sum(d.load.map((q) => q[l ^ 1]!)) / cap, g.degree[n]! < 3 ? 0 : d.crossing[n]! / caps[k]![n]!);
      });
      return ratio;
    };
    /** How much longer the rush hour is than an empty road, for cyclists; vans are few. */
    const busOf = (c: { a: number; b: number; wage: number }) => byBus(c.a, c.b, 0, minuteWorth(T, c.wage), true)!;
    const busDelay = (c: { a: number; b: number; wage: number; by: ModeSplit }) => {
      if (!(c.by[MODE.bus] > 0)) return 0;
      const t = busOf(c);
      return sum(busWays(t.service, 0, t.i, t.j).flatMap((y) => y.links.map((l) => done[0]!.cost[l]! - (60 * byKm[l]!) / T.speed_kmh.motor[g.stretches[l >> 1]!.class] - (g.degree[headOf(g, l)]! < 3 ? 0 : T.crossing.delay_min))));
    };
    /** The mean minutes a bus takes off the way from one area's homes to another's jobs, for those who find a seat. */
    const saved = () => {
      const crowd = new Map<number, Weights>(), posts = new Map<number, Weights>(), ids = s.areas.filter((a) => a.access === 'playable').map((a) => a.id);
      for (const x of s.pops) { const hs = at.homes(x.area, x.kind), n = sum(hs.values()), all = crowd.get(x.area) ?? new Map<number, number>(); for (const [i, m] of hs) put(all, i, (x.present * m) / n); crowd.set(x.area, all); }
      for (const r of s.labour.jobs) { const all = posts.get(r.area) ?? new Map<number, number>(), js = at.jobs(r.area, r.sector), n = sum(js.values()); for (const [i, m] of js) put(all, i, (r.filled * m) / n); posts.set(r.area, all); }
      const worth = minuteWorth(T, s.labour.wage.services);
      return ids.flatMap((from) => ids.flatMap((to) => {
        const H = [...(crowd.get(from) ?? [])], J = [...(posts.get(to) ?? [])], all = sum(H.map((x) => x[1])) * sum(J.map((x) => x[1]));
        if (from === to || !(all > 0)) return [];
        const minutes = PERIODS.map((_, k) => round3(sum(H.flatMap(([a, n]) => J.map(([b, m]) => {
          const t = onRoad(a, b) ? byBus(a, b, k, worth, true) : undefined;
          return t ? n * m * seats.share(t, k) * Math.max(0, ownMinutes(a, b, km(a, b), done[k]!) - t.minutes) : 0;
        }))) / all));
        return minutes.some((x) => x > 0) ? [{ from, to, minutes }] : [];
      }));
    };
    const late = () => {
      const free = { slow: new Float64Array(L).fill(1), delay: new Float64Array(g.cells.length) }, by = new Map<number, { n: number; minutes: number }>();
      for (const c of commutes) {
        const d = km(c.a, c.b), n = sum(c.by), x = by.get(c.work) ?? { n: 0, minutes: 0 };
        x.n += n; x.minutes += (n - c.by[MODE.bus]) * (ownMinutes(c.a, c.b, d, done[0]!, c.bike) - ownMinutes(c.a, c.b, d, free, c.bike)) + c.by[MODE.bus] * busDelay(c);
        by.set(c.work, x);
      }
      return [...by].sort((a, b) => a[0] - b[0]).map(([area, x]) => ({ area, minutes: round3(x.minutes / Math.max(1, x.n)) })).filter((x) => x.minutes >= 0.1);   // a few seconds make nobody late
    };
    const round3 = (x: number) => Math.round(x * 1000) / 1000;
    const caps = hours.map((h) => crossingCapacity(g, Float64Array.from({ length: L }, (_, l) => T.capacity_pcu_hour[g.stretches[l >> 1]!.class] * h), T));
    s.traffic = {
      nextAccessId, access,
      roads: g.stretches.map((x, i): RoadLoad => ({ cells: x.cells, class: x.class,
        pcu: done.map((d) => [0, 1].map((dir) => d.load.map((q) => Math.round(q[2 * i + dir]!)))),
        slow: done.map((d) => [0, 1].map((dir) => round3(d.slow[2 * i + dir]!))) })),
      crossings: g.cells.flatMap((cell, n) => (g.degree[n]! < 3 ? [] : [{ cell, pcu: done.map((d) => Math.round(d.crossing[n]!)), capacity: caps.map((c) => Math.round(c[n]!)), delay: done.map((d) => round3(d.delay[n]!)) }])),
      commute: s.areas.filter((a) => a.access === 'playable').map((a): CommuteRow => {
        const by = [0, 0, 0, 0];
        let minutes = 0;
        for (const c of commutes) if (c.area === a.id) {
          c.by.forEach((n, i) => { by[i]! += n; });
          const own = ownMinutes(c.a, c.b, km(c.a, c.b), done[0]!, c.bike);
          minutes += (c.by[MODE.walk] + c.by[MODE.bike]) * own;
          if (c.by[MODE.bus] > 0) minutes += c.by[MODE.bus] * (busOf(c).minutes + busDelay(c));
          if (c.by[MODE.ride] > 0) minutes += c.by[MODE.ride] * (T.ride.wait_min + done[0]!.minutes(node[c.a]!, node[c.b]!) + (60 * (legs[c.a]! + legs[c.b]!)) / T.speed_kmh.walk);
        }
        const workers = sum(by);
        return { area: a.id, workers: Math.round(workers), minutes: workers > 0 ? round3(minutes / workers) : 0,
          by: { walk: Math.round(by[MODE.walk]!), bike: Math.round(by[MODE.bike]!), ride: Math.round(by[MODE.ride]!), ...(lines.length ? { bus: Math.round(by[MODE.bus]!) } : {}) }, cutOff: cut.get(a.id) ?? 0 };
      }),
      late: T.felt ? late() : [],
      delivery: T.felt ? access.flatMap((x, a) => (x.gateway !== undefined || node[a] === undefined ? [] : [...yard].flatMap(([gateway, b]) => {
        if (!onRoad(a, b)) return [];
        const share = round3(sum(PERIODS.map((_, k) => peakShare('goods', k) / (1 + T.felt!.delivery_kappa * Math.max(0, worst(k, a, b) - 1)))));
        return share < 1 ? [{ at: x.id, gateway, share }] : [];
      }))) : [],
      ...(lines.length ? { buses: service.map((x): LineMonth => {
        const m = takings.get(x)!, cells: number[] = [];
        for (const [way] of x.legs[0]!) for (const l of way.links) { const road = g.stretches[l >> 1]!.cells, run = l & 1 ? [...road].reverse() : road; cells.push(...(cells.length ? run.slice(1) : run)); }
        return { line: x.line.id, ...(x.severed ? { severed: true as const } : {}), path: cells, runs: x.runs, wait: x.wait.map(round3), cycle: x.cycle.map(round3),
          riders: Math.round(m.riders), refused: Math.round(m.refused), fares: Math.round(m.fares),
          full: round3(Math.max(0, ...m.load.flatMap((legs, k) => legs.map((n) => (x.runs[k]! > 0 ? n / (x.runs[k]! * T.bus!.seats) : 0))))) };
      }) } : {}),
      ...(T.felt && lines.length ? { saved: saved() } : {}),
    };
  };
}

/** What a minute is worth to someone on this wage, in yuan. */
const minuteWorth = (T: TrafficParams, wage: number) => Math.max((wage / (T.days_month * 8 * 60)) * T.ride.time_value, 1e-6);
/** How long their own way (a bicycle, or walking without one) and a ride feel: minutes, a fare counted at what a minute is worth, and tired legs past the comfortable distance. */
function modeCosts(T: TrafficParams, own: number, pedalled: number, km: number, onRoadMin: number, wage: number): { own: number; ride: number } {
  return { own: own + Math.max(0, pedalled - T.bike_comfort_km) * T.bike_tired_min_per_km,
    ride: T.ride.wait_min + onRoadMin + (T.ride.yuan_per_km * km) / minuteWorth(T, wage) };
}

// ---- buses (§3.2, §4.3) ----

/** One way along a leg between two stops next to each other: the directed links and last month's minutes. */
interface BusWay { links: number[]; minutes: number; km: number }
/** A line's month: `legs[period][leg]` is there and back. Without runs in a period nobody can take it then. */
interface BusService { line: BusLine; stops: number[]; severed: boolean; legs: [BusWay, BusWay][][]; runs: number[]; wait: number[]; cycle: number[] }
/** A journey by bus from stop `i` to stop `j` of a line: door-to-door minutes, how long it feels with the fare, and the fare. */
interface BusTrip { service: BusService; i: number; j: number; minutes: number; feels: number; fare: number }

/** Route a line by last month's times and count the trips its buses can make. */
function busService(line: BusLine, g: RoadGraph, T: TrafficParams, hours: readonly number[], trees: readonly ReadonlyMap<number, Tree>[]): BusService {
  const B = T.bus!, stops = line.stops.map((c) => g.at.get(c) ?? -1);
  const severed = stops.some((n) => n < 0) || stops.some((n) => trees[0]!.get(stops[0]!)!.dist[n] === Infinity);
  const out: BusService = { line, stops, severed, legs: hours.map(() => []), runs: hours.map(() => 0), wait: hours.map(() => 0), cycle: hours.map(() => 0) };
  if (severed) return out;
  hours.forEach((h, k) => {
    const way = (from: number, to: number): BusWay => {
      const tree = trees[k]!.get(from)!, links: number[] = [];
      walkBack(g, tree, to, (l) => links.push(l));
      return { links: links.reverse(), minutes: tree.dist[to]!, km: sum(links.map((l) => g.stretches[l >> 1]!.km)) };
    };
    for (let i = 1; i < stops.length; i++) out.legs[k]!.push([way(stops[i - 1]!, stops[i]!), way(stops[i]!, stops[i - 1]!)]);
    out.cycle[k] = sum(out.legs[k]!.map(([x, y]) => x.minutes + y.minutes)) + 2 * (stops.length - 1) * B.dwell_min + B.layover_min;
    out.runs[k] = Math.floor((line.fleet * h * 60) / out.cycle[k]!);
    out.wait[k] = out.runs[k]! > 0 ? (h * 60) / (2 * out.runs[k]!) : 0;
  });
  return out;
}

/** The line and stops that feel quickest. `from` and `to` give the walk from the door to a stop, in km. */
function bestBus(services: readonly BusService[], k: number, T: TrafficParams, yuanPerMin: number, fareShare: number, from: (stop: number) => number, to: (stop: number) => number): BusTrip | undefined {
  const B = T.bus!, foot = (km: number) => (60 * km) / T.speed_kmh.walk;
  let best: BusTrip | undefined;
  for (const x of services) {
    if (!(x.runs[k]! > 0)) continue;
    const on = x.stops.map(from), off = x.stops.map(to);
    on.forEach((a, i) => { if (a <= B.walk_km) off.forEach((b, j) => {
      if (i === j || b > B.walk_km) return;
      const ways = busWays(x, k, i, j), fare = fareShare * (B.fare_base + B.fare_per_km * sum(ways.map((y) => y.km)));
      const minutes = foot(a) + x.wait[k]! + sum(ways.map((y) => y.minutes)) + (ways.length - 1) * B.dwell_min + foot(b), feels = minutes + fare / yuanPerMin;
      if (!best || feels < best.feels) best = { service: x, i, j, minutes, feels, fare };
    }); });
  }
  return best;
}
/** The legs a rider crosses between two stops, in the direction they travel. */
const busWays = (x: BusService, k: number, i: number, j: number): BusWay[] => (i < j ? x.legs[k]!.slice(i, j).map((y) => y[0]) : x.legs[k]!.slice(j, i).map((y) => y[1]));

/**
 * Seats (§4.3): everyone asks for a seat there and one back. On a stretch with too few, all who asked get the same share, and a
 * rider's share is that of the fullest stretch they cross, either way, so nobody rides out without a seat home.
 */
function seatBook(services: readonly BusService[], T: TrafficParams, asks: readonly { trip: BusTrip; k: number; go: number }[]) {
  const want = new Map(services.map((x) => [x, x.runs.map(() => x.stops.slice(1).map(() => 0))]));   // the way back mirrors the way out
  for (const a of asks) for (let i = Math.min(a.trip.i, a.trip.j); i < Math.max(a.trip.i, a.trip.j); i++) want.get(a.trip.service)![a.k]![i]! += a.go;
  // both directions carry the same riders: those going out one way come back the other
  const room = (x: BusService, k: number, i: number) => { const n = want.get(x)![k]![i]!, seats = x.runs[k]! * T.bus!.seats; return n > seats ? seats / n : 1; };
  return { want, share: (t: BusTrip, k: number) => { let least = 1; for (let i = Math.min(t.i, t.j); i < Math.max(t.i, t.j); i++) least = Math.min(least, room(t.service, k, i)); return least; } };
}

/** Last month's slowness and cost of each directed link, hop by hop, so a stretch that was split or joined keeps its times. */
function lastTimes(t: TrafficState | undefined, g: RoadGraph, T: TrafficParams, k: number): { slow: Float64Array; delay: Float64Array; cost: Float64Array } {
  const hop = hopSlowness(t, k), was = new Map((t?.crossings ?? []).map((c) => [c.cell, c.delay[k]!]));
  const delay = Float64Array.from(g.cells, (c, n) => (g.degree[n]! < 3 ? 0 : was.get(c) ?? T.crossing.delay_min));
  const slow = Float64Array.from({ length: g.stretches.length * 2 }, (_, l) => {
    const cells = g.stretches[l >> 1]!.cells, n = cells.length - 1;
    let all = 0;
    for (let i = 1; i <= n; i++) all += l & 1 ? hop(cells[i]!, cells[i - 1]!) : hop(cells[i - 1]!, cells[i]!);
    return all / n;
  });
  return { slow, delay, cost: slow.map((x, l) => {
    const road = g.stretches[l >> 1]!;
    return ((60 * road.km) / T.speed_kmh.motor[road.class]) * x + delay[headOf(g, l)]!;
  }) };
}

/** Share `n` people between homes and destinations, so both sides keep their proportions and nearer pairs are likelier. Empty when no way joins them. */
export function spread(n: number, from: Weights, to: Weights, near: (a: number, b: number) => number): { a: number; b: number; n: number }[] {
  const A = [...from], B = [...to], all = sum(from.values()), room = sum(to.values());
  const m = A.map(([a]) => B.map(([b]) => near(a, b)));
  const scale = (cells: [number, number][], want: number) => { const have = sum(cells.map(([i, j]) => m[i]![j]!)); if (have > 0) for (const [i, j] of cells) m[i]![j]! *= want / have; };
  for (let k = A.length > 1 && B.length > 1 ? 8 : 1; k > 0; k--) {   // one home or one workplace balances at once
    B.forEach(([, v], j) => scale(A.map((_, i) => [i, j]), (n * v) / room));
    A.forEach(([, v], i) => scale(B.map((_, j) => [i, j]), (n * v) / all));
  }
  const total = sum(m.flat());
  if (!(total > 0)) return [];
  return A.flatMap(([a], i) => B.flatMap(([b], j) => (m[i]![j]! > 0 ? [{ a, b, n: (m[i]![j]! * n) / total }] : [])));
}

/** Where an area serves a need: its opening services in the old settlement, its facilities at the nearest point, and traders in the shops. */
function serviceSpots(s: GameState, p: SliceParams, need: (typeof SERVICE_NEEDS)[number], area: number, access: readonly AccessPoint[], at: ReturnType<typeof places>): Weights {
  const out: Weights = new Map(), old = at.spot(area), stock = { school: 'schoolPlaces', health: 'clinicVisits', leisure: 'leisurePlaces', culture: 'culturePlaces' }[need];
  put(out, old, s.needs?.start.find((x) => x.area === area)?.[need] ?? 0);
  const mine = access.flatMap((x, i) => (x.area === area ? [i] : [])), cells = s.areas.find((a) => a.id === area)!.cells;
  for (const x of s.structures) if (x.kind === 'facility' && FACILITY_STOCK[x.facility as keyof typeof FACILITY_STOCK] === stock && cells.includes(x.cell)) {
    const near = nearest(mine.map((i) => access[i]!.cell), x.cell, s.grid.width);
    put(out, mine.find((i) => access[i]!.cell === near)!, x.capacity);
  }
  if (need === 'leisure') { const shops = at.jobs(area, 'services'); for (const [i, n] of shops) put(out, i, n * p.needs!.leisure.per_trader); }
  return out.size ? out : at.only(area);
}

// ---- what the map and the panels ask (§5) ----

export interface CellTraffic { period: Period; ratio: number; pcu: number; capacity: number; byPurpose: Record<LoadKind, number>; crossing?: { ratio: number; delay: number } }
/** How full a road cell was last month: its busier direction and, at a crossing, all the traffic through it. Undefined off the roads. */
export function cellTraffic(s: GameState, p: SliceParams, cell: number, period: Period): CellTraffic | undefined {
  return trafficByCell(s, p, period).get(cell);
}
/** Every road cell's traffic in a period. Where stretches meet, the fullest one speaks for the cell. */
export function trafficByCell(s: GameState, p: SliceParams, period: Period): Map<number, CellTraffic> {
  const T = p.traffic, k = PERIODS.indexOf(period), out = new Map<number, CellTraffic>();
  if (!T || !s.traffic) return out;
  for (const r of s.traffic.roads) {
    const capacity = T.capacity_pcu_hour[r.class] * T.hours_day[period] * T.days_month, [ahead, back] = r.pcu[k]!;
    const busy = sum(ahead!) >= sum(back!) ? ahead! : back!, pcu = sum(busy);
    const x: CellTraffic = { period, ratio: pcu / capacity, pcu, capacity, byPurpose: Object.fromEntries(LOADS.map((q, i) => [q, busy[i] ?? 0])) as Record<LoadKind, number> };
    for (const c of r.cells) if (!(out.get(c) && out.get(c)!.ratio >= x.ratio)) out.set(c, x);
  }
  for (const c of s.traffic.crossings) if (out.has(c.cell)) out.set(c.cell, { ...out.get(c.cell)!, crossing: { ratio: c.pcu[k]! / Math.max(1, c.capacity[k]!), delay: c.delay[k]! } });
  return out;
}
