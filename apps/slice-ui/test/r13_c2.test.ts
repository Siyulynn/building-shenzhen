/**
 * R13 C2: the protected park on the planning map, in the inspector and in the card badges. Everything is UI-only:
 * the sim is read, never changed.
 */
import { describe, expect, it } from 'vitest';
import { cellsOfRuns, cloneState, designateZone, landmarkOpenCells, openingProtectedCells, setRoadClass, type Slice } from '@sz/sim-core';
import { loadSlice } from '../src/load.js';
import { newSession, type Session } from '../src/controller.js';
import { sceneOf } from '../src/scene.js';
import { initialUi, renderFlyout, renderInspector, type View } from '../src/render.js';
import { planGesture } from '../src/tools.js';
import { tutorialView, WENJINDU_ROAD_ID } from '../src/tutorial.js';
import { cellConstraint, effectBadges, inspectorView, mostHeldBack } from '../src/views.js';
import * as S from '../src/strings.js';

const slice: Slice = loadSlice();
const base = newSession(slice);
const W = base.state.grid.width;
const LIZHI = slice.tick.landmarks!.find((x) => x.id === 'lizhi-park')!;
const CIVIC = slice.tick.landmarks!.find((x) => x.id === 'municipal-civic')!;

/** A session with Lizhi Park set aside on its 24 cells. */
function park(): { x: Session; cell: number; cells: number[] } {
  const state = cloneState(base.state);
  const cells = landmarkOpenCells(state, LIZHI, slice.startNetwork)!;
  const z = designateZone(state, { cells, use: 'park', name: LIZHI.name });
  return { x: { ...base, state }, cell: cellsOfRuns(z.runs, state.grid)[0]!, cells: cellsOfRuns(z.runs, state.grid) };
}
const view = (x: Session, ui: Partial<ReturnType<typeof initialUi>> = {}): View =>
  ({ slice, x, lang: 'en', ui: { ...initialUi(slice), ...ui } });

describe('R13 C2 — Lizhi Park on the map', () => {
  it('is active, not a not-queued gap, and the area nag skips it', () => {
    const { x, cells } = park();
    for (const c of cells) expect(cellConstraint(x.state, slice, c).rung).not.toBe('not_queued');
    expect(cellConstraint(x.state, slice, cells[0]!).rung).toBe('active');
    const held = mostHeldBack(x.state, slice);
    expect(held?.constraint.rung).not.toBe('not_queued');
  });

  it('draws solid park green with its bilingual label', () => {
    const { x, cell } = park();
    const sc = sceneOf(x, slice, { layer: 'land_use', guide: false, selected: null, plan: null });
    expect(sc.zoneLabels.some((l) => l.name.zh === '荔枝公园' && l.name.en === 'Lizhi Park')).toBe(true);
    const i = cell * 4;
    const [r, g, b, a] = [sc.zones[i]!, sc.zones[i + 1]!, sc.zones[i + 2]!, sc.zones[i + 3]!];
    expect(g).toBeGreaterThan(r);
    expect(g).toBeGreaterThan(b);
    expect(a).toBeGreaterThan(180);
  });

  it('reads as Lizhi Park and a protected site in the inspector', () => {
    const { x, cell } = park();
    const iv = inspectorView(x.state, slice, cell % W, Math.floor(cell / W));
    expect(iv.zone).toEqual(LIZHI.name);
    expect(iv.use).toEqual(S.LAND_USE.park);
    expect(iv.protected).toEqual(S.T.protectedPark);
    expect(iv.stage).toEqual(S.T.protectedPark);
    const html = renderInspector(view(x, { selected: { x: cell % W, y: Math.floor(cell / W) } }));
    expect(html).toContain('Lizhi Park');
    expect(html).toContain(S.T.protectedPark.en);
  });

  it('never offers park or civic as a zone tool', () => {
    const html = renderFlyout(view(base, { tool: 'zone' }));
    expect(html).toContain('data-use="industrial"');
    expect(html).not.toContain('data-use="park"');
    expect(html).not.toContain('data-use="civic"');
  });

  it('names the sites, price and standing on the municipal card', () => {
    const d = slice.tick.events.find((x) => x.id === 'event.municipal_compound')!;
    const badges = effectBadges(d, slice);
    expect(badges.set_aside!.some((b) => b.en.includes('Lizhi Park'))).toBe(true);
    expect(badges.set_aside!.some((b) => b.en.includes('Municipal compound'))).toBe(true);
    expect(badges.set_aside!.some((b) => b.en.startsWith('Cost'))).toBe(true);
    expect(badges.keep_open!.some((b) => b.en.includes('Municipal compound'))).toBe(true);
    expect(S.LAND_USE.park!.zh.length).toBeGreaterThan(0);
    expect(S.LAND_USE.civic!.zh.length).toBeGreaterThan(0);
    expect(S.BADGE.setAside!.en).toContain('Sets aside');
  });

  it('draws municipal-civic as a protected civic ground and identifies Shenzhenxu old town', () => {
    const state = cloneState(base.state);
    const z = designateZone(state, { cells: CIVIC.cells, use: 'civic', name: CIVIC.name });
    const x: Session = { ...base, state };
    const cell = cellsOfRuns(z.runs, state.grid)[0]!;
    const iv = inspectorView(x.state, slice, cell % W, Math.floor(cell / W));
    expect(iv.zone).toEqual(CIVIC.name);
    expect(iv.use).toEqual(S.LAND_USE.civic);
    expect(iv.protected).toEqual(S.T.protectedCivic);
    expect(renderInspector(view(x, { selected: { x: cell % W, y: Math.floor(cell / W) } }))).toContain(S.T.protectedCivic.en);
    const sc = sceneOf(x, slice, { layer: 'land_use', guide: false, selected: null, plan: null });
    expect(sc.zoneLabels.some((l) => l.name.zh === '市政府院落' && l.name.en === 'Municipal compound')).toBe(true);

    // Shenzhenxu old town reads as protected old town and refuses zoning
    const oldCell = [...openingProtectedCells(slice.tick.landmarks)][0]!;
    const ox = oldCell % W, oy = Math.floor(oldCell / W);
    const oldIv = inspectorView(base.state, slice, ox, oy);
    expect(oldIv.protected).toEqual(S.T.protectedOldTown);
    expect(planGesture(base, initialUi(slice).opts, { tool: 'zone', from: [ox, oy], to: [ox, oy] }))
      .toMatchObject({ kind: 'refused', what: S.VALIDATION_ERROR.cell_protected_site });
  });

  it('shows Old Liang’s Wenjindu road-upgrade tip from turn 1 until the track is upgraded', () => {
    const s1 = cloneState(base.state);
    s1.turn = 1;
    const x1: Session = { ...base, state: s1 };
    const tip = tutorialView(x1, { ...initialUi(slice), tutorial: false }, slice);
    expect(tip?.tip).toBe('wenjindu-road');
    expect(tip?.cells?.length).toBeGreaterThan(0);
    // once every track cell on the Wenjindu route is upgraded, the tip no longer triggers
    const route = slice.startNetwork.routes.find((r) => r.id === WENJINDU_ROAD_ID)!;
    for (const c of route.cells) setRoadClass(s1, c, 'street');
    const after = tutorialView(x1, { ...initialUi(slice), tutorial: false }, slice);
    expect(after?.tip).not.toBe('wenjindu-road');
  });
});
