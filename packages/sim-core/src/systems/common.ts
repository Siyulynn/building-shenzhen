/** Helpers shared by the M2 systems (phase1-slice.md §5.2). */
import {
  BUILDING_ARCHETYPES, HOUSING_ARCHETYPES, POOL, POP_KINDS, SECTORS, VILLAGE_ARCHETYPES, type BuildingArchetype, type PopKind, type Sector,
} from '../enums.js';
import { largestRemainder } from '../round.js';
import { staffFirms } from './industry.js';
import { isEstate } from '../floor.js';
import type { SliceParams } from '../params.js';
import { REGISTRATION } from '../enums.js';
import type { BlockStock, Cohort, GameState, HeldJobs, JobRow, PopGroup, Queue6, Stage } from '../state.js';

/**
 * What a job outside the firms adds in a month (phase1-slice §5.6, §5.14). With `gdp.follows_wages` it rises with the
 * sector's wage: these jobs are valued at what they cost, so pay cannot outgrow them.
 */
export function valuePerJob(s: GameState, p: SliceParams, sector: Sector): number {
  const base = p.gdp.base_va_per_job_month[sector];
  return p.gdp.follows_wages ? (base * s.labour.wage[sector]) / p.labour.wage_start[sector] : base;
}

export function m2ByArchetype(b: BlockStock, stages: readonly Stage[]): Record<BuildingArchetype, number> {
  const out = Object.fromEntries(BUILDING_ARCHETYPES.map((a) => [a, 0])) as Record<BuildingArchetype, number>;
  for (const c of b.cohorts) if (stages.includes(c.stage)) out[c.archetype] += c.m2;
  return out;
}

/** Beds by pool from completed floor (buildings §7): per archetype, floor(m² ÷ m² per bed); R11c: plus the worksite
 *  sheds derived from the block's own under-construction floor. */
export function bedsByPool(b: BlockStock, p: SliceParams): { local: number; rental: number } {
  const m2 = m2ByArchetype(b, ['completed']);
  m2.state_flats -= b.cohorts.reduce((n, c) => n + (c.stage === 'completed' ? c.extraM2 ?? 0 : 0), 0);
  const beds = { local: 0, rental: 0 };
  for (const a of HOUSING_ARCHETYPES) beds[POOL[a]] += Math.floor(m2[a] / p.housing.m2_per_bed[a]);
  beds.rental += shedBedsOf(b, p);
  return beds;
}

/** The floor a new family flat takes a person this month: flats start roomier as the years go by (needs-and-mood.md §4). */
export function newFlatM2(s: GameState, p: SliceParams): number {
  const now = (p.housing.flat_sizes ?? []).filter((x) => x.from <= s.date).at(-1);
  return p.housing.m2_per_bed.state_flats * (now?.times ?? 1);
}

/** The part of a cohort's floor its beds are counted from. */
export const bedM2 = (c: Cohort): number => c.m2 - (c.extraM2 ?? 0);

/** Village floor (b&c §13.3): the village archetypes, plus anything village households built (their shops). */
export const isVillageFloor = (c: Cohort) => VILLAGE_ARCHETYPES.includes(c.archetype) || c.builder === 'village_household';

export function villageM2(b: BlockStock, stages: readonly Stage[]): number {
  return b.cohorts.reduce((s, c) => s + (stages.includes(c.stage) && isVillageFloor(c) ? c.m2 : 0), 0);
}

/** Illegal share of completed village floor (buildings §5); 0 when there is none. */
export function illegalShare(b: BlockStock): number {
  let all = 0, illegal = 0;
  for (const c of b.cohorts) {
    if (c.stage !== 'completed' || !isVillageFloor(c)) continue;
    all += c.m2;
    if (c.legality !== 'permitted') illegal += c.m2;
  }
  return all > 0 ? illegal / all : 0;
}

/** R22 (§5.6): completed village floor that is not up to code: what a village upgrade can cover. */
const upgradable = (c: Cohort) => c.stage === 'completed' && c.legality !== 'permitted' && isVillageFloor(c);
export const upgradableM2 = (s: GameState, area: number): number => s.blocks.reduce((a, b) => a + (b.area === area
  ? b.cohorts.reduce((n, c) => n + (upgradable(c) ? c.m2 : 0), 0) : 0), 0);
/** Bring up to `m2` of an area's village floor up to code, in cohort order; returns how much was done. */
export function legaliseFloor(s: GameState, area: number, m2: number): number {
  let left = m2;
  for (const b of s.blocks) {
    if (b.area !== area) continue;
    for (const c of [...b.cohorts]) {
      if (left <= 0) break;
      if (!upgradable(c)) continue;
      const n = Math.min(left, c.m2);
      if (n === c.m2) c.legality = 'permitted';
      else { c.m2 -= n; b.cohorts.push({ ...c, m2: n, legality: 'permitted' }); }
      b.events.push({ date: s.date, kind: 'legalise', use: c.use, m2: n, builder: c.builder ?? 'village_household' });
      left -= n;
    }
  }
  return m2 - left;
}

/** village-choice §3: pull down up to `m2` of an area's village floor that is not up to code, in cohort order; returns how much. */
export function clearFloor(s: GameState, area: number, m2: number): number {
  let left = m2;
  for (const b of s.blocks) {
    if (b.area !== area) continue;
    for (const c of b.cohorts) {
      if (left <= 0) break;
      if (!upgradable(c)) continue;
      const n = Math.min(left, c.m2);
      c.m2 -= n; left -= n;
      b.events.push({ date: s.date, kind: 'demolish', use: c.use, m2: n, builder: c.builder ?? 'village_household' });
    }
    b.cohorts = b.cohorts.filter((c) => c.m2 > 0);
  }
  return m2 - left;
}

export const underConstructionM2 = (b: BlockStock, counts: (c: Cohort) => boolean = () => true) =>
  b.cohorts.reduce((s, c) => s + (c.stage === 'under_construction' && counts(c) ? c.m2 : 0), 0);

/**
 * R11c (§5.14): the worksite sheds a block's active building supports, derived from its construction jobs. Only the
 * block's own under-construction floor feeds them; a crew wave elsewhere does not. Absent params = none.
 */
export function shedBedsOf(b: BlockStock, p: SliceParams, counts?: (c: Cohort) => boolean): number {
  const sh = p.housing.sheds;
  if (!sh || sh.beds_per_construction_job <= 0) return 0;
  return Math.floor(Math.floor(underConstructionM2(b, counts) * p.labour.construction_jobs_per_m2) * sh.beds_per_construction_job);
}
export function shedBeds(s: GameState, area: number, p: SliceParams): number {
  const b = s.blocks.find((x) => x.area === area);
  return b ? shedBedsOf(b, p) : 0;
}

/** Σ worksite shed beds over every block (R11c). */
export function totalShedBeds(s: GameState, p: SliceParams): number {
  return s.blocks.reduce((a, b) => a + shedBedsOf(b, p), 0);
}

/**
 * Scrutiny points a month from the worksite sheds, before the permit factor (R11c, §5.14). A city past
 * `shed_city_people` is judged by their share, not their number (chapters.md §4): a city twice as large may have twice the sheds.
 * The camps on the ministries', joint ventures' and estate companies' own sites (offices and factory estates, b&c §13.3)
 * are not held against the city.
 */
export function shedScrutiny(s: GameState, p: SliceParams): number {
  const G = p.climate.gain, people = s.pops.reduce((n, g) => n + g.size, 0);
  return ((G.shed_per_1000 ?? 0) * s.blocks.reduce((a, b) => a + shedBedsOf(b, p, (c) => c.archetype !== 'office' && !isEstate(c)), 0) / 1000) * (G.shed_city_people ? Math.min(1, G.shed_city_people / Math.max(1, people)) : 1);
}

export const groupsIn = (s: GameState, area: number) => s.pops.filter((g) => g.area === area);

/** The group for (area, kind), created empty in (area order, kind order) position if missing. */
export function groupFor(s: GameState, area: number, kind: PopKind): PopGroup {
  const found = s.pops.find((g) => g.area === area && g.kind === kind);
  if (found) return found;
  const areaIdx = (a: number) => s.areas.findIndex((x) => x.id === a);
  const key = (g: { area: number; kind: PopKind }) => areaIdx(g.area) * 10 + POP_KINDS.indexOf(g.kind);
  const g: PopGroup = { area, kind, registration: REGISTRATION[kind], size: 0, stayedSixMonths: 0,
    underSix: [0, 0, 0, 0, 0, 0] as Queue6, present: 0,
    employed: { state: 0, farming_fishing: 0, factory: 0, construction: 0, services: 0 }, wage: 0, savings: 0, mood: 0.5 };
  const at = s.pops.findIndex((x) => key(x) > key(g));
  if (at < 0) s.pops.push(g); else s.pops.splice(at, 0, g);
  return g;
}

/** A group's labour force: a stock, so rounded to the nearest person with no draw (§5.2). */
export const labourForce = (g: PopGroup, p: SliceParams): number => {
  const share = p.labour.participation[g.kind], H = p.households;
  if (g.smallChildren === undefined || g.pupils === undefined || !H) return Math.round(g.size * share);
  // needs-and-mood §3: only adults work, at the rate that gives `participation` when children are at the params' shares
  const adults = g.size - g.smallChildren - g.pupils;
  return Math.min(adults, Math.round((adults * share) / (1 - H.small_children[g.kind] - H.pupils[g.kind])));
};

/** R4 (§5.11): `held` in its state order (home area, kind, work area, sector), with only n > 0 kept. */
export function sortHeld(s: GameState, held: readonly HeldJobs[]): HeldJobs[] {
  const ai = new Map(s.areas.map((a, i) => [a.id, i]));
  return held.filter((h) => h.n > 0).sort((x, y) => ai.get(x.home)! - ai.get(y.home)! || POP_KINDS.indexOf(x.kind) - POP_KINDS.indexOf(y.kind)
    || ai.get(x.area)! - ai.get(y.area)! || SECTORS.indexOf(x.sector) - SECTORS.indexOf(y.sector));
}

/**
 * Keep employment whole after people leave (§5.2): the unemployed left first, so trim only what exceeds the labour
 * force, by largest remainder over sectors. The same workers leave `held` (§5.11) and the job rows: the group's
 * home-area row first, then the other areas in area order. A loaded version 4 game has no `held` until its next
 * labour step, so whatever `held` does not cover is cut from the rows alone, home area first, as in M2.
 */
export function trimEmployed(s: GameState, g: PopGroup, p: SliceParams): void {
  const excess = SECTORS.reduce((a, sec) => a + g.employed[sec], 0) - labourForce(g, p);
  if (excess <= 0) return;
  const cut = largestRemainder(excess, SECTORS.map((sec) => g.employed[sec]));
  const touched: JobRow[] = [];
  const rowOf = (area: number, sec: string) => s.labour.jobs.find((r) => r.area === area && r.sector === sec);
  SECTORS.forEach((sec, i) => {
    let left = cut[i]!;
    if (left <= 0) return;
    g.employed[sec] -= left;
    const mine = s.labour.held.filter((h) => h.home === g.area && h.kind === g.kind && h.sector === sec);
    for (const h of [...mine.filter((h) => h.area === g.area), ...mine.filter((h) => h.area !== g.area)]) {
      const t = Math.min(left, h.n);
      if (t <= 0) continue;
      h.n -= t; left -= t;
      const r = rowOf(h.area, sec);
      if (r) { r.filled -= t; touched.push(r); }
      if (left <= 0) break;
    }
    if (left <= 0) return;
    const rows = s.labour.jobs.filter((r) => r.sector === sec);
    for (const r of [...rows.filter((r) => r.area === g.area), ...rows.filter((r) => r.area !== g.area)]) {
      const t = Math.min(left, r.filled);
      r.filled -= t; left -= t;
      if (t > 0) touched.push(r);
      if (left <= 0) break;
    }
  });
  s.labour.held = s.labour.held.filter((h) => h.n > 0);
  staffFirms(s, touched);          // the firms' share of the rows shrinks with them (§5.5)
}

/** n usual residents leave, newest first; `present` falls in proportion and employment stays whole. */
export function leave(s: GameState, g: PopGroup, n: number, p: SliceParams): number {
  const before = g.size;
  const out = removeNewestFirst(g, n);
  if (out > 0) {
    g.present = Math.max(0, Math.min(g.size, g.present - Math.round((out * g.present) / before)));
    // children leave with their parents (needs-and-mood §3); rounded down, so they never exceed the group
    if (g.smallChildren !== undefined) g.smallChildren = Math.floor((g.smallChildren * g.size) / before);
    if (g.pupils !== undefined) g.pupils = Math.floor((g.pupils * g.size) / before);
    trimEmployed(s, g, p);
  }
  return out;
}

/** Remove n people, newest arrivals first, then the six-month stayers. Returns how many were removed. */
export function removeNewestFirst(g: PopGroup, n: number): number {
  let left = Math.min(n, g.size);
  const removed = left;
  for (let k = 0; k < 6 && left > 0; k++) {
    const t = Math.min(left, g.underSix[k]!);
    g.underSix[k] = g.underSix[k]! - t; left -= t;
  }
  const t = Math.min(left, g.stayedSixMonths);
  g.stayedSixMonths -= t; left -= t;
  g.size -= removed;
  return removed;
}
