/** The road tool beside another road (buildings-and-construction §13.5): apart, then joined by a drag. */
import { expect, it } from 'vitest';
import { apartOf, pairKey } from '@sz/sim-core';
import { choose, enqueue, newSession, submit, type Session } from '../src/controller.js';
import { loadSlice } from '../src/load.js';
import { renderPreview } from '../src/render.js';
import { planGesture } from '../src/tools.js';

const slice = loadSlice(), W = 931, at = (x: number, y: number) => y * W + x;
const opts = { use: 'industrial', planOnly: false, facility: '', roadClass: 'street' } as const;

function turn(x: Session): Session {
  const from = x.turnStart;
  for (let i = 0; i < 20 && x.turnStart === from; i++) {
    for (const c of x.state.pendingCards) if (x.answers[c.id] === undefined) x = choose(x, c.id, c.options[0]);
    x = submit(x);
    expect(x.error).toBeUndefined();
  }
  return x;
}
function drag(x: Session, from: [number, number], to: [number, number]) {
  const plan = planGesture(x, opts, { tool: 'road', from, to });
  if (plan.kind !== 'actions') throw new Error(JSON.stringify(plan));
  for (const a of plan.actions) x = enqueue(x, a);
  expect(x.error).toBeUndefined();
  return { x, plan };
}

it('keeps a road drawn alongside apart, and joins the two with a drag that adds no order', () => {
  // the start network's Jianshe road runs down x = 386, between the railway and this drag
  let { x, plan } = drag(newSession(slice, 1), [387, 383], [387, 387]);
  expect(plan.preview.orders).toBe(1);
  x = turn(x);
  const key = pairKey(at(387, 385), at(386, 385));
  expect(apartOf(x.state).has(key)).toBe(true);
  ({ x, plan } = drag(x, [387, 385], [386, 385]));
  expect(plan.preview).toMatchObject({ orders: 0, cells: 0, budget: 0, joins: true });
  expect(renderPreview(plan, { x, lang: 'en', slice })).toBe('<div>Joins these two roads, at no cost</div>');
  x = turn(x);
  expect(apartOf(x.state).has(key)).toBe(false);
  expect(apartOf(x.state).has(pairKey(at(387, 384), at(386, 384)))).toBe(true);
});
