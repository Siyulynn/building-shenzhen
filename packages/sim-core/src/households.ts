/**
 * Families (needs-and-mood.md §3, §4): who the people of an area are by stage of life, who is born, grows up and dies,
 * and which families move in or out. Children are part of a group's `size`, never extra people.
 */
import { FAMILY_KINDS, FLAT_KINDS, SECTORS, type FlatKind, type PopKind } from './enums.js';
import type { SliceParams } from './params.js';
import { reachClasses } from './reach.js';
import { largestRemainder, stochRound } from './round.js';
import type { StartNetwork } from './sites.js';
import type { GameState, PopGroup } from './state.js';
import type { TickContext } from './step.js';
import { groupFor, labourForce, leave, trimEmployed } from './systems/common.js';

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
  const m2 = b ? b.cohorts.reduce((n, c) => n + (c.stage === 'completed' && c.archetype === 'state_flats' ? c.m2 : 0), 0) : 0;
  return { beds: Math.floor(m2 / p.housing.m2_per_bed.state_flats),
    people: s.pops.reduce((n, g) => n + (g.area === area && isFlatKind(g.kind) ? g.size : 0), 0) };
}

/** State posts beyond the start's (§4): public work grows with the people present, and each facility employs its staff. */
export function publicPosts(s: GameState, p: SliceParams): Map<number, number> {
  const F = p.households?.families;
  const out = new Map<number, number>();
  if (!F) return out;
  const areas = s.areas.filter((a) => a.access === 'playable').map((a) => a.id);
  const here = areas.map((a) => s.pops.reduce((n, g) => n + (g.area === a ? g.size : 0), 0));
  const extra = Math.floor(F.public_posts.per_person * Math.max(0, here.reduce((a, b) => a + b, 0) - F.public_posts.from_people));
  const split = largestRemainder(extra, here);
  areas.forEach((a, i) => { if (split[i]! > 0) out.set(a, split[i]!); });
  for (const x of s.structures) {
    const staff = x.facility !== undefined ? p.works?.facilities[x.facility]?.staff ?? 0 : 0;
    const area = staff > 0 ? s.areas.find((a) => a.access === 'playable' && a.cells.includes(x.cell))?.id : undefined;
    if (area !== undefined) out.set(area, (out.get(area) ?? 0) + staff);
  }
  return out;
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
    const force = labourForce(g, p), idle = Math.max(0, force - SECTORS.reduce((n, sec) => n + g.employed[sec], 0));
    if (idle === 0) continue;
    flow(g, 0, leave(s, g, stochRound((g.size * F.unemployment_push * idle) / force, ctx.rng), p), 'no_work');
  }

  // 3. arrivals: open posts draw families, who come only where a road-linked area has a free flat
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
    if (total === 0) continue;
    const free = members.map((a) => { const x = flatBeds(s, a, p); return Math.max(0, x.beds - x.people); });
    const room = sum(free);
    // who has no flat to come to: shown where the posts are, and what the city's flats answer next month
    largestRemainder(Math.max(0, total - room), members.map((_, i) => statePosts[i]! + otherPosts[i]!)).forEach((n, i) => {
      if (n > 0) s.housing.find((m) => m.area === members[i])!.waiting = n;
    });
    const coming = Math.min(room, stochRound(total * F.arrival_response, ctx.rng));
    const byKind = largestRemainder(coming, FLAT_KINDS.map((k) => wanted[k]));
    FLAT_KINDS.forEach((kind, ki) => {
      const split = largestRemainder(byKind[ki]!, free);
      members.forEach((a, i) => {
        const n = Math.min(split[i]!, free[i]!);
        if (n <= 0) return;
        const g = groupFor(s, a, kind), x = lifeStages(g, p), kids = lifeStages({ kind, size: n }, p);
        free[i]! -= n;
        g.smallChildren = x.smallChildren + kids.smallChildren;
        g.pupils = x.pupils + kids.pupils;
        g.size += n; g.underSix[0] += n; g.present = g.size;
        flow(g, n, 0, 'family_arrival');
      });
    });
  }

  // 4. the owner-housing count at the end of the month, as migration does for the rental pool
  for (const m of s.housing) {
    m.occupants.local = s.pops.reduce((n, g) => n + (g.area === m.area && (g.registration !== 'nonlocal') ? g.size : 0), 0);
  }
}
