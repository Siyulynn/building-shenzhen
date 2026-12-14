import { describe, expect, it } from 'vitest';
import { newSession } from '../src/controller.js';
import { loadSlice } from '../src/load.js';
import { initialUi, renderFlyout, renderReview } from '../src/render.js';
import { PLACEMENT, REVIEW, VALIDATION_ERROR } from '../src/strings.js';
import { applyPlan, planGesture } from '../src/tools.js';
import { yuan } from '../src/views.js';

const slice = loadSlice(), x = newSession(slice), ui = initialUi(slice);
x.state.events.unlocked.push(slice.tick.gates!.find((g) => g.gate === 'structure.power_station')!.requires);
const west = { tool: 'road', from: [374, 379], to: [349, 379] } as const;
const spur = { tool: 'road', from: [354, 378], to: [354, 365] } as const;
const station = { tool: 'station', from: [353, 370], to: [353, 370] } as const;
const first = applyPlan(x, planGesture(x, ui.opts, west));
const road = planGesture(first, ui.opts, spur);
const roads = applyPlan(first, road);
const info = { tool: 'station', points: [station.to], choices: 1, changed: false } as const;

describe.each(['en', 'zh'] as const)('campaign review (%s)', (lang) => {
  const v = { x, slice, lang };
  it('offers the two modes only for roads and generating stations, with matching instructions', () => {
    for (const tool of ['road', 'station'] as const) {
      const quick = renderFlyout({ ...v, ui: { ...ui, tool } });
      expect(quick).toContain('data-act="quickMode" aria-pressed="true"');
      expect(quick).toContain((tool === 'road' ? REVIEW.quickRoad : REVIEW.quickStation)[lang]);
      const review = renderFlyout({ ...v, ui: { ...ui, tool, reviewMode: true } });
      expect(review).toContain('data-act="reviewMode" aria-pressed="true"');
      expect(review).toContain((tool === 'road' ? REVIEW.draw : REVIEW.pin)[lang]);
      expect(review).not.toContain('Drag to build');
    }
    expect(renderFlyout({ ...v, ui: { ...ui, tool: 'power' } })).not.toContain('reviewMode');
  });

  it('quotes fixed work once and separates pending support from actual access', () => {
    if (road.kind !== 'actions') throw Error('expected a valid spur');
    const html = renderReview(road, { ...v, x: first }, { ...info, tool: 'road', points: [spur.from, spur.to] });
    expect(html.match(/¥[\d,]+/g)).toEqual([yuan(road.preview.budget)]);
    expect(html).toContain(`${REVIEW.cells[lang]} 14`);
    expect(html).toContain(`${PLACEMENT.start[lang]} 354,378`);
    expect(html).toContain('354,379');
    expect(html).toContain(PLACEMENT.estimate[lang]);
    expect(html).not.toContain('reviewCycle');
    const pin = planGesture(roads, ui.opts, station);
    const site = renderReview(pin, { ...v, x: roads }, info);
    expect(site).toContain(`${REVIEW.east[lang]} 354,370`);
    expect(site).toContain(REVIEW.queued[lang]);
    expect(site).toContain(REVIEW.waiting[lang]);
    expect(site).toContain(REVIEW.only[lang]);
    expect(site).toContain('data-act="reviewCycle" aria-keyshortcuts="R" disabled');
    expect(site).toContain('data-act="reviewQueue" aria-keyshortcuts="Enter">');
    expect(site).toContain(REVIEW.generation[lang]);
  });

  it('explains a placeholder and keeps a paused choice distinct from alternate access', () => {
    const pin = planGesture(x, ui.opts, station);
    if (pin.kind !== 'actions') throw Error('expected a valid site');
    const missing = renderReview(pin, v, { ...info, choices: 0 });
    expect(missing).toContain(PLACEMENT.missing[lang]);
    expect(missing).toContain(REVIEW.placeholder[lang]);
    const html = renderReview({ ...pin, preview: { ...pin.preview, placements: [{
      kind: 'structure', start: station.to, attach: [354, 370], source: 'unfinished', paused: true,
      order: 8, effective: [353, 369], access: 'road',
    }] } }, v, { ...info, choices: 2, changed: true });
    expect(html).toContain('data-act="reviewCycle" aria-keyshortcuts="R">');
    expect(html).toContain(`${REVIEW.unfinished[lang]} #8`);
    expect(html).toContain(`${PLACEMENT.built[lang]} 353,369`);
    expect(html).toContain(REVIEW.changed[lang]);
    expect(html).not.toContain(REVIEW.waiting[lang]);
  });

  it('disables empty or refused confirmation but leaves correction and cancellation available', () => {
    const empty = renderReview({ kind: 'none' }, v, { ...info, points: [] });
    expect(empty).toContain('data-act="reviewQueue" aria-keyshortcuts="Enter" disabled');
    const what = VALIDATION_ERROR.road_crosses_self!;
    const refused = renderReview({ kind: 'refused', what }, v, { ...info, tool: 'road' });
    expect(refused).toContain(what[lang]);
    expect(refused).toContain(REVIEW.fixRoad[lang]);
    expect(refused).toContain('data-act="reviewQueue" aria-keyshortcuts="Enter" disabled');
    expect(refused).toContain('data-act="reviewUndo" aria-keyshortcuts="Backspace">');
    expect(refused).toContain('data-act="reviewCancel" aria-keyshortcuts="Escape">');
  });
});
