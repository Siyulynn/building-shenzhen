/** bureaus.md §4: the shortage rows, the one-click button, the switches, the alert and the Briefing's line. */
import { beforeAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { loadGame, saveFromJson, cloneState, liveOrder, type Bureau } from '@sz/sim-core';
import { enqueue, newSession, type Session } from '../src/controller.js';
import { initialUi, renderBriefing, renderDrawer } from '../src/render.js';
import { bureauOrders, effectiveBureaus, serviceRows, siteFor, worstService } from '../src/services-view.js';
import { actionLabel, bottlenecks } from '../src/views.js';
import * as S from '../src/strings.js';
import { loadSlice } from '../src/load.js';

const slice = loadSlice();
let x: Session;
beforeAll(() => {
  const file = JSON.parse(readFileSync(new URL('../../../data/saves/shenzhen-1992-01-checkpoint.json', import.meta.url), 'utf8')) as { sim: string };
  const state = cloneState(loadGame(saveFromJson(file.sim)).state);
  state.structures = state.structures.filter((f) => !['school', 'clinic', 'police_station'].includes(f.facility ?? ''));
  state.worksOrders = state.worksOrders.filter((o) => !liveOrder(o));
  state.fiscal.balances.general += 50_000_000;
  x = { ...newSession(slice), state };
});
const drawer = (y: Session, area: number, lang: 'en' | 'zh' = 'en') => renderDrawer({ slice, x: y, lang, ui: { ...initialUi(slice), drawer: 'population', area } });

describe('a district short of services', () => {
  it('is named in an alert that opens its Population page', () => {
    const w = worstService(x.state, slice)!, pill = bottlenecks(x.state, slice).find((b) => b.id === 'services')!;
    expect(pill).toMatchObject({ drawer: 'population', area: w.area });
    expect(pill.detail.en).toContain(S.BUREAU_SHORT[w.bureau]!.en);
  });
  it('offers to build one there, and counts it as soon as it is queued', () => {
    const { area, bureau } = worstService(x.state, slice)!, row = () => serviceRows(x, area).find((r) => r.bureau === bureau)!;
    for (const lang of ['en', 'zh'] as const) expect(drawer(x, area, lang)).toContain(`data-act="buildHere" data-bureau="${bureau}" data-area="${area}"`);
    const before = row(), y = enqueue(x, siteFor(x, bureau, area)!);
    expect(y.queue).toHaveLength(1);
    const after = serviceRows(y, area).find((r) => r.bureau === bureau)!;
    expect(after.short).toBeLessThan(before.short);
    expect(after.coming).toBe(before.coming + 1);
    const second = siteFor(y, bureau, area);
    if (second) expect(second.cell).not.toEqual((y.queue[0] as { cell: [number, number] }).cell);
  });
});

describe('the bureaus’ switches', () => {
  it('are off at first, show what is queued, and read plainly in the queue', () => {
    const area = worstService(x.state, slice)!.area;
    expect(effectiveBureaus(x)).toEqual({ on: [], reserveMonths: 3 });
    expect(drawer(x, area)).not.toMatch(/data-ui="bureau"[^>]*checked/);
    const y = enqueue(x, { type: 'set_bureaus', on: ['education'], reserveMonths: 5 });
    expect(drawer(y, area)).toMatch(/data-bureau="education" checked/);
    expect(actionLabel(y.state, slice, y.queue, 0).en).toBe(`${S.T.bureausTitle.en}: Education Bureau · 5 ${S.BADGE.months!.en}`);
  });
});

describe('the Briefing', () => {
  it('says what each bureau started last quarter, and nothing about older orders', () => {
    const now = cloneState(x.state), old = now.worksOrders.at(-1)!;
    now.worksOrders.push({ ...old, id: now.nextOrderId++, bureau: 'education' as Bureau, budget: 600_000, placement: { ...old.placement!, facility: 'school', cell: now.areas.find((a) => a.id === 1)!.cells[0]! } } as typeof old);
    expect(bureauOrders(now, x.state)).toEqual([{ bureau: 'education', area: 1, grows: false, count: 1, yuan: 600_000 }]);
    expect(bureauOrders(now, now)).toEqual([]);
    const y = { ...x, state: now, lastTurnStart: x.state };
    expect(renderBriefing({ slice, x: y, lang: 'en', ui: initialUi(slice) })).toContain(S.T.bureausOrdered.en);
  });
});
