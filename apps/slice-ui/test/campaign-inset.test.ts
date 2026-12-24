import { expect, it } from 'vitest';
import { pickPlan, planToWorld, SHENZHEN } from '@sz/spatial';
import { Vector3 } from 'three';
import { CampaignCamera } from '../src/campaign-three.js';
import { insetFrame } from '../src/campaign-inset.js';

it('keeps north up and returns the same cell after the basin inset follows a jump', () => {
  const frame = insetFrame([388, 375]);
  expect(frame.project([388, 374])[1]).toBeLessThan(frame.project([388, 375])[1]);
  for (const focus of [[388, 375], [474, 337], [0, 0]] as const) {
    const sheet = insetFrame(focus);
    const pixel = sheet.project([focus[0] + .5, focus[1] + .5]);
    expect(pixel[0]).toBeGreaterThan(0);
    expect(pixel[1]).toBeGreaterThan(0);
    expect(pixel[0]).toBeLessThan(236);
    expect(pixel[1]).toBeLessThan(153);
    expect(pickPlan(sheet.unproject(pixel), SHENZHEN)).toMatchObject({ x: focus[0], y: focus[1] });
  }
});

it('projects the 3D footprint back to the exact viewport corners after resize, zoom and jump', () => {
  const camera = new CampaignCamera([388, 375]);
  camera.resize(1280, 720);
  camera.zoom(.8, SHENZHEN);
  camera.jump([420, 391]);
  const corners = camera.footprint();
  expect(corners).toHaveLength(4);
  corners.forEach((plan, i) => {
    const [x, z] = planToWorld(plan, SHENZHEN.cell_m);
    const p = new Vector3(x, 0, z).project(camera.camera);
    expect(p.x).toBeCloseTo(i === 0 || i === 3 ? -1 : 1);
    expect(p.y).toBeCloseTo(i < 2 ? 1 : -1);
  });
});
