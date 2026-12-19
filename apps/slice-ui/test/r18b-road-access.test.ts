import { expect, it } from 'vitest';
import { playableAreaOf } from '@sz/sim-core';
import { newSession } from '../src/controller.js';
import { loadSlice } from '../src/load.js';
import { initialUi, renderFlyout } from '../src/render.js';
import { drawReview, sceneOf } from '../src/scene.js';
import { ROAD_ACCESS, T } from '../src/strings.js';
import { applyPlan, findRoadAccess, planGesture } from '../src/tools.js';
import { STARTER_FROM } from '../src/tutorial.js';

const slice = loadSlice(), ui = initialUi(slice);

it('suggests a validated opening start without queuing it, then skips pending access', () => {
  const x = newSession(slice);
  x.state.events.unlocked.push(slice.tick.gates!.find(g => g.gate === 'structure.power_station')!.requires);
  const suggestion = findRoadAccess(x, ui.opts, 'road', STARTER_FROM)!;
  const at = suggestion.start;
  expect(x.queue).toHaveLength(0);
  const road = planGesture(x, ui.opts, { tool: 'road', from: at, to: at });
  expect(road).toMatchObject({ kind: 'actions', preview: { placements: [{ source: 'built', access: 'road' }] } });
  const west = applyPlan(x, planGesture(x, ui.opts, { tool: 'road', from: [374, 379], to: [349, 379] }));
  const near = [354, 378] as const;
  const stationHint = findRoadAccess(west, ui.opts, 'station', near)!;
  const site = stationHint.start;
  expect(site).not.toEqual(near);
  expect(west.queue).toHaveLength(1);
  const station = planGesture(west, ui.opts, { tool: 'station', from: site, to: site });
  if (station.kind !== 'actions') throw Error('expected a valid station');
  const support = station.preview.placements![0]!;
  expect(support).toMatchObject({ source: 'built', access: 'road' });
  const [cx, cy] = support.attach;
  expect(Math.abs(site[0] - cx) + Math.abs(site[1] - cy)).toBe(1);
  expect(playableAreaOf(x.state, cy * x.state.grid.width + cx)).toBeTruthy();
  expect(stationHint).toEqual(support);
  expect(findRoadAccess(west, ui.opts, 'station', site)).toEqual(stationHint);
});

it('connects the suggested start to the adjacent opening road without previewing an order', () => {
  const x = newSession(slice);
  const suggestion = findRoadAccess(x, ui.opts, 'road', [379, 363])!;
  expect(suggestion).toMatchObject({ start: [379, 363], attach: [380, 363], source: 'built' });
  const scene = sceneOf(x, slice, { ...ui, suggestion, plan: null });
  expect(scene.preview).toBeNull();
  expect(scene.review!.placements).toEqual([]);
  const lines: number[][] = [];
  drawReview(x.state, scene.review!, (a, b) => lines.push([...a, ...b]));
  expect(lines).toContainEqual([379.5, 363.5, 380.5, 363.5]);
  expect(x.queue).toHaveLength(0);
});

it.each(['en', 'zh'] as const)('labels the access marker and queue delay in %s', lang => {
  const x = newSession(slice);
  for (const tool of ['road', 'station'] as const) {
    const accessStart = { kind: tool === 'road' ? 'road' : 'structure', start: [379, 363], attach: [380, 363], source: 'built', access: 'road' } as const;
    const html = renderFlyout({ slice, x, lang, ui: { ...ui, tool, accessStart } });
    expect(html).toContain(`data-act="findRoadAccess">${ROAD_ACCESS.find[lang]}`);
    expect(html).toContain(`${ROAD_ACCESS[tool][lang]} · 379,363`);
    expect(html).toContain(`${T.attachedRoad[lang]} · 380,363`);
    expect(html).toContain(ROAD_ACCESS.wait[lang]);
  }
});
