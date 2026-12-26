/** The 1987 and 1992 plans (chapters.md §11): the file holds together, the chapter picks the plan, and it reads honestly. */
import { readFileSync, readdirSync } from 'node:fs';
import { cellsOfRuns } from '@sz/sim-core';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { chapterLook } from '../src/chapters.js';
import { newSession } from '../src/controller.js';
import { loadSlice, readBundled, readLater } from '../src/load.js';
import { initialUi, renderFlyout, renderInspector, renderOverlaySelect, type View } from '../src/render.js';
import { sessionFromSave } from '../src/saves.js';
import { sceneOf } from '../src/scene.js';
import { PLANS, PLAN_BASIS, PLAN_STATE, PLAN_USE } from '../src/strings.js';
import { PLAN_USE_COLOR, targetPlans } from '../src/views.js';

const slice = loadSlice(), x = newSession(slice, 1), W = x.state.grid.width;
const [p87, p92] = targetPlans(readBundled('data/reference/target_plans.json'), W) as [ReturnType<typeof targetPlans>[number], ReturnType<typeof targetPlans>[number]];
const view = (over: Partial<View['ui']> = {}, lang: View['lang'] = 'en'): View =>
  ({ slice, x, lang, historical: p92, ui: { ...initialUi(slice), guide: true, ...over } });

describe('the 1987 and 1992 plans', () => {
  it('give each cell to one block, inside the game’s areas', () => {
    const land = new Set(x.state.areas.flatMap((a) => [...a.cells]));
    for (const p of [p87, p92]) {
      const cells = p.zones.flatMap((z) => [...z.cells]);
      expect(new Set(cells).size, p.id).toBe(cells.length);
      expect(cells.filter((c) => !land.has(c)), p.id).toEqual([]);
      for (const z of p.zones) expect(z.cells.length, z.id).toBe(z.cellCount);
    }
  });

  it('never shrink a block, and never unbuild one', () => {
    const later = new Map(p92.zones.map((z) => [z.id, z]));
    for (const z of p87.zones) {
      expect(later.get(z.id)?.cells, z.id).toEqual(z.cells);
      if (z.stage === 'built') expect(later.get(z.id)!.stage, z.id).toBe('built');
    }
    expect(p92.zones.length).toBeGreaterThan(p87.zones.length);
  });

  it('lay straight roads that no block covers', () => {
    for (const p of [p87, p92]) {
      const covered = new Set(p.zones.flatMap((z) => [...z.cells]));
      for (const r of p.roads) for (let i = 1; i < r.points.length; i++) {
        const [a, b] = [r.points[i - 1]!, r.points[i]!];
        expect((a[0] === b[0]) !== (a[1] === b[1]), `${p.id} ${a} ${b}`).toBe(true);
        expect(covered.has(Math.floor(a[1]) * W + Math.floor(a[0]))).toBe(false);
      }
    }
  });

  it('name every use, state and basis, and cite claims that exist', () => {
    const raw = JSON.parse(readBundled('data/reference/target_plans.json')) as { claims: string[]; plans: { zones: { id: string; basis: string; claims: string[] }[] }[] };
    const dir = 'data/evidence/claims/';
    const ids = new Set(readdirSync(dir).filter((f) => f.endsWith('.yaml')).flatMap((f) => (parse(readFileSync(dir + f, 'utf8')) as { id: string }[] ?? []).map((c) => c.id)));
    expect(raw.claims.filter((c) => !ids.has(c))).toEqual([]);
    for (const z of raw.plans.flatMap((p) => p.zones)) {
      expect(z.claims.filter((c) => !ids.has(c)), z.id).toEqual([]);
      if (z.basis === 'record') expect(z.claims.length, z.id).toBeGreaterThan(0);
    }
    for (const z of [...p87.zones, ...p92.zones]) {
      expect(z.name.zh && z.name.en, z.id).toBeTruthy();
      expect(PLAN_USE[z.use] && PLAN_STATE[z.stage] && PLAN_BASIS[z.basis!] && PLAN_USE_COLOR[z.use], z.id).toBeTruthy();
    }
  });
});

describe('the plan on the map', () => {
  it('follows the chapter', () => {
    const at = (turn: number) => chapterLook({ ...x.state, turn }, slice).plan;
    expect([at(0), at(21), at(36)]).toEqual(['plan_1984', 'plan_1987', 'plan_1992']);
  });

  it('offers the three years only while a plan is shown', () => {
    const on = renderOverlaySelect(view()), off = renderOverlaySelect(view({ guide: false }));
    for (const id of ['plan_1984', 'plan_1987', 'plan_1992']) expect(on).toContain(`data-act="planYear" data-id="${id}"`);
    expect(on).toContain('data-id="plan_1992" aria-pressed="true"');
    expect(off).not.toContain('planYear');
    expect(on).toContain(PLANS.plan_1992.note.en);
    expect(renderOverlaySelect(view({}, 'zh'))).toContain(PLAN_BASIS.later_map.zh);
    expect(renderFlyout(view({ tool: 'zone' }))).toContain(PLANS.plan_1992.zones.en);
  });

  it('tells a selected cell what the plan rests on, and orders nothing', () => {
    const z = p92.zones.find((q) => q.id === 'plan.chegongmiao')!, c = z.cells[0]!;
    const html = renderInspector(view({ selected: { x: c % W, y: Math.floor(c / W) } }));
    expect(html).toContain('Chegongmiao factories');
    expect(html).toContain(PLAN_BASIS.later_map.en);
    expect(sceneOf(x, slice, { layer: 'land_use', guide: true, historical: p92, selected: null, plan: null }).historical).toHaveLength(p92.zones.length);
    expect(x.queue).toHaveLength(0);
  });
});

describe('the saved cities', () => {
  // the ground drawn before 1984 keeps its use, so the older city holds more land off the plan
  it.each([['1988', 1, 0.9, 500], ['1992', 2, 0.95, 2000]] as const)('of %s stand on the plan’s blocks, mostly with the plan’s use', async (year, which, onPlan, sameUse) => {
    const { session, contentMatches } = sessionFromSave(slice, await readLater(`data/saves/shenzhen-${year}-01-checkpoint.json`));
    expect(contentMatches).toBe(true);
    const use = new Map([p87, p92][which - 1]!.zones.flatMap((z) => [...z.cells].map((c) => [c, z.use] as const)));
    const zoned = session.state.zones.filter((z) => z.use === 'industrial' || z.use === 'residential' || z.use === 'commercial')
      .flatMap((z) => cellsOfRuns(z.runs, session.state.grid).map((c) => [c, z.use] as const));
    expect(zoned.filter(([c]) => use.has(c)).length / zoned.length).toBeGreaterThan(onPlan);
    expect(zoned.filter(([c, u]) => use.get(c) === u).length).toBeGreaterThan(sameUse);
  });
});
