import { expect, it } from 'vitest';
import { replay, saveGame, saveToJson } from '@sz/sim-core';
import { choose, enqueue, newSession, outgoing, submit, unanswered, type Session } from '../src/controller.js';
import { createReview, editReview, reviewPlan, undoReview } from '../src/interaction.js';
import { loadSlice } from '../src/load.js';
import { RoadClicks } from '../src/review-input.js';
import { sessionFromSave, sessionToSave } from '../src/saves.js';
import { applyPlan, planGesture, type ToolOptions } from '../src/tools.js';
import { gateLock } from '../src/views.js';

const slice = loadSlice();
const opts: ToolOptions = { use: 'industrial', planOnly: false, facility: 'school' };

it('requires two consecutive releases on the exact road point and consumes confirmation once', () => {
  const clicks = new RoadClicks();
  const p = { x: 600, y: 400, pointerType: 'mouse', time: 10, frame: Symbol() };
  const cell = [354, 365] as const;
  for (const diff of [{ x: 601 }, { y: 401 }, { time: 511 }, { time: 9 }, { frame: Symbol() }, { pointerType: 'pen' }]) {
    clicks.clear();
    expect(clicks.confirm(cell, p)).toBe(false);
    expect(clicks.confirm(cell, { ...p, ...diff })).toBe(false);
  }
  clicks.clear();
  expect(clicks.confirm(cell, p)).toBe(false);
  expect(clicks.confirm([355, 365], p)).toBe(false);
  expect(clicks.confirm(cell, p)).toBe(false);
  expect(clicks.confirm(cell, { ...p, time: 510 })).toBe(true);
  expect(clicks.confirm(cell, p)).toBe(false);
  clicks.clear();
  expect(clicks.confirm(cell, p)).toBe(false);
});

function advance(x: Session) {
  for (const c of unanswered(x)) x = choose(x, c.id, c.options[0]);
  const y = submit(x);
  expect(y.error).toBeUndefined();
  return y;
}

it('reaches the station unlock in play and reproduces reviewed works from v9, direct actions and the log', () => {
  let x = newSession(slice);
  for (let n = 0; n < 30 && (x.mode !== 'turn' || gateLock(x.state, slice, 'structure.power_station')); n++) x = advance(x);
  expect(gateLock(x.state, slice, 'structure.power_station')).toBeUndefined();
  const before = sessionToSave(x);
  x = applyPlan(x, planGesture(x, opts, { tool: 'road', from: [374, 379], to: [349, 379] }));
  const first = editReview(x, createReview('road'), [354, 378]);
  const corrected = undoReview(editReview(x, first, [354, 370]));
  const spur = editReview(x, corrected, [354, 365]);
  x = applyPlan(x, reviewPlan(x, opts, spur));
  const pin = editReview(x, createReview('station'), [353, 370]);
  x = applyPlan(x, reviewPlan(x, opts, undoReview(editReview(x, pin, [353, 369]))));
  expect(x.error).toBeUndefined();
  let direct = sessionFromSave(slice, before).session;
  direct = enqueue(direct, { type: 'build_road', path: [[374, 379], [349, 379]] });
  direct = enqueue(direct, { type: 'build_road', path: [[354, 378], [354, 365]] });
  direct = enqueue(direct, { type: 'place_structure', kind: 'power_station', cell: [353, 370], attach: [354, 370] });
  expect(outgoing(x)).toEqual(outgoing(direct));
  const restored = sessionFromSave(slice, sessionToSave(x)).session;
  const stateText = (s: Session) => saveToJson(saveGame(s.state, s.rng, slice.content));
  function quarter(s: Session) {
    do { s = advance(s); } while (s.mode === 'paused');
    return s;
  }
  const end = quarter(x);
  expect(stateText(quarter(direct))).toBe(stateText(end));
  expect(stateText(quarter(restored))).toBe(stateText(end));
  const initial = newSession(slice);
  const played = replay(initial.state, end.state.actionLog, end.state.date - initial.state.date, initial.rng, initial.steps);
  expect(stateText({ ...initial, state: played })).toBe(stateText(end));
});
