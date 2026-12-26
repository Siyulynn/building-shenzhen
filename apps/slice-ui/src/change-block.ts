/**
 * What a player may do to a block, priced before they choose (zoning-and-redevelopment.md §4 and §6.2). Every offer is
 * the plan the map tools would make, so its price is sim-core's own and queuing it is applyPlan.
 */
import {
  applyTurnAction, cellsOfRuns, cloneState, commercialTargetM2, conversionQuote, developableLand, firmQuote, inducedServiceJobs, moneyForProjects, zoneRoomM2, INTENSITIES, landTiers, liveOrder, parkCells, setLandTier, type ChangeUseContent, type ConversionQuote,
  type GameState, type HousingFor, type Intensity, type LandUse, type PlayerAction, type Slice, type Zone,
} from '@sz/sim-core';
import { blockView } from './block-view.js';
import type { Session } from './controller.js';
import * as S from './strings.js';
import type { L } from './strings.js';
import { queuedBudget, tryActions, type Plan, type ToolOptions } from './tools.js';
import { actionLabel, gateLock, isGrowthUse, zoneName } from './views.js';

const rank = (k: Intensity | undefined) => INTENSITIES.indexOf(k ?? 'standard');
const zoneOf = (x: Session, id: number): Zone | undefined => x.state.zones.find((z) => z.id === id);

/** This turn's orders for one block, with their places in the queue. */
export const queuedFor = (x: Session, zone: number): { index: number; label: L }[] => x.queue.flatMap((a, index) =>
  ('zone' in a && a.zone === zone ? [{ index, label: unnamed(actionLabel(x.state, x.slice, x.queue, index), zoneName(x.state, x.slice, zone)) }] : []));
/** An order's label without the block's own name, which its panel already carries. */
const unnamed = (label: L, name: L): L => {
  const cut = (k: 'zh' | 'en') => label[k].replace(name[k], '').replace(/^[：:\s]+|[：:\s]+$/g, '');
  return { zh: cut('zh'), en: cut('en') };
};

export interface DensityChoice { tier: Intensity; current: boolean; lock?: L }
export interface DensityQuote {
  from: Intensity; to: Intensity; denser: boolean;
  limit: { now: number; planned: number; built: number };   // m² the block may hold: today, on the plan alone, and once the ground is ready
  plan: Plan; build?: Plan;                                 // build: only when some prepared ground has to be raised
}

/** The tiers a block may be planned at, and why one is closed. */
export function densityChoices(x: Session, zone: number): DensityChoice[] {
  const z = zoneOf(x, zone);
  if (!z || !isGrowthUse(z.use) || z.protected || z.sale) return [];
  return INTENSITIES.map((tier) => {
    const lock = gateLock(x.state, x.slice, `zone.intensity.${tier}`);
    return { tier, current: tier === (z.intensity ?? 'standard'), ...(lock ? { lock } : {}) };
  });
}

/** Both ways to move a block to another tier: the plan alone, and the plan with the ground works that make it real. */
export function densityQuote(x: Session, zone: number, to: Intensity): DensityQuote | undefined {
  const z = zoneOf(x, zone);
  if (!z || (z.intensity ?? 'standard') === to) return undefined;
  const cells = cellsOfRuns(z.runs, x.state.grid), served = new Set(cellsOfRuns(x.state.servicedLand, x.state.grid));
  const ready = cells.filter((c) => served.has(c)), tiers = landTiers(x.state);
  const edit: PlayerAction = { type: 'edit_zone', zone, intensity: to };
  const plan = tryActions(x, [edit], z.area, cells.length);
  const raise = ready.some((c) => rank(tiers.get(c)) < rank(to));
  const limitOf = (build: boolean) => {
    const s = cloneState(x.state), q = s.zones.find((y) => y.id === zone)!;
    if (to === 'standard') delete q.intensity; else q.intensity = to;
    if (build) setLandTier(s, ready.filter((c) => rank(tiers.get(c)) < rank(to)), to);
    return blockView(s, x.slice, cells[0]!)?.room?.limit ?? 0;
  };
  return { from: z.intensity ?? 'standard', to, denser: rank(to) > rank(z.intensity),
    limit: { now: blockView(x.state, x.slice, cells[0]!)?.room?.limit ?? 0, planned: limitOf(false), built: limitOf(true) },
    plan, ...(raise ? { build: tryActions(x, [edit, { type: 'commit_works', zone, upgrade: true }], z.area) } : {}) };
}

/** Works a block's own plan still waits for: a park to lay out, ground to prepare, prepared ground to raise, or new ground to firm (`ready`: the month it would be). */
export interface GroundOffer { kind: 'park' | 'prepare' | 'raise' | 'firm'; ready?: number; plan: Plan & { kind: 'actions' } }
export function groundOffers(x: Session, zone: number): GroundOffer[] {
  const z = zoneOf(x, zone), s = x.state;
  if (!z || z.protected || z.sale || x.mode !== 'turn' || (z.use !== 'park' && !isGrowthUse(z.use))) return [];
  const cells = cellsOfRuns(z.runs, s.grid), served = new Set(cellsOfRuns(s.servicedLand, s.grid)), open = parkCells(s), tiers = landTiers(s);
  const works = x.slice.params.works, firm = works && firmQuote(s, zone, works);
  const offer = (kind: GroundOffer['kind'], a: PlayerAction): GroundOffer[] => {
    const plan = tryActions(x, [a], z.area);
    return plan.kind === 'actions' ? [{ kind, plan }] : [];
  };
  if (z.use === 'park') return cells.some((c) => !open.has(c)) ? offer('park', { type: 'commit_works', zone }) : [];
  return [
    ...(cells.some((c) => !served.has(c)) ? offer('prepare', { type: 'commit_works', zone }) : []),
    ...(cells.some((c) => served.has(c) && rank(tiers.get(c)) < rank(z.intensity)) ? offer('raise', { type: 'commit_works', zone, upgrade: true }) : []),
    ...(firm ? offer('firm', { type: 'firm_ground', zone }).map((o) => ({ ...o, ready: firm.ready })) : []),
  ];
}

/** The works already under way on a block. */
export const worksOn = (x: Session, zone: number) => x.state.worksOrders.filter((o) => o.kind === 'service' && o.zone === zone && liveOrder(o))
  .map((o) => ({ label: S.orderKind(o), done: o.unitsDone, total: o.unitsTotal, waiting: o.waiting }));

// ---- another use (§4.3) ----

export interface UseQuote {
  hectares: number;
  plan?: Plan;                      // absent until there is something to order
  move?: Plan;                      // only for shops, on a block with open factories
  quote?: ConversionQuote;
  tooDear: boolean;
  shops: { wanted: number; room: number };   // m² of shops customers could still fill, and room left in the shop blocks
}
export const cityContent = (slice: Slice): ChangeUseContent => ({ params: slice.params, network: slice.startNetwork,
  ...(slice.tick.buildable ? { buildable: slice.tick.buildable } : {}) });

/** Shop floor the city's customers could still fill (b&c §13.3), and the room its shop blocks have for more. */
export function shopDemand(s: GameState, slice: Slice): { wanted: number; room: number } {
  const p = slice.params, G = p.growth;
  if (!G) return { wanted: 0, room: 0 };
  const land = developableLand(s, cityContent(slice), G);
  const stock = s.blocks.flatMap((b) => b.cohorts).filter((c) => c.archetype === 'shop_market' && c.builder === 'private' && c.stage !== 'demolished').reduce((n, c) => n + c.m2, 0);
  return { wanted: Math.max(0, commercialTargetM2(inducedServiceJobs(s, p), G) - stock),
    room: s.zones.filter((z) => z.use === 'commercial' && !z.protected).reduce((n, z) => n + zoneRoomM2(s, z, land.get(z.id) ?? 0, G), 0) };
}

/** Both ways to give a block, or the part marked on it, another use: the plan alone, and moving its factories out for shops. */
export function useQuote(x: Session, o: NonNullable<ToolOptions['change']>): UseQuote | undefined {
  const z = zoneOf(x, o.zone);
  if (!z) return undefined;
  const all = !o.part || cellsOfRuns(o.part, x.state.grid).length === z.cellCount, hectares = all ? z.cellCount : cellsOfRuns(o.part!, x.state.grid).length;
  const out: UseQuote = { hectares, tooDear: false, shops: shopDemand(x.state, x.slice) };
  if (!o.use || !hectares) return out;
  const change: PlayerAction = { type: 'change_use', zone: z.id, use: o.use, ...(o.housing ? { housing: o.housing } : {}), ...(all ? {} : { runs: o.part! }) };
  if (!all || !sameUse(z, o.use, o.housing)) out.plan = tryActions(x, [change], z.area, hectares);
  if (o.use !== 'commercial') return out;
  const s = cloneState(x.state);
  try { for (const a of [...x.queue, ...(all && o.use === z.use ? [] : [change])]) applyTurnAction(s, a, x.steps); } catch { return out; }
  const quote = conversionQuote(s, all ? z.id : s.zones.at(-1)!.id, cityContent(x.slice));
  if (!quote?.firms) return out;
  out.quote = quote;
  out.move = tryActions(x, [{ ...change, convert: true }], z.area, hectares);
  out.tooDear = out.move.kind === 'actions' && queuedBudget(x) + quote.yuan > moneyForProjects(x.state, x.slice.params);
  return out;
}

/** The uses a block may be given, and why one is closed. */
export const useChoices = (x: Session, zone: number): { use: LandUse; housing?: HousingFor; current: boolean; lock?: L }[] =>
  ([{ use: 'industrial' }, { use: 'residential' }, { use: 'residential', housing: 'family' }, { use: 'commercial' }] as { use: LandUse; housing?: HousingFor }[])
    .filter((c) => !c.housing || x.slice.params.households?.families).map((c) => {
      const lock = gateLock(x.state, x.slice, `zone.${c.use}`), z = zoneOf(x, zone);
      return { ...c, current: !!z && sameUse(z, c.use, c.housing), ...(lock ? { lock } : {}) };
    });
export const sameUse = (z: Zone, use: LandUse | undefined, housing?: HousingFor) => z.use === use && (z.housing ?? 'workers') === (housing ?? 'workers');
