/** needs-and-mood.md §3: the Population panel shows an area's adults and children, in the chosen language. */
import { describe, expect, it } from 'vitest';
import { areaLifeStages } from '@sz/sim-core';
import { loadSlice } from '../src/load.js';
import { newSession } from '../src/controller.js';
import { initialUi, renderDrawer, renderFlyout } from '../src/render.js';
import { areaValue } from '../src/views.js';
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

  it('shows the family flats and who is waiting for one', () => {
    const slice = loadSlice(), x = newSession(slice);
    x.state.housing.find((m) => m.area === 1)!.waiting = 321;
    x.state.labour.organisations = { posts: [{ area: 1, posts: 654 }], waiting: 987 };
    for (const lang of ['en', 'zh'] as const) {
      const html = renderDrawer({ slice, x, lang, ui: { ...initialUi(slice), drawer: 'population', area: 1 } });
      expect(html).toContain(S.T.familiesWaiting[lang]);
      for (const n of ['321', '654', '987']) expect(html).toContain(n);
      expect(html).toContain(S.T.organisationsWaiting[lang]);
    }
  });
});

describe('the Economy panel', () => {
  it('says who pays for the state jobs', () => {
    const slice = loadSlice(), x = newSession(slice);
    x.state.labour.organisations = { posts: [{ area: 1, posts: 654 }], waiting: 0 };
    for (const lang of ['en', 'zh'] as const) {
      const html = renderDrawer({ slice, x, lang, ui: { ...initialUi(slice), drawer: 'economy' } });
      for (const k of ['statePostsTitle', 'postsOfficials', 'postsServices', 'postsOrganisations', 'postsOther'] as const) expect(html).toContain(S.T[k][lang]);
      expect(html).toContain('654');
    }
  });
});

describe('the zone tool', () => {
  const ui = (slice: ReturnType<typeof loadSlice>, opts: object) => ({ ...initialUi(slice), tool: 'zone' as const, opts: { ...initialUi(slice).opts, ...opts } });
  it('asks who a housing zone is for, starting with workers, and names what flats cost', () => {
    const slice = loadSlice(), x = newSession(slice);
    for (const lang of ['en', 'zh'] as const) {
      const html = renderFlyout({ slice, x, lang, ui: ui(slice, { use: 'residential' }) });
      expect(html).toMatch(/data-for="workers" class="sel"/);
      expect(html).toContain(S.T.flatsHint[lang]);
      expect(html).toContain('1,540');
      expect(renderFlyout({ slice, x, lang, ui: ui(slice, { use: 'residential', housing: 'family' }) })).toMatch(/data-for="family" class="sel"/);
      expect(renderFlyout({ slice, x, lang, ui: ui(slice, { use: 'industrial' }) })).not.toContain('housingFor');
    }
  });
});

describe('mood in the Population panel and on the map', () => {
  it('waits for the first month, then names each group’s mood and what it misses most', () => {
    const slice = loadSlice(), x = newSession(slice);
    const html = (lang: 'en' | 'zh') => renderDrawer({ slice, x, lang, ui: { ...initialUi(slice), drawer: 'population', area: 1 } });
    expect(html('en')).toContain(S.T.notJudged.en);
    for (const g of x.state.pops) { g.mood = 0.3; g.needs = { work: 0.9, housing: 0.9, school: 0.8, health: 0.1, leisure: 0.7, culture: 0.6 }; }
    for (const lang of ['en', 'zh'] as const) {
      expect(html(lang)).toContain(`${S.PEOPLE_MOOD.low[lang]} 30`);
      expect(html(lang)).toContain(S.NEED.health![lang]);
      expect(html(lang)).toContain(S.T.needsHint[lang]);
    }
    expect(areaValue(x.state, 'mood', 1)).toBeCloseTo(0.7);
    expect(areaValue(x.state, 'gap_health', 1)).toBeCloseTo(0.9);
    expect(areaValue(x.state, 'gap_school', 1)).toBeCloseTo(0.2);
  });
});

describe('standard of living in the Population panel', () => {
  it('names each group’s level and what it expects, in both languages', () => {
    const slice = loadSlice(), x = newSession(slice);
    const html = (lang: 'en' | 'zh') => renderDrawer({ slice, x, lang, ui: { ...initialUi(slice), drawer: 'population', area: 1 } });
    expect(html('en')).toContain(S.T.livingTitle.en);
    for (const g of x.state.pops) g.living = { level: 9.4, expects: 7.6, size: g.size,
      month: { opening: 0, income: 9000 * g.size, rent: 1500 * g.size, food: 1200 * g.size, home: 0, other: 5300 * g.size, closing: 1000 * g.size, unpaid: 0, hungry: 0 } };
    for (const lang of ['en', 'zh'] as const) {
      expect(html(lang)).toContain(`${S.LIVING[2]!.word[lang]} 9.4`);
      expect(html(lang)).toContain('7.6');
      expect(html(lang)).toContain(S.T.livingHint[lang]);
      for (const x of [S.T.budgetIn, S.T.budgetRent, S.T.budgetSaved]) expect(html(lang)).toContain(x[lang]);
      expect(html(lang)).not.toContain(S.T.budgetHungry[lang]);        // empty lines stay out
    }
  });
});

describe('moves in the Population panel', () => {
  it('counts who moved home and who left, for the area and the whole city', () => {
    const slice = loadSlice(), x = newSession(slice);
    Object.assign(x.state.housing.find((m) => m.area === 1)!, { movedOut: 41, leftNoRoom: 7, leftNoWork: 5 });
    Object.assign(x.state.housing.find((m) => m.area === 2)!, { movedIn: 41, leftNoWork: 618 });
    for (const lang of ['en', 'zh'] as const) {
      const html = renderDrawer({ slice, x, lang, ui: { ...initialUi(slice), drawer: 'population', area: 1 } });
      const row = (label: string, here: number, city: number) => `<tr><td>${label}</td><td class="n">${here}</td><td class="n">${city}</td></tr>`;
      expect(html).toContain(row(S.T.movedIn[lang], 0, 41));
      expect(html).toContain(row(S.T.movedOut[lang], 41, 41));
      expect(html).toContain(row(S.T.leftNoRoom[lang], 7, 7));
      expect(html).toContain(row(S.T.leftNoWork[lang], 5, 623));
      expect(html).toContain(S.T.movesHint[lang]);
    }
  });
});

describe('what people change, in the Population panel', () => {
  it('shows the jobs their spending makes, the pull on newcomers and the output lost to low mood', () => {
    const slice = loadSlice(), x = newSession(slice);
    x.state.labour.jobs.forEach((r) => { if (r.sector === 'factory') r.filled = r.jobs; });
    for (const lang of ['en', 'zh'] as const) {
      const html = renderDrawer({ slice, x, lang, ui: { ...initialUi(slice), drawer: 'population', area: 1 } });
      for (const k of [S.T.effectsTitle, S.T.spendingJobs, S.T.newcomerGain, S.T.moodLoss, S.T.effectsHint, S.T.leftUnhappy]) expect(html).toContain(k[lang]);
      expect(html).not.toContain('NaN');
    }
  });
});
