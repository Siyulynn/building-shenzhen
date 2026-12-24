/** needs-and-mood.md §3: the Population panel shows an area's adults and children, in the chosen language. */
import { describe, expect, it } from 'vitest';
import { areaLifeStages } from '@sz/sim-core';
import { loadSlice } from '../src/load.js';
import { newSession } from '../src/controller.js';
import { initialUi, renderDrawer } from '../src/render.js';
import * as S from '../src/strings.js';

describe('the Population panel', () => {
  it('shows the pupils of the picked area in both languages', () => {
    const slice = loadSlice(), x = newSession(slice), want = areaLifeStages(x.state, slice.params, 1).pupils;
    expect(want).toBeGreaterThan(0);
    for (const lang of ['en', 'zh'] as const) {
      const html = renderDrawer({ slice, x, lang, ui: { ...initialUi(slice), drawer: 'population', area: 1 } });
      expect(html).toContain(S.T.pupils[lang]);
      expect(html).toContain(want.toLocaleString('en-US'));
      expect(html).toContain(S.T.childrenHint[lang]);
    }
  });
});
