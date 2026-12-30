/** The tick pipeline with the systems filled in from validated params (phase1-slice.md §5.2, §6). */
import { runBureaus } from './bureaus.js';
import { runEstates } from './home-services.js';
import { households } from './households.js';
import { judgeLiving } from './living.js';
import { scoreNeeds } from './needs.js';
import { applyFiscalAction, isFiscalAction, refreshServicedShares, type FiscalContent } from './fiscal.js';
import { worksHooks, type WorksContent } from './orders.js';
import type { GrowthContent } from './growth.js';
import type { SliceParams } from './params.js';
import { railwayCells, type StartNetwork } from './sites.js';
import type { GameState, PlayerAction } from './state.js';
import { TICK_STEPS, type TickContext, type TickStep } from './step.js';
import { construction } from './systems/construction.js';
import { finance } from './systems/finance.js';
import { housing } from './systems/housing.js';
import { labour } from './systems/labour.js';
import { migration } from './systems/migration.js';
import { production } from './systems/industry.js';
import { statistics } from './systems/statistics.js';
import { offers, type Buildable, type InvestorArchetype } from './investors.js';
import { events, type EventContent } from './events.js';
import { climate, reviews, type TargetContent } from './systems/reviews.js';
import { zoning, type Precedent } from './zones.js';
import type { LandCover } from './landcover.js';
import type { NewLand } from './newLand.js';
import type { NeighbourDef } from './neighbours.js';
import { traffic } from './traffic.js';
import { applyBusAction, isBusAction } from './buses.js';
import { freightContent, type Gateway } from './freight.js';
import { gateRefusalError, type ToolContent } from './gates.js';
import { openingProtectedCells, type Landmark } from './landmarks.js';

/**
 * Content the tick reads, never stored in state (§5.3, §5.5, §5.6, §5.7). Without precedents no zone takes a
 * historical name; without investor archetypes no offer is raised; without the fiscal content finance does nothing,
 * no project or team action is accepted, every cohort gets its month of work, and zones stay serviced (servicedShare
 * absent); without events no event fires and nothing is unlocked, the climate does not move, no leader falls and no
 * review is held (M5b, §5.8); without targets no review is held.
 */
export interface TickContent {
  precedents?: readonly Precedent[]; investors?: readonly InvestorArchetype[]; buildable?: Buildable;
  fiscal?: FiscalContent; events?: EventContent;
  targets?: TargetContent;                       // M5b (§5.8): the annual reviews; read only with events
  network?: StartNetwork;                        // R2 (b&c §13.2): with fiscal, enables works orders
  landcover?: LandCover;                         // R8a (§5.5): formation cost, compensation and bridges; buildable is its formable cells
  gateways?: readonly Gateway[];                 // R8d (§5.12): with params.freight and works.roads, freight limits firms and building
  gates?: ToolContent;                           // R9 (§5.8): the tool gates; without them nothing is gated
  newLand?: NewLand;                             // new-land §4: the closed areas an event may open
  neighbours?: readonly NeighbourDef[];          // semi-independent-zones.md: whose land the events hand over
  landmarks?: readonly Landmark[];               // R13 C2 (§5.3): named footprints an event may set aside
}

/** Tick step 3: serviced shares (with the fiscal content), zone names, then investors look for sites (§5.3, §5.5, §5.6). */
function investment(params: SliceParams, content: TickContent) {
  const names = zoning(params, content.precedents ?? []);
  const offered = offers(params, content);
  return (ctx: TickContext): void => {
    if (content.fiscal) refreshServicedShares(ctx.state, content.buildable);
    names(ctx);
    offered(ctx);
  };
}

export function createTickSteps(params: SliceParams, content: TickContent = {}): readonly TickStep[] {
  const fc = content.fiscal;
  const freight = freightContent(params, content.network, content.gateways);
  const protectedCells = openingProtectedCells(content.landmarks), railway = railwayCells(content.network);
  // works orders (R2, b&c §13.2) need their params, the fiscal content and the start network
  const wc: WorksContent | undefined = fc && content.network && params.works
    ? { params, works: params.works, network: content.network, ...(content.buildable ? { buildable: content.buildable } : {}),
      ...(content.landcover ? { landcover: content.landcover } : {}), ...(freight ? { freight } : {}),
      ...(protectedCells.size ? { protectedCells } : {}) } : undefined;
  // organic growth (R3, b&c §13.3) needs its params and the start network, for road reach
  const gc: GrowthContent | undefined = params.growth && content.network
    ? { network: content.network, ...(content.buildable ? { buildable: content.buildable } : {}), ...(freight ? { freight } : {}) }
    : undefined;
  const move = households(params, content.network), judge = scoreNeeds(params, content.network), live = judgeLiving(params), travel = traffic(params, freight, content.landcover);   // needs-and-mood §3 to §6, §14
  const build = construction(params, !!fc, content.buildable, wc, gc);
  const impl: Record<string, (ctx: TickContext) => void> = {
    ...(content.events?.length ? {
      events: events(params, content, wc),
      stability: climate(params),
      reviews: reviews(params, content.targets),
    } : {}),
    investment: investment(params, content),
    construction: wc && params.bureaus ? (ctx: TickContext) => { runEstates(ctx.state, content, params, wc); if (ctx.state.subStep === 0) runBureaus(ctx.state, content, params, wc); build(ctx); } : build,
    labour: labour(params, content.network, content.buildable, freight),
    housing: housing(params, content.network),
    migration: migration(params, content.network),
    ...(params.households?.families || params.needs || params.living || params.traffic
      ? { needs: (ctx: TickContext) => { move(ctx); live(ctx); judge(ctx); travel(ctx); } } : {}),   // traffic-and-logistics §2: the tail of step 9
    production: production(params),
    ...(fc ? { finance: finance(params, fc) } : {}),
    statistics: statistics(params, content.network, freight?.gateways),
  };
  // the finance step owns the project and team actions (§5.6)
  const act = fc ? (s: GameState, a: PlayerAction): boolean => {
    if (isBusAction(a) && content.network) { applyBusAction(s, params, content.network, a); return true; }
    if (!isFiscalAction(a)) return false;
    applyFiscalAction(s, params, fc, a, content.buildable);
    return true;
  } : undefined;
  const gates = content.gates;
  const refuse = gates?.length ? (s: GameState, a: PlayerAction) => gateRefusalError(s, gates, a) : undefined;
  return Object.freeze(TICK_STEPS.map((st) => {
    if (st.name === 'events' && refuse) return { name: st.name, run: impl.events ?? st.run, refuse };
    const run = impl[st.name];
    if (!run) return st;
    if (st.name === 'construction') return { name: st.name, run, ...worksHooks(wc), ...(protectedCells.size ? { protectedCells } : {}), ...(railway.size ? { railway } : {}) };
    return st.name === 'finance' && act ? { name: st.name, run, act } : { name: st.name, run };
  }));
}
