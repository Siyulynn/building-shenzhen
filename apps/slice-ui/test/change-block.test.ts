/**
 * zoning-and-redevelopment.md, step 2, as the player meets it: the density card's two prices, a block's shape, taking an
 * order back, drawing a park, and the lessons that go with them. The rules themselves are tested in sim-core.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { cellsOfRuns, cloneState, designateZone, type GameState } from '@sz/sim-core';
import { loadSlice, play } from '../../cli/src/slice.js';
import { blockView } from '../src/block-view.js';
import { densityChoices, densityQuote, groundOffers, queuedFor, useChoices, useQuote } from '../src/change-block.js';
import { dequeue, newSession, type Session } from '../src/controller.js';
import { initialUi, renderFlyout, renderInspector, type UiState } from '../src/render.js';
import { applyPlan, markPart, planGesture } from '../src/tools.js';
import { CHANGE_LESSON, tutorialView } from '../src/tutorial.js';
import * as S from '../src/strings.js';

const slice = loadSlice(), base = newSession(slice), W = base.state.grid.width;
const LIZHI = slice.tick.landmarks!.find((l) => l.id === 'lizhi-park')!;
/** The guide's starter ground, beside Jianshe Road. */
const CELLS = [380, 381, 382].flatMap((y) => [386, 387].map((x) => y * W + x));
const at = (c: number): [number, number] => [c % W, Math.floor(c / W)];
const session = (change: (s: GameState) => void): Session => {
  const state = cloneState(base.state);
  state.treasury = 50_000_000;
  state.events.unlocked.push('intensity.high', 'tools.parks');
  change(state);
  return { ...base, state };
};
/** A block prepared to its plan. */
const block = (use: 'industrial' | 'park' = 'industrial', prepared = true): { x: Session; id: number } => {
  let id = 0;
  const x = session((s) => {
    const z = designateZone(s, { cells: CELLS, use, name: { zh: '试验区', en: 'Test block' } });
    delete z.protected;
    id = z.id;
    if (prepared && use !== 'park') s.servicedLand = z.runs.map((r) => [...r] as [number, number, number]);
  });
  return { x, id };
};
const show = (x: Session, over: Partial<UiState> = {}) =>
  renderInspector({ slice, x, lang: 'en', ui: { ...initialUi(slice), selected: { x: at(CELLS[0]!)[0], y: at(CELLS[0]!)[1] }, ...over } });

describe('changing a block\'s density', () => {
  it('prices the plan at nothing and the ground works apart, and only the works raise the limit', () => {
    const { x, id } = block();
    const lower = densityQuote(x, id, 'low')!;
    expect(lower.denser).toBe(false);
    expect(lower.build).toBeUndefined();
    expect(lower.limit.planned).toBeLessThan(lower.limit.now);

    const low = applyPlan(x, lower.plan as never);
    expect(low.queue).toEqual([{ type: 'edit_zone', zone: id, intensity: 'low' }]);

    const planned = session((s) => { Object.assign(s, cloneState(x.state)); s.zones.find((z) => z.id === id)!.intensity = 'low'; s.landTier = { low: s.servicedLand, high: [] } as never; });
    const up = densityQuote(planned, id, 'standard')!;
    expect(up.plan.kind === 'actions' && up.plan.preview.budget).toBe(0);
    expect(up.build!.kind === 'actions' && up.build!.preview.budget).toBeGreaterThan(0);
    expect(up.limit.planned).toBe(up.limit.now);
    expect(up.limit.built).toBeGreaterThan(up.limit.now);
  });

  it('shows both choices side by side with neither chosen, and nothing before a density is picked', () => {
    const { x } = block();
    expect(show(x)).toContain('data-act="density"');
    expect(show(x, { density: 'open' })).not.toContain('data-act="densityQueue"');
    const html = show(x, { density: 'low' });
    expect(html).toContain(S.DENSITY.nobody.en);
    expect(html).toContain('data-build="0"');
    expect(html).not.toMatch(/class="choice sel"/);
    expect(show({ ...x, mode: 'over' } as Session)).not.toContain('data-act="density"');
  });

  it('never offers a density for a park or a protected site', () => {
    const { x, id } = block('park');
    expect(densityChoices(x, id)).toEqual([]);
    x.state.zones.find((z) => z.id === id)!.protected = true;
    expect(show(x)).not.toContain('data-act="shapeOpen"');
  });
});

describe('changing a block\'s shape', () => {
  const drag = (x: Session, zone: number, mode: 'add' | 'trim', from: number, to: number) =>
    planGesture(x, { ...initialUi(slice).opts, shape: { zone, mode } }, { tool: 'shape', from: at(from), to: at(to) });

  it('adds free land that touches the block, trims it again, and can be taken back', () => {
    const { x, id } = block('industrial', false), next = CELLS[4]! + W;
    const more = drag(x, id, 'add', next, next + 1);
    expect(more.kind).toBe('actions');
    const grown = applyPlan(x, more as never);
    expect(grown.queue[0]).toMatchObject({ type: 'edit_zone', zone: id });
    const listed = queuedFor(grown, id);
    expect(listed).toHaveLength(1);
    expect(listed[0]!.label.en).not.toContain('Test block');
    expect(show(grown)).toContain('data-act="dequeue"');
    expect(dequeue(grown, listed[0]!.index).queue).toEqual([]);
    expect(drag(x, id, 'trim', CELLS[0]!, CELLS[1]!).kind).toBe('actions');
    expect(drag(x, id, 'add', next + 20 * W, next + 20 * W).kind).toBe('refused');
  });

  it('keeps a hectare that has a building', () => {
    const { x, id } = block();
    x.state.floor = CELLS.map((cell) => ({ zone: id, cell, use: 'factory', firm: 1, m2: 100, building: 0 })) as never;
    expect(drag(x, id, 'trim', CELLS[0]!, CELLS[1]!).kind).toBe('refused');
  });
});

describe('changing a block\'s use', () => {
  let x: Session, id: number, cells: number[];           // the scripted city in October 1986, and its factory block with the most floor
  beforeAll(() => {
    const state = play(slice, { policy: 'historical_prologue', seed: 1, quarters: 31 }).final;
    state.treasury = 50_000_000;
    x = { ...base, state };
    const floor = (z: number) => (state.floor ?? []).filter((r) => r.zone === z && r.use === 'factory' && !r.building).reduce((n, r) => n + r.m2, 0);
    id = state.zones.filter((z) => z.use === 'industrial' && !z.protected).sort((a, b) => floor(b.id) - floor(a.id))[0]!.id;
    cells = [...new Set(state.floor!.filter((r) => r.zone === id && r.use === 'factory' && !r.building).map((r) => r.cell))].slice(0, 1);
  }, 60_000);
  const mark = () => (markPart(x, id, [], at(cells[0]!), at(cells[0]!)) as { runs: never }).runs;
  const flyout = (y: Session, change: UiState['opts']['change']) =>
    renderFlyout({ slice, x: y, lang: 'en', ui: { ...initialUi(slice), seenTips: [CHANGE_LESSON], tool: 'change', opts: { ...initialUi(slice).opts, change } } });

  it('offers a free plan beside a paid move, and chooses neither', () => {
    const q = useQuote(x, { zone: id, use: 'commercial', part: mark() })!;
    expect(q.hectares).toBe(1);
    expect(q.plan!.kind === 'actions' && q.plan!.preview.budget).toBe(0);
    expect(q.move!.kind === 'actions' && q.move!.preview.compensation).toBe(q.quote!.yuan);
    expect(q.quote!.firms).toBeGreaterThan(0);
    expect(useQuote(x, { zone: id, use: 'residential' })!.move).toBeUndefined();

    const html = flyout(x, { zone: id, use: 'commercial', part: mark() });
    expect(html).toContain('data-move="0"');
    expect(html).toContain('data-move="1"');
    expect(html).not.toMatch(/class="choice sel"/);
    expect(flyout(x, { zone: id })).not.toContain('data-act="changeQueue"');
  });

  it('queues the split, numbers what follows it, and takes it all back', () => {
    const made = applyPlan(x, useQuote(x, { zone: id, use: 'commercial', part: mark() })!.move as never);
    expect(made.queue).toEqual([{ type: 'change_use', zone: id, use: 'commercial', runs: mark(), convert: true }]);
    expect(queuedFor(made, id)).toHaveLength(1);
    const [px, py] = at(cells[0]!);
    expect(renderInspector({ slice, x: made, lang: 'en', ui: { ...initialUi(slice), selected: { x: px, y: py } } })).not.toContain('data-act="changeOpen"');
    const then = { ...made, queue: [...made.queue, { type: 'edit_zone' as const, zone: x.state.nextZoneId, intensity: 'low' as const }] };
    expect(dequeue(then, 0).queue).toEqual([]);
  });

  it('marks only land in the block, and lists family flats apart from worker rooms', () => {
    const far = x.state.zones.find((z) => z.id !== id)!, [y, x0] = far.runs[0]!;
    expect(markPart(x, id, [], [x0, y], [x0, y])).toHaveProperty('what');
    const uses = useChoices(x, id);
    expect(uses.filter((u) => u.use === 'residential').map((u) => u.housing)).toEqual([undefined, 'family']);
    expect(uses.find((u) => u.current)!.use).toBe('industrial');
  });

  it('explains itself the first time, then only when asked', () => {
    const show2 = (over: Partial<UiState>) => renderFlyout({ slice, x, lang: 'en', ui: { ...initialUi(slice), guidanceMode: 'full', seenTips: [], tool: 'change', opts: { ...initialUi(slice).opts, change: { zone: id } }, ...over } });
    expect(show2({})).toContain('data-act="changeRead"');
    expect(show2({})).not.toContain('data-act="changeTo"');
    const read = show2({ seenTips: [CHANGE_LESSON] });
    expect(read).toContain('data-act="changeTo"');
    expect(read).toContain('data-act="changeHelp"');
    expect(show2({ guidanceMode: 'low' })).toContain('data-act="changeTo"');
    expect(show2({ guidanceMode: 'low', changeHelp: true })).toContain('data-act="changeRead"');
  });

  it('shows what offices and warehouses may take, and never more', () => {
    const shares = slice.params.growth!.offices!.zone_share;
    const seen = x.state.zones.filter((z) => !z.protected && (z.use === 'industrial' || z.use === 'commercial')).map((z) => blockView(x.state, slice, cellsOfRuns(z.runs, x.state.grid)[0]!)!)
      .filter((b) => b.offices);
    expect(seen.some((b) => b.offices!.used > 0)).toBe(true);
    for (const b of seen) {
      const share = b.plan === S.PLANNED_FOR.industrial ? shares.industrial : shares.commercial;
      expect(b.offices!.most).toBeCloseTo(b.room!.limit * share, -1);
      expect(b.offices!.used).toBeLessThanOrEqual(b.offices!.most + 1);
      expect(b.mismatch).not.toBe(S.FLOOR_USE.office);
    }
  });

  it('teaches it only while shops lack room, and outlines factories that can move', () => {
    const lessons = (state: GameState) => {
      const seen: string[] = [];
      for (;;) {
        const tip = tutorialView({ ...x, state }, { ...initialUi(slice), briefing: false, tutorial: false, scrutinySeen: true, sezReported: true, guidanceMode: 'full', seenTips: seen }, slice);
        if (!tip?.tip || tip.tip === 'convert') return tip;
        seen.push(tip.tip);
      }
    };
    expect(lessons(x.state)).toBeUndefined();            // plenty of shop land
    const short = cloneState(x.state), shops = short.zones.filter((z) => z.use === 'commercial');
    for (const z of shops.slice(1)) z.use = 'reserve';
    const keep = shops[0]!.id;
    for (const b of short.blocks) b.cohorts = b.cohorts.filter((c) => c.archetype !== 'shop_market');
    short.servicedLand = short.servicedLand.filter(([yy, a, b]) => !cellsOfRuns(shops[0]!.runs, short.grid).some((c) => Math.floor(c / W) === yy && c % W >= a && c % W <= b));
    const tip = lessons(short)!;
    expect(short.zones.some((z) => z.id === keep)).toBe(true);
    expect(tip.title).toBe(S.T.tipConvertTitle);
    expect(tip.cells!.length).toBeGreaterThan(0);
  });
});

describe('drawing a park', () => {
  it('has a brush once parks are open, with no density to choose', () => {
    const closed = renderFlyout({ slice, x: base, lang: 'en', ui: { ...initialUi(slice), tool: 'zone' } });
    expect(closed).not.toContain('data-use="park"');
    const ui = initialUi(slice), html = renderFlyout({ slice, x: session(() => {}), lang: 'en', ui: { ...ui, tool: 'zone', opts: { ...ui.opts, use: 'park' } } });
    expect(html).toContain('data-use="park"');
    expect(html).not.toContain('data-act="intensity"');
    expect(html).toContain(S.PARK.visitors.en);
  });

  it('orders the plan and the works together, and the panel tells a plan from an open park', () => {
    const x = session(() => {}), opts = { ...initialUi(slice).opts, use: 'park' as const };
    const plan = planGesture(x, opts, { tool: 'zone', from: at(CELLS[0]!), to: at(CELLS.at(-1)!) });
    expect(plan.kind === 'actions' && plan.actions.map((a) => a.type)).toEqual(['create_zone', 'commit_works']);

    const drawn = block('park');
    expect(groundOffers(drawn.x, drawn.id).map((o) => o.kind)).toEqual(['park']);
    expect(blockView(drawn.x.state, slice, CELLS[0]!)!.park).toMatchObject({ open: 0, total: CELLS.length, people: 0 });
    const opened = cloneState(drawn.x.state);
    opened.parkLand = opened.zones.find((z) => z.id === drawn.id)!.runs;
    const open = blockView(opened, slice, CELLS[0]!)!;
    expect(open.park!.open).toBe(CELLS.length);
    expect(open.park!.people).toBeGreaterThan(0);
    expect(open.reason).toBe(S.PARK.running);
    expect(groundOffers({ ...drawn.x, state: opened }, drawn.id)).toEqual([]);
  });
});

describe('the lessons', () => {
  const tips = (x: Session) => {
    const seen: string[] = [], all = new Map<string, NonNullable<ReturnType<typeof tutorialView>>>();
    for (;;) {
      const tip = tutorialView(x, { ...initialUi(slice), briefing: false, tutorial: false, scrutinySeen: true, sezReported: true, guidanceMode: 'full', seenTips: seen }, slice);
      if (!tip?.tip) return all;
      all.set(tip.tip, tip);
      seen.push(tip.tip);
    }
  };

  it('outlines the orchard until a park is drawn, and teaches without it once it is gone', () => {
    const x = session(() => {});
    const lesson = tips(x).get('parks')!;
    expect(lesson.body).toBe(S.T.tipParksBody);
    expect(lesson.cells!.length * 2).toBeGreaterThan(LIZHI.cells.length);
    expect(tips(base).has('parks')).toBe(false);
    const [px, py] = at(CELLS[0]!);
    expect(tips({ ...x, queue: [{ type: 'create_zone', use: 'park', runs: [[py, px, px]] }] }).has('parks')).toBe(false);

    const built = session((s) => { delete designateZone(s, { cells: LIZHI.cells, use: 'industrial', name: { zh: '厂', en: 'Works' } }).protected; });
    expect(tips(built).get('parks')).toMatchObject({ body: S.T.tipParksPlainBody });
    expect(tips(built).get('parks')!.cells).toBeUndefined();
  });

  it('says when the park has opened', () => {
    const { x, id } = block('park');
    expect(tips(x).has('park-open')).toBe(false);
    x.state.parkLand = x.state.zones.find((z) => z.id === id)!.runs;
    expect(tips(x).get('park-open')!.title).toBe(S.T.tipParkOpenTitle);
  });
});
