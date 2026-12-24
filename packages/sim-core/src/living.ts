/**
 * Living levels (needs-and-mood.md §14): what a group's money buys once rent is paid, and the level its people have
 * come to expect. Shown only: nothing in the sim reads either yet.
 */
import { SECTORS, isMigrant } from './enums.js';
import type { LivingParams, SliceParams } from './params.js';
import { m2ByArchetype } from './systems/common.js';
import type { GameState, PopGroup } from './state.js';
import type { TickContext } from './step.js';

/** The level a month's spending per head buys, 0 to 5: each basket cost reaches the next whole level. */
export function levelOf(spending: number, baskets: readonly number[]): number {
  let below = 0;
  for (const [i, cost] of baskets.entries()) {
    if (spending < cost) return i + Math.max(0, spending - below) / (cost - below);
    below = cost;
  }
  return baskets.length;
}

/** Prices now against the opening's. */
export const priceIndex = (s: GameState, L: LivingParams) => Math.pow(1 + L.price_growth_month, s.date - s.scenario.start);

/**
 * What an area's migrants pay for village rooms in a month: the floor they fill, at the market rent. People who share
 * a room share its rent; dormitories and worksite sheds come with the job.
 */
export function villageRent(s: GameState, area: number, p: SliceParams): number {
  const m = s.housing.find((x) => x.area === area), b = s.blocks.find((x) => x.area === area);
  if (!m || !b) return 0;
  const perBed = p.housing.m2_per_bed.village_rental, rooms = Math.floor(m2ByArchetype(b, ['completed']).village_rental / perBed);
  const withJob = Math.max(0, m.beds.rental - rooms);
  const tenants = Math.max(0, migrantsIn(s, area) - withJob);
  return m.rent * perBed * Math.min(rooms, tenants);
}
const migrantsIn = (s: GameState, area: number) => s.pops.reduce((n, g) => n + (g.area === area && isMigrant(g.kind) ? g.size : 0), 0);
const jobsOf = (g: PopGroup) => SECTORS.reduce((n, k) => n + g.employed[k], 0);

/** What one person of a group has to spend in a month, at opening prices: income less money sent home and rent. */
export function spendingPerHead(s: GameState, g: PopGroup, p: SliceParams): number {
  const L = p.living!;
  if (g.size <= 0) return 0;
  let money = jobsOf(g) * g.wage * (1 - L.sent_home[g.kind]) + g.size * L.in_kind[g.kind];
  if (isMigrant(g.kind)) money -= villageRent(s, g.area, p) * (g.size / migrantsIn(s, g.area));
  else if (g.kind === 'villager') money += villageRent(s, g.area, p) * L.landlords_keep;     // one villager group per area
  return Math.max(0, money / g.size / priceIndex(s, L));
}

/** The month's levels and expectations. No draws. */
export const judgeLiving = (p: SliceParams) => (ctx: TickContext): void => {
  const L = p.living, s = ctx.state;
  if (!L) return;
  for (const g of s.pops) {
    // people who only came this month have not been through the job market yet
    if (g.size === 0 || g.kind === 'hk_manager') { delete g.living; continue; }
    if (g.underSix[0] >= g.size) continue;
    const now = levelOf(spendingPerHead(s, g, p), L.baskets), was = g.living;
    if (!was) { g.living = { level: now, expects: isMigrant(g.kind) ? L.newcomers_expect[g.kind] : now, size: g.size }; continue; }
    was.level += L.level_speed * (now - was.level);
    // newcomers compare with home, so they lower what the group expects on average
    const came = Math.max(0, g.size - was.size);
    was.expects = (was.expects * (g.size - came) + L.newcomers_expect[g.kind] * came) / g.size;
    was.size = g.size;
  }
  for (const a of s.areas) {
    const here = s.pops.filter((g) => g.area === a.id && g.living), n = here.reduce((x, g) => x + g.size, 0);
    if (!n) continue;
    const around = here.reduce((x, g) => x + g.size * g.living!.level, 0) / n;
    for (const g of here) {
      const v = g.living!, aim = v.level + L.neighbours * Math.max(0, around - v.level);
      v.expects += (aim > v.expects ? L.expect_up : L.expect_down) * (aim - v.expects);
    }
  }
};
