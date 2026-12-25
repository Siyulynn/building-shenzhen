/**
 * What a player may do to a block, priced before they choose (zoning-and-redevelopment.md §4 and §6.2). Every offer is
 * the plan the map tools would make, so its price is sim-core's own and queuing it is applyPlan.
 */
import {
  cellsOfRuns, cloneState, INTENSITIES, landTiers, liveOrder, parkCells, setLandTier, type Intensity, type PlayerAction, type Zone,
} from '@sz/sim-core';
import { blockView } from './block-view.js';
import type { Session } from './controller.js';
import * as S from './strings.js';
import type { L } from './strings.js';
import { tryActions, type Plan } from './tools.js';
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
  if (!z || !isGrowthUse(z.use) || z.protected) return [];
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

/** Works a block's own plan still waits for: a park to lay out, ground to prepare, or prepared ground to raise. */
export interface GroundOffer { kind: 'park' | 'prepare' | 'raise'; plan: Plan & { kind: 'actions' } }
export function groundOffers(x: Session, zone: number): GroundOffer[] {
  const z = zoneOf(x, zone), s = x.state;
  if (!z || z.protected || x.mode !== 'turn' || (z.use !== 'park' && !isGrowthUse(z.use))) return [];
  const cells = cellsOfRuns(z.runs, s.grid), served = new Set(cellsOfRuns(s.servicedLand, s.grid)), open = parkCells(s), tiers = landTiers(s);
  const offer = (kind: GroundOffer['kind'], a: PlayerAction): GroundOffer[] => {
    const plan = tryActions(x, [a], z.area);
    return plan.kind === 'actions' ? [{ kind, plan }] : [];
  };
  if (z.use === 'park') return cells.some((c) => !open.has(c)) ? offer('park', { type: 'commit_works', zone }) : [];
  return [
    ...(cells.some((c) => !served.has(c)) ? offer('prepare', { type: 'commit_works', zone }) : []),
    ...(cells.some((c) => served.has(c) && rank(tiers.get(c)) < rank(z.intensity)) ? offer('raise', { type: 'commit_works', zone, upgrade: true }) : []),
  ];
}

/** The works already under way on a block. */
export const worksOn = (x: Session, zone: number) => x.state.worksOrders.filter((o) => o.kind === 'service' && o.zone === zone && liveOrder(o))
  .map((o) => ({ label: S.orderKind(o), done: o.unitsDone, total: o.unitsTotal, waiting: o.waiting }));
