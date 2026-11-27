/** R13 Phase A1 regression tests: sticky pace on power station, optional decision feedback, Escape/drag state, structure inspection. */
import { describe, expect, it } from 'vitest';
import { createInitialState, type CardInstance, type Slice } from '@sz/sim-core';
import { loadSlice } from '../src/load.js';
import { choose, clearAnswer, newSession, outgoing, submit, toggleChoice, type Session } from '../src/controller.js';
import { initialUi, renderDecisions, renderInspector, renderStack, type View } from '../src/render.js';
import * as S from '../src/strings.js';
import { answeredCardCost, isPacedAction, planGesture, queuedBudget, type ToolOptions } from '../src/tools.js';
import { cellConstraint, commitments, inspectorView } from '../src/views.js';

const slice: Slice = loadSlice();
const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const view = (x: Session, lang: 'en' | 'zh' = 'en', opts: Partial<ToolOptions> = {}, selected?: { x: number; y: number }): View => ({
  slice, x, ui: { ...initialUi(slice), opts: { ...initialUi(slice).opts, ...opts }, selected: selected ?? null }, lang,
});
const opened = (x: Session, ...keys: string[]): Session =>
  ({ ...x, state: { ...x.state, events: { ...x.state.events, unlocked: [...x.state.events.unlocked, ...keys] } } });
const opener = (gate: string) => slice.tick.gates!.find((g) => g.gate === gate)!;

describe('R13 A1 — Sticky pace on power_station & 24m preview', () => {
  it('excludes power_station from paced actions even when Push or All-out pace is active', () => {
    expect(isPacedAction({ type: 'place_structure', kind: 'power_station', cell: [356, 345], attach: [356, 346] })).toBe(false);
    expect(isPacedAction({ type: 'place_structure', kind: 'power_substation', cell: [356, 345], attach: [356, 346] })).toBe(true);
    expect(isPacedAction({ type: 'commit_works', zone: 1 })).toBe(true);
    expect(isPacedAction({ type: 'build_road', path: [[356, 345], [357, 345]] })).toBe(true);

    const base = opened(newSession(slice), opener('structure.power_station').requires, opener('works.priority').requires);
    const funded: Session = {
      ...base,
      state: { ...base.state, fiscal: { ...base.state.fiscal, forexUsd: 500_000 } },
    };
    for (const pace of ['push', 'all_out'] as const) {
      const plan = planGesture(funded, { ...initialUi(slice).opts, pace }, { tool: 'station', from: [356, 345], to: [356, 345] });
      expect(plan.kind).toBe('actions');
      if (plan.kind !== 'actions') continue;
      expect(plan.actions[0]).not.toHaveProperty('pace');
      expect(plan.preview.months).toBe(24);
      expect(plan.preview.crewPerMonth).toBe(30);
    }
  });
});

describe('R13 A1 — Decision cards: Noted non-untoggle, optional cost commitment & modal state', () => {
  it('does not untoggle a single-option Noted card on a second click, while multi-option cards still clear cleanly', () => {
    const notedCard: CardInstance = { id: 'c_noted', card: 'event.first_project', options: ['noted'], interrupting: true };
    const choiceCard: CardInstance = { id: 'c_typhoon', card: 'event.typhoon', options: ['repair', 'defer'], interrupting: false };
    let x = newSession(slice);
    x = { ...x, state: { ...x.state, pendingCards: [notedCard, choiceCard] } };

    // Clicking a single-option card twice keeps it chosen
    x = toggleChoice(x, 'c_noted', 'noted');
    expect(x.answers['c_noted']).toBe('noted');
    x = toggleChoice(x, 'c_noted', 'noted');
    expect(x.answers['c_noted']).toBe('noted');

    // Clicking a multi-option card twice toggles it off; clearAnswer clears any listed ids
    x = toggleChoice(x, 'c_typhoon', 'repair');
    expect(x.answers['c_typhoon']).toBe('repair');
    x = toggleChoice(x, 'c_typhoon', 'repair');
    expect(x.answers['c_typhoon']).toBeUndefined();

    x = toggleChoice(x, 'c_typhoon', 'repair');
    x = clearAnswer(x, ['c_typhoon']);
    expect(x.answers['c_typhoon']).toBeUndefined();
    expect(x.answers['c_noted']).toBe('noted');
  });

  it('reflects optional card cost immediately in queuedBudget, commitments, outgoing, and post-step state', () => {
    const typhoon: CardInstance = { id: 'c_typhoon_1', card: 'event.typhoon', options: ['repair', 'defer'], interrupting: false };
    let x = newSession(slice);
    // Clear opening interrupting card so we can submit cleanly with only optional typhoon
    x = {
      ...x,
      state: {
        ...x.state,
        pendingCards: [typhoon],
      },
    };
    const baseBudget = queuedBudget(x);
    const baseProjected = commitments(x.state, slice, baseBudget).projected;

    x = choose(x, 'c_typhoon_1', 'repair');
    const expectedCost = (slice.params.events['event.typhoon'] as { cost: number }).cost;
    expect(expectedCost).toBeGreaterThan(0);
    expect(answeredCardCost(x)).toBe(expectedCost);
    expect(queuedBudget(x)).toBe(baseBudget + expectedCost);
    expect(commitments(x.state, slice, queuedBudget(x)).projected).toBe(baseProjected - expectedCost);
    expect(outgoing(x)).toContainEqual({ type: 'answer_card', instance: 'c_typhoon_1', option: 'repair' });

    const next = submit(x);
    expect(next.error).toBeUndefined();
    const typhoonEntry = next.state.fiscal.ledger.find((l) => l.ref === 'event.typhoon');
    expect(typhoonEntry).toBeDefined();
    expect(typhoonEntry!.amount).toBe(-expectedCost);
  });

  it('renders chosen badge, auto-opens More offers when main is empty, shows Confirm footer, and lists answered cards in stack queue', () => {
    const offerCard: CardInstance = {
      id: 'c_offer_1',
      card: slice.tick.investors![0]!.id,
      options: ['decline'],
      interrupting: false,
    };
    const typhoon: CardInstance = { id: 'c_typhoon_2', card: 'event.typhoon', options: ['repair', 'defer'], interrupting: false };

    // Only optional investor offer: main.length === 0 => details.more should auto-open
    let xOnlyOffer = newSession(slice);
    xOnlyOffer = { ...xOnlyOffer, state: { ...xOnlyOffer.state, pendingCards: [offerCard] } };
    const offerHtml = renderDecisions(view(xOnlyOffer, 'en'));
    expect(offerHtml).toContain('<details class="more" open>');

    // With a main card + investor offer: details.more stays folded; answering shows chosen badge & stack queue row
    let xBoth = newSession(slice);
    xBoth = { ...xBoth, state: { ...xBoth.state, pendingCards: [typhoon, offerCard] } };
    xBoth = choose(xBoth, 'c_typhoon_2', 'repair');
    for (const lang of ['en', 'zh'] as const) {
      const decHtml = renderDecisions(view(xBoth, lang));
      expect(decHtml).toContain('<details class="more">');
      expect(decHtml).not.toContain('<details class="more" open>');
      expect(decHtml).toContain(esc(S.T.chosenApplies[lang]));
      expect(decHtml).toContain(esc(S.T.confirmClose[lang]));

      const stackHtml = renderStack(view(xBoth, lang));
      expect(stackHtml).toContain('data-act="clearAnswer"');
      expect(stackHtml).toContain('data-ids="c_typhoon_2"');
      expect(stackHtml).toContain(S.T.chosenCount[lang]);
      expect(stackHtml).toContain(`0 ${S.T.toAnswer[lang]}`);
    }

    // In paused mode, footer offers Confirm & continue (data-act="submit")
    const xPaused: Session = { ...xBoth, mode: 'paused' };
    expect(renderDecisions(view(xPaused, 'en'))).toContain('data-act="submit"');
    expect(renderDecisions(view(xPaused, 'en'))).toContain(esc(S.T.confirmContinue.en));
  });
});

describe('R13 A1 — Power Station & Structure cell inspection', () => {
  it('inspects built and under-construction structures instead of showing Not zoned', () => {
    const s = createInitialState(slice.init);
    const W = s.grid.width;
    const builtCell = 345 * W + 356;
    const roadAttach = 346 * W + 356;
    const buildingCell = slice.tick.buildable!.cells.find((c) => c !== builtCell && c !== roadAttach)!;
    const bx = buildingCell % W, by = Math.floor(buildingCell / W);
    const stateWithStructures = {
      ...s,
      roads: [...s.roads, roadAttach],
      structures: [
        ...s.structures,
        { id: 901, kind: 'power_station' as const, area: 1, cell: builtCell, attach: roadAttach, capacity: 4000, builtAt: s.date },
      ],
      worksOrders: [
        ...s.worksOrders,
        {
          id: 902, kind: 'structure' as const, area: 1, stage: 'working' as const,
          placement: { kind: 'power_substation' as const, cell: buildingCell, attach: roadAttach },
          unitsTotal: 120, unitsDone: 45, budget: 180_000, spent: 60_000, createdAt: s.date,
        },
      ],
    };

    // Built power station
    expect(cellConstraint(stateWithStructures, slice, builtCell)).toEqual({ rung: 'active' });
    const builtInfo = inspectorView(stateWithStructures, slice, 356, 345);
    expect(builtInfo.structure).toBeDefined();
    expect(builtInfo.structure!.capacity?.en).toBe('4,000 kW');
    expect(builtInfo.structure!.attach).toEqual([356, 346]);
    expect(builtInfo.stage).toEqual(S.T.structureBuilt);

    const xBuilt: Session = { ...newSession(slice), state: stateWithStructures };
    const builtHtml = renderInspector(view(xBuilt, 'en', {}, { x: 356, y: 345 }));
    expect(builtHtml).toContain(S.STRUCTURE.power_station!.en);
    expect(builtHtml).toContain('4,000 kW');
    expect(builtHtml).toContain('356,346');
    expect(builtHtml).not.toContain(S.T.notZoned.en);

    // Under-construction substation
    expect(cellConstraint(stateWithStructures, slice, buildingCell)).toEqual({ rung: 'building' });
    const buildInfo = inspectorView(stateWithStructures, slice, bx, by);
    expect(buildInfo.structure).toBeDefined();
    expect(buildInfo.structure!.progress).toEqual({ done: 45, total: 120 });
    expect(buildInfo.progress).toEqual({ done: 45, total: 120 });
    expect(buildInfo.stage).toEqual(S.T.structureBuilding);

    const buildHtml = renderInspector(view(xBuilt, 'en', {}, { x: bx, y: by }));
    expect(buildHtml).toContain(S.STRUCTURE.power_substation!.en);
    expect(buildHtml).toContain('45 / 120');
    expect(buildHtml).not.toContain(S.T.notZoned.en);
  });
});
