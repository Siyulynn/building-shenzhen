/** R15: placement evidence from the same cloned turn that prices the gesture. */
import {
  applyTurnAction, liveOrder, orderMonth, previewWorks,
  type GameState, type PlayerAction, type WorksPreview,
} from '@sz/sim-core';
import type { Session } from './controller.js';
import type { XY } from './tools.js';

export interface Placement {
  kind: 'road' | 'structure';
  start: XY;
  path?: XY[];
  bridges?: XY[];
  upgrades?: XY[];
  attach: XY;
  source: 'built' | 'unfinished' | 'queued' | 'missing';
  order?: number;
  paused?: boolean;
  queueIndex?: number;
  access: 'road' | 'frontage' | 'upgrade' | 'waiting';
  effective?: XY;     // built road usable now
  alternative?: XY;   // pending road beside a site with a missing attach
}
/** All indices refer to the original queue, before removal. */
export interface RemovalImpact { invalid?: number; lost: number[]; lostLive?: number[] }

const neighbours = (s: GameState, i: number) => {
  const { width: w, height: h } = s.grid;
  return [i - w, i - 1, i + 1, i + w].filter((n) => n >= 0 && n < w * h
    && (n % w === i % w || Math.floor(n / w) === Math.floor(i / w)));
};

interface Replay {
  result: WorksPreview;
  invalid?: number;
  feedback: Map<number, Placement[]>;
  live: Map<number, Placement>;
  roads: Map<number, Pick<Placement, 'source' | 'order' | 'paused' | 'queueIndex'>>;
}

function replay(x: Session, actions: readonly PlayerAction[]): Replay {
  const { works } = x.slice.params, network = x.slice.startNetwork;
  const feedback = new Map<number, Placement[]>(), live = new Map<number, Placement>();
  const roads: Replay['roads'] = new Map();
  const owners = new Map<number, number>();
  let state = x.state, index = 0;
  const result: WorksPreview = works ? previewWorks(state, works, actions, (clone, action) => {
    state = clone;
    const first = clone.nextOrderId;
    applyTurnAction(clone, action, x.steps);
    for (let id = first; id < clone.nextOrderId; id++) owners.set(id, index);
    index++;
  }, x.slice.tick.landcover, network) : { ok: false, error: 'no works params' };
  // A failed apply may have partially changed its clone. Only describe the accepted prefix.
  if (!result.ok && actions.length) return { ...replay(x, actions.slice(0, index)), result, invalid: index };
  for (const o of state.worksOrders) {
    if (!liveOrder(o) || !o.path) continue;
    const owner = owners.get(o.id);
    for (const { cell } of o.path) {
      roads.set(cell, owner === undefined ? { source: 'unfinished', order: o.id, paused: o.paused }
        : { source: 'queued', queueIndex: owner });
    }
  }
  for (const route of network.routes) if (route.kind === 'road') for (const c of route.cells) roads.set(c, { source: 'built' });
  for (const c of state.roads) roads.set(c, { source: 'built' });
  if (!result.ok || !works || !state.worksOrders.some((o) => liveOrder(o) && (o.path || o.placement)))
    return { result, feedback, live, roads };
  const month = orderMonth(state, { params: x.slice.params, works, network });
  const xy = (c: number): XY => [c % state.grid.width, Math.floor(c / state.grid.width)];
  for (const o of state.worksOrders) {
    const owner = owners.get(o.id);
    if (!liveOrder(o) || (!o.path && !o.placement)) continue;
    let done = o.unitsDone, next = 0;
    while (o.path && next < o.path.length && done >= o.path[next]!.units) done -= o.path[next++]!.units;
    const path = o.path?.slice(next);
    const pl = o.placement, first = path?.[0];
    if (!pl && !first) continue;
    const start = pl?.cell ?? first!.cell;
    // A segment cannot support itself, a sibling, or an earlier action. Prefer ready support.
    const beside = neighbours(state, start).filter((n) => {
      const r = roads.get(n);
      return r && r.order !== o.id && (pl || owner === undefined || (r.queueIndex ?? -1) < owner);
    });
    const built = beside.find((n) => roads.get(n)?.source === 'built');
    const attach = pl?.attach ?? (first?.upgrade ? start : built ?? beside[0] ?? start);
    const support = pl || first?.upgrade || attach !== start ? roads.get(attach) : undefined;
    // usable can reattach a waiting site. Keep that change local to a disposable placement.
    const copy = pl ? { ...o, placement: { ...pl } } : o;
    const ready = month.usable(copy) > 0;
    const effective = copy.placement?.attach ?? attach;
    const access = !ready ? 'waiting' : first?.upgrade ? 'upgrade'
      : pl && roads.get(effective)?.source !== 'built' ? 'frontage' : 'road';
    const entry: Placement = {
      kind: pl ? 'structure' : 'road', start: xy(start), attach: xy(attach), access,
      ...(support ?? { source: 'missing' as const }),
      ...(path ? {
        path: path.map((p) => xy(p.cell)),
        bridges: path.filter((p) => p.bridge).map((p) => xy(p.cell)),
        upgrades: path.filter((p) => p.upgrade).map((p) => xy(p.cell)),
      } : {}),
      ...(roads.get(effective)?.source === 'built' ? { effective: xy(effective) } : {}),
    };
    if (pl && !support && built === undefined && beside.length) {
      const alt = roads.get(beside[0]!)!;
      entry.alternative = xy(beside[0]!);
      if (alt.order !== undefined) entry.order = alt.order;
      if (alt.paused !== undefined) entry.paused = alt.paused;
      if (alt.queueIndex !== undefined) entry.queueIndex = alt.queueIndex;
    }
    if (owner === undefined) live.set(o.id, entry);
    else {
      const entries = feedback.get(owner) ?? [];
      entries.push(entry);
      feedback.set(owner, entries);
    }
  }
  return { result, feedback, live, roads };
}

const cache = new WeakMap<readonly PlayerAction[], { state: GameState; value: Replay }>();
function queued(x: Session): Replay {
  const hit = cache.get(x.queue);
  if (hit?.state === x.state) return hit.value;
  const value = replay(x, x.queue);
  cache.set(x.queue, { state: x.state, value });
  return value;
}

export const queueFeedback = (x: Session): ReadonlyMap<number, Placement[]> => queued(x).feedback;
export const liveFeedback = (x: Session): ReadonlyMap<number, Placement> => queued(x).live;
export const queueEstimate = (x: Session): WorksPreview => queued(x).result;

/** Evidence at a road cell, including the accepted queue prefix. */
export function roadSupport(x: Session, [cx, cy]: XY) {
  const { width, height } = x.state.grid;
  if (cx < 0 || cy < 0 || cx >= width || cy >= height) return undefined;
  const support = queued(x).roads.get(cy * width + cx);
  return support && { ...support };
}

export function roadChoices(x: Session, [cx, cy]: XY): XY[] {
  const clockwise: XY[] = [[cx, cy - 1], [cx + 1, cy], [cx, cy + 1], [cx - 1, cy]];
  return clockwise.filter((cell) => roadSupport(x, cell));
}

export function previewOrders(x: Session, actions: readonly PlayerAction[]) {
  const base = queueEstimate(x);
  if (!base.ok) return base;
  const { result, feedback } = replay(x, [...x.queue, ...actions]);
  if (!result.ok) return result;
  return { ok: true as const, relocation: result.relocation - base.relocation, orders: result.orders.slice(base.orders.length),
    placements: actions.flatMap((_, i) => feedback.get(x.queue.length + i) ?? []) };
}

/** Preserve the cell tools' lowest-index preference even if another neighbour is ready now. */
export function attachFor(x: Session, [cx, cy]: XY): { attach: [number, number]; source: Placement['source'] } {
  const w = x.state.grid.width, { roads } = queued(x);
  const n = neighbours(x.state, cy * w + cx).find((i) => roads.has(i));
  return n === undefined ? { attach: [cx, cy], source: 'missing' }
    : { attach: [n % w, Math.floor(n / w)], source: roads.get(n)!.source };
}

export function removalImpact(x: Session, index: number): RemovalImpact {
  const impact: RemovalImpact = { lost: [] };
  if (x.queue[index]?.type !== 'build_road') return impact;
  const before = queued(x), after = replay(x, x.queue.filter((_, k) => k !== index));
  if (after.invalid !== undefined) {
    const original = after.invalid < index ? after.invalid : after.invalid + 1;
    if (before.invalid === undefined || original < before.invalid) impact.invalid = original;
  }
  // An invalid queue only yields a validated prefix. Don't mistake unrelated roads beyond
  // that prefix for losses: only the removed order's actual new cells are disappearing.
  const w = x.state.grid.width;
  const removed = new Set(before.feedback.get(index)?.flatMap((p) => p.path?.map(([cx, cy]) => cy * w + cx) ?? []));
  const losesRoad = (site: Placement) => {
    if (site.kind !== 'structure') return false;
    const [cx, cy] = site.start;
    const ns = neighbours(x.state, cy * w + cx);
    return ns.some((n) => removed.has(n)) && !ns.some((n) => after.roads.has(n)
      || (after.invalid !== undefined && before.roads.has(n) && !removed.has(n)));
  };
  for (const [k, entries] of before.feedback) if (entries.some(losesRoad)) impact.lost.push(k);
  for (const [id, site] of before.live) if (losesRoad(site)) (impact.lostLive ??= []).push(id);
  return impact;
}
