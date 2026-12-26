/** Land somebody else runs, as the player meets it (semi-independent-zones.md §7): stripes, the panel, and the refusals. */
import { describe, expect, it } from 'vitest';
import { cellsOfRuns, cloneState, type GameState } from '@sz/sim-core';
import { loadSlice, readLater } from '../src/load.js';
import { initialUi, hoverText, renderInspector, type View } from '../src/render.js';
import { sceneOf } from '../src/scene.js';
import { sessionFromSave } from '../src/saves.js';
import { neighbourMarks, neighbourView } from '../src/neighbour-view.js';
import { planGesture } from '../src/tools.js';
import { cellConstraint, effectBadges, mostHeldBack } from '../src/views.js';
import * as S from '../src/strings.js';

const slice = loadSlice();
const { session: x } = sessionFromSave(slice, await readLater('data/saves/shenzhen-1987-10-checkpoint.json'));
const s = x.state, W = s.grid.width, DEF = slice.tick.neighbours![0]!;
const block = (id: string) => DEF.blocks.find((b) => b.id === id)!.cells;
const at = (c: number): [number, number] => [c % W, Math.floor(c / W)];
const view = (c: number, lang: 'en' | 'zh' = 'en', state: GameState = s): View => {
  const ui = initialUi(slice), [cx, cy] = at(c);
  return { slice, x: { ...x, state }, lang, ui: { ...ui, selected: { x: cx, y: cy } } } as View;
};
const factory = block('east_factories')[10]!, spare = block('splendid_china')[0]!;

describe('Overseas Chinese Town on screen', () => {
  it('is striped over its whole edge, with one closed outline and its name', () => {
    const [m] = neighbourMarks(s, slice);
    expect(m!.cells).toHaveLength(DEF.edge.length);
    expect(m!.name).toEqual(DEF.name);
    expect(new Set(m!.edges.map((e) => e.cell)).size).toBeLessThan(DEF.edge.length / 2);
    expect(sceneOf(x, slice, { layer: 'land_use', guide: false, selected: null, plan: null }).neighbours).toBe(neighbourMarks(s, slice));
  });

  it('says who runs it, what it has built and what it needs, in both languages', () => {
    const v = neighbourView(s, slice, factory)!;
    expect(v.phase).toBe('building');
    expect(v.ground!.done).toBeGreaterThan(0);
    for (const lang of ['en', 'zh'] as const) {
      const html = renderInspector(view(factory, lang));
      expect(html).toContain(S.NEIGHBOUR.who[lang]);
      expect(html).toContain(S.NEIGHBOUR.needs[lang]);
      expect(html).toContain(DEF.blocks[1]!.name[lang]);
      for (const act of ['saleOpen', 'changeOpen', 'shapeOpen', 'density', 'ground']) expect(html).not.toContain(`data-act="${act}"`);
      expect(html).not.toMatch(/undefined|NaN/);
    }
    expect(neighbourView(s, slice, 0)).toBeUndefined();
  });

  it('gives the visitors once the park is open', () => {
    const open = cloneState(s);
    open.neighbours![0]!.open = open.date;
    expect(neighbourView(open, slice, spare)!.visitors!.people).toBe(slice.params.neighbours!.oct!.visitors!.per_month);
    expect(renderInspector(view(spare, 'en', open))).toContain(S.NEIGHBOUR.visitorJobs.en);
  });

  it('refuses the zone and erase tools by name, and lets a road be drawn', () => {
    const o = initialUi(slice).opts, says = { zh: `${DEF.name.zh}${S.NEIGHBOUR.refused.zh}`, en: `${DEF.name.en} ${S.NEIGHBOUR.refused.en}` };
    expect(planGesture(x, o, { tool: 'zone', from: at(spare), to: at(spare) } as never)).toMatchObject({ kind: 'refused', what: says });
    expect(planGesture(x, o, { tool: 'erase', from: at(factory), to: at(factory) } as never)).toMatchObject({ kind: 'refused', what: says });
    const [rx, ry] = DEF.publicRoad.path[1]!;
    const road = planGesture(x, o, { tool: 'road', from: [rx, ry + 8], to: [rx, ry + 5] } as never);
    expect(road.kind === 'refused' ? road.what : undefined).not.toEqual(says);
  });

  it('names the holder under the pointer, and never blames the player for its unbuilt ground', () => {
    const [cx, cy] = at(spare);
    expect(hoverText(view(spare), { x: cx, y: cy, area: 11 })).toContain(DEF.name.en);
    expect(cellConstraint(s, slice, spare).rung).toBe('self_run');
    const own = new Set(s.zones.filter((z) => z.owner).flatMap((z) => cellsOfRuns(z.runs, s.grid)));
    for (const c of own) expect(cellConstraint(s, slice, c).rung).not.toBe('not_queued');
    expect(() => mostHeldBack(s, slice)).not.toThrow();
  });

  it('prices the public road on its card, and names what each answer does', () => {
    const badges = (id: string) => effectBadges(slice.tick.events.find((e) => e.id === id)!, slice, s);
    expect(badges('event.oct_plan').approve).toHaveLength(1);
    expect(badges('event.oct_plan').public_road!.some((b) => b.en.includes('¥'))).toBe(true);
    expect(badges('event.oct_tourist_park').back!.length).toBeGreaterThan(1);
    expect(badges('event.oct_tourist_park').stay_out).toEqual([S.BADGE.noEffect]);
  });
});
