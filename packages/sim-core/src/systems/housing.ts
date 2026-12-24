/** Tick step 7, M2: beds, crowding, the cap and rents (phase1-slice.md §5.2). */
import { isMigrant } from '../enums.js';
import type { SliceParams } from '../params.js';
import { reachClasses } from '../reach.js';
import { countLeft, rehome, type RoomSeekers } from '../rehousing.js';
import type { StartNetwork } from '../sites.js';
import type { TickContext } from '../step.js';
import { largestRemainder } from '../round.js';
import { bedsByPool, groupsIn, leave } from './common.js';

export function housing(p: SliceParams, network?: StartNetwork) {
  return (ctx: TickContext): void => {
    const s = ctx.state;
    const H = p.housing;
    // above the cap, the excess must find another room this month or leave (an outflow), newest arrivals first
    const over: RoomSeekers[] = [];
    for (const m of s.housing) {
      const b = s.blocks.find((x) => x.area === m.area);
      m.beds = b ? bedsByPool(b, p) : { local: 0, rental: 0 };
      const migrants = groupsIn(s, m.area).filter((g) => isMigrant(g.kind));
      const rental = migrants.reduce((a, g) => a + g.size, 0);         // usual residents: away migrants keep their beds
      const cap = Math.floor(H.crowding_max * m.beds.rental);
      if (rental > cap) {
        largestRemainder(rental - cap, migrants.map((g) => g.size)).forEach((n, i) => over.push({ g: migrants[i]!, n, forced: true }));
      }
    }
    if (over.length > 0) {
      for (const { g, n } of rehome(ctx, 'housing', over, reachClasses(s, network), p)) {
        const gone = leave(s, g, n, p);
        if (gone <= 0) continue;
        countLeft(s, g.area, 'leftNoRoom', gone, p);
        ctx.events.push({ step: 'housing', kind: 'flow', detail: { area: g.area, pop: g.kind, inflow: 0, outflow: gone, reason: 'crowding_cap' } });
      }
    }
    for (const m of s.housing) {
      const groups = groupsIn(s, m.area), migrants = groups.filter((g) => isMigrant(g.kind));
      const rental = migrants.reduce((a, g) => a + g.size, 0);
      m.occupants = { local: groups.filter((g) => !isMigrant(g.kind)).reduce((a, g) => a + g.size, 0), rental };
      m.crowding = rental / Math.max(1, m.beds.rental);
      // R4 (§5.11): the rent answers demand, the occupants and last month's turned-away arrivals
      const demand = (rental + m.turnedAway) / Math.max(1, m.beds.rental);
      const target = H.base_rent * Math.pow(Math.max(demand, H.crowding_floor), H.rent_elasticity);
      m.rent += H.rent_speed * (target - m.rent);
    }
  };
}
