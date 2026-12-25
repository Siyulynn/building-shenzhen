/** The block panel (zoning-and-redevelopment.md §6.1) and the lesson on reading it (§6.3). */
import { beforeAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { cellsOfRuns, zoneBuiltM2, type GameState } from '@sz/sim-core';
import { loadSlice } from '../../cli/src/slice.js';
import { blockView } from '../src/block-view.js';
import { blockEdges, sceneOf } from '../src/scene.js';
import { initialUi, renderInspector, type UiState } from '../src/render.js';
import { sessionFromSave } from '../src/saves.js';
import { BLOCK_LESSON, tutorialView } from '../src/tutorial.js';
import type { Session } from '../src/controller.js';
import * as S from '../src/strings.js';

const slice = loadSlice();
let x: Session, s: GameState;
beforeAll(() => { x = sessionFromSave(slice, readFileSync(new URL('../../../data/saves/shenzhen-1987-10-checkpoint.json', import.meta.url), 'utf8')).session; s = x.state; });
const cellOf = (id: number) => cellsOfRuns(s.zones.find((z) => z.id === id)!.runs, s.grid)[0]!;
const at = (c: number) => ({ x: c % s.grid.width, y: Math.floor(c / s.grid.width) });
const ui = (over: Partial<UiState> = {}): UiState => ({ ...initialUi(slice), briefing: false, tutorial: false, scrutinySeen: true, sezReported: true, guidanceMode: 'full', ...over });

describe('the block panel', () => {
  it('counts every zone\'s floor once, and says why nobody builds where they can\'t', () => {
    for (const z of s.zones) {
      const b = blockView(s, slice, cellOf(z.id))!;
      expect(b.onSite.reduce((n, l) => n + l.built + l.building, 0)).toBe(zoneBuiltM2(s, z.id));
      expect(b.hectares).toBe(z.cellCount);
      expect(b.estimated).toBe(false);
      if (z.protected) expect(b.reason).toBe(S.BLOCK.protected);
      if (b.room?.full) expect([S.BLOCK.atLimit, S.BLOCK.prepareMore]).toContain(b.reason);
      if (b.prepared) expect(b.prepared.done).toBeLessThanOrEqual(b.prepared.total);
    }
  });

  it('says the buildings stay when the plan changes', () => {
    const q = structuredClone(s), z = q.zones.find((v) => v.id === 1)!;
    expect(blockView(s, slice, cellOf(1))!.mismatch).toBeUndefined();
    z.use = 'commercial';
    const b = blockView(q, slice, cellOf(1))!;
    expect([b.plan, b.mismatch]).toEqual([S.PLANNED_FOR.commercial, S.FLOOR_USE.factory]);
  });

  it('is for reading: it shows the whole block, keeps the square\'s details, and changes nothing', () => {
    const before = JSON.stringify(s), html = renderInspector({ slice, x, ui: ui({ selected: at(cellOf(1)) }), lang: 'en' });
    for (const text of [S.BLOCK.plan.en, S.BLOCK.onSite.en, S.BLOCK.room.en, S.T.heldBackBy.en]) expect(html).toContain(text);
    expect(blockView(s, slice, 0)).toBeUndefined();
    expect(JSON.stringify(s)).toBe(before);
  });

  it('outlines the zone the selected square belongs to, and only that', () => {
    const z = s.zones.find((q) => q.id === 1)!, edges = blockEdges(s, z), inside = new Set(cellsOfRuns(z.runs, s.grid));
    expect(edges.length).toBeGreaterThan(0);
    expect(edges.every((e) => inside.has(e.cell))).toBe(true);
    expect(sceneOf(x, slice, { layer: 'areas', guide: false, selected: at(cellOf(1)), plan: null }).block).toEqual(edges);
    expect(sceneOf(x, slice, { layer: 'areas', guide: false, selected: null, plan: null }).block).toEqual([]);
  });
});

describe('the lesson on reading a block', () => {
  const others = (u: UiState) => { const seen: string[] = []; for (;;) { const t = tutorialView(x, { ...u, seenTips: seen }, slice); if (!t?.tip || t.tip === BLOCK_LESSON) return { seen, t }; seen.push(t.tip); } };

  it('points at a built block, explains it there, and stops once it is read', () => {
    const { seen, t } = others(ui());
    expect(t?.tip).toBe(BLOCK_LESSON);
    const [cx, cy] = t!.cells![0]!, selected = { x: cx, y: cy };
    const html = (over: Partial<UiState>) => renderInspector({ slice, x, ui: ui({ selected, seenTips: seen, ...over }), lang: 'en' });
    expect(html({})).toContain('blockRead');
    expect(html({ seenTips: [...seen, BLOCK_LESSON] })).not.toContain('blockRead');
    expect(html({ seenTips: [...seen, BLOCK_LESSON], blockHelp: true })).toContain('blockRead');   // asked for again
    expect(html({ guidanceMode: 'low' })).not.toContain('blockRead');
  });
});
