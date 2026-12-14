import type { Session } from './controller.js';
import { planGesture, type Gesture, type Plan, type Tool, type ToolOptions, type XY } from './tools.js';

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
