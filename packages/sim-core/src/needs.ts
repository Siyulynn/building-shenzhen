/**
 * Needs and mood (needs-and-mood.md §5, §6): how well each group's six needs are met, and how content that leaves it.
 * It reads the month and writes scores, moods and each area's service gap. What they change is in feedback.ts.
 */
import { Heap } from './freight.js';
import { bikeSlowness, hopSlowness, queueMinutes, type TripPurpose } from './traffic-state.js';
import { NEEDS, SECTORS, SERVICE_NEEDS, isMigrant, type NeedKind, type ServiceNeed } from './enums.js';
import { contentment } from './feedback.js';
import { addObligation, cityPrices } from './fiscal.js';
import { flatBeds, lifeStages } from './households.js';
import { apartOf, roadJoins } from './network.js';
import { FACILITY_STOCK, type FacilityType, type NeedsParams, type SliceParams } from './params.js';
import type { StartNetwork } from './sites.js';
import type { GameState, PopGroup } from './state.js';
import type { TickContext } from './step.js';
import { labourForce } from './systems/common.js';
import { cellsOfRuns } from './zones.js';

/** The curve for a cover ratio: steep to half cover, straight to full cover, then a little more for plenty (§5). */
export function needCurve(r: number, C: NeedsParams['curve']): number {
  if (!(r > 0)) return 0;
  if (r < 0.5) return C.half * Math.pow(r / 0.5, C.steepness);
  if (r < 1) return C.half + (C.full - C.half) * ((r - 0.5) / 0.5);
  return C.full + (1 - C.full) * (1 - Math.exp(-2 * (r - 1)));
}

const NEED_STOCK = { school: 'schoolPlaces', health: 'clinicVisits', leisure: 'leisurePlaces', culture: 'culturePlaces' } as const;
const playableIds = (s: GameState) => s.areas.filter((a) => a.access === 'playable').map((a) => a.id);
export type ByArea = Map<number, number>;

/** What an area's people ask of a service in a month: pupils, clinic visits, or people weighted by kind. */
export function serviceDemand(s: GameState, p: SliceParams, need: ServiceNeed): ByArea {
  return new Map(playableIds(s).map((a) => [a, s.pops.reduce((n, g) => n + (g.area === a ? groupDemand(g, p, need) : 0), 0)]));
}
export function groupDemand(g: PopGroup, p: SliceParams, need: ServiceNeed): number {
  const N = p.needs!;
  if (!N.weights[g.kind][need]) return 0;
  return need === 'school' ? lifeStages(g, p).pupils : g.size * N.per_person[need];
}

/** What each area can serve in a month: its share of the opening services, and what the city has added since. */
export function serviceCapacity(s: GameState, p: SliceParams, need: ServiceNeed): ByArea {
  const N = p.needs!, cut = 1 - (s.fiscal.austerity ?? 0);
  return new Map(playableIds(s).map((id) => {
    const a = s.areas.find((x) => x.id === id)!;
    const start = s.needs?.start.find((x) => x.area === id)?.[need] ?? 0;
    const added = a.facilities[NEED_STOCK[need]];
    if (need === 'leisure') {
      // a site an event set aside, and what the player laid out (zoning-and-redevelopment §3.3); a plan alone serves nobody
      const inArea = new Set(a.cells), paved = new Set(s.roads);
      const park = s.zones.reduce((n, z) => n + (z.area === id && z.use === 'park' && z.protected && !z.owner ? z.cellCount : 0), 0)
        + cellsOfRuns(s.parkLand ?? [], s.grid).filter((c) => inArea.has(c) && !paved.has(c)).length;
      // merchants already live off the villages, homes and shop zones: private, so the city's austerity never cuts them
      const posts = s.labour.servicePosts.find((x) => x.area === id), row = s.labour.jobs.find((x) => x.area === id && x.sector === 'services');
      const traders = posts && row && row.jobs > 0 ? (posts.formal + posts.informal) * (row.filled / row.jobs) : 0;
      return [id, (start + added + park * N.leisure.per_park_cell) * cut + traders * N.leisure.per_trader];
    }
    return [id, (start + added) * cut];
  }));
}

/**
 * The road distance in km between the playable areas, from the road cell nearest each area's middle. Areas no road
 * joins are absent. With `slow` (traffic-and-logistics §8) a jammed stretch counts as that much longer.
 */
export function areaDistances(s: GameState, network?: StartNetwork, slow?: (from: number, to: number) => number): Map<number, ByArea> {
  const w = s.grid.width, km = 0.1;                  // 100 m cells
  const roads = new Set([...(network?.routes ?? []).filter((r) => r.kind === 'road').flatMap((r) => r.cells), ...s.roads]);
  const gate = new Map<number, number>();
  for (const a of s.areas) {
    if (a.access !== 'playable') continue;
    let sx = 0, sy = 0;
    for (const c of a.cells) { sx += c % w; sy += Math.floor(c / w); }
    const mx = sx / a.cells.length, my = sy / a.cells.length;
    let best = Infinity;
    for (const c of a.cells) {
      if (!roads.has(c)) continue;
      const d = Math.abs((c % w) - mx) + Math.abs(Math.floor(c / w) - my);
      if (d < best) { best = d; gate.set(a.id, c); }
    }
  }
  const out = new Map<number, ByArea>(), apart = apartOf(s);
  for (const id of playableIds(s)) {
    const row: ByArea = new Map([[id, 0]]), from = gate.get(id);
    out.set(id, row);
    if (from === undefined) continue;
    const steps = new Map([[from, 0]]);
    if (slow) {
      const heap = new Heap();
      heap.push([0, from]);
      while (heap.size) {
        const [d, c] = heap.pop();
        if (-d > steps.get(c)!) continue;
        for (const n of roadJoins(roads, c, w, apart)) {
          const t = steps.get(c)! + slow(c, n);
          if (t < (steps.get(n) ?? Infinity)) { steps.set(n, t); heap.push([-t, n]); }
        }
      }
    } else {
      const queue = [from];
      for (let i = 0; i < queue.length; i++) for (const n of roadJoins(roads, queue[i]!, w, apart)) {
        if (!steps.has(n)) { steps.set(n, steps.get(queue[i]!)! + 1); queue.push(n); }
      }
    }
    for (const [other, cell] of gate) if (other !== id && steps.has(cell)) row.set(other, steps.get(cell)! * km);
  }
  return out;
}

/** How far apart the areas are for people on a purpose: in km, longer where last month's jams slowed them (traffic-and-logistics §8). */
export function travelDistances(s: GameState, p: SliceParams, network: StartNetwork | undefined, purpose: TripPurpose): Map<number, ByArea> {
  const T = p.traffic;
  if (!T?.felt || !s.traffic) return areaDistances(s, network);
  const k = T.peak_share[purpose] >= 0.5 ? 0 : 1, hop = hopSlowness(s.traffic, k);
  // the queue at a crossing, as the 100 m cells a cyclist would cover in that time
  const queue = new Map(s.traffic.crossings.map((c) => [c.cell, (queueMinutes(c.delay[k]!, T) * T.speed_kmh.bike) / 60 / 0.1]));
  const out = areaDistances(s, network, (a, b) => bikeSlowness(hop(a, b), T) + (queue.get(b) ?? 0));
  // the minutes a bus saves, as the kilometres a cyclist would cover in them; a trip never shrinks below a fifth
  for (const x of s.traffic.saved ?? []) {
    const row = out.get(x.from), d = row?.get(x.to);
    if (d !== undefined) row!.set(x.to, Math.max(d / 5, d - (x.minutes[k]! * T.speed_kmh.bike) / 60));
  }
  return out;
}
const TRIP_FOR = (need: ServiceNeed): TripPurpose => (need === 'school' ? 'school' : 'leisure');

export interface Catchment {
  /** Per area: what it asks for, what it gets (never above either side), and its cover ratio, which can pass 1. */
  demand: ByArea; served: ByArea; ratio: ByArea;
  /** Who goes where: the served amount from one area to another (Stage 2's school, health and leisure trips). */
  flows: { from: number; to: number; n: number }[];
}

/** How often people turned away try again: a few rounds place nearly all whom there is room for. */
const ROUNDS = 4;
/** One service need over the slice (§5): demand splits by capacity and distance, then each host serves what it can. */
export function catchment(s: GameState, p: SliceParams, need: ServiceNeed, distances: ReadonlyMap<number, ByArea>): Catchment {
  const beta = p.needs!.beta_per_km[need], demand = serviceDemand(s, p, need), capacity = serviceCapacity(s, p, need);
  const wants: { from: number; to: number; n: number }[] = [], asked: ByArea = new Map();
  for (const [from, d] of demand) {
    if (d <= 0) continue;
    const hosts = [...(distances.get(from) ?? new Map([[from, 0]]))].map(([to, km]) => ({ to, w: (capacity.get(to) ?? 0) * Math.exp(-beta * km) }));
    const all = hosts.reduce((n, h) => n + h.w, 0);
    if (all <= 0) continue;
    for (const h of hosts) if (h.w > 0) {
      const n = (d * h.w) / all;
      wants.push({ from, to: h.to, n });
      asked.set(h.to, (asked.get(h.to) ?? 0) + n);
    }
  }
  const served: ByArea = new Map(), reach: ByArea = new Map();
  const flows = wants.map((x) => {
    const fill = capacity.get(x.to)! / asked.get(x.to)!, n = x.n * Math.min(1, fill);
    served.set(x.from, (served.get(x.from) ?? 0) + n);
    reach.set(x.from, (reach.get(x.from) ?? 0) + x.n * fill);
    return { ...x, n };
  });
  // whoever a full place turns away goes on to one with room, near ones first (§5)
  const room = new Map([...capacity].map(([a, c]) => [a, c - Math.min(c, asked.get(a) ?? 0)] as const));
  for (let round = 0; round < ROUNDS; round++) {
    const next: { from: number; to: number; n: number }[] = [], want: ByArea = new Map();
    for (const [from, d] of demand) {
      const left = d - (served.get(from) ?? 0);
      if (left < 1) continue;
      const hosts = [...(distances.get(from) ?? new Map([[from, 0]]))].filter(([, km]) => km <= p.needs!.retry_km).map(([to, km]) => ({ to, w: (room.get(to) ?? 0) * Math.exp(-beta * km) }));
      const all = hosts.reduce((n, h) => n + h.w, 0);
      if (all <= 0) continue;
      for (const h of hosts) if (h.w > 0) {
        next.push({ from, to: h.to, n: (left * h.w) / all });
        want.set(h.to, (want.get(h.to) ?? 0) + (left * h.w) / all);
      }
    }
    if (!next.length) break;
    for (const x of next) {
      const n = x.n * Math.min(1, room.get(x.to)! / want.get(x.to)!), was = flows.find((f) => f.from === x.from && f.to === x.to);
      if (was) was.n += n; else flows.push({ ...x, n });
      served.set(x.from, (served.get(x.from) ?? 0) + n);
      reach.set(x.from, (reach.get(x.from) ?? 0) + n);
    }
    for (const [a, n] of want) room.set(a, Math.max(0, room.get(a)! - n));
  }
  return { demand, served, flows, ratio: new Map([...demand].filter(([, d]) => d > 0).map(([a, d]) => [a, (reach.get(a) ?? 0) / d])) };
}

/** What one more facility in an area would do (§8): the people who would gain a place somewhere, and the need it serves. */
export function facilityGain(s: GameState, p: SliceParams, facility: string, area: number, network?: StartNetwork): { need: ServiceNeed; people: number } | undefined {
  const stock = FACILITY_STOCK[facility as FacilityType], spec = p.works?.facilities[facility];
  if (!p.needs || !s.needs || !stock || !spec || !playableIds(s).includes(area)) return undefined;
  const need = SERVICE_NEEDS.find((k) => NEED_STOCK[k] === stock)!, distances = travelDistances(s, p, network, TRIP_FOR(need));
  const more = { ...s, areas: s.areas.map((a) => (a.id === area ? { ...a, facilities: { ...a.facilities, [stock]: a.facilities[stock] + spec.capacity } } : a)) };
  const served = (x: GameState) => [...catchment(x, p, need, distances).served.values()].reduce((n, v) => n + v, 0);
  return { need, people: Math.max(0, Math.round((served(more) - served(s)) / (need === 'school' ? 1 : p.needs.per_person[need]))) };
}

/** Work (§5): the employed share, times the wage against what the kind expects that month. */
export function workScore(s: GameState, g: PopGroup, p: SliceParams): number {
  const N = p.needs!, force = labourForce(g, p);
  if (force <= 0) return 0;
  const employed = Math.min(1, SECTORS.reduce((n, sec) => n + g.employed[sec], 0) / force);
  const expected = N.expected_wage[g.kind] * Math.pow(1 + (p.migration.inland_wage_growth_month ?? 0), s.date - s.scenario.start);
  // §17: with living levels at work, what pay buys against what people expect replaces the bare wage
  const content = p.feedback ? contentment(g) : undefined;
  // traffic-and-logistics §8: a long way to work wears people out
  const F = p.traffic?.felt, minutes = F ? s.traffic?.commute.find((c) => c.area === g.area)?.minutes ?? 0 : 0;
  const tired = F ? Math.min(F.tired_max, F.tired_per_min * Math.max(0, minutes - F.tired_from_min)) : 0;
  return employed * (content ?? needCurve(g.wage / expected, N.curve)) * (1 - tired);
}

/** Housing (§5): beds for the people who share them; for renters, half of it is the rent against the wage. */
export function housingScore(s: GameState, g: PopGroup, p: SliceParams): number {
  const N = p.needs!, m = s.housing.find((x) => x.area === g.area);
  if (!m) return 0;
  if (!isMigrant(g.kind)) {
    const flats = flatBeds(s, g.area, p), inFlats = g.kind !== 'villager';
    const beds = inFlats ? flats.beds : Math.max(0, m.beds.local - flats.beds), people = inFlats ? flats.people : Math.max(0, m.occupants.local - flats.people);
    return needCurve(people > 0 ? beds / people : 1, N.curve);
  }
  const space = needCurve(m.crowding > 0 ? 1 / m.crowding : 1, N.curve);
  if (p.feedback && g.living) return space;           // §17: the rent is already in the living level
  const burden = g.wage > 0 ? (m.rent * p.housing.m2_per_bed.village_rental) / Math.max(1, m.crowding) / g.wage : 1;   // people who share a bed share its rent
  return (space + needCurve(burden > 0 ? N.fair_rent_share / burden : 2, N.curve)) / 2;
}

/** The need that weighs most on a group: its lowest score among those that matter to it (§6). */
export function worstNeed(g: Pick<PopGroup, 'kind' | 'needs'>, p: SliceParams): NeedKind | undefined {
  const N = p.needs;
  if (!N || !g.needs) return undefined;
  return NEEDS.filter((k) => g.needs![k] !== undefined && N.weights[g.kind][k] >= N.matters_from)
    .sort((a, b) => g.needs![a]! - g.needs![b]!)[0];
}

/** Where a group's mood is heading (§6): the weighted mean, pulled toward its worst need. */
export function targetMood(g: Pick<PopGroup, 'kind' | 'needs'>, p: SliceParams): number {
  const N = p.needs!, w = N.weights[g.kind], active = NEEDS.filter((k) => g.needs?.[k] !== undefined && w[k] > 0);
  const total = active.reduce((n, k) => n + w[k], 0);
  if (total <= 0) return 0.5;
  const mean = active.reduce((n, k) => n + w[k] * g.needs![k]!, 0) / total, worst = worstNeed(g, p);
  return (1 - N.bottleneck) * mean + N.bottleneck * (worst ? g.needs![worst]! : mean);
}

/**
 * §7: once a year the opening schools of an area whose children go without take in more, up to a school's full size.
 * The city pays for the new places month by month as it does in its own schools; the rooms cost it nothing.
 */
function growOldSchools(s: GameState, p: SliceParams, cover: ByArea): void {
  const O = p.needs!.old_schools, F = p.works?.facilities.school;
  if (!O || s.date === s.scenario.start || (s.date - s.scenario.start) % 12 !== 0) return;
  for (const x of s.needs!.start) {
    if ((cover.get(x.area) ?? 1) >= 1) continue;
    const first = (x.firstSchool ??= x.school), more = Math.min(Math.round(first * O.full), Math.round(x.school * (1 + O.growth_year))) - x.school;
    if (more <= 0) continue;
    x.school += more;
    if (!F) continue;
    const wage = s.labour.wage.state, price = cityPrices(s), createdBy = `needs.old_schools.${x.area}`;
    addObligation(s, { kind: 'payroll', perMonth: (more / F.capacity) * (F.staff ?? 0) * wage, index: 'wages', baseWage: wage, from: s.date + 1, createdBy });
    addObligation(s, { kind: 'service', perMonth: more * (F.service_per_place_month ?? 0) * price, index: 'prices', baseWage: price, from: s.date + 1, createdBy });
  }
}

/** The month's scores and moods, after families have moved. No draws. */
export const scoreNeeds = (p: SliceParams, network?: StartNetwork) => (ctx: TickContext): void => {
  const N = p.needs, s = ctx.state;
  if (!N) return;
  // the opening services (§5): a share of what the start's people ask for, where they live; an area that joins later brings its own
  const needs0 = (s.needs ??= { start: [] }), fresh = playableIds(s).filter((id) => !needs0.start.some((x) => x.area === id));
  if (fresh.length) {
    const by = Object.fromEntries(SERVICE_NEEDS.map((k) => [k, serviceDemand(s, p, k)])) as Record<ServiceNeed, ByArea>;
    needs0.start.push(...fresh.map((area) => ({ area,
      ...Object.fromEntries(SERVICE_NEEDS.map((k) => [k, Math.round(by[k].get(area)! * N.start_coverage[k])])) as Record<ServiceNeed, number> })));
  }
  const far = { school: travelDistances(s, p, network, 'school'), leisure: travelDistances(s, p, network, 'leisure') };
  const cover = Object.fromEntries(SERVICE_NEEDS.map((k) => [k, catchment(s, p, k, far[k === 'school' ? 'school' : 'leisure']).ratio])) as Record<ServiceNeed, ByArea>;
  growOldSchools(s, p, cover.school);
  for (const g of s.pops) {
    const first = g.needs === undefined;
    if (g.size === 0 || g.kind === 'hk_manager') { delete g.needs; continue; }
    const needs: Partial<Record<NeedKind, number>> = { housing: housingScore(s, g, p) };
    // a group that only came this month has not been through the job market yet
    if (g.underSix[0] < g.size) needs.work = workScore(s, g, p);
    for (const k of SERVICE_NEEDS) if (groupDemand(g, p, k) > 0) needs[k] = needCurve(cover[k].get(g.area) ?? 0, N.curve);
    g.needs = needs;
    const target = targetMood(g, p);
    g.mood = first ? target : g.mood + N.mood_speed * (target - g.mood);
  }
  for (const a of s.areas) {
    if (a.access !== 'playable') continue;
    let sum = 0, n = 0;
    for (const g of s.pops) if (g.area === a.id && g.needs) {
      const xs = SERVICE_NEEDS.flatMap((k) => (g.needs![k] === undefined ? [] : [g.needs![k]!]));
      if (xs.length) { sum += (g.size * xs.reduce((x, y) => x + y, 0)) / xs.length; n += g.size; }
    }
    a.serviceGap = n > 0 ? 1 - sum / n : 0;
  }
};
