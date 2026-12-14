import { Vector3 } from 'three';
import { expect, it } from 'vitest';
import { pickPlan, planToWorld, SHENZHEN, type Pair } from '@sz/spatial';
import { CampaignCamera } from '../src/campaign-three.js';
import { LIVE_RADIUS } from '../src/live-city.js';
import { viewportToPlan } from '../src/map.js';

function screen(view: CampaignCamera, plan: Pair, w: number, h: number): Pair {
  const [x, z] = planToWorld(plan, SHENZHEN.cell_m);
  const ndc = new Vector3(x, 0, z).project(view.camera);
  return [(1 + ndc.x) * w / 2, (1 - ndc.y) * h / 2];
}

it('raycasts the same ground cells as Canvas across a drag, including either side of a boundary', () => {
  const view = new CampaignCamera([388, 375]);
  view.resize(1280, 800);
  const canvas = { scale: 100, ox: -38210, oy: -37150 };
  for (const plan of [[386.27, 374.8], [387.999, 375.2], [388.001, 375.2], [390.2, 376.75]] as const) {
    const logical = viewportToPlan([(plan[0] * canvas.scale + canvas.ox) / 2,
      (plan[1] * canvas.scale + canvas.oy) / 2], canvas, 2);
    const pointer = screen(view, plan, 1280, 800);
    expect(view.pick(pointer, SHENZHEN, view.focus)).toEqual(pickPlan(logical, SHENZHEN));
  }
});

it('anchors the wheel and pan, preserves scale through resize and jump, and clips picks to the window', () => {
  const view = new CampaignCamera([388, 375]);
  view.resize(1440, 960);
  const plan: Pair = [390.35, 376.26];
  const anchor = screen(view, plan, 1440, 960);
  view.zoom(1.85, SHENZHEN, anchor);
  expect(view.pick(anchor, SHENZHEN, view.focus)).toEqual(pickPlan(plan, SHENZHEN));
  view.pan(anchor, [720, 480], SHENZHEN);
  const relative = screen(view, [391.35, 376.26], 1440, 960);
  view.resize(1000, 700);
  expect(view.pick([500, 350], SHENZHEN, view.focus)).toEqual(pickPlan(plan, SHENZHEN));
  view.jump([0, 0]);
  const next = screen(view, [1.5, .5], 1000, 700);
  expect(next[0] - 500).toBeCloseTo(relative[0] - 720);
  expect(next[1] - 350).toBeCloseTo(relative[1] - 480);
  view.zoom(.01, SHENZHEN);
  view.resize(1800, 1200);
  const pick = (u: number) => view.pick(screen(view, [u, .5], 1800, 1200), SHENZHEN, view.focus);
  expect(pick(-.01)).toBeNull();
  expect(pick(LIVE_RADIUS + .99)?.x).toBe(LIVE_RADIUS);
  expect(pick(LIVE_RADIUS + 1.01)).toBeNull();
});
