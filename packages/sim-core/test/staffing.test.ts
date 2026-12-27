/** public-servants.md §7: the staff of the public buildings the player built. */
import { beforeAll, describe, expect, it } from 'vitest';
import {
  applyTurnAction, cloneState, createTickSteps, fullDue, isServicePay, liveOrder, loadGame, obligationDue, publicPosts, runBureaus, saveFromJson, serviceCapacity, staffServes, validateParams,
  type GameState, type WorksContent,
} from '../src/index.js';
import { fullSlice as slice, readRepo } from './fixtures.js';

const P = slice.params, T = P.needs!.staffing!, steps = createTickSteps(P, slice.tick);
const wc: WorksContent = { ...slice.tick, params: P, works: P.works!, network: slice.tick.network! };
let saved: GameState;
beforeAll(() => { saved = loadGame(saveFromJson((JSON.parse(readRepo('data/saves/shenzhen-1992-01-checkpoint.json')) as { sim: string }).sim)).state; });
const at = (share: number) => { const s = cloneState(saved); applyTurnAction(s, { type: 'set_staffing', share }, steps); return s; };
const total = (m: ReadonlyMap<number, number>) => [...m.values()].reduce((a, b) => a + b, 0);

describe('the staff of public buildings', () => {
  it('changes their pay, and no other bill', () => {
    const s = at(0.8), pay = s.fiscal.obligations.filter(isServicePay), rest = s.fiscal.obligations.filter((o) => !isServicePay(o));
    expect(pay.length).toBeGreaterThan(10);
    for (const o of pay) expect(obligationDue(o, s)).toBe(Math.round(fullDue(o, s) * 0.8));
    for (const o of rest) expect(obligationDue(o, s)).toBe(obligationDue(o, saved));
    expect(rest.some((o) => o.kind === 'payroll')).toBe(true);        // the 1979 schools' and buses' own
  });
  it('changes how many people they serve by less, and leaves the 1979 services alone', () => {
    const few = at(0.8), many = at(1.2);
    expect(staffServes(few, P)).toBeCloseTo(1 - 0.2 * T.loss, 9);
    expect(staffServes(many, P)).toBeCloseTo(1 + 0.2 * T.gain, 9);
    const area = saved.areas.find((a) => a.access === 'playable' && a.facilities.schoolPlaces > 0)!, cut = 1 - (saved.fiscal.austerity ?? 0);
    const usual = serviceCapacity(saved, P, 'school').get(area.id)!, less = serviceCapacity(few, P, 'school').get(area.id)!;
    expect(usual - less).toBeCloseTo(area.facilities.schoolPlaces * 0.2 * T.loss * cut, 6);
  });
  it('changes the posts those buildings bring', () => {
    expect(total(publicPosts(at(0.8), P))).toBeLessThan(total(publicPosts(saved, P)));
    expect(total(publicPosts(at(1.2), P))).toBeGreaterThan(total(publicPosts(saved, P)));
  });
  it('leaves no trace at the usual number, and refuses what is out of range', () => {
    const s = at(0.8);
    applyTurnAction(s, { type: 'set_staffing', share: 1 }, steps);
    expect(s.policy).toEqual(saved.policy);
    for (const share of [0.5, 2, NaN, '1' as never]) expect(() => applyTurnAction(s, { type: 'set_staffing', share }, steps)).toThrow(/staffing must be/);
  });
  it('does not make the bureaus build beside a building that is only short of staff', () => {
    const run = (share: number) => {
      const s = at(share);
      s.worksOrders = s.worksOrders.filter((o) => !liveOrder(o)); s.fiscal.balances.general += 50_000_000;
      s.policy.bureaus = { on: ['education', 'health', 'police'], reserveMonths: 0 };
      runBureaus(s, slice.tick, P, wc);
      return s.worksOrders.filter((o) => o.bureau).map((o) => [o.bureau, o.placement!.cell]);
    };
    expect(run(0.7)).toEqual(run(1));
    expect(run(1).length).toBeGreaterThan(0);
  });
  it('needs shares between nothing and all', () => {
    const bad = structuredClone(P); bad.needs!.staffing!.loss = 2;
    expect(() => validateParams(bad)).toThrow(/staffing/);
  });
});
