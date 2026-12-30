/**
 * Organic growth (buildings-and-construction §13.3, R3): on serviced land a road reaches, small processing firms,
 * private shop builders and work units build without a card; village households add informal shops. Nobody here is
 * paid from the city's ledger. Run inside tick step 4, after the month's cohort work and the village rental starts.
 * Deterministic: no draw.
 */
import { buildableNow } from './fill.js';
import { newSpending } from './feedback.js';
import { SECTORS, USE_OF } from './enums.js';
import { neighbourGround, neighbourPace, visitors, type Neighbour } from './neighbours.js';
import { intensityOf, quotaParams, zonePowerKw, type GrowthParams, type EstateParams, type OfficeParams, type OrganicStream, type SliceParams, type WorksParams } from './params.js';
import { modifierFactor } from './modifiers.js';
import { largestRemainder } from './round.js';
import type { StartNetwork } from './sites.js';
import type { BlockStock, Cohort, GameState, OrganicBuilder, ServicePosts, Zone } from './state.js';
import type { TickContext } from './step.js';
import { bedM2, bedsByPool, newFlatM2, villageM2 } from './systems/common.js';
import { createFirm, orderFactor, prospectiveShare, sizeOffer } from './systems/industry.js';
import { ACTIVE_UTILITIES, SOURCE_KINDS, liveOrder, ownPlots, spatialViews } from './works.js';
import { cellsOfRuns, runsOfCells } from './zones.js';
import { flatBeds, organisationPeople } from './households.js';
import { addServicedLand, buildPrices, cityFlatCostPerM2, moneyForProjects, payProject } from './fiscal.js';
import { estateLevy, payEstate } from './home-services.js';
import { reachClasses } from './reach.js';
import { netLand, sumLand, type CellLand } from './land.js';
import { emptyHallsM2, isEstate, placeFloor, setLandTier, takeHall, tierShortfallM2, zoneBuiltM2 } from './floor.js';
import { freightNetwork, type FreightContent } from './freight.js';

export interface GrowthContent { network: StartNetwork; buildable?: { cells: Uint32Array }; freight?: FreightContent }

type GrowthUse = 'industrial' | 'commercial' | 'residential';
const isGrowthUse = (u: string): u is GrowthUse => u === 'industrial' || u === 'commercial' || u === 'residential';

function inSorted(sorted: Uint32Array, v: number): boolean {
  let lo = 0, hi = sorted.length - 1;
  while (lo <= hi) {
    const m = (lo + hi) >> 1, x = sorted[m]!;
    if (x === v) return true;
    if (x < v) lo = m + 1; else hi = m - 1;
  }
  return false;
}

/** Each zone's developable cells (§13.3): buildable, serviced and within a road's reach, with land a road leaves free. */
export function developableCells(s: GameState, g: GrowthContent): Map<number, number[]> {
  const views = spatialViews(s, g.network);
  const served = new Set(cellsOfRuns(s.servicedLand, s.grid));
  const land = netLand(s, g.network), buildable = buildableNow(s, g.buildable);
  const out = new Map<number, number[]>();
  for (const z of s.zones) {
    out.set(z.id, cellsOfRuns(z.runs, s.grid).filter((c) =>
      served.has(c) && views.frontage.has(c) && (!buildable || inSorted(buildable.cells, c)) && land(c) > 0));
  }
  return out;
}

/** A zone's developable land in m² (§13.4): its developable cells, less what roads take and what a lower tier holds back. */
export const zoneLandM2 = (s: GameState, z: Zone, cells: readonly number[], land: CellLand, G: GrowthParams | undefined): number =>
  sumLand(cells, land) - tierShortfallM2(s, z, cells, land, G);
export function developableLand(s: GameState, g: GrowthContent, G?: GrowthParams, cells = developableCells(s, g)): Map<number, number> {
  const land = netLand(s, g.network);
  return new Map(s.zones.map((z) => [z.id, zoneLandM2(s, z, cells.get(z.id) ?? [], land, G)]));
}

/** A utility amount by area: the placed sources' supply to the firms there (phase1-slice §5.11). */
export type AreaSupply = Map<number, { power: number; water: number }>;

/**
 * What placed sources deliver to each area's firms (phase1-slice §5.11). Each zone with firms that `counts` demands
 * their need (and `extra`'s, for a firm not yet sited), spread evenly over its developable cells; supply is
 * allocated on the road components (b&c §13.1) and each zone's share is summed into its area. Without a placed
 * source this is empty, and nothing is computed.
 */
export function placedSupply(s: GameState, g: GrowthContent, counts: (f: GameState['firms'][number]) => boolean,
  extra?: { zone: number; kw: number; m3: number }): AreaSupply {
  const out: AreaSupply = new Map();
  // R8c (§5.5): power is the one active utility; its distributing structures are substations (and R2 power sources)
  if (!s.structures.some((x) => SOURCE_KINDS.power.includes(x.kind))) return out;
  const cells = developableCells(s, g);
  const demand = { power: new Map<number, number>(), water: new Map<number, number>() };
  for (const z of s.zones) {
    const cs = cells.get(z.id) ?? [];
    if (!cs.length) continue;
    let kw = 0, m3 = 0;
    for (const f of s.firms) if (f.zone === z.id && counts(f)) { kw += f.powerKw; m3 += f.waterM3Day; }
    if (extra?.zone === z.id) { kw += extra.kw; m3 += extra.m3; }
    for (const [u, need] of ([['power', kw], ['water', m3]] as const).filter(([u]) => ACTIVE_UTILITIES.includes(u))) {
      const split = largestRemainder(Math.ceil(need), cs.map(() => 1));
      cs.forEach((c, i) => { if (split[i]! > 0) demand[u].set(c, split[i]!); });
    }
  }
  if (!demand.power.size && !demand.water.size) return out;
  const views = spatialViews(s, g.network, { demand });
  for (const z of s.zones) {
    let power = 0, water = 0;
    for (const c of cells.get(z.id) ?? []) { power += views.supply.power.get(c) ?? 0; water += views.supply.water.get(c) ?? 0; }
    if (!power && !water) continue;
    const a = out.get(z.area) ?? { power: 0, water: 0 };
    out.set(z.area, { power: a.power + power, water: a.water + water });
  }
  return out;
}

/** A zone's room for organic floor (§13.3): developable land (`developableLand`, m²) × far, less what is built or building. */
export function zoneRoomM2(s: GameState, z: Zone, landM2: number, G: GrowthParams): number {
  if (!isGrowthUse(z.use) || landM2 === 0) return 0;
  return Math.max(0, Math.floor(landM2 * G.far[z.use] * intensityOf(G, z).far - zoneBuiltM2(s, z.id)));
}

/**
 * Service jobs the new spending supports, by playable area (§13.3): spending from last month's matching above what
 * the start's base jobs at their starting wages would spend, split over areas by where the spenders live.
 */
export function inducedServiceJobs(s: GameState, p: SliceParams): Map<number, number> {
  const G = p.growth!;
  // R11b (§5.14): the service job's threshold follows the wage level (Phase 1 has no price level), so nominal drift
  // alone does not invent service jobs; real spending above the start's reference still does
  const scale = p.labour.wage_start.services > 0 ? Math.max(0.01, s.labour.wage.services / p.labour.wage_start.services) : 1;
  const areas = s.areas.filter((a) => a.access === 'playable').map((a) => a.id);
  const guests = new Map<number, number>();            // semi-independent-zones.md §4: visitors' money, where their park is
  for (const n of s.neighbours ?? []) {
    const jobs = visitors(s, p, n).jobs, area = jobs ? s.zones.find((z) => z.owner === n.id)?.area : undefined;
    if (area !== undefined) guests.set(area, (guests.get(area) ?? 0) + jobs);
  }
  const jobsFrom = (yuan: number, by: ReadonlyMap<number, number>) => {
    const jobs = Math.floor(yuan / (G.services.spend_per_job_month * scale) + 1e-9);
    const split = largestRemainder(jobs, areas.map((a) => Math.max(0, by.get(a) ?? 0)));
    return new Map(areas.map((a, i) => [a, split[i]! + (guests.get(a) ?? 0)]));
  };
  // needs-and-mood §17: what people really spent last month, as far as it stays in the city
  if (p.feedback) {
    const x = newSpending(s, p);
    return jobsFrom(x.total * p.feedback.spending.local_share, x.byArea);
  }
  const spend = new Map<number, number>();
  let total = 0, ref = 0;
  // wages earned outside services only (the basic-sector rule, R4): service posts come from this spending
  for (const g of s.pops) {
    let w = 0;
    for (const sec of SECTORS) if (sec !== 'services') w += g.employed[sec] * s.labour.wage[sec];
    spend.set(g.area, (spend.get(g.area) ?? 0) + w * G.spend_share);
    total += w * G.spend_share;
  }
  // the base economy's own spending at today's wages: it creates no service jobs, only real growth above it does
  for (const j of s.labour.baseJobs) if (j.sector !== 'services') ref += j.jobs * s.labour.wage[j.sector] * G.spend_share;
  return jobsFrom(Math.max(0, total - ref), spend);
}

const sumM2 = (b: BlockStock, f: (c: Cohort) => boolean, m2 = (c: Cohort) => c.m2) => b.cohorts.reduce((n, c) => n + (f(c) ? m2(c) : 0), 0);
const building = (c: Cohort) => c.stage === 'under_construction' || c.stage === 'completed';
const isPrivateShop = (c: Cohort) => c.builder === 'private' && c.archetype === 'shop_market';
const isVillageShop = (c: Cohort) => c.builder === 'village_household' && c.archetype === 'shop_market';

/** The commercial target (§13.3): shop floor the formal share of the induced service jobs wants, over the slice. */
export function commercialTargetM2(induced: ReadonlyMap<number, number>, G: GrowthParams): number {
  let jobs = 0;
  for (const n of induced.values()) jobs += n;
  return Math.floor(jobs * G.services.formal_share * G.services.m2_per_job);
}

/**
 * Occupied private shop floor by zone (§13.3), derived, never stored: completed shop floor is occupied up to the
 * commercial target, zone by zone in id order.
 */
export function shopOccupancy(s: GameState, target: number): Map<number, number> {
  const byZone = new Map<number, number>();
  for (const b of s.blocks) for (const c of b.cohorts) {
    if (c.stage === 'completed' && isPrivateShop(c) && c.zone !== undefined) byZone.set(c.zone, (byZone.get(c.zone) ?? 0) + c.m2);
  }
  const out = new Map<number, number>();
  let left = target;
  for (const [zone, m2] of [...byZone].sort((a, b) => a[0] - b[0])) {
    const take = Math.min(m2, Math.max(0, left));
    out.set(zone, take);
    left -= take;
  }
  return out;
}

/**
 * Service posts by area (phase1-slice §5.11), from last month's matching: formal posts on the area's occupied private
 * shop floor, informal posts where the spenders live. Neither exceeds its share of the induced service jobs.
 */
export function servicePosts(s: GameState, p: SliceParams): ServicePosts[] {
  const G = p.growth!;
  const induced = inducedServiceJobs(s, p);
  const occupied = shopOccupancy(s, commercialTargetM2(induced, G));
  const areaOfZone = new Map<number, number>();
  for (const b of s.blocks) for (const c of b.cohorts) if (c.zone !== undefined && isPrivateShop(c)) areaOfZone.set(c.zone, b.area);
  const formalM2 = new Map<number, number>();
  for (const [z, m2] of occupied) { const a = areaOfZone.get(z)!; formalM2.set(a, (formalM2.get(a) ?? 0) + m2); }
  const out: ServicePosts[] = [];
  for (const [area, n] of induced) {
    const formal = Math.floor((formalM2.get(area) ?? 0) / G.services.m2_per_job + 1e-9);
    const informal = Math.floor(n * (1 - G.services.formal_share) + 1e-9);
    if (formal || informal) out.push({ area, formal, informal });
  }
  return out;
}

function startCohort(ctx: TickContext, b: BlockStock, c: Omit<Cohort, 'era' | 'stage'>, builder: OrganicBuilder): void {
  const s = ctx.state;
  b.cohorts.push({ era: b.cohorts[0]?.era ?? 0, stage: 'under_construction', ...c, builder });
  b.events.push({ date: s.date, kind: 'start', use: c.use, m2: c.m2, builder });
  ctx.events.push({ step: 'construction', kind: 'organic_start', detail: { area: b.area, archetype: c.archetype, m2: c.m2, builder,
    ...(c.zone !== undefined ? { zone: c.zone } : {}) } });
}

/** Split m² over zones by their room, one cohort each (largest remainder, ties to the lower id). */
function startInZones(ctx: TickContext, p: SliceParams, zones: { z: Zone; room: number }[], m2: number, archetype: 'shop_market' | 'dormitory' | 'state_flats' | 'office' | 'standard_factory',
  builder: OrganicBuilder, months: number): number {
  const s = ctx.state;
  let levy = 0;                                        // needs-and-mood §18: what they paid towards the blocks' schools and clinics
  const split = largestRemainder(m2, zones.map((x) => x.room));
  zones.forEach(({ z }, i) => {
    const n = split[i]!;
    const b = s.blocks.find((x) => x.area === z.area);
    if (n <= 0 || !b) return;
    if (archetype === 'state_flats') levy += payEstate(s, p, z, n);
    const extra = archetype === 'state_flats' ? Math.round(n * (1 - p.housing.m2_per_bed.state_flats / newFlatM2(s, p))) : 0;
    startCohort(ctx, b, { use: USE_OF[archetype], legality: 'permitted', m2: n, ...(extra > 0 ? { extraM2: extra } : {}), archetype, zone: z.id,
      due: s.date + months, workDone: 0, workTotal: months }, builder);
  });
  return levy;
}
/** How much dearer a flat is over these zones, by their room: 1, or more where blocks bring their own school and clinic. */
function withLevy(s: GameState, p: SliceParams, zones: { z: Zone; room: number }[]): number {
  const room = zones.reduce((n, x) => n + x.room, 0);
  return room > 0 && zones.some((x) => x.z.services?.on) ? 1 + zones.reduce((n, x) => n + x.room * estateLevy(s, p, x.z), 0) / room : 1;
}

/** The same, but land somebody bought is built on first; the rest goes to the city's own land. */
function startSoldFirst(ctx: TickContext, p: SliceParams, zones: { z: Zone; room: number }[], m2: number, archetype: 'shop_market' | 'office', builder: OrganicBuilder, months: number): void {
  const sold = zones.filter((x) => x.z.sale), first = Math.min(m2, sold.reduce((n, x) => n + x.room, 0));
  if (first > 0) startInZones(ctx, p, sold, first, archetype, builder, months);
  if (m2 > first) startInZones(ctx, p, zones.filter((x) => !x.z.sale), m2 - first, archetype, builder, months);
}

/** What a stream wants in an ordinary month, in m² of floor: orders, the regime and the SEZ's priority. Timed modifiers come on top. */
function streamDemand(s: GameState, p: SliceParams, I: OrganicStream): number {
  const factor = I.regime_factor[s.fiscal.regime] ?? I.regime_factor.default!;
  // R10c: the SEZ's first priority steers a stream that names priority factors
  const PF = I.priority_factor;
  const priority = PF ? (s.sez.priority !== undefined ? PF[s.sez.priority] : undefined) ?? PF.default! : 1;
  return I.floor_m2_per_month * p.industry.order_index * orderFactor(s) * factor * priority;
}

/**
 * One organic firm stream (b&c §13.3; R10b, §5.13): its banked demand becomes owner-built firms of `I.firm_jobs` in the
 * industrial zone with the most room that its area could supply. `bank` names the stream's carry in `s.growth`.
 */
function organicFirms(ctx: TickContext, p: SliceParams, g: GrowthContent, I: OrganicStream,
  bank: 'carry' | 'collectiveCarry' | 'commercialCarry' | Neighbour, room: (z: Zone) => number, quota = 1): void {
  const s = ctx.state, by = typeof bank === 'string' ? undefined : bank;   // a neighbour's stream keeps to its own blocks
  let carry = (typeof bank === 'string' ? s.growth[bank] ?? 0 : bank.bank.factories) + streamDemand(s, p, I) * modifierFactor(s, 'firm_demand') * quota;   // R10d (§5.13): the import quota setting's demand factor
  const use = I.zone_use ?? 'industrial';
  let reached: Set<number> | undefined | null = I.gateway_reach ? null : undefined;   // null: not computed yet
  const offer = sizeOffer(p, I.archetype, I.ownership, I.firm_jobs);
  const need = offer.floorM2 + offer.dormM2;
  // R9 backlog brake (b&c §13.3): a zone's firms' factory and dormitory floor still under construction
  const firmZone = new Map(s.firms.map((f) => [f.id, f.zone]));
  const backlog = new Map<number, number>();
  for (const b of s.blocks) for (const c of b.cohorts) {
    if (c.stage !== 'under_construction' || c.firm === undefined) continue;
    const z = firmZone.get(c.firm);
    if (z !== undefined) backlog.set(z, (backlog.get(z) ?? 0) + c.m2);
  }
  const E = by || use !== 'industrial' ? undefined : p.growth!.estates;
  while (carry >= offer.floorM2) {
    // b&c §13.3: a hall that stands ready goes first, the emptiest estate before the others
    let hall: Zone | undefined, empty = 0;
    if (E) for (const z of s.zones) {
      if (z.use !== use || z.owner || z.sale) continue;
      const m2 = emptyHallsM2(s, z.id), kw = zonePowerKw(p.growth, z, offer.powerKw);
      if (m2 >= offer.floorM2 && m2 > empty && room(z) >= offer.dormM2 && prospectiveShare(s, z.area, kw, offer.waterM3Day,
        placedSupply(s, g, () => true, { zone: z.id, kw, m3: offer.waterM3Day })) >= I.min_utility_share) { hall = z; empty = m2; }
    }
    if (E && hall) {
      const f = createFirm(s, p, offer, { premises: 'new_factory', area: hall.area, zone: hall.id, hallMonths: E.fit_out_months });
      f.origin = 'organic';
      takeHall(s, hall.id, f.floorM2, (r) => { r.firm = f.id; delete r.builder; });
      const b = s.blocks.find((x) => x.area === f.area)!;
      b.cohorts.push({ era: b.cohorts[0]?.era ?? 0, use: USE_OF.standard_factory, stage: 'completed', legality: 'permitted', m2: f.floorM2, archetype: 'standard_factory' });
      carry -= offer.floorM2;
      ctx.events.push({ step: 'construction', kind: 'organic_firm', detail: { firm: f.id, zone: hall.id, area: hall.area, hall: true } });
      continue;
    }
    let best: Zone | undefined, bestRoom = 0;
    if (reached === null && s.zones.some((z) => z.use === use)) reached = gatewayAreas(s, g);
    for (const z of s.zones) {
      if (z.use !== use || z.owner !== by?.id || z.sale || (reached && !reached.has(z.area))) continue;
      if (I.max_backlog_m2 !== undefined && (backlog.get(z.id) ?? 0) > I.max_backlog_m2) continue;
      const r = room(z);
      // a builder puts up no factory its area could not supply: every firm there open, this one too
      const kw = zonePowerKw(p.growth, z, offer.powerKw);   // R8b (§5.3): the tier's power, as createFirm will set it
      if (r >= need && r > bestRoom && prospectiveShare(s, z.area, kw, offer.waterM3Day,
        placedSupply(s, g, () => true, { zone: z.id, kw, m3: offer.waterM3Day })) >= I.min_utility_share) {
        best = z; bestRoom = r;
      }
    }
    if (!best) { carry = offer.floorM2; break; }
    const f = createFirm(s, p, offer, { premises: 'new_factory', area: best.area, zone: best.id });
    f.origin = 'organic';
    // its own crews build it, not the city's pool (projects.ts, pooledCohort)
    if (by) for (const c of s.blocks.find((b) => b.area === best!.area)!.cohorts) if (c.firm === f.id) c.builder = 'organisation';
    backlog.set(best.id, (backlog.get(best.id) ?? 0) + need);   // its own floor is now under construction
    carry -= offer.floorM2;
    ctx.events.push({ step: 'construction', kind: 'organic_firm', detail: { firm: f.id, zone: best.id, area: best.area } });
  }
  carry = Math.round(carry * 1e6) / 1e6;
  if (typeof bank === 'string') s.growth[bank] = carry; else bank.bank.factories = carry;
}

/**
 * R10c (§5.13): the playable areas with a road path to a Hong Kong gateway (§5.12's widest path, capacity > 0).
 * Without the freight content every area counts, so a run without gateways is not held back.
 */
export function gatewayAreas(s: GameState, g: GrowthContent): Set<number> | undefined {
  if (!g.freight) return undefined;
  const net = freightNetwork(s, g.freight);
  const out = new Set<number>();
  for (const a of s.areas) {
    if (a.access !== 'playable') continue;
    if (g.freight.gateways.some((x) => x.faces === 'hong_kong' && net.path(a.id, x).capacity > 0)) out.add(a.id);
  }
  return out;
}

/** The month's organic pass (§13.3). */
export function growthPass(ctx: TickContext, p: SliceParams, g: GrowthContent): void {
  const s = ctx.state;
  const G = p.growth!;
  const land = developableLand(s, g, G);
  const room = (z: Zone) => zoneRoomM2(s, z, land.get(z.id) ?? 0, G);

  // 1. industrial: banked demand becomes owner-built firms in the zone with the most room; R10b (§5.13): processing
  // firms, then local collectives, each from its own bank, sharing the zones' room and backlog
  organicFirms(ctx, p, g, G.industrial, 'carry', room);
  if (G.collective) organicFirms(ctx, p, g, G.collective, 'collectiveCarry', room);
  if (G.estates && s.events.unlocked.includes(ESTATES_KEY)) estates(ctx, p, g, G.estates, room);
  // R10c (§5.13): trading firms on commercial zones with a road path to a Hong Kong gateway, before the private shops
  if (G.commercial) organicFirms(ctx, p, g, G.commercial, 'commercialCarry', room, quotaParams(p, s.policy.importQuota).demand_factor);

  // 2. commercial: private shop floor toward the target the induced spending sets
  const induced = inducedServiceJobs(s, p);
  const target = commercialTargetM2(induced, G);
  const shopStock = s.blocks.reduce((n, b) => n + sumM2(b, (c) => building(c) && isPrivateShop(c)), 0);
  const shopZones = s.zones.filter((z) => z.use === 'commercial' && !z.owner && z.sale !== 'offered').map((z) => ({ z, room: room(z) })).filter((x) => x.room > 0);
  const shopRoom = shopZones.reduce((n, x) => n + x.room, 0);
  const shops = Math.floor(Math.min(Math.max(0, target - shopStock) * G.response, shopRoom));
  if (shops > 0) startSoldFirst(ctx, p, shopZones, shops, 'shop_market', 'private', G.build_months);
  if (G.offices) offices(ctx, p, G.offices, room, land, G);

  // 3. residential: work units answer rental pressure in their own area with dormitories
  for (const m of s.housing) {
    // demand crowding (phase1-slice §5.11): the occupants and last month's turned-away arrivals
    if ((m.occupants.rental + m.turnedAway) / Math.max(1, m.beds.rental) < G.residential.min_crowding) continue;
    const zones = s.zones.filter((z) => z.use === 'residential' && z.housing !== 'family' && !z.owner && !z.sale && z.area === m.area).map((z) => ({ z, room: room(z) }))
      .filter((x) => x.room > 0);
    if (!zones.length) continue;
    const b = s.blocks.find((x) => x.area === m.area);
    if (!b) continue;
    const unmet = Math.max(0, m.occupants.rental + m.turnedAway - bedsByPool(b, p).rental - pipelineRentalBeds(b, p));
    const m2 = Math.floor(Math.min(unmet * p.housing.m2_per_bed.dormitory * G.response, zones.reduce((n, x) => n + x.room, 0)));
    if (m2 > 0) startInZones(ctx, p, zones, m2, 'dormitory', 'work_unit', G.build_months);
  }

  developerFlats(ctx, p, g, room);
  cityFlats(ctx, p, g, room);
  organisationFlats(ctx, p, room);
  neighbourFloor(ctx, p, g);

  // 4. village shops: informal floor where the spenders live, under the village cap and the M2 legality rule
  const vb = p.village_build;
  for (const b of s.blocks) {
    const plot = s.villagePlots.find((v) => v.area === b.area);
    const villagers = s.pops.find((x) => x.area === b.area && x.kind === 'villager')?.size ?? 0;
    if (!plot || plot.footprintM2 <= 0 || villagers <= 0 || s.date < (plot.noBuildUntil ?? 0)) continue;
    const want = (induced.get(b.area) ?? 0) * (1 - G.services.formal_share) * G.village_shops.m2_per_job;
    const stock = sumM2(b, (c) => building(c) && isVillageShop(c));
    const era = b.cohorts[0]?.era ?? 0;
    const maxFloors = Math.min(p.eras[era]!.structural_max_floors, vb.enforcement_max_floors[s.policy.enforcement]);
    const now = villageM2(b, ['completed', 'under_construction']);
    const start = Math.floor(Math.min(Math.max(0, want - stock) * G.response, Math.max(0, plot.footprintM2 * maxFloors - now)));
    if (start <= 0) continue;
    const permitted = Math.min(start, Math.max(0, Math.floor(plot.footprintM2 * vb.legal_floors - now)));
    for (const [m2, legality] of [[permitted, 'permitted'], [start - permitted, 'unpermitted_tolerated']] as const) {
      if (m2 <= 0) continue;
      startCohort(ctx, b, { use: USE_OF.shop_market, legality, m2, archetype: 'shop_market', due: s.date + vb.duration_months,
        workDone: 0, workTotal: vb.duration_months }, 'village_household');
    }
  }
}

/** The unlock that lets development companies build estates: content dates it, never the code. */
export const ESTATES_KEY = 'industry.estates';

/**
 * Factory estates (b&c §13.3): development companies put up standard halls on the factory zones before a tenant signs,
 * on bank loans and with their own contractors, while the empty ones are few beside what the renting firms ask for.
 */
function estates(ctx: TickContext, p: SliceParams, g: GrowthContent, E: EstateParams, room: (z: Zone) => number): void {
  const s = ctx.state, G = p.growth!;
  const wanted = E.ahead_months * [G.industrial, G.collective].reduce((n, I) => n + (I ? streamDemand(s, p, I) : 0), 0);
  const unlet = s.blocks.reduce((n, b) => n + sumM2(b, (c) => building(c) && isEstate(c)), 0);
  const own = s.zones.filter((z) => z.use === 'industrial' && !z.owner && !z.sale).map((z) => ({ z, free: room(z) }));
  const zones = own.map((x) => ({ z: x.z, room: Math.floor(x.free * E.zone_share) })).filter((x) => x.room >= E.min_m2);
  // what they can pay for: the first money, then more for every m² finished, let or empty
  const under = s.blocks.reduce((n, b) => n + sumM2(b, (c) => isEstate(c) && c.stage === 'under_construction'), 0);
  const finished = unlet - under + s.firms.reduce((n, f) => n + (f.rents ? f.floorM2 : 0), 0);
  const start = Math.min(Math.max(0, wanted - unlet) * G.response, Math.max(0, E.first_m2 + E.reinvest * finished - under));
  if (zones.reduce((n, x) => n + x.room, 0) < start) estateGround(s, g, E, own, p.works);     // ready for next month's halls
  const m2 = Math.floor(Math.min(start, zones.reduce((n, x) => n + x.room, 0)));
  if (m2 < E.min_m2) return;
  // whole halls on as few zones as it takes, the roomiest first
  let left = m2;
  for (const x of zones.sort((a, b) => b.room - a.room || a.z.id - b.z.id)) {
    const here = Math.min(left, x.room);
    if (here < E.min_m2) break;
    startInZones(ctx, p, [x], here, 'standard_factory', 'organisation', E.build_months);
    left -= here;
  }
}

/**
 * The companies' own ground (b&c §13.3): with too little factory land ready, they prepare more themselves, on the zone
 * with the most room first so that a whole hall fits, nearest the road first. They pay for the work and the villagers'
 * compensation. Ground the city has works on is left to the city.
 */
function estateGround(s: GameState, g: GrowthContent, E: EstateParams, zones: readonly { z: Zone; free: number }[], W?: WorksParams): void {
  let left = E.prepare_cells_month;
  if (left <= 0) return;
  const open = preparable(s, g, W);
  for (const { z } of [...zones].sort((a, b) => b.free - a.free || a.z.id - b.z.id)) {
    if (left <= 0) return;
    const cells = open(z).slice(0, left).sort((a, b) => a - b);
    if (!cells.length) continue;
    left -= cells.length;
    addServicedLand(s, runsOfCells(cells, s.grid.width));
    setLandTier(s, cells, z.intensity ?? 'standard');
    s.requisitioned = [...new Set([...s.requisitioned, ...cells])].sort((a, b) => a - b);
  }
}

/** The cells of a zone a company could prepare now, nearest the road first: buildable, within a road's reach, with no works or water. */
export function preparable(s: GameState, g: GrowthContent, W?: WorksParams): (z: Zone) => number[] {
  const { frontage } = spatialViews(s, g.network), land = netLand(s, g.network), buildable = buildableNow(s, g.buildable);
  const busy = new Set([...cellsOfRuns(s.servicedLand, s.grid), ...s.cellWorks.map((w) => w.cell), ...(s.settling ?? []).map((x) => x.cell), ...s.worksOrders.flatMap((o) => (liveOrder(o) ? (o.path ?? []).map((q) => q.cell) : [])), ...ownPlots(s, W)]);
  return (z) => cellsOfRuns(z.runs, s.grid)
    .filter((c) => !busy.has(c) && frontage.has(c) && land(c) > 0 && (!buildable || inSorted(buildable.cells, c)))
    .sort((a, b) => frontage.get(a)!.depth - frontage.get(b)!.depth || a - b);
}

/** The most floor offices, hotels and warehouses may take in a zone with this much developable land; the rest is kept for shops, traders and factories. */
export const officeCapM2 = (z: Zone, landM2: number, G: GrowthParams): number =>
  (z.sale === 'sold' && z.use === 'commercial' ? landM2 * G.far.commercial * intensityOf(G, z).far : z.use === 'commercial' || z.use === 'industrial' ? landM2 * G.far[z.use] * intensityOf(G, z).far * (G.offices?.zone_share[z.use] ?? 0) : 0);

/**
 * Offices, hotels and warehouses (b&c §13.3): state organisations, ministries and joint ventures put a steady share of
 * what the city turns out into them, at the building prices of the day, in the commercial zones and, for warehouses and
 * yards, the industrial ones. What finds no land waits, up to `waiting_months` of it. They house work that is already
 * counted, so they bring no posts of their own.
 */
function offices(ctx: TickContext, p: SliceParams, O: OfficeParams, room: (z: Zone) => number, land: ReadonlyMap<number, number>, G: GrowthParams): void {
  const s = ctx.state, output = s.history.gdp.at(-1) ?? 0;
  const month = (output * O.output_share) / (p.construction.cost_per_m2.office * buildPrices(s, p.works));
  const wanted = Math.min((s.growth.officeM2 ?? 0) + month, month * O.waiting_months);
  const standing = new Map<number, number>();
  for (const b of s.blocks) for (const c of b.cohorts) if (c.archetype === 'office' && c.zone !== undefined) standing.set(c.zone, (standing.get(c.zone) ?? 0) + c.m2);
  const zones = s.zones.filter((z) => !z.owner && ((z.use === 'commercial' && z.sale !== 'offered') || z.use === 'industrial')).map((z) => {
    return { z, room: Math.floor(Math.min(room(z), officeCapM2(z, land.get(z.id) ?? 0, G) - (standing.get(z.id) ?? 0))) };
  }).filter((x) => x.room > 0);
  const m2 = Math.min(Math.floor(wanted), zones.reduce((n, x) => n + x.room, 0));
  const start = m2 >= O.min_m2 ? m2 : 0;
  if (start > 0) startSoldFirst(ctx, p, zones, start, 'office', 'organisation', O.build_months);
  s.growth.officeM2 = Math.round((wanted - start) * 1e6) / 1e6;
}

/**
 * Family flats (needs-and-mood.md §4): in the family zones the player draws, the city starts the flats that waiting
 * families need, and pays for them from the money for projects, at most `budget_share` of it a month.
 */
function cityFlats(ctx: TickContext, p: SliceParams, g: GrowthContent, room: (z: Zone) => number): void {
  const s = ctx.state, F = p.households?.families?.flats;
  if (!F || (s.fiscal.frozenUntil !== undefined && s.date <= s.fiscal.frozenUntil)) return;
  const zones = familyZones(s, room);
  if (!zones.length) return;
  const classOf = reachClasses(s, g.network), perBed = newFlatM2(s, p), cost = cityFlatCostPerM2(s, p);
  let money = Math.max(0, moneyForProjects(s, p)) * F.budget_share;            // one month's budget, over every town
  for (const c of [...new Set(zones.map((x) => classOf.get(x.z.area)))]) {
    const here = zones.filter((x) => classOf.get(x.z.area) === c);
    const m2 = Math.floor(Math.min(familyMissing(s, p, (a) => classOf.get(a) === c) * perBed * F.response, here.reduce((n, x) => n + x.room, 0), cost > 0 ? money / (cost * withLevy(s, p, here)) : Infinity));
    if (m2 < perBed) continue;
    const paid = Math.round(m2 * cost) + startInZones(ctx, p, here, m2, 'state_flats', 'city', F.build_months);
    payProject(s, p, paid, 'family_flats');
    money = Math.max(0, money - paid);
  }
}

/** Beds missing for families: those waiting or crowded, less what the city and developers are building for them. */
export function familyMissing(s: GameState, p: SliceParams, here: (area: number) => boolean = () => true): number {
  const perBed = p.housing.m2_per_bed.state_flats;
  let missing = 0;
  for (const m of s.housing) {
    if (!here(m.area)) continue;
    const x = flatBeds(s, m.area, p), b = s.blocks.find((q) => q.area === m.area);
    missing += (m.waiting ?? 0) + Math.max(0, x.people - x.beds)
      - (b ? Math.floor(sumM2(b, (k) => k.stage === 'under_construction' && (k.builder === 'city' || k.builder === 'developer'), bedM2) / perBed) : 0);
  }
  return Math.max(0, missing);
}

/** Flats on land a developer bought (zoning-and-redevelopment.md §3.4), at its own cost, for the families able to buy. */
function developerFlats(ctx: TickContext, p: SliceParams, g: GrowthContent, room: (z: Zone) => number): void {
  const s = ctx.state, F = p.households?.families?.flats, P = p.land_sale;
  if (!F || !P) return;
  const zones = familyZones(s, room, true);
  if (!zones.length) return;
  const classOf = reachClasses(s, g.network), perBed = newFlatM2(s, p);
  for (const c of [...new Set(zones.map((x) => classOf.get(x.z.area)))]) {
    const here = zones.filter((x) => classOf.get(x.z.area) === c);
    const m2 = Math.floor(Math.min(familyMissing(s, p, (a) => classOf.get(a) === c) * perBed * P.family_buyers, here.reduce((n, x) => n + x.room, 0)));
    if (m2 >= perBed) startInZones(ctx, p, here, m2, 'state_flats', 'developer', F.build_months);
  }
}

const familyZones = (s: GameState, room: (z: Zone) => number, sold = false) => s.zones
  .filter((z) => z.use === 'residential' && z.housing === 'family' && !z.owner && (sold ? z.sale === 'sold' : !z.sale) && s.blocks.some((b) => b.area === z.area))
  .map((z) => ({ z, room: room(z) })).filter((x) => x.room > 0);

/**
 * State organisations' own flats (needs-and-mood.md §4): those waiting to come build for their staff and families in
 * the family zones, with their own money and contractors, on the land the city's own flats leave.
 */
function organisationFlats(ctx: TickContext, p: SliceParams, room: (z: Zone) => number): void {
  const s = ctx.state, O = p.households?.families?.organisations, waiting = s.labour.organisations?.waiting ?? 0;
  if (!O || waiting === 0) return;
  const zones = familyZones(s, room);
  if (!zones.length) return;
  const base = p.housing.m2_per_bed.state_flats, perBed = newFlatM2(s, p), people = organisationPeople(waiting, p);
  const others = new Set(s.zones.flatMap((z) => (z.owner ? [z.id] : [])));      // a neighbour's flats are not theirs
  const building = s.blocks.reduce((n, b) => n + sumM2(b, (c) => c.stage === 'under_construction' && c.builder === 'organisation' && c.archetype === 'state_flats' && !others.has(c.zone!), bedM2), 0);
  const missing = Math.max(0, (people.urban_resident + people.skilled) * base - building) * perBed / base;
  const m2 = Math.floor(Math.min((missing * O.flats_response) / withLevy(s, p, zones), zones.reduce((n, x) => n + x.room, 0)));
  if (m2 >= perBed) startInZones(ctx, p, zones, m2, 'state_flats', 'organisation', O.build_months);
}

/**
 * Somebody else's land (semi-independent-zones.md §4): its month of streets and prepared ground, then factories where
 * the city's power reaches them, and family flats while the area has few empty ones. Nothing here is the city's money.
 */
function neighbourFloor(ctx: TickContext, p: SliceParams, g: GrowthContent): void {
  const s = ctx.state, G = p.growth!;
  for (const n of s.neighbours ?? []) {
    const P = p.neighbours?.[n.id];
    if (!P || n.starts === undefined || s.date < n.starts) continue;
    neighbourGround(s, n, P, g.network, g.buildable);
    const land = developableLand(s, g, G), room = (z: Zone) => zoneRoomM2(s, z, land.get(z.id) ?? 0, G);
    organicFirms(ctx, p, g, P.factories, n, room, neighbourPace(s, n, P, g.network));
    const H = P.homes, zones = s.zones.filter((z) => z.owner === n.id && z.use === 'residential').map((z) => ({ z, room: room(z) })).filter((x) => x.room > 0);
    const wanted = n.bank.homes + H.m2_month * neighbourPace(s, n, P, g.network), area = zones[0]?.z.area;
    const most = zones.reduce((t, x) => t + x.room, 0), m2 = Math.min(Math.floor(wanted), most);
    if (area === undefined || m2 < H.min_m2) { n.bank.homes = Math.min(wanted, H.min_m2); continue; }
    const have = flatBeds(s, area, p), block = s.blocks.find((b) => b.area === area)!;
    const coming = sumM2(block, (c) => c.stage === 'under_construction' && c.archetype === 'state_flats', bedM2) / p.housing.m2_per_bed.state_flats;
    // flats on the way fill as they come, so only a part of them counts as empty
    if (have.beds - have.people + coming / 2 > H.empty_beds) { n.bank.homes = H.min_m2; continue; }
    startInZones(ctx, p, zones, m2, 'state_flats', 'organisation', H.build_months);
    n.bank.homes = 0;
  }
}

/** Is a firm ready to move into one of its blocks, with the ground prepared, and only the city's power missing? */
export function neighbourWaitsForPower(s: GameState, p: SliceParams, g: GrowthContent, n: Neighbour): boolean {
  const I = p.neighbours?.[n.id]?.factories, G = p.growth;
  if (!I || !G || n.starts === undefined || s.date < n.starts) return false;
  const offer = sizeOffer(p, I.archetype, I.ownership, I.firm_jobs), land = developableLand(s, g, G);
  if (n.bank.factories < offer.floorM2) return false;
  const free = s.zones.filter((z) => z.owner === n.id && z.use === 'industrial' && zoneRoomM2(s, z, land.get(z.id) ?? 0, G) >= offer.floorM2 + offer.dormM2);
  return free.length > 0 && free.every((z) => {
    const kw = zonePowerKw(G, z, offer.powerKw);
    return prospectiveShare(s, z.area, kw, offer.waterM3Day, placedSupply(s, g, () => true, { zone: z.id, kw, m3: offer.waterM3Day })) < I.min_utility_share;
  });
}

/** Rental beds under construction in a block, over every rental archetype (§5.2, §13.3). */
export function pipelineRentalBeds(b: BlockStock, p: SliceParams): number {
  let beds = 0;
  for (const a of ['village_rental', 'dormitory'] as const) {
    beds += Math.floor(sumM2(b, (c) => c.stage === 'under_construction' && c.archetype === a) / p.housing.m2_per_bed[a]);
  }
  return beds;
}
