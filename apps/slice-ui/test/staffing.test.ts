/** public-servants.md §7: the staff slider in the Population panel. */
import { beforeAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { cloneState, loadGame, saveFromJson } from '@sz/sim-core';
import { enqueue, newSession, type Session } from '../src/controller.js';
import { loadSlice } from '../src/load.js';
import { initialUi, renderDrawer } from '../src/render.js';
import { staffingView } from '../src/services-view.js';
import { actionLabel } from '../src/views.js';
import * as S from '../src/strings.js';

const slice = loadSlice();
let x: Session;
beforeAll(() => {
  const file = JSON.parse(readFileSync(new URL('../../../data/saves/shenzhen-1992-01-checkpoint.json', import.meta.url), 'utf8')) as { sim: string };
  x = { ...newSession(slice), state: cloneState(loadGame(saveFromJson(file.sim)).state) };
});
const drawer = (y: Session, lang: 'en' | 'zh') => renderDrawer({ slice, x: y, lang, ui: { ...initialUi(slice), drawer: 'population', area: y.state.areas.find((a) => a.access === 'playable')!.id } });

describe('the staff slider', () => {
  it('stands at the usual number and says what a change saves or costs before the turn ends', () => {
    const usual = staffingView(x), less = staffingView(enqueue(x, { type: 'set_staffing', share: 0.8 })), more = staffingView(enqueue(x, { type: 'set_staffing', share: 1.2 }));
    expect(usual).toMatchObject({ share: 1, serves: 1, change: 0 });
    expect(usual.pay).toBeGreaterThan(0);
    expect(less.change).toBeCloseTo(-0.2 * usual.pay, -1);
    expect(more.change).toBeCloseTo(0.2 * usual.pay, -1);
    for (const lang of ['en', 'zh'] as const) {
      expect(drawer(x, lang)).toMatch(/data-ui="staffing" min="70" max="130" step="5" value="100"/);
      const y = enqueue(x, { type: 'set_staffing', share: 0.8 });
      expect(drawer(y, lang)).toContain(S.STAFFING.saves[lang]);
      expect(actionLabel(y.state, slice, y.queue, 0)[lang]).toContain('80%');
    }
  });
});
