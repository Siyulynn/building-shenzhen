/**
 * The city's bus lines (traffic-and-logistics.md §3.2, §8 step 3): the player names the stops and the number of buses;
 * the roads between the stops are found every month (traffic.ts). Buying buses is paid from money for projects; crews
 * and upkeep are monthly obligations; fares come back as revenue.
 */
import { addObligation, buildPrices, cityPrices, moneyForProjects, payProject } from './fiscal.js';
import type { StartNetwork } from './sites.js';
import { roadClasses } from './freight.js';
import { apartOf, roadJoins } from './network.js';
import type { SliceParams } from './params.js';
import type { GameState, LocalizedString, PlayerAction } from './state.js';
import { SimValidationError } from './validation.js';
import type { YM } from './ym.js';
import { playableAreaOf } from './zones.js';

export interface BusLine { id: number; name: LocalizedString; stops: number[]; fleet: number; active: boolean; created: YM }   // stops: road cells, in order
/** The city's lines and the buses it owns that no line uses; those go out again before a new one is bought. */
export interface BusState { nextLineId: number; spare: number; lines: BusLine[] }

export const MAX_BUS_STOPS = 12;
export const MAX_LINE_FLEET = 60;
const BUS_ACTIONS: readonly string[] = ['create_bus_line', 'edit_bus_line', 'remove_bus_line'];
export const isBusAction = (a: PlayerAction) => BUS_ACTIONS.includes(a.type);
export const cloneBuses = (b: BusState): BusState => ({ ...b, lines: b.lines.map((l) => ({ ...l, name: { ...l.name }, stops: [...l.stops] })) });

/** The buses to buy when a line grows by `more`: the spare ones go first. */
export const busesToBuy = (s: GameState, more: number) => Math.max(0, more - (s.buses?.spare ?? 0));
/** What one new bus costs right now, following building prices. */
export const busPrice = (s: GameState, p: SliceParams) => Math.round((p.traffic?.bus?.price ?? 0) * buildPrices(s, p.works));
/** What `n` buses cost the city a month, before fares. */
export function busUpkeep(s: GameState, p: SliceParams, n: number): number {
  const B = p.traffic!.bus!;
  return Math.round(n * (B.staff_per_bus * s.labour.wage.state + B.upkeep_month * cityPrices(s)));
}

function checkStops(s: GameState, network: StartNetwork, stops: unknown): number[] {
  if (!Array.isArray(stops) || stops.length < 2 || stops.length > MAX_BUS_STOPS || stops.some((c) => !Number.isSafeInteger(c)) || new Set(stops).size !== stops.length) {
    throw new SimValidationError('bus_stops_count', `a bus line needs 2 to ${MAX_BUS_STOPS} different stops`, { max: MAX_BUS_STOPS });
  }
  const roads = roadClasses(s, network), apart = apartOf(s), w = s.grid.width;
  for (const cell of stops as number[]) if (!roads.has(cell) || !playableAreaOf(s, cell)) {
    throw new SimValidationError('bus_stop_off_road', `cell ${cell} is not a road in the city`, { cell });
  }
  const seen = new Set([stops[0] as number]);
  for (const c of seen) for (const n of roadJoins(roads, c, w, apart)) seen.add(n);
  const lost = (stops as number[]).find((c) => !seen.has(c));
  if (lost !== undefined) throw new SimValidationError('bus_stops_not_joined', `no road joins stop ${lost} to the first stop`, { cell: lost });
  return [...stops] as number[];
}
function checkFleet(n: unknown): number {
  if (!Number.isSafeInteger(n) || (n as number) < 1 || (n as number) > MAX_LINE_FLEET) {
    throw new SimValidationError('bus_fleet_range', `a bus line runs 1 to ${MAX_LINE_FLEET} buses`, { max: MAX_LINE_FLEET });
  }
  return n as number;
}

/** Validate and apply a bus action; it changes nothing when it throws. */
export function applyBusAction(s: GameState, p: SliceParams, network: StartNetwork, a: PlayerAction): void {
  const B = p.traffic?.bus;
  if (!B) throw new Error('this game has no buses');
  const buses: BusState = s.buses ?? { nextLineId: 1, spare: 0, lines: [] };
  const find = (id: number) => {
    const l = buses.lines.find((x) => x.id === id);
    if (!l) throw new Error(`no bus line ${id}`);
    return l;
  };
  /** Move `more` buses onto a line, buying what the spare ones don't cover. */
  const supply = (more: number, line: number) => {
    const buy = busesToBuy(s, more), cost = buy * busPrice(s, p);
    if (cost > 0) {
      const have = moneyForProjects(s, p);
      if (cost > have) throw new SimValidationError('bus_money', `${buy} buses cost ${cost}; ${Math.max(0, Math.floor(have))} is left for projects`, { need: cost, have: Math.max(0, Math.floor(have)) });
      payProject(s, p, cost, `bus.${line}`);
    }
    buses.spare += buy - more;
  };
  if (a.type === 'create_bus_line') {
    const stops = checkStops(s, network, a.stops), fleet = checkFleet(a.fleet), id = buses.nextLineId;
    supply(fleet, id);
    buses.nextLineId++;
    buses.lines.push({ id, name: { zh: `${id}路`, en: `Route ${id}` }, stops, fleet, active: true, created: s.date });
  } else if (a.type === 'edit_bus_line') {
    const l = find(a.line), stops = a.stops ? checkStops(s, network, a.stops) : l.stops, fleet = a.fleet !== undefined ? checkFleet(a.fleet) : l.fleet;
    supply(fleet - l.fleet, l.id);
    Object.assign(l, { stops, fleet, ...(a.active !== undefined ? { active: !!a.active } : {}) });
  } else if (a.type === 'remove_bus_line') {
    const l = find(a.line);
    buses.spare += l.fleet;
    buses.lines = buses.lines.filter((x) => x !== l);
  }
  s.buses = buses;
  // crews and upkeep for the buses on the road; a stopped line's crews are laid off
  const n = buses.lines.reduce((t, l) => t + (l.active ? l.fleet : 0), 0), wage = s.labour.wage.state;
  s.fiscal.obligations = s.fiscal.obligations.filter((o) => o.createdBy !== 'buses');
  if (n > 0) {
    addObligation(s, { kind: 'payroll', perMonth: n * B.staff_per_bus * wage, index: 'wages', baseWage: wage, from: s.date, createdBy: 'buses' });
    addObligation(s, { kind: 'service', perMonth: n * B.upkeep_month * cityPrices(s), index: 'prices', baseWage: cityPrices(s), from: s.date, createdBy: 'buses' });
  }
}
