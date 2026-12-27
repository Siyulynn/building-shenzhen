/** bureaus.md §4: who goes without a school, clinic or police station, what the bureaus will do about it, and "build one here". */
import {
  BUREAUS, BUREAU_BUILDS, DEFAULT_BUREAU_RESERVE, applyTurnAction, autoSite, buildPrices, bureauMoney, cloneState, districtCover, liveOrder,
  type Bureau, type BureauPolicy, type GameState, type PlayerAction, type Slice, type SliceParams,
  fullDue, isServicePay, staffServes,
} from '@sz/sim-core';
import type { Session } from './controller.js';

const covers = new WeakMap<GameState, { params: SliceParams; rows: ReturnType<typeof districtCover> }>();
/** Worked out once a state: every redraw of the panels asks. */
function coverOnce(s: GameState, slice: Slice): ReturnType<typeof districtCover> {
  let k = covers.get(s);
  if (!k || k.params !== slice.params) covers.set(s, k = { params: slice.params, rows: districtCover(s, slice.tick, slice.params) });
  return k.rows;
}

const queued = new WeakMap<GameState, { queue: readonly PlayerAction[]; state: GameState }>();
/** The state with this turn's queue ordered, so a second click sees the first; the turn's own state if the queue can't be applied. */
export function withQueue(x: Session): GameState {
  if (!x.queue.length || x.mode !== 'turn') return x.state;
  const known = queued.get(x.state);
  if (known?.queue === x.queue) return known.state;
  let state = cloneState(x.state);
  try { for (const a of x.queue) applyTurnAction(state, a, x.steps); } catch { state = x.state; }
  queued.set(x.state, { queue: x.queue, state });
  return state;
}

export interface ServiceRow { bureau: Bureau; facility: string; asked: number; served: number; short: number; coming: number; worthOne: boolean }
/** A district's three everyday services, in people (pupils for schools), counting what is on order or queued. */
export function serviceRows(x: Session, area: number): ServiceRow[] {
  const s = withQueue(x), rows = coverOnce(s, x.slice), p = x.slice.params, W = p.works;
  if (!rows || !W) return [];
  const inArea = new Set(s.areas.find((a) => a.id === area)?.cells ?? []);
  return BUREAUS.flatMap((bureau) => {
    const facility = BUREAU_BUILDS[bureau], r = rows[bureau].find((q) => q.area === area), sp = W.facilities[facility];
    if (!r || !sp) return [];
    const capacity = bureau === 'health' ? sp.capacity / p.needs!.per_person.health : sp.capacity;
    return [{ bureau, facility, asked: r.asked, served: r.served, short: r.short, worthOne: r.short >= (p.bureaus?.wanted ?? 0.4) * capacity,
      coming: s.worksOrders.filter((o) => liveOrder(o) && o.placement?.facility === facility && inArea.has(o.placement.cell)).length }];
  });
}

/** Under this share of what it asks for, a district's service is an alert. */
const ALERT_COVER = 0.6;
/** The district and service where the most go without, if it is bad enough to say so. */
export function worstService(s: GameState, slice: Slice): { area: number; bureau: Bureau; short: number } | undefined {
  const rows = s.needs && coverOnce(s, slice), W = slice.params.works;
  if (!rows || !W) return undefined;
  let worst: { area: number; bureau: Bureau; short: number; share: number } | undefined;
  for (const bureau of BUREAUS) for (const r of rows[bureau]) {
    const capacity = W.facilities[BUREAU_BUILDS[bureau]]!.capacity / (bureau === 'health' ? slice.params.needs!.per_person.health : 1);
    const share = r.short / capacity;                                     // buildings' worth, so pupils and patients compare
    if (r.served < ALERT_COVER * r.asked && share >= 0.4 && share > (worst?.share ?? 0)) worst = { area: r.area, bureau, short: r.short, share };
  }
  return worst;
}

const sites = new WeakMap<GameState, Map<string, ReturnType<typeof autoSite>>>();
/** The order "build one here" would queue, or undefined where the district has no place. Looked up once a queue: every redraw asks. */
export function siteFor(x: Session, bureau: Bureau, area: number): ReturnType<typeof autoSite> {
  const s = withQueue(x), key = `${bureau}:${area}`;
  let known = sites.get(s);
  if (!known) sites.set(s, known = new Map());
  if (!known.has(key)) known.set(key, autoSite(s, x.slice.tick, x.slice.params, BUREAU_BUILDS[bureau], area));
  return known.get(key);
}

export interface Growth { facility: string; capacity: number; step: number; yuan: number; full: boolean; underWay: boolean; order: PlayerAction }
/** A building on this square that can be enlarged where it stands (needs-and-mood §7), as the queue leaves it. */
export function growthAt(x: Session, cell: number): Growth | undefined {
  const s = withQueue(x), W = x.slice.params.works, q = s.structures.find((y) => y.cell === cell), f = q?.facility ? W?.facilities[q.facility] : undefined;
  if (!W || !q || !f?.grow) return undefined;
  const w = s.grid.width, xy = (c: number): [number, number] => [c % w, Math.floor(c / w)];
  return { facility: q.facility!, capacity: q.capacity, step: f.capacity, yuan: f.yuan * f.grow.cost * buildPrices(s, W), full: q.capacity + f.capacity > f.grow.to * f.capacity,
    underWay: s.worksOrders.some((o) => liveOrder(o) && o.placement?.cell === cell),
    order: { type: 'place_structure', kind: 'facility', facility: q.facility!, cell: xy(cell), attach: xy(q.attach) } };
}

/** The bureaus as this turn's queue leaves them. */
export function effectiveBureaus(x: Session): BureauPolicy {
  let cur = x.state.policy.bureaus ?? { on: [], reserveMonths: DEFAULT_BUREAU_RESERVE };
  for (const a of x.queue) if (a.type === 'set_bureaus') cur = { on: a.on, reserveMonths: a.reserveMonths ?? cur.reserveMonths };
  return cur;
}
/** public-servants.md §7: the staffing as this turn's queue leaves it, what it serves, and what it saves or costs a month. */
export function staffingView(x: Session): { share: number; serves: number; pay: number; change: number } {
  let share = x.state.policy.staffing ?? 1;
  for (const a of x.queue) if (a.type === 'set_staffing') share = a.share;
  const s = x.state, pay = s.fiscal.obligations.reduce((n, o) => n + (isServicePay(o) && o.from <= s.date && (o.until === undefined || o.until >= s.date) ? fullDue(o, s) : 0), 0);
  return { share, serves: staffServes({ policy: { ...s.policy, staffing: share } }, x.slice.params), pay: Math.round(pay * share), change: Math.round(pay * (share - 1)) };
}
/** What the bureaus could order for if the turn ended now. */
export const bureauBudget = (x: Session): number => bureauMoney(withQueue(x), x.slice.params, effectiveBureaus(x).reserveMonths);

/** What the bureaus ordered in the quarter that just ended, by bureau and district. */
export function bureauOrders(now: GameState, before: GameState | undefined): { bureau: Bureau; area: number; grows: boolean; count: number; yuan: number }[] {
  if (!before) return [];
  const rows = new Map<string, { bureau: Bureau; area: number; grows: boolean; count: number; yuan: number }>();
  for (const o of now.worksOrders) if (o.bureau && o.id >= before.nextOrderId && o.placement) {
    const area = now.areas.find((a) => a.access === 'playable' && a.cells.includes(o.placement!.cell))?.id ?? 0, grows = !!o.placement.grows, key = `${o.bureau}:${area}:${grows}`;
    const r = rows.get(key) ?? { bureau: o.bureau, area, grows, count: 0, yuan: 0 };
    rows.set(key, { ...r, count: r.count + 1, yuan: r.yuan + o.budget });
  }
  return [...rows.values()].sort((a, b) => BUREAUS.indexOf(a.bureau) - BUREAUS.indexOf(b.bureau) || a.area - b.area || Number(a.grows) - Number(b.grows));
}
