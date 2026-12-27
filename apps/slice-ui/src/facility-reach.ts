/** Who would come to a school, clinic or hospital before it is placed (needs-and-mood.md §7): worked out once a state, read while the pointer moves. */
import { hostCells, reachAt, serviceWays, travelDistances, type FacilityType, type GameState } from '@sz/sim-core';
import type { Session } from './controller.js';

interface Known { ways: ReturnType<typeof serviceWays>; school: ReturnType<typeof travelDistances>; leisure: ReturnType<typeof travelDistances>; hosts: Set<number> }
const cache = new WeakMap<GameState, Known>();
export function knownWays(x: Session): Known {
  let k = cache.get(x.state);
  if (!k) {
    const { params, tick } = x.slice, far = (trip: 'school' | 'leisure') => travelDistances(x.state, params, tick.network, trip);
    cache.set(x.state, k = { ways: serviceWays(x.state, params, tick.network), school: far('school'), leisure: far('leisure'), hosts: hostCells(x.state) });
  }
  return k;
}

/** How readily people along each road would come to one here, 0 to 1. Undefined for a building with no reach. */
export function facilityReach(x: Session, facility: string, cell: number): ReadonlyMap<number, number> | undefined {
  const R = x.slice.params.needs?.reach?.[facility as FacilityType], ways = R && knownWays(x).ways;
  return ways && new Map([...ways.around(cell, R.far_km)].map(([c, km]) => [c, reachAt(R, km)]));
}
/** Whether a finished block of homes or shops here would take the building in. */
export const takenIn = (x: Session, facility: string, cell: number): boolean =>
  !!x.slice.params.works?.facilities[facility]?.hosted && knownWays(x).hosts.has(cell);
