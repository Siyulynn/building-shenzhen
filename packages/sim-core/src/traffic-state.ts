/** What a finished month's traffic leaves behind (traffic-and-logistics.md §8). Saved with the game; every number is finite. */
import { pairKey } from './network.js';
import type { RoadClass, TrafficParams } from './params.js';

export const PERIODS = ['peak', 'off_peak'] as const;
export type Period = (typeof PERIODS)[number];
export const TRIP_PURPOSES = ['work', 'school', 'goods', 'leisure'] as const;   // leisure: clinics, parks, shops and culture
export type TripPurpose = (typeof TRIP_PURPOSES)[number];
/** What fills a road: the journeys by purpose, and the buses themselves. */
export const LOADS = [...TRIP_PURPOSES, 'bus'] as const;
export type LoadKind = (typeof LOADS)[number];
export const TRAVEL_MODES = ['walk', 'bike', 'ride'] as const;
export type TravelMode = (typeof TRAVEL_MODES)[number];

/** A fixed place journeys start and end: an area's old settlement, a zone's middle or a gateway's yard. Never moved by new floor. */
export interface AccessPoint { id: number; cell: number; area?: number; zone?: number; gateway?: string }
/** One stretch of road between two crossings, ends included. `pcu[period][direction][purpose]` is a month's load; direction 0 runs along `cells`. */
export interface RoadLoad { cells: number[]; class: RoadClass; pcu: number[][][]; slow: number[][] }   // slow[period][direction]: time ÷ free time
export interface CrossingLoad { cell: number; pcu: number[]; capacity: number[]; delay: number[] }       // by period; delay in minutes
/** An area's residents on their way to work: their mean minutes one way, how they travel, and jobs no way leads to. */
export interface CommuteRow { area: number; workers: number; minutes: number; by: Record<TravelMode, number> & { bus?: number }; cutOff: number }
/**
 * A bus line's finished month (§4.3). By period: `runs` are departures each way, `wait` and `cycle` are minutes, and
 * `path` is the road from the first stop to the last. `full` is the busiest stretch's riders ÷ seats, `refused` those
 * who found no room. No runs and `severed` when no road joins the stops any more.
 */
export interface LineMonth {
  line: number; severed?: true; path: number[];
  runs: number[]; wait: number[]; cycle: number[];
  riders: number; refused: number; full: number; fares: number;
}
export interface TrafficState {
  nextAccessId: number; access: AccessPoint[];
  roads: RoadLoad[]; crossings: CrossingLoad[];
  commute: CommuteRow[];
  /** What jams add to the way to work, in mean minutes one way, by the area people work in; only where they add some. */
  late: { area: number; minutes: number }[];
  /** The share of a point's goods for a gateway that jams let through; only shares below 1 are kept. */
  delivery: { at: number; gateway: string; share: number }[];
  /** Absent while the city runs no buses, as is `saved`: the mean minutes a bus takes off the way between two areas, by period. */
  buses?: LineMonth[];
  saved?: { from: number; to: number; minutes: number[] }[];
}

export function cloneTraffic(t: TrafficState): TrafficState {
  // the month's records are replaced whole, never edited
  return { ...t, access: [...t.access], roads: [...t.roads], crossings: [...t.crossings], commute: [...t.commute], delivery: [...t.delivery], late: [...t.late],
    ...(t.buses ? { buses: [...t.buses] } : {}), ...(t.saved ? { saved: [...t.saved] } : {}) };
}

const hopKey = (a: number, b: number) => 2 * pairKey(a, b) + (a < b ? 0 : 1);
/** How slow the step from one road cell to the next was last month (1: free, and for a road that is new). */
export function hopSlowness(t: TrafficState | undefined, k: number): (from: number, to: number) => number {
  const hop = new Map<number, number>();
  for (const r of t?.roads ?? []) for (let i = 1; i < r.cells.length; i++) {
    hop.set(hopKey(r.cells[i - 1]!, r.cells[i]!), r.slow[k]![0]!);
    hop.set(hopKey(r.cells[i]!, r.cells[i - 1]!), r.slow[k]![1]!);
  }
  return (a, b) => hop.get(hopKey(a, b)) ?? 1;
}
/** A jam slows a bicycle as it slows a van, until getting off and pushing is quicker. */
export const bikeSlowness = (slow: number, T: TrafficParams) => Math.min(slow, Math.max(1, T.speed_kmh.bike / T.speed_kmh.walk));

/** The share of an area's or a zone's goods that last month's jams would let through to a gateway. */
export function deliveryShare(t: TrafficState | undefined, area: number, zone: number | undefined, gateway: string): number {
  const at = t?.access.find((x) => zone !== undefined && x.zone === zone) ?? t?.access.find((x) => x.area === area && x.zone === undefined);
  return t?.delivery.find((d) => d.at === at?.id && d.gateway === gateway)?.share ?? 1;
}
/** The share of an area's firms' output lost to workers whom last month's jams made late. */
export function lateLoss(t: TrafficState | undefined, T: TrafficParams | undefined, area: number): number {
  const F = T?.felt;
  return F ? Math.min(F.late_max, F.late_per_min * (t?.late.find((x) => x.area === area)?.minutes ?? 0)) : 0;
}
/** What a crossing adds beyond its ordinary wait. Everyone queues for it, cyclists too. */
export const queueMinutes = (delay: number, T: TrafficParams) => Math.max(0, delay - T.crossing.delay_min);
