/** What a finished month's traffic leaves behind (traffic-and-logistics.md §8). Saved with the game; every number is finite. */
import type { RoadClass } from './params.js';

export const PERIODS = ['peak', 'off_peak'] as const;
export type Period = (typeof PERIODS)[number];
export const TRIP_PURPOSES = ['work', 'school', 'goods', 'leisure'] as const;   // leisure: clinics, parks, shops and culture
export type TripPurpose = (typeof TRIP_PURPOSES)[number];
export const TRAVEL_MODES = ['walk', 'bike', 'ride'] as const;
export type TravelMode = (typeof TRAVEL_MODES)[number];

/** A fixed place journeys start and end: an area's old settlement, a zone's middle or a gateway's yard. Never moved by new floor. */
export interface AccessPoint { id: number; cell: number; area?: number; zone?: number; gateway?: string }
/** One stretch of road between two crossings, ends included. `pcu[period][direction][purpose]` is a month's load; direction 0 runs along `cells`. */
export interface RoadLoad { cells: number[]; class: RoadClass; pcu: number[][][]; slow: number[][] }   // slow[period][direction]: time ÷ free time
export interface CrossingLoad { cell: number; pcu: number[]; capacity: number[]; delay: number[] }       // by period; delay in minutes
/** An area's residents on their way to work: their mean minutes one way, how they travel, and jobs no way leads to. */
export interface CommuteRow { area: number; workers: number; minutes: number; by: Record<TravelMode, number>; cutOff: number }
export interface TrafficState {
  nextAccessId: number; access: AccessPoint[];
  roads: RoadLoad[]; crossings: CrossingLoad[];
  commute: CommuteRow[];
}

export function cloneTraffic(t: TrafficState): TrafficState {
  // the month's records are replaced whole, never edited
  return { ...t, access: [...t.access], roads: [...t.roads], crossings: [...t.crossings], commute: [...t.commute] };
}
