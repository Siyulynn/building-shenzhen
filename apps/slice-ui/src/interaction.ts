import type { Session } from './controller.js';
import { attachFor, roadChoices } from './placement.js';
import { planGesture, roadWaypoints, type Gesture, type Plan, type Tool, type ToolOptions, type XY } from './tools.js';
export { roadChoices } from './placement.js';

interface Picks { points: readonly XY[]; attach?: XY }
export interface Review extends Picks { tool: 'road' | 'station'; history: readonly Picks[] }

export function createReview(tool: Review['tool']): Review {
  return { tool, points: [], history: [] };
}

const same = (a: XY | undefined, b: XY) => a?.[0] === b[0] && a[1] === b[1];

function remember({ tool, history, ...previous }: Review, next: Picks): Review {
  return { tool, history: [...history, previous], ...next };
}

export function editReview(x: Session, review: Review, cell: XY): Review {
  if (review.tool === 'road') {
    if (same(review.points.at(-1), cell)) return review;
    return remember(review, { points: [...review.points, [...cell]] });
  }
  const { attach } = attachFor(x, cell);
  if (same(review.points[0], cell) && same(review.attach, attach)) return review;
  return remember(review, { points: [[...cell]], attach });
}

export function undoReview(review: Review): Review {
  const previous = review.history.at(-1);
  return previous ? { tool: review.tool, history: review.history.slice(0, -1), ...previous } : review;
}

export function cycleRoad(x: Session, review: Review): Review {
  const pin = review.points[0];
  if (review.tool !== 'station' || !pin) return review;
  const choices = roadChoices(x, pin);
  const i = choices.findIndex((cell) => same(review.attach, cell));
  if (choices.length < 2 || i < 0) return review;
  return remember(review, { points: review.points, attach: choices[(i + 1) % choices.length]! });
}

/** Keep explicit collinear picks and retraces for the whole-route validator. */
export function reviewPath(points: readonly XY[]): XY[] {
  const path = points.slice(0, 1);
  for (let i = 1; i < points.length; i++) path.push(...roadWaypoints(points[i - 1]!, points[i]!).slice(1));
  return path;
}

export function reviewPlan(x: Session, opts: ToolOptions, review: Review): Plan {
  const { tool, points, attach } = review;
  const from = points[0];
  if (!from) return { kind: 'none' };
  return planGesture(x, opts, tool === 'road'
    ? { tool, from, to: points.at(-1)!, path: reviewPath(points) }
    : { tool, from, to: from, attach: attach ?? from });
}

/** A cell gesture outlives the adapter that captured its pointer. */
export interface Draft { gesture: Gesture; suspended: boolean }

export function createDraft(tool: Tool, from: XY, to: XY): Draft {
  return { gesture: { tool, from: [...from], to: [...to] }, suspended: false };
}

export function suspendDraft(draft: Draft): Draft {
  return draft.suspended ? draft : { ...draft, suspended: true };
}

export function preview(x: Session, opts: ToolOptions, draft: Draft): Plan {
  return planGesture(x, opts, draft.gesture);
}

/** Keep this alongside the original preview, never refresh it on a view switch. */
export interface RemovalTarget { index: number; action: Session['queue'][number] }

export function removalTarget(x: Session, plan: Plan): RemovalTarget | null {
  if (plan.kind !== 'dequeue') return null;
  const action = x.queue[plan.index];
  return action ? { index: plan.index, action } : null;
}

/** Revalidate even a refused preview. A queued erase must still point to the very same order. */
export function finishDraft(x: Session, opts: ToolOptions, draft: Draft, target: RemovalTarget | null): Plan {
  const plan = preview(x, opts, draft);
  const current = removalTarget(x, plan);
  if (target?.index !== current?.index || target?.action !== current?.action) {
    return { kind: 'refused', what: { en: 'The queued order changed. Select it again.', zh: '队列中的指令已变更，请重新选择。' } };
  }
  return plan;
}
