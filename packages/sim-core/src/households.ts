/**
 * Families (needs-and-mood.md §3, §4): who the people of an area are by stage of life, who is born, grows up and dies,
 * and which families move in or out. Children are part of a group's `size`, never extra people.
 */
import { FAMILY_KINDS, FLAT_KINDS, SECTORS, type FlatKind, type PopKind } from './enums.js';
import type { SliceParams } from './params.js';
import { reachClasses } from './reach.js';
import { servicesShort, servicesShortOf, unhappiness, unhappinessOf } from './feedback.js';
import { countLeft } from './rehousing.js';
import { largestRemainder, stochRound } from './round.js';
import type { StartNetwork } from './sites.js';
import { joinedPeople } from './newLand.js';
import type { GameState, PopGroup } from './state.js';
import type { TickContext } from './step.js';
import { bedM2, groupFor, labourForce, leave, trimEmployed } from './systems/common.js';

export interface LifeStages { smallChildren: number; pupils: number; adults: number }

/** A group's people by stage: its own counts, or the params' shares before the first families step. They sum to `size`. */
export function lifeStages(g: Pick<PopGroup, 'kind' | 'size' | 'smallChildren' | 'pupils'>, p: SliceParams): LifeStages {
  const smallChildren = g.smallChildren ?? Math.floor(g.size * (p.households?.small_children[g.kind] ?? 0));
  const pupils = g.pupils ?? Math.floor(g.size * (p.households?.pupils[g.kind] ?? 0));
  return { smallChildren, pupils, adults: g.size - smallChildren - pupils };
}

/** The same over every group in an area, or in the whole slice when no area is given. */
export function areaLifeStages(s: GameState, p: SliceParams, area?: number): LifeStages {
  const out: LifeStages = { smallChildren: 0, pupils: 0, adults: 0 };
  for (const g of s.pops) {
    if (area !== undefined && g.area !== area) continue;
    const x = lifeStages(g, p);
    out.smallChildren += x.smallChildren; out.pupils += x.pupils; out.adults += x.adults;
  }
  return out;
}

const isFlatKind = (k: PopKind): k is FlatKind => (FLAT_KINDS as readonly PopKind[]).includes(k);

/** An area's family flats: the beds in completed `state_flats` floor, and the people in the kinds that live there. */
export function flatBeds(s: GameState, area: number, p: SliceParams): { beds: number; people: number } {
  const b = s.blocks.find((x) => x.area === area);
  const m2 = b ? b.cohorts.reduce((n, c) => n + (c.stage === 'completed' && c.archetype === 'state_flats' ? bedM2(c) : 0), 0) : 0;
  return { beds: Math.floor(m2 / p.housing.m2_per_bed.state_flats),
    people: s.pops.reduce((n, g) => n + (g.area === area && isFlatKind(g.kind) ? g.size : 0), 0) };
}

/** State posts beyond the start's (§4): public work grows with the people present, each facility employs its staff, and organisations bring theirs. */
export function publicPosts(s: GameState, p: SliceParams): Map<number, number> {
  const F = p.households?.families;
  const out = new Map<number, number>();
  if (!F) return out;
  const areas = s.areas.filter((a) => a.access === 'playable').map((a) => a.id);
  const here = areas.map((a) => s.pops.reduce((n, g) => n + (g.area === a ? g.size : 0), 0));
  const extra = Math.floor(F.public_posts.per_person * Math.max(0, here.reduce((a, b) => a + b, 0) - F.public_posts.from_people - joinedPeople(s)));   // people who joined with their land bring no new posts
  const split = largestRemainder(extra, here);
  areas.forEach((a, i) => { if (split[i]! > 0) out.set(a, split[i]!); });
  for (const x of s.structures) {
    const staff = x.facility !== undefined ? Math.round((p.works?.facilities[x.facility]?.staff ?? 0) * (s.policy.staffing ?? 1)) : 0;
    const area = staff > 0 ? s.areas.find((a) => a.access === 'playable' && a.cells.includes(x.cell))?.id : undefined;
    if (area !== undefined) out.set(area, (out.get(area) ?? 0) + staff);
  }
  for (const x of s.labour.organisations?.posts ?? []) out.set(x.area, (out.get(x.area) ?? 0) + x.posts);
  return out;
}

/** The state's posts by who pays them (public-servants.md §2). They sum to the state posts of the month's job rows. */
export interface StatePosts { officials: number; services: number; organisations: number; other: number }
export function statePosts(s: GameState, p: SliceParams): StatePosts {
  const jobs = s.labour.jobs.length ? s.labour.jobs : s.labour.baseJobs;
  let left = jobs.reduce((n, r) => n + (r.sector === 'state' ? r.jobs : 0), 0);
  const take = (n: number) => { const x = Math.min(left, n); left -= x; return x; };
  const organisations = take((s.labour.organisations?.posts ?? []).reduce((n, x) => n + x.posts, 0));
  const services = take(s.structures.reduce((n, x) => n + (x.facility !== undefined ? Math.round((p.works?.facilities[x.facility]?.staff ?? 0) * (s.policy.staffing ?? 1)) : 0), 0));
  const officials = take(Math.round((p.fiscal.officials_per_resident ?? 0) * s.pops.reduce((n, g) => n + g.stayedSixMonths, 0)));
  return { officials, services, organisations, other: left };
}

/** The people a number of an organisation's posts brings: staff and their families, by kind (§4). */
export function organisationPeople(posts: number, p: SliceParams): Record<FlatKind, number> {
  const skilled = Math.round(posts * (p.households?.families?.skilled_share ?? 0));
  return { urban_resident: Math.round((posts - skilled) / p.labour.participation.urban_resident),
    skilled: Math.round(skilled / p.labour.participation.skilled) };
}

/** The month's births, growing up, deaths, departures and arrivals (§3, §4). The `needs` tick step, after migration. */
export const households = (p: SliceParams, network?: StartNetwork) => (ctx: TickContext): void => families(ctx, p, network);

function families(ctx: TickContext, p: SliceParams, network?: StartNetwork): void {
  const F = p.households?.families;
  if (!F) return;
  const s = ctx.state;
  const flow = (g: PopGroup, inflow: number, outflow: number, reason: string) => {
    if (inflow || outflow) ctx.events.push({ step: 'needs', kind: 'flow', detail: { area: g.area, pop: g.kind, inflow, outflow, reason } });
  };

  // 1. growing up: the oldest leave each stage, spread evenly over its years
  for (const g of s.pops) {
    if (!(FAMILY_KINDS as readonly PopKind[]).includes(g.kind)) continue;
    const x = lifeStages(g, p);
    const toSchool = Math.min(x.smallChildren, stochRound(x.smallChildren / (12 * F.small_years), ctx.rng));
    const toWork = Math.min(x.pupils, stochRound(x.pupils / (12 * F.school_years), ctx.rng));
    const born = stochRound(x.adults * F.birth_month, ctx.rng);
    // the settled die; a group of newcomers alone loses no one
    const died = Math.min(g.stayedSixMonths, x.adults, stochRound(x.adults * F.death_month, ctx.rng));
    g.smallChildren = x.smallChildren - toSchool + born;
    g.pupils = x.pupils + toSchool - toWork;
    g.size += born - died; g.stayedSixMonths += born - died; g.present = g.size;
    trimEmployed(s, g, p);
    flow(g, born, 0, 'birth');
    flow(g, 0, died, 'death');
  }

  // 2. leaving: families of the unemployed, in the kinds that move
  for (const g of s.pops) {
    if (!isFlatKind(g.kind) || g.size === 0) continue;
    // and, where life falls short of what they expect, some of the unhappy (§17)
    const sad = g.needs ? unhappiness(g.mood, p) : 0;
    if (p.feedback && sad > 0) {
      const off = leave(s, g, stochRound(g.size * p.feedback.mood.family_exit * sad, ctx.rng), p);
      countLeft(s, g.area, 'leftUnhappy', off, p);
      flow(g, 0, off, 'unhappy');
    }
    // and some of those whose schools and clinics fall short of what they expect (§19)
    const lacking = p.feedback?.services ? servicesShort(g, p) : 0;
    if (lacking > 0) {
      const off = leave(s, g, stochRound(g.size * p.feedback!.services!.family_exit * lacking, ctx.rng), p);
      countLeft(s, g.area, 'leftServices', off, p);
      flow(g, 0, off, 'services');
    }
    const force = labourForce(g, p), idle = Math.max(0, force - SECTORS.reduce((n, sec) => n + g.employed[sec], 0));
    if (idle === 0) continue;
    const gone = leave(s, g, stochRound((g.size * F.unemployment_push * idle) / force, ctx.rng), p);
    countLeft(s, g.area, 'leftNoWork', gone, p);
    flow(g, 0, gone, 'no_work');
  }

  // 3. arrivals: open posts draw families, who come only where a road-linked area has a free flat
  const move = (area: number, kind: FlatKind, n: number, reason: string) => {
    if (n <= 0) return;
    const g = groupFor(s, area, kind), x = lifeStages(g, p), kids = lifeStages({ kind, size: n }, p);
    g.smallChildren = x.smallChildren + kids.smallChildren;
    g.pupils = x.pupils + kids.pupils;
    g.size += n; g.underSix[0] += n; g.present = g.size;
    flow(g, n, 0, reason);
  };
  const spare = new Map<number, number>();                 // flats left when the waiting families have had theirs
  const classOf = reachClasses(s, network);
  const housing = s.housing.map((m) => m.area);
  for (const m of s.housing) delete m.waiting;
  for (const c of [...new Set(housing.map((a) => classOf.get(a)))]) {
    if (c === undefined) continue;
    const members = housing.filter((a) => classOf.get(a) === c);
    const open = (state: boolean) => members.map((a) => s.labour.jobs.reduce((n, r) => n
      + (r.area === a && F.pull_sectors.includes(r.sector) && (r.sector === 'state') === state ? Math.max(0, r.jobs - r.filled) : 0), 0));
    const statePosts = open(true), otherPosts = open(false);
    const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
    const skilledPosts = Math.round(sum(statePosts) * F.skilled_share);
    const wanted: Record<FlatKind, number> = {
      urban_resident: (sum(statePosts) - skilledPosts + sum(otherPosts)) / p.labour.participation.urban_resident,
      skilled: skilledPosts / p.labour.participation.skilled };
    const total = Math.round(wanted.urban_resident + wanted.skilled);
    const free = members.map((a) => { const x = flatBeds(s, a, p); return Math.max(0, x.beds - x.people); });
    const room = sum(free);
    largestRemainder(Math.max(0, room - total), free).forEach((n, i) => spare.set(members[i]!, n));
    if (total === 0) continue;
    // who has no flat to come to: shown where the posts are, and what the city's flats answer next month
    largestRemainder(Math.max(0, total - room), members.map((_, i) => statePosts[i]! + otherPosts[i]!)).forEach((n, i) => {
      if (n > 0) s.housing.find((m) => m.area === members[i])!.waiting = n;
    });
    // §17: word gets round when families here are unhappy
    const welcome = p.feedback ? Math.max(0, 1 - p.feedback.mood.family_arrival * unhappinessOf(s, p, FLAT_KINDS, members) - (p.feedback.services?.family_arrival ?? 0) * servicesShortOf(s, p, members)) : 1;
    const coming = Math.min(room, stochRound(total * F.arrival_response * welcome, ctx.rng));
    const byKind = largestRemainder(coming, FLAT_KINDS.map((k) => wanted[k]));
    FLAT_KINDS.forEach((kind, ki) => {
      const split = largestRemainder(byKind[ki]!, free);
      members.forEach((a, i) => {
        const n = Math.min(split[i]!, free[i]!);
        free[i]! -= n;
        move(a, kind, n, 'family_arrival');
      });
    });
  }

  // 4. state organisations: they want to come as the state's work here grows, and move in where flats are left over,
  // each post with its holder and the holder's family
  const O = F.organisations;
  if (O) {
    const org = s.labour.organisations ??= { posts: [], waiting: 0 };
    const wish = s.labour.jobs.reduce((n, r) => n + (r.sector === 'state' ? r.jobs : 0), 0) * O.growth_month
      / (1 + org.posts.reduce((n, x) => n + x.posts, 0) / O.slows_at);   // the first wave is the largest: the more that have come, the fewer are left to come
    org.waiting = Math.max(org.waiting, Math.min(org.waiting + stochRound(wish, ctx.rng), Math.ceil(wish * O.waiting_months)));
    const perPost = F.skilled_share / p.labour.participation.skilled + (1 - F.skilled_share) / p.labour.participation.urban_resident;
    for (const [area, beds] of [...spare].sort((a, b) => a[0] - b[0])) {
      let posts = Math.min(org.waiting, Math.floor(beds / perPost));
      let people = organisationPeople(posts, p);
      if (posts > 0 && people.urban_resident + people.skilled > beds) people = organisationPeople(--posts, p);   // rounding
      if (posts <= 0) continue;
      org.waiting -= posts;
      const row = org.posts.find((x) => x.area === area);
      if (row) row.posts += posts; else { org.posts.push({ area, posts }); org.posts.sort((a, b) => a.area - b.area); }
      for (const kind of FLAT_KINDS) move(area, kind, people[kind], 'organisation');
    }
  }

  // 5. the owner-housing count at the end of the month, as migration does for the rental pool
  for (const m of s.housing) {
    m.occupants.local = s.pops.reduce((n, g) => n + (g.area === m.area && (g.registration !== 'nonlocal') ? g.size : 0), 0);
  }
}
