/**
 * Another home before leaving (needs-and-mood.md §16; population-and-needs.md §5.3): migrants pushed out by a lost room
 * or by crowding first look for a room in another area they can reach and afford, and keep their jobs, time in the city
 * and savings when they move. Only those who find none leave the city. No draws.
 */
import { SECTORS, isMigrant } from './enums.js';
import type { SliceParams } from './params.js';
import { largestRemainder } from './round.js';
import type { GameState, MonthBudget, PopGroup, Queue6 } from './state.js';
import type { TickContext } from './step.js';
import { groupFor, labourForce, sortHeld, trimEmployed } from './systems/common.js';

/** People of one group who must find another room. `forced`: theirs is gone, so any room under the cap will do. `most`: no fuller than this, whatever the cap. */
export interface RoomSeekers { g: PopGroup; n: number; forced: boolean; most?: number }

const jobsOf = (g: PopGroup) => SECTORS.reduce((n, k) => n + g.employed[k], 0);
const tenantsIn = (s: GameState, area: number) => s.pops.reduce((n, g) => n + (g.area === area && isMigrant(g.kind) ? g.size : 0), 0);
const NO_MONTH: MonthBudget = { opening: 0, income: 0, rent: 0, food: 0, home: 0, other: 0, closing: 0, unpaid: 0, hungry: 0 };

/** The month's count of people leaving the city from an area, by reason, for the player to see. */
export function countLeft(s: GameState, area: number, why: 'leftNoRoom' | 'leftNoWork' | 'leftUnhappy' | 'leftServices', n: number, p: SliceParams): void {
  const m = p.housing.rehousing && n > 0 ? s.housing.find((x) => x.area === area) : undefined;
  if (m) m[why] = (m[why] ?? 0) + n;
}
/** Start the month's counts afresh, before anyone leaves or moves. */
export function clearMoves(s: GameState): void {
  for (const m of s.housing) { delete m.movedIn; delete m.movedOut; delete m.leftNoRoom; delete m.leftNoWork; delete m.leftUnhappy; delete m.leftServices; }
}

/** Move n people of a group to the same kind in another area, newest first, with their jobs, time here and savings. */
export function moveHome(s: GameState, g: PopGroup, to: number, n: number, p: SliceParams): number {
  n = Math.min(n, g.size);
  if (n <= 0 || to === g.area) return 0;
  const d = groupFor(s, to, g.kind), share = n / g.size, before = d.size;
  const blend = (a: number, wa: number, b: number, wb: number) => (wa + wb > 0 ? (a * wa + b * wb) / (wa + wb) : a);

  const jobs = jobsOf(g), theirs = jobsOf(d);
  // workers move with their share of the group's jobs, within what each side's workers can hold
  const most = labourForce({ ...d, size: d.size + n }, p) - theirs, least = jobs - labourForce({ ...g, size: g.size - n }, p);
  const working = Math.min(jobs, Math.max(0, least, Math.min(most, Math.round(jobs * share))));
  largestRemainder(working, SECTORS.map((k) => g.employed[k])).forEach((take, i) => {
    const sector = SECTORS[i]!, held = s.labour.held.filter((h) => h.home === g.area && h.kind === g.kind && h.sector === sector);
    g.employed[sector] -= take; d.employed[sector] += take;
    largestRemainder(Math.min(take, held.reduce((x, h) => x + h.n, 0)), held.map((h) => h.n)).forEach((m, j) => {
      const h = held[j]!;
      h.n -= m;
      const same = s.labour.held.find((x) => x.home === to && x.kind === g.kind && x.area === h.area && x.sector === sector);
      if (same) same.n += m; else if (m > 0) s.labour.held.push({ ...h, home: to, n: m });
    });
  });
  s.labour.held = sortHeld(s, s.labour.held);
  d.wage = blend(d.wage, theirs, g.wage, working);

  const away = Math.min(g.size - g.present, Math.round((g.size - g.present) * share));
  g.present -= n - away; d.present += n - away;
  d.mood = blend(d.mood, before, g.mood, n);
  d.savings = blend(d.savings, before, g.savings, n);
  if (g.living) {
    const from = g.living, counted = Math.min(n, from.size);
    const purse = from.size > 0 ? Math.floor((from.month.closing * counted) / from.size) : 0;
    const v = d.living ??= { level: from.level, expects: from.expects, size: 0, month: { ...NO_MONTH } };
    v.level = blend(v.level, v.size, from.level, counted); v.expects = blend(v.expects, v.size, from.expects, counted);
    v.size += counted; from.size -= counted;
    // both ends of the last closed month move, so each side's month still balances
    from.month = { ...from.month, opening: from.month.opening - purse, closing: from.month.closing - purse };
    v.month = { ...v.month, opening: v.month.opening + purse, closing: v.month.closing + purse };
  }
  let left = n;
  const under = [...g.underSix] as Queue6, there = [...d.underSix] as Queue6;
  for (let k = 0; k < 6; k++) { const t = Math.min(left, under[k]!); under[k]! -= t; there[k]! += t; left -= t; }
  g.underSix = under; d.underSix = there;
  g.stayedSixMonths -= left; d.stayedSixMonths += left;
  g.size -= n; d.size += n;
  trimEmployed(s, g, p); trimEmployed(s, d, p);                     // rounding workers on each side may cost one job
  return n;
}

/**
 * Find rooms for this month's seekers (spec §5.3). The most crowded homes choose first. A room counts if a road joins
 * the two areas, so people keep their jobs; if its rent is within `rent_share` of their pay; and if it is clearly less
 * crowded than home, or under the cap for those whose room is gone. Returns who found none.
 */
export function rehome(ctx: TickContext, step: string, seekers: readonly RoomSeekers[], classOf: ReadonlyMap<number, number>, p: SliceParams): RoomSeekers[] {
  const R = p.housing.rehousing, s = ctx.state;
  const wanting = seekers.filter((x) => x.n > 0);
  if (!R || wanting.length === 0) return wanting;
  const beds = new Map(s.housing.map((m) => [m.area, m.beds.rental]));
  const crowdingOf = (area: number) => tenantsIn(s, area) / Math.max(1, beds.get(area) ?? 0);
  const order = wanting.map((x) => ({ ...x, home: crowdingOf(x.g.area) }))
    .sort((a, b) => Number(b.forced) - Number(a.forced) || b.home - a.home);
  const out: RoomSeekers[] = [];
  for (const { g, n, forced, home, most: limit } of order) {
    const most = limit !== undefined ? Math.min(p.housing.crowding_max, limit) : forced ? p.housing.crowding_max : Math.min(p.housing.crowding_max, home - R.less_crowded);
    const budget = g.size > 0 ? (R.rent_share * jobsOf(g) * g.wage) / g.size : 0;
    const room = s.housing.map((m) => {
      if (m.area === g.area || classOf.get(m.area) !== classOf.get(g.area) || classOf.get(m.area) === undefined) return 0;
      const rent = (m.rent * p.housing.m2_per_bed.village_rental) / Math.max(1, crowdingOf(m.area));
      return rent > budget ? 0 : Math.max(0, Math.floor(most * m.beds.rental) - tenantsIn(s, m.area));
    });
    const placed = Math.min(n, room.reduce((a, b) => a + b, 0));
    largestRemainder(placed, room).forEach((take, i) => {
      const to = s.housing[i]!, from = s.housing.find((m) => m.area === g.area)!;
      const moved = moveHome(s, g, to.area, take, p);
      if (moved === 0) return;
      to.movedIn = (to.movedIn ?? 0) + moved; from.movedOut = (from.movedOut ?? 0) + moved;
      ctx.events.push({ step, kind: 'move', detail: { from: from.area, to: to.area, pop: g.kind, n: moved } });
    });
    if (n > placed) out.push({ g, n: n - placed, forced });
  }
  return out;
}
