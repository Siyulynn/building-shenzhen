/** Roads that touch without joining (buildings-and-construction §13.5). */
import { describe, expect, it } from 'vitest';
import {
  Rng, apartOf, applyTurnAction, cellsOfRuns, createTickSteps, liveOrder, loadGame, netLand, pairKey, post, reachClasses, roadJoins, roadNetwork,
  saveFromJson, saveGame, saveToJson, widestPaths, type GameState, type PlayerAction,
} from '../src/index.js';
import { checkInvariants, checkLedger, walk } from './invariants.js';
import { content, initial, params, slice, UNGATED } from './fixtures.js';

const steps = createTickSteps(params, { ...UNGATED, events: [] }), NET = slice.startNetwork;
const W = slice.init.areas.grid.width, at = (x: number, y: number) => y * W + x;
const start = new Set(NET.routes.filter((r) => r.kind === 'road').flatMap((r) => r.cells));
const act = (s: GameState, a: PlayerAction) => applyTurnAction(s, a, steps);
const road = (s: GameState, ...path: [number, number][]) => act(s, { type: 'build_road', path });
/** A street down x = 355 into Shangbu's farmland, longer than in land.test.ts. */
function field(): GameState {
  const s = initial();
  post(s, 'grant', 'general', 5_000_000, 'test.fund');
  for (let y = 351; y <= 380; y++) s.roads.push(at(355, y));
  s.roads.sort((a, b) => a - b);
  return s;
}
const cells = (s: GameState) => new Set([...start, ...s.roads, ...s.worksOrders.filter(liveOrder).flatMap((o) => (o.path ?? []).map((p) => p.cell))]);
const joined = (s: GameState, a: number, b: number) => roadJoins(cells(s), a, W, apartOf(s)).includes(b);
function valid(s: GameState) {
  const roads = cells(s);
  for (const [a, b] of s.roadsApart ?? []) {
    expect(b === a + W || (b === a + 1 && b % W > 0)).toBe(true);
    expect(roads.has(a) && roads.has(b)).toBe(true);
  }
}

describe('what a new road joins', () => {
  it('a road alongside another meets it at the two ends only, and takes no arms between', () => {
    const s = field();
    road(s, [354, 371], [354, 377]);
    expect([371, 372, 373, 374, 375, 376, 377].filter((y) => joined(s, at(354, y), at(355, y)))).toEqual([371, 377]);
    expect(joined(s, at(355, 374), at(354, 374))).toBe(false);
    expect(netLand(s, NET)(at(354, 374))).toBe(7800);            // a straight street, both ways
    expect(netLand(s, NET)(at(355, 374))).toBe(7800);
    valid(s);
  });

  it('a drag across a road joins it on both sides', () => {
    const s = field();
    road(s, [353, 375], [357, 375]);
    expect(joined(s, at(354, 375), at(355, 375)) && joined(s, at(356, 375), at(355, 375))).toBe(true);
    expect(s.roadsApart).toBeUndefined();
  });

  it('a road drawn past a dead end pointing at it joins the dead end', () => {
    const s = field();
    road(s, [354, 378], [352, 378]);                             // a dead end pointing west at x = 351
    road(s, [354, 372], [351, 372], [351, 380]);
    expect(joined(s, at(352, 378), at(351, 378))).toBe(true);
    valid(s);
  });

  it('a later drag from one to the other joins them, with no order and no cost', () => {
    const s = field();
    road(s, [354, 371], [354, 377]);
    const orders = s.worksOrders.length, money = JSON.stringify(s.fiscal);
    road(s, [354, 374], [355, 374]);
    expect(joined(s, at(354, 374), at(355, 374))).toBe(true);
    expect(joined(s, at(354, 373), at(355, 373))).toBe(false);
    expect([s.worksOrders.length, JSON.stringify(s.fiscal)]).toEqual([orders, money]);
    expect(() => road(s, [354, 374], [355, 374])).toThrow(/adds no new road/);
  });

  it('cancelling drops the pairs of the cancelled cells', () => {
    const s = field();
    road(s, [354, 371], [354, 377]);
    expect(s.roadsApart).toHaveLength(5);
    act(s, { type: 'cancel_works', order: s.worksOrders.at(-1)!.id } as PlayerAction);
    expect(s.roadsApart).toBeUndefined();
  });
});

describe('roads kept apart', () => {
  it('are two networks for reach and freight', () => {
    const grid = { width: 5, height: 2 }, two = [0, 1, 2, 5, 6, 7], apart = new Set([0, 1, 2].map((c) => pairKey(c, c + 5)));
    expect(new Set(roadNetwork(grid, two).component.values()).size).toBe(1);
    expect(new Set(roadNetwork(grid, two, apart).component.values()).size).toBe(2);
    const cap = new Map(two.map((c) => [c, 10]));
    expect(widestPaths(5, cap, [0], apart).width.has(7)).toBe(false);
    expect(widestPaths(5, cap, [0]).width.get(7)).toBe(10);
  });

  it('stay apart month by month, and after a save', () => {
    const s0 = field();
    road(s0, [354, 371], [354, 377]);
    const pairs = JSON.stringify(s0.roadsApart), rng = new Rng(1);
    const go = (s: GameState, n: number, r: Rng) => walk(s, n, r, steps, (b, a, e) => { checkInvariants(b, a, e); checkLedger(b, a); valid(a); });
    const mid = go(s0, 6, rng), back = loadGame(saveFromJson(saveToJson(saveGame(mid, rng, content))));
    expect(back.state.roadsApart).toEqual(s0.roadsApart);
    const a = go(mid, 8, rng), b = go(back.state, 8, back.rng);
    expect(saveToJson(saveGame(b, back.rng, content))).toBe(saveToJson(saveGame(a, rng, content)));
    expect(a.roads).toContain(at(354, 374));
    expect(JSON.stringify(a.roadsApart)).toBe(pairs);
    expect(reachClasses(a, NET).size).toBeGreaterThan(0);
    expect(cellsOfRuns(a.servicedLand, a.grid)).toEqual(cellsOfRuns(s0.servicedLand, s0.grid));
  });
});
