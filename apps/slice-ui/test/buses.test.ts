/** traffic-and-logistics.md §3.2: the bus tool's clicks and this turn's changes to a line. */
import { expect, it } from 'vitest';
import { roadClasses } from '@sz/sim-core';
import { choose, newSession, submit, type Session } from '../src/controller.js';
import { loadSlice } from '../src/load.js';
import { applyPlan, busesNow, changeLine, openLine, queuedBudget, toggleStop } from '../src/tools.js';

const slice = loadSlice(), W = 931, price = slice.params.traffic!.bus!.price;
function turn(x: Session): Session {
  const from = x.turnStart;
  for (let i = 0; i < 20 && x.turnStart === from; i++) {
    for (const c of x.state.pendingCards) if (x.answers[c.id] === undefined) x = choose(x, c.id, c.options[0]);
    x = submit(x);
    expect(x.error).toBeUndefined();
  }
  return x;
}

it('draws a line by clicking near roads, opens it, and changes it without piling up orders', () => {
  let x = newSession(slice);
  const roads = roadClasses(x.state, slice.startNetwork);
  let stops = toggleStop(x, [], [384, 372])!;
  expect(stops).toEqual([372 * W + 384]);
  const field = [384 + 1, 371] as const;
  expect(roads.has(371 * W + 385)).toBe(false);
  expect(roads.has(toggleStop(x, [], field)![0]!)).toBe(true);       // the nearest road takes it
  stops = toggleStop(x, stops, [386, 384])!;
  expect(toggleStop(x, stops, [386, 384])).toEqual([stops[0]]);     // a second click takes it away
  expect(toggleStop(x, stops, [0, 0])).toBeUndefined();
  expect(openLine(x, stops.slice(0, 1), 1)).toMatchObject({ kind: 'refused' });

  x = applyPlan(x, openLine(x, stops, 2));
  expect(queuedBudget(x)).toBe(2 * price);
  x = changeLine(x, 1, { fleet: 1 });
  expect(x.queue).toEqual([{ type: 'create_bus_line', stops, fleet: 1 }]);
  x = turn(x);
  expect(x.state.buses!.lines).toMatchObject([{ id: 1, fleet: 1, active: true }]);
  expect(x.state.traffic!.buses).toHaveLength(1);

  x = changeLine(changeLine(x, 1, { fleet: 2 }), 1, { active: false });
  expect(x.queue).toEqual([{ type: 'edit_bus_line', line: 1, fleet: 2, active: false }]);
  x = changeLine(changeLine(x, 1, { active: true }), 1, { fleet: 1 });
  expect(x.queue).toEqual([]);                                      // back to how it was: nothing to do
  x = changeLine(x, 1, 'remove');
  expect(busesNow(x)).toMatchObject({ lines: [], spare: 1, bought: 0 });
  x = turn(x);
  expect(x.state.buses).toMatchObject({ lines: [], spare: 1 });
});
