import { expect, it } from 'vitest';
import { playableAreaOf } from '@sz/sim-core';
import { newSession } from '../src/controller.js';
import { loadSlice } from '../src/load.js';
import { initialUi, renderFlyout } from '../src/render.js';
import { ROAD_ACCESS } from '../src/strings.js';
import { applyPlan, findRoadAccess, planGesture } from '../src/tools.js';
import { STARTER_FROM } from '../src/tutorial.js';

const slice = loadSlice(), ui = initialUi(slice);

it('suggests a validated opening start without queuing it, then skips pending access', () => {
  const x = newSession(slice);
  x.state.events.unlocked.push(slice.tick.gates!.find(g => g.gate === 'structure.power_station')!.requires);
  const at = findRoadAccess(x, ui.opts, 'road', STARTER_FROM)!;
  expect(at).toBeDefined();
  expect(x.queue).toHaveLength(0);
  const road = planGesture(x, ui.opts, { tool: 'road', from: at, to: at });
  expect(road).toMatchObject({ kind: 'actions', preview: { placements: [{ source: 'built', access: 'road' }] } });
  const west = applyPlan(x, planGesture(x, ui.opts, { tool: 'road', from: [374, 379], to: [349, 379] }));
  const near = [354, 378] as const;
  const site = findRoadAccess(west, ui.opts, 'station', near)!;
  expect(site).toBeDefined();
  expect(site).not.toEqual(near);
  expect(west.queue).toHaveLength(1);
  const station = planGesture(west, ui.opts, { tool: 'station', from: site, to: site });
  if (station.kind !== 'actions') throw Error('expected a valid station');
  const support = station.preview.placements![0]!;
  expect(support).toMatchObject({ source: 'built', access: 'road' });
  const [cx, cy] = support.attach;
  expect(Math.abs(site[0] - cx) + Math.abs(site[1] - cy)).toBe(1);
  expect(playableAreaOf(x.state, cy * x.state.grid.width + cx)).toBeTruthy();
  expect(findRoadAccess(west, ui.opts, 'station', site)).toEqual(site);
});

it.each(['en', 'zh'] as const)('labels the access marker and queue delay in %s', lang => {
  const x = newSession(slice);
  for (const tool of ['road', 'station'] as const) {
    const html = renderFlyout({ slice, x, lang, ui: { ...ui, tool, accessStart: { x: 374, y: 379 } } });
    expect(html).toContain(`data-act="findRoadAccess">${ROAD_ACCESS.find[lang]}`);
    expect(html).toContain(`${ROAD_ACCESS[tool][lang]} · 374,379`);
    expect(html).toContain(ROAD_ACCESS.wait[lang]);
  }
});
