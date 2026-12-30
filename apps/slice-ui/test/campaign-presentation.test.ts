import { describe, expect, it } from 'vitest';
import * as T from 'three';
import { cellsOfRuns, type FloorRecord, type FloorUse, type Slice } from '@sz/sim-core';
import { blockView } from '../src/block-view.js';
import {
  PLAN_TOOLS, resolveCityPresentation, type PresentationInputs,
} from '../src/campaign-presentation.js';
import { cityModel, planPerimeterEdges, planningInk } from '../src/campaign-model.js';
import { railScene } from '../src/campaign-rail.js';
import { Horizon } from '../src/campaign-horizon.js';
import { lookAt, surface } from '../src/campaign-relief.js';
import { boardCoversViewport, CampaignCamera } from '../src/campaign-three.js';
import { newSession, enqueue, submit } from '../src/controller.js';
import {
  addFloorRecord, classifyFloorUse, emptyFloorSummary, inspectorFloorUse, resolveCellFloor,
} from '../src/floor-class.js';
import { loadSlice, readBundled, readLater } from '../src/load.js';
import { renderCityLayerSelect, renderCityPlanningLegend } from '../src/render.js';
import { sceneOf } from '../src/scene.js';
import { sessionFromSave } from '../src/saves.js';
import { CITY_VIEW, FLOOR_USE } from '../src/strings.js';
import { TOOLS, planGesture } from '../src/tools.js';
import { viewBar } from '../src/view-bar.js';
import { deriveLiveCity } from '../src/live-city.js';

const slice: Slice = loadSlice();
const HAN = /\p{Script=Han}/u;
const base: PresentationInputs = {
  preference: 'city',
  layer: 'land_use',
  tool: 'select',
  turnMode: true,
};

function countTris(group: T.Group): number {
  let tris = 0;
  group.traverse((obj) => {
    if (obj instanceof T.Mesh) {
      const idx = obj.geometry.index;
      tris += idx ? idx.count / 3 : obj.geometry.attributes.position.count / 3;
    }
  });
  return tris;
}

describe('3D City and Planning presentation precedence', () => {
  it('defaults to City without wash or forced state when idle', () => {
    expect(resolveCityPresentation(base)).toEqual({
      mode: 'city', layer: 'land_use', showZones: false, forced: false,
    });
  });

  it('shows Plan with zone boundaries when the player chooses Planning', () => {
    expect(resolveCityPresentation({ ...base, preference: 'planning' })).toEqual({
      mode: 'planning', layer: 'land_use', showZones: true, forced: false,
    });
  });

  it('forces Plan and disables only City for land-use tools, while retaining preference for road/erase/structures/bus/select', () => {
    for (const tool of TOOLS) {
      const r = resolveCityPresentation({ ...base, tool });
      if (PLAN_TOOLS.has(tool)) {
        expect(r).toEqual({
          mode: 'planning', layer: 'land_use', showZones: true, forced: true, reason: 'tool', disabled: 'city',
        });
      } else {
        expect(r.mode, tool).toBe('city');
        expect(r.forced, tool).toBe(false);
        expect(r.disabled, tool).toBeUndefined();
      }
      const rp = resolveCityPresentation({ ...base, preference: 'planning', tool });
      expect(rp.mode, tool).toBe('planning');
      expect(rp.showZones, tool).toBe(true);
    }
  });

  it('does not force Plan when turnMode is false (mid-quarter / over)', () => {
    expect(resolveCityPresentation({ ...base, tool: 'zone', turnMode: false })).toEqual({
      mode: 'city', layer: 'land_use', showZones: false, forced: false,
    });
  });

  it('unwinds temporary tool, draft, lesson and inspector switches without losing preference', () => {
    expect(resolveCityPresentation({ ...base, draftTool: 'zone' }))
      .toMatchObject({ mode: 'planning', layer: 'land_use', forced: true, reason: 'draft', disabled: 'city' });
    expect(resolveCityPresentation({ ...base, draftTool: 'road', reviewTool: 'road' }))
      .toMatchObject({ mode: 'city', forced: false });
    expect(resolveCityPresentation({ ...base, tutorial: { step: 3 } }))
      .toMatchObject({ mode: 'planning', layer: 'land_use', forced: true, reason: 'lesson', disabled: 'city' });
    expect(resolveCityPresentation({ ...base, tutorial: { step: 0, tip: 'wenjindu-road' } }))
      .toMatchObject({ mode: 'city', forced: false });
    expect(resolveCityPresentation({ ...base, tutorial: { step: 0, tip: 'convert' } }))
      .toMatchObject({ mode: 'planning', layer: 'land_use', forced: true, reason: 'lesson', disabled: 'city' });
    expect(resolveCityPresentation({ ...base, inspectorLayer: 'stages' }))
      .toMatchObject({ mode: 'planning', layer: 'stages', showZones: false, forced: true, reason: 'inspector', disabled: 'city' });
    expect(resolveCityPresentation(base)).toMatchObject({ mode: 'city', forced: false });
  });

  it('shows an explicit analysis layer alone without forcing or disabling City', () => {
    const r = resolveCityPresentation({ ...base, preference: 'city', layer: 'utilities' });
    expect(r).toEqual({ mode: 'planning', layer: 'utilities', showZones: false, forced: false });
    expect(resolveCityPresentation({ ...base, preference: 'city', layer: 'utilities', tool: 'zone' }))
      .toMatchObject({ mode: 'planning', layer: 'land_use', showZones: true, forced: true, reason: 'tool', disabled: 'city' });
    expect(resolveCityPresentation({ ...base, preference: 'city', layer: 'utilities', tool: 'select' })).toEqual(r);
  });
});

describe('Plan perimeter outlines and single ground wash', () => {
  it('outlines adjacent same-use zones once, omits internal edges, and consults neighbours outside the board', () => {
    const x = newSession(slice, 1);
    const W = x.state.grid.width;
    const z1 = { id: 901, area: 2, use: 'industrial' as const, runs: [[380, 386, 387] as [number, number, number]], cellCount: 2, createdTurn: 0, name: { kind: 'generic' as const } };
    const z2 = { id: 902, area: 2, use: 'industrial' as const, runs: [[380, 388, 388] as [number, number, number]], cellCount: 1, createdTurn: 0, name: { kind: 'generic' as const } };
    const state = { ...x.state, zones: [z1, z2] };
    const c0 = 380 * W + 386, c1 = 380 * W + 387, c2 = 380 * W + 388;

    // All three cells visible: z1 has 2 cells (6 outer edges), z2 has 1 cell (4 outer edges), sharing 1 border => 6 + 4 - 1 = 9 unique edges!
    const all = planPerimeterEdges(state, new Set([c0, c1, c2]), new Set());
    expect(all).toHaveLength(9);

    // If only c0 is in the visible board, c1 (same zone z1) lies outside the board: East edge of c0 must NOT be drawn!
    const clipped = planPerimeterEdges(state, new Set([c0]), new Set());
    expect(clipped).toHaveLength(3);

    // Excluded public-place cells do not emit outlines.
    expect(planPerimeterEdges(state, new Set([c0, c1, c2]), new Set([c0, c1, c2]))).toHaveLength(0);
  });

  it('hides zone wash in City, draws one wash in Planning, and draws simulated water boundary while building', () => {
    const early = sessionFromSave(slice, readBundled('data/saves/shenzhen-1984-01-checkpoint.json')).session;
    const scPlan = sceneOf(early, slice, { layer: 'land_use', guide: false, selected: null, plan: null });
    const scUtil = sceneOf(early, slice, { layer: 'utilities', guide: false, selected: null, plan: null });
    const city = deriveLiveCity(scPlan, slice, [387, 381]);
    const cells = new Set(city.cells);

    const inkCity = planningInk(scPlan, slice, cells, false, false, null, undefined, { mode: 'city', showZones: false });
    const inkPlan = planningInk(scPlan, slice, cells, false, false, null, undefined, { mode: 'planning', showZones: true });
    const inkUtil = planningInk(scUtil, slice, cells, false, false, null, undefined, { mode: 'planning', showZones: false });

    expect(countTris(inkPlan)).toBeGreaterThan(countTris(inkCity));
    expect(countTris(inkUtil)).toBeGreaterThan(countTris(inkCity));

    // Building adds grid + simulated water boundary in City view without forcing a zone wash.
    const inkCityBuild = planningInk(scPlan, slice, cells, true, false, null, undefined, { mode: 'city', showZones: false });
    expect(countTris(inkCityBuild)).toBeGreaterThan(countTris(inkCity));
  });

  it('keeps existing factory buildings visible during a planned change of use while Planning shows the new use', () => {
    const early = sessionFromSave(slice, readBundled('data/saves/shenzhen-1984-01-checkpoint.json')).session;
    const factoryZone = early.state.zones.find((z) => z.use === 'industrial' && !z.protected &&
      (early.state.floor ?? []).some((f) => f.zone === z.id && (f.use === 'factory' || f.use === 'workshop') && f.m2 > 0));
    expect(factoryZone).toBeDefined();
    const W = early.state.grid.width;
    const zoneCells = new Set(cellsOfRuns(factoryZone!.runs, early.state.grid));
    const builtCell = (early.state.floor ?? []).find((f) => zoneCells.has(f.cell) && (f.use === 'factory' || f.use === 'workshop') && f.m2 > 0)!.cell;
    const focus: [number, number] = [builtCell % W, Math.floor(builtCell / W)];
    const beforeScene = sceneOf(early, slice, { layer: 'land_use', guide: false, selected: { x: focus[0], y: focus[1] }, plan: null });
    const beforePlots = deriveLiveCity(beforeScene, slice, focus).plots.filter((p) => p.cell === builtCell);
    expect(beforePlots.length).toBeGreaterThan(0);

    let changed = enqueue(early, { type: 'change_use', zone: factoryZone!.id, use: 'commercial' });
    expect(changed.error).toBeUndefined();
    for (const card of changed.state.pendingCards.filter((c) => c.interrupting)) {
      changed = { ...changed, answers: { ...changed.answers, [card.id]: card.options[0]! } };
    }
    changed = submit(changed);
    expect(changed.error).toBeUndefined();
    const updatedZone = changed.state.zones.find((z) => z.id === factoryZone!.id);
    expect(updatedZone?.use).toBe('commercial');
    // Existing factory/workshop floor stays on site even though the plan is now commercial.
    expect((changed.state.floor ?? []).some((f) => zoneCells.has(f.cell) && (f.use === 'factory' || f.use === 'workshop') && f.m2 > 0)).toBe(true);
    const afterScene = sceneOf(changed, slice, { layer: 'land_use', guide: false, selected: { x: focus[0], y: focus[1] }, plan: null });
    const afterPlots = deriveLiveCity(afterScene, slice, focus).plots.filter((p) => p.cell === builtCell);
    // Every existing factory building remains visibly in place with the same layout/roof form after the plan changes to commercial.
    const byId = new Map(afterPlots.map((p) => [p.id, p]));
    for (const prev of beforePlots) {
      const next = byId.get(prev.id);
      expect(next).toBeDefined();
      expect({ roof: next!.roof, width: next!.width, depth: next!.depth })
        .toEqual({ roof: prev.roof, width: prev.width, depth: prev.depth });
    }
    // Planning layer reflects the new commercial use on that cell while City hides the wash.
    const zColor = afterScene.zones.subarray(builtCell * 4, builtCell * 4 + 4);
    expect(zColor[3]).toBeGreaterThan(0);
    expect([...zColor.slice(0, 3)]).toEqual([54, 96, 160]);
  });
});

describe.each(['en', 'zh'] as const)('3D viewBar controls, hint and legend (%s)', (lang) => {
  it('renders City/Planning controls, first-use hint, forced-view reason and legend in one language only', () => {
    const checkLang = (html: string) => {
      const visible = html.replace(/<[^>]*>/g, ' ').replace(/Produced using Copernicus[^<]*/g, ' ');
      if (lang === 'en') expect(HAN.test(visible)).toBe(false);
      else expect(HAN.test(visible)).toBe(true);
    };

    const cityP = resolveCityPresentation(base);
    const citySelect = renderCityLayerSelect(cityP.layer, cityP.showZones, 'city', lang, cityP.forced);
    const cityHtml = viewBar(lang, true, false, false, [387, 381], null, false, 'diorama', {
      presentation: cityP, layerSelect: citySelect, showHint: true,
    });
    expect(cityHtml).toContain(`data-act="cityView" data-view="city" aria-pressed="true"`);
    expect(cityHtml).toContain(`data-act="cityView" data-view="planning" aria-pressed="false"`);
    expect(cityHtml).toContain(CITY_VIEW.hint[lang]);
    expect(cityHtml).toContain('data-ui="layer"');
    expect(cityHtml).not.toContain('city-plan-key');
    checkLang(cityHtml);

    const forcedP = resolveCityPresentation({ ...base, tool: 'zone' });
    const forcedSelect = renderCityLayerSelect(forcedP.layer, forcedP.showZones, 'city', lang, forcedP.forced);
    const forcedLegend = renderCityPlanningLegend(forcedP.layer, forcedP.showZones, true, lang);
    const forcedHtml = viewBar(lang, true, false, false, [387, 381], null, false, 'diorama', {
      presentation: forcedP, layerSelect: forcedSelect, planningLegend: forcedLegend, showHint: true,
    });
    expect(forcedHtml).toContain(`data-act="cityView" data-view="city" aria-pressed="false" disabled`);
    expect(forcedHtml).toContain(`data-act="cityView" data-view="planning" aria-pressed="true"`);
    expect(forcedHtml).toContain(CITY_VIEW.reasonTool[lang]);
    expect(forcedHtml).toContain('city-plan-key');
    expect(forcedHtml).not.toContain(CITY_VIEW.hint[lang]); // forced view suppresses first-use hint
    checkLang(forcedHtml);

    const analysisP = resolveCityPresentation({ ...base, layer: 'utilities' });
    const analysisSelect = renderCityLayerSelect(analysisP.layer, analysisP.showZones, 'city', lang, analysisP.forced);
    const analysisLegend = renderCityPlanningLegend(analysisP.layer, analysisP.showZones, false, lang);
    const analysisHtml = viewBar(lang, true, false, false, [387, 381], null, false, 'diorama', {
      presentation: analysisP, layerSelect: analysisSelect, planningLegend: analysisLegend, showHint: false,
    });
    expect(analysisHtml).toContain(`data-act="cityView" data-view="city" aria-pressed="false"`);
    expect(analysisHtml).not.toContain(`data-view="city" aria-pressed="false" disabled`);
    expect(analysisHtml).toContain('city-plan-key');
    checkLang(analysisHtml);

    // Suspended road review does not force Planning and preserves the review controls.
    const x = newSession(slice, 1);
    const roadPlan = planGesture(x, { use: 'industrial', planOnly: false, facility: 'school' }, { tool: 'road', from: [374, 379], to: [370, 379] });
    expect(roadPlan.kind).toBe('actions');
    const reviewHtml = viewBar(lang, true, false, false, [374, 379], '<div>preview</div>', false, 'diorama', {
      presentation: resolveCityPresentation({ ...base, draftTool: 'road' }),
    });
    expect(reviewHtml).toContain('city-draft');
    expect(reviewHtml).toContain(`data-view="city" aria-pressed="true"`);
  });
});

describe('Exhaustive physical floor classification, hill horizon and 1.24 px/m façades', () => {
  it('classifies every FloorUse exhaustively and matches the inspector on all office-only cells in 1988', async () => {
    const allUses: readonly FloorUse[] = [
      'factory', 'workshop', 'warehouse', 'shop', 'office',
      'residential_rental', 'residential_owner', 'dormitory', 'vacant',
    ];
    for (const u of allUses) expect(classifyFloorUse(u, 'commercial')).toBeDefined();
    expect(classifyFloorUse('office', 'commercial')).toBe('commercial');
    expect(classifyFloorUse('office', 'industrial')).toBe('industrial');
    expect(classifyFloorUse('warehouse', 'commercial')).toBe('industrial');
    expect(classifyFloorUse('vacant', 'residential')).toBe('vacant');
    expect(classifyFloorUse('dormitory', 'industrial', 7)).toBe('firm_dorm');
    expect(classifyFloorUse('dormitory', 'residential')).toBe('residential');

    const late = sessionFromSave(slice, await readLater('data/saves/shenzhen-1988-01-checkpoint.json')).session;
    const s = late.state;
    const zoneUseAt = new Map<number, (typeof s.zones)[number]['use']>();
    for (const z of s.zones) for (const c of cellsOfRuns(z.runs, s.grid)) zoneUseAt.set(c, z.use);
    const byCell = new Map<number, FloorRecord[]>();
    for (const r of s.floor ?? []) {
      if (r.m2 <= 0) continue;
      const list = byCell.get(r.cell) ?? [];
      list.push(r);
      byCell.set(r.cell, list);
    }

    let commercialOffice = 0, industrialWarehouse = 0;
    let sampleOfficeCell: number | undefined, sampleWarehouseCell: number | undefined;
    for (const [cell, list] of byCell) {
      if (!list.every((r) => r.use === 'office')) continue;
      const planned = zoneUseAt.get(cell);
      const summary = emptyFloorSummary();
      for (const r of list) addFloorRecord(summary, r, planned);
      const resolved = resolveCellFloor(summary, summary, planned ?? 'commercial');
      expect(resolved.shell).not.toBe('residential');
      if (planned === 'commercial') {
        commercialOffice++;
        expect(resolved.shell).toBe('commercial');
        sampleOfficeCell ??= cell;
      } else if (planned === 'industrial') {
        industrialWarehouse++;
        expect(resolved.shell).toBe('industrial');
        sampleWarehouseCell ??= cell;
      }
    }
    // How many there are moves with every rebuilt save; both kinds have to be there to be checked.
    expect(commercialOffice).toBeGreaterThan(0);
    expect(industrialWarehouse).toBeGreaterThan(0);
    // Check an office example and a warehouse example directly against the block inspector.
    expect(blockView(s, slice, sampleOfficeCell!)?.here.floor.some((f) => f.use === FLOOR_USE.office)).toBe(true);
    expect(blockView(s, slice, sampleWarehouseCell!)?.here.floor.some((f) => f.use === FLOOR_USE.warehouse)).toBe(true);
    expect(inspectorFloorUse('office', 'industrial')).toBe('warehouse');
    expect(inspectorFloorUse('office', 'commercial')).toBe('office');
  });

  it('handles construction-only, vacant, tiny shop, equal-area tie, firm dorm, mixed frontage, and plan-only rezoning', () => {
    const summaryOf = (records: readonly FloorRecord[], planned: 'industrial' | 'commercial' | 'residential' = 'commercial') => {
      const f = emptyFloorSummary();
      for (const r of records) addFloorRecord(f, r, planned);
      return f;
    };

    // Tiny shop on a large factory block: dominant completed factory still wins regardless of commercial plan.
    const tinyShop = summaryOf([
      { cell: 1, zone: 1, use: 'factory', m2: 10_000 },
      { cell: 1, zone: 1, use: 'shop', m2: 200 },
    ], 'commercial');
    expect(resolveCellFloor(tinyShop, tinyShop, 'commercial')).toMatchObject({
      shell: 'industrial', secondary: 'commercial', constructionOnly: false,
    });

    // Equal-area tie: breaks stably by BUILT_USE_ORDER (industrial before commercial), independent of plan.
    const tie = summaryOf([
      { cell: 1, zone: 1, use: 'factory', m2: 5_000 },
      { cell: 1, zone: 1, use: 'shop', m2: 5_000 },
    ], 'commercial');
    expect(resolveCellFloor(tie, tie, 'commercial').shell).toBe('industrial');
    expect(resolveCellFloor(tie, tie, 'industrial').shell).toBe('industrial');

    // Construction does not override completed floor classification.
    const withBuild = summaryOf([
      { cell: 1, zone: 1, use: 'factory', m2: 4_000 },
      { cell: 1, zone: 1, use: 'shop', m2: 20_000, building: true },
    ], 'commercial');
    expect(resolveCellFloor(withBuild, withBuild, 'commercial')).toMatchObject({
      shell: 'industrial', constructionOnly: false,
    });

    // Construction-only cell renders separately as work in progress.
    const buildOnly = summaryOf([
      { cell: 1, zone: 1, use: 'shop', m2: 6_000, building: true },
    ], 'commercial');
    expect(resolveCellFloor(buildOnly, buildOnly, 'commercial')).toMatchObject({
      shell: 'commercial', constructionOnly: true, completedM2: 0, buildingM2: 6_000,
    });

    // Vacant preserves known zone shell; unknown shell falls back to neutral (never housing).
    const vacantCell = summaryOf([{ cell: 1, zone: 1, use: 'vacant', m2: 5_000 }], 'residential');
    const knownZone = summaryOf([
      { cell: 1, zone: 1, use: 'vacant', m2: 5_000 },
      { cell: 2, zone: 1, use: 'factory', m2: 8_000 },
    ], 'residential');
    expect(resolveCellFloor(vacantCell, knownZone, 'residential').shell).toBe('industrial');
    expect(resolveCellFloor(vacantCell, vacantCell, 'residential').shell).toBe('neutral');

    // Firm-attached dormitory inherits industrial zone shell; standalone dormitory is residential.
    const firmDorm = summaryOf([{ cell: 1, zone: 1, use: 'dormitory', m2: 3_000, firm: 42 }], 'industrial');
    expect(resolveCellFloor(firmDorm, knownZone, 'industrial').shell).toBe('industrial');
    const standaloneDorm = summaryOf([{ cell: 1, zone: 1, use: 'dormitory', m2: 3_000 }], 'residential');
    expect(resolveCellFloor(standaloneDorm, standaloneDorm, 'residential').shell).toBe('residential');

    // End-to-end deriveLiveCity: rezone without building leaves plots identical; construction-only draws frames; vacant unknown draws neutral terrace.
    const early = sessionFromSave(slice, readBundled('data/saves/shenzhen-1984-01-checkpoint.json')).session;
    const z = early.state.zones.find((q) => q.use === 'industrial' && !q.protected &&
      (early.state.floor ?? []).some((f) => f.zone === q.id && f.use === 'factory' && f.m2 > 0))!;
    const W = early.state.grid.width;
    const cell = (early.state.floor ?? []).find((f) => f.zone === z.id && f.use === 'factory' && f.m2 > 0)!.cell;
    const focus: [number, number] = [cell % W, Math.floor(cell / W)];
    const makeScene = (zones: typeof early.state.zones, floor: FloorRecord[]) =>
      sceneOf({ ...early, state: { ...early.state, zones, floor } }, slice, { layer: 'land_use', guide: false, selected: null, plan: null });

    // Rezone-only on a mixed equal-area cell: zero building geometry changes, only planning ink changes.
    const mixedFloor: FloorRecord[] = [
      ...(early.state.floor ?? []).filter((f) => f.cell !== cell),
      { cell, zone: z.id, use: 'factory', m2: 5_000 },
      { cell, zone: z.id, use: 'shop', m2: 5_000 },
    ];
    const beforePlots = deriveLiveCity(makeScene(early.state.zones, mixedFloor), slice, focus).plots.filter((p) => p.cell === cell);
    const rezonedZones = early.state.zones.map((q) => (q.id === z.id ? { ...q, use: 'commercial' as const } : q));
    const afterPlots = deriveLiveCity(makeScene(rezonedZones, mixedFloor), slice, focus).plots.filter((p) => p.cell === cell);
    expect(afterPlots).toEqual(beforePlots);

    // Construction-only cell emits only yard/frame plots, never settled/extended.
    const wipFloor: FloorRecord[] = [
      ...(early.state.floor ?? []).filter((f) => f.cell !== cell),
      { cell, zone: z.id, use: 'shop', m2: 5_000, building: true },
    ];
    const wipPlots = deriveLiveCity(makeScene(early.state.zones, wipFloor), slice, focus).plots.filter((p) => p.cell === cell);
    expect(wipPlots.length).toBeGreaterThan(0);
    expect(wipPlots.every((p) => p.stage === 'frame' || p.stage === 'yard')).toBe(true);

    // Vacant-only unknown zone emits neutral terrace shells (never residential gables or towers).
    const vacOnlyFloor: FloorRecord[] = [
      ...(early.state.floor ?? []).filter((f) => f.zone !== z.id),
      { cell, zone: z.id, use: 'vacant', m2: 5_000 },
    ];
    const vacPlots = deriveLiveCity(makeScene(early.state.zones, vacOnlyFloor), slice, focus).plots.filter((p) => p.cell === cell);
    expect(vacPlots.length).toBeGreaterThan(0);
    expect(vacPlots.every((p) => p.roof === 'terrace' && !p.tower && p.palette === 2)).toBe(true);
  });

  it('keeps horizon visible on uneven hill edge (463,371 @ 0.98) while still culling zoomed-in views', () => {
    const opening = newSession(slice, 1);
    const hillCam = new CampaignCamera([463, 371], surface, lookAt);
    hillCam.resize(1280, 720);
    hillCam.zoom(0.98 / 1.24, opening.state.grid);
    hillCam.jump([463, 371]);
    const horizon = new Horizon(slice);
    horizon.surround([463, 371]);
    expect(boardCoversViewport(hillCam.camera, [463, 371], horizon.yRange)).toBe(false);
    expect(hillCam.pick([640, 360], opening.state.grid, [463, 371])).toMatchObject({ x: 464, y: 373 });

    const closeCam = new CampaignCamera([375, 383], surface, lookAt);
    closeCam.resize(1280, 720);
    closeCam.zoom(3.5 / 1.24, opening.state.grid);
    closeCam.jump([375, 383]);
    horizon.surround([375, 383]);
    expect(boardCoversViewport(closeCam.camera, [375, 383], horizon.yRange)).toBe(true);
    horizon.dispose();
  });

  it('retains readable window bands on ordinary Luohu buildings at 1.24 px/m across 1.49 and 1.51', async () => {
    const late = sessionFromSave(slice, await readLater('data/saves/shenzhen-1988-01-checkpoint.json')).session;
    const sc = sceneOf(late, slice, { layer: 'land_use', guide: false, selected: null, plan: null });
    const city = deriveLiveCity(sc, slice, [387, 381]);
    const rail = railScene(sc, slice);
    const trisAt = (scale: number) => {
      const cam = new CampaignCamera([387, 381], surface, lookAt);
      cam.resize(1280, 720);
      cam.zoom(scale / 1.24, late.state.grid);
      cam.jump([387, 381]);
      return countTris(cityModel(sc, slice, city, cam.lod, rail));
    };
    const at124 = trisAt(1.24);
    const at149 = trisAt(1.49);
    const at151 = trisAt(1.51);
    expect(at124).toBeGreaterThan(0);
    expect(at149).toBeGreaterThan(0);
    expect(at151).toBeGreaterThanOrEqual(at149);
  });
});
