/** needs-and-mood.md §18: the zone tool's tick box, the block panel's lines and switch, and the plot on the map. */
import { beforeAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { cellsOfRuns, cloneState, loadGame, saveFromJson } from '@sz/sim-core';
import { blockView } from '../src/block-view.js';
import { enqueue, newSession, type Session } from '../src/controller.js';
import { loadSlice } from '../src/load.js';
import { initialUi, renderFlyout } from '../src/render.js';
import { planGesture } from '../src/tools.js';
import { actionLabel } from '../src/views.js';
import * as S from '../src/strings.js';

const slice = loadSlice();
let x: Session;
const load = (year: string): Session => {
  const file = JSON.parse(readFileSync(new URL(`../../../data/saves/shenzhen-${year}-01-checkpoint.json`, import.meta.url), 'utf8')) as { sim: string };
  return { ...newSession(slice), state: cloneState(loadGame(saveFromJson(file.sim)).state) };
};
beforeAll(() => { x = load('1992'); });
const flyout = (opts: object, lang: 'en' | 'zh' = 'en') => { const ui = initialUi(slice); return renderFlyout({ slice, x, lang, ui: { ...ui, tool: 'zone', opts: { ...ui.opts, use: 'residential', ...opts } } }); };

describe('a family block that brings its own school and clinic', () => {
  it('is ticked in the zone tool for families only', () => {
    for (const lang of ['en', 'zh'] as const) {
      expect(flyout({ housing: 'family' }, lang)).toContain('data-ui="services" checked');
      expect(flyout({ housing: 'family' }, lang)).toContain(S.ESTATE.bring[lang]);
    }
    expect(flyout({ housing: 'family', noServices: true })).toMatch(/data-ui="services" >/);
    expect(flyout({})).not.toContain('data-ui="services"');
  });
  it('is part of the block the tool draws, unless it is unticked', () => {
    const y = load('1988'), w = y.state.grid.width, base = initialUi(slice).opts, area = y.state.areas.find((a) => a.access === 'playable')!;
    const plans = [...area.cells].map((c) => [c % w, Math.floor(c / w)] as const);
    const draw = (opts: object) => { for (const at of plans) { const p = planGesture(y, { ...base, planOnly: true, use: 'residential', housing: 'family', ...opts }, { tool: 'zone', from: at, to: at }); if (p.kind === 'actions') return p.actions[0]; } };
    expect(draw({})).toMatchObject({ type: 'create_zone', housing: 'family', services: true });
    expect(draw({ noServices: true })).not.toHaveProperty('services');
  });
  it('shows in the block panel, and its switch has a name in the queue', () => {
    const z = x.state.zones.find((q) => q.housing === 'family' && !q.owner && !q.sale)!, cell = cellsOfRuns(z.runs, x.state.grid)[0]!;
    expect(blockView(x.state, slice, cell)!.estate).toMatchObject({ on: false, fund: 0, plot: false });
    const y = enqueue(x, { type: 'edit_zone', zone: z.id, services: true });
    expect(actionLabel(y.state, slice, y.queue, 0).en).toContain(S.ESTATE.start.en);
    const dorm = x.state.zones.find((q) => q.use === 'residential' && q.housing !== 'family' && !q.owner && !q.protected)!;
    expect(blockView(x.state, slice, cellsOfRuns(dorm.runs, x.state.grid)[0]!)!.estate).toBeUndefined();
  });
});
