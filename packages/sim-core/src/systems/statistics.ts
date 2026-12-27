/** Tick step 13: the month's series (phase1-slice.md §5.2). The three counts are filtered sums (PLAN §3.2). */
import { SECTORS, isMigrant, type Sector } from '../enums.js';
import type { SliceParams } from '../params.js';
import type { TickContext } from '../step.js';
import type { GameState } from '../state.js';
import { illegalShare, underConstructionM2, villageM2 } from './common.js';
import { industryTotals } from './industry.js';
import { fiscalFlows, principalOutstanding } from '../fiscal.js';
import { electricityMonthly } from '../power.js';
import { reachClasses } from '../reach.js';
import type { StartNetwork } from '../sites.js';
import { accessibleAreas } from './migration.js';
import { gatewayOpen, type Gateway } from '../freight.js';
import { catchment, travelDistances } from '../needs.js';
import { serviceWays } from '../service-reach.js';
import { READINGS } from '../measures.js';

/** R9.3, R10a (§5.6, §5.13): a month's value added by sector; `construction` is a part of `secondary`, not added to it. */
export interface SectorGdp { primary: number; secondary: number; tertiary: number; construction: number }
/**
 * A month's output by sector (§5.14, "what a job is worth"). Pay is only a part of what a job turns out: the rest is
 * profit, wear on plant and taxes. So each filled job is worth its sector's wage ÷ `gdp.pay_share`. A firm's jobs also
 * keep what sets it apart: its owner's value added a job against `gdp.firm_reference`, and what low mood, jams or
 * short imports cost it. Primary is farming; secondary is factories and construction; tertiary is the state, services
 * and trading firms. Before the first labour step there are no job rows, so the start's base jobs count as held.
 */
export function gdpBySector(s: GameState, p: SliceParams): SectorGdp {
  const worth = (sector: Sector) => s.labour.wage[sector] / p.gdp.pay_share[sector];
  const by = Object.fromEntries(SECTORS.map((k) => [k, 0])) as Record<Sector, number>;
  if (s.labour.jobs.length === 0) for (const j of s.labour.baseJobs) by[j.sector] += j.jobs * worth(j.sector);
  for (const r of s.labour.jobs) by[r.sector] += r.filled * worth(r.sector);
  for (const f of s.firms) {
    const sector = f.sector ?? 'factory', made = f.output * p.industry.by_ownership[f.ownership].value_added_ratio;
    by[sector] += (made / (p.gdp.firm_reference[sector] * (s.labour.jobValue ?? 1)) - f.staffed) * worth(sector);
  }
  // state organisations are factories and builders as well as offices (needs-and-mood §4): that part of their staffed posts is secondary
  const state = s.labour.jobs.reduce((a, r) => (r.sector === 'state' ? { jobs: a.jobs + r.jobs, filled: a.filled + r.filled } : a), { jobs: 0, filled: 0 });
  const orgs = (s.labour.organisations?.posts ?? []).reduce((n, x) => n + x.posts, 0) * (state.jobs > 0 ? state.filled / state.jobs : 0);
  const made = orgs * (p.households?.families?.organisations?.industry_share ?? 0) * worth('state');
  return { primary: by.farming_fishing, secondary: by.factory + by.construction + made, tertiary: by.state + by.services - made, construction: by.construction };
}
/** The month's nominal output, all sectors. The briefing reads it before the first month too, so turn 1 shows the starting economy. */
export function gdpNow(s: GameState, p: SliceParams): number {
  const g = gdpBySector(s, p);
  return g.primary + g.secondary + g.tertiary;
}

/** R10c (§5.13): the part of the firms' value added the city taxes this month, by their sector. */
export interface FirmVa { factory: number; services: number }
export function firmValueAdded(s: GameState, p: SliceParams): FirmVa {
  const out: FirmVa = { factory: 0, services: 0 };
  for (const f of s.firms) out[f.sector ?? 'factory'] += f.output * p.industry.by_ownership[f.ownership].value_added_ratio;
  return out;
}

/** Without params (the M1 pipeline) there are no firms, and the industry series are zero. */
export function statistics(p?: SliceParams, network?: StartNetwork, gateways?: readonly Gateway[]) {
  return (ctx: TickContext): void => {
    const s = ctx.state;
    const h = s.history;
    const sum = (f: (g: (typeof s.pops)[number]) => number) => s.pops.reduce((a, g) => a + f(g), 0);
    h.months.push(s.date);
    h.registered.push(sum((g) => (g.registration === 'local' ? g.size : 0)));
    h.resident.push(sum((g) => g.stayedSixMonths));
    h.present.push(sum((g) => g.present));
    h.migrants.push(sum((g) => (isMigrant(g.kind) ? g.size : 0)));
    for (const sec of SECTORS) {
      h.jobs[sec].push(s.labour.jobs.reduce((a, r) => a + (r.sector === sec ? r.jobs : 0), 0));
      h.employed[sec].push(s.labour.jobs.reduce((a, r) => a + (r.sector === sec ? r.filled : 0), 0));
    }
    const beds = s.housing.reduce((a, m) => a + m.beds.rental, 0);
    const occupants = s.housing.reduce((a, m) => a + m.occupants.rental, 0);
    h.rentalBeds.push(beds);
    h.crowding.push(occupants / Math.max(1, beds));
    h.rent.push(beds > 0 ? s.housing.reduce((a, m) => a + m.rent * m.beds.rental, 0) / beds : 0);
    h.underConstructionM2.push(s.blocks.reduce((a, b) => a + underConstructionM2(b), 0));
    const vAll = s.blocks.reduce((a, b) => a + villageM2(b, ['completed']), 0);
    h.illegalShare.push(vAll > 0 ? s.blocks.reduce((a, b) => a + illegalShare(b) * villageM2(b, ['completed']), 0) / vAll : 0);
    let inflow = 0, outflow = 0;
    for (const e of ctx.events) if (e.kind === 'flow') { inflow += e.detail!.inflow as number; outflow += e.detail!.outflow as number; }
    h.inflow.push(inflow);
    h.outflow.push(outflow);
    const t = p ? industryTotals(s, p) : { output: 0, exports: 0, valueAdded: 0, posted: 0, staffed: 0 };
    h.firmJobs.push(t.posted);
    h.firmStaffed.push(t.staffed);
    h.output.push(t.output);
    h.exports.push(t.exports);
    h.valueAdded.push(t.valueAdded);
    h.electricity.push(p ? electricityMonthly(s, p) : 0);
    if (p?.living && (s.date - s.scenario.start + 1) % 3 === 0) {
      const r = h.readings ??= { from: s.date, pay: [], income: [], level: [], pupils: [] };
      for (const k of ['pay', 'income', 'level', 'pupils'] as const) r[k].push(READINGS[k](s));
      if (p.needs) {
        const school = catchment(s, p, 'school', travelDistances(s, p, network, 'school'), serviceWays(s, p, network));
        const served = [...school.served.values()].reduce((n, x) => n + x, 0);
        const registered = h.registered.at(-1)!;
        (r.servedPupils ??= []).push(registered > 0 ? 100 * served / registered : 0);
      }
    }

    // M4 (§5.6): nominal GDP, and the finance step's month
    const spend = fiscalFlows(s, s.date, s.date).projectSpend;
    let fin: Record<string, number> | undefined;
    for (const e of ctx.events) {
      if (e.step === 'finance' && e.kind === 'month') fin = e.detail as Record<string, number>;
    }
    const sec = p ? gdpBySector(s, p) : { primary: 0, secondary: 0, tertiary: 0, construction: 0 };
    h.gdp.push(sec.primary + sec.secondary + sec.tertiary);
    for (const k of ['primary', 'secondary', 'tertiary', 'construction'] as const) h.gdpSector[k].push(sec[k]);
    h.revenue.push(fin?.revenue ?? 0);
    h.obligationsDue.push(fin?.due ?? 0);
    h.baselineDue.push(fin?.baseline ?? 0);
    h.obligationsPaid.push(fin?.paid ?? 0);
    h.austerity.push(fin?.austerity ?? 0);
    h.projectSpend.push(spend);
    h.reserve.push(s.fiscal.balances.general);
    h.debtOutstanding.push(s.fiscal.loans.reduce((a, l) => a + principalOutstanding(l, s.date + 1), 0));

    // R4 (§5.11): accessible vacancies, the turned away, service posts and the crews' construction posts
    const open = accessibleAreas(s, reachClasses(s, network));
    h.vacancies.push(s.labour.jobs.reduce((a, r) => a + (open.has(r.area) ? Math.max(0, r.jobs - r.filled) : 0), 0));
    h.turnedAway.push(s.housing.reduce((a, m) => a + m.turnedAway, 0));
    h.servicePosts.push(s.labour.servicePosts.reduce((a, x) => a + x.formal + x.informal, 0));
    const crew = new Map<number, number>();
    for (const e of ctx.events) if (e.step === 'construction' && e.kind === 'crew') {
      crew.set(e.detail!.area as number, (crew.get(e.detail!.area as number) ?? 0) + (e.detail!.units as number));
    }
    h.constructionPosts.push(p ? [...crew.values()].reduce((a, u) => a + Math.floor(u * p.labour.jobs_per_crew_unit), 0) : 0);
    // R8d (§5.12): unmet freight tonnes by gateway and direction, from the month's freight events
    if (gateways?.length) {
      const fu = h.freightUnmet ?? (h.freightUnmet = {});
      const unmet = new Map<string, number>();
      for (const e of ctx.events) if (e.kind === 'freight') {
        const k = `${e.detail!.gateway as string}:${e.detail!.dir as string}`;
        unmet.set(k, (unmet.get(k) ?? 0) + (e.detail!.demand as number) - (e.detail!.flow as number));
      }
      for (const g of gateways) if (gatewayOpen(s, g)) for (const d of ['in', 'out']) {
        const k = `${g.id}:${d}`, row = fu[k] ?? (fu[k] = h.months.slice(0, -1).map(() => 0));
        row.push(Math.round(unmet.get(k) ?? 0) || 0);              // never -0, which a save would turn into 0
      }
    }
  };
}
