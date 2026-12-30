import * as T from 'three';
import { expect, it } from 'vitest';
import { parseYM } from '@sz/sim-core';
import { CampaignLod } from '../src/campaign-lod.js';
import { railModel, railScene, RAIL_PREVIEW } from '../src/campaign-rail.js';
import { railwayContent } from '../src/railway.js';
import { newSession } from '../src/controller.js';
import { loadSlice } from '../src/load.js';
import { sceneOf } from '../src/scene.js';

const slice = loadSlice(), opening = newSession(slice, 1);

function preview(date: string, includes: CampaignLod['includes'] = () => false) {
  const session = { ...opening, state: { ...opening.state, date: parseYM(date) } };
  const scene = sceneOf(session, slice, { layer: 'land_use', guide: false, selected: null, plan: null });
  const lod = new CampaignLod(new T.OrthographicCamera(), 1.24);
  lod.includes = includes;
  const rail = railScene(scene, slice);
  const tracks = railModel(scene, rail, lod, 'old', undefined, true);
  const extra = tracks.getObjectByName(RAIL_PREVIEW)!;
  expect(extra.visible).toBe(false);
  expect(extra.children.length).toBeLessThanOrEqual(2);
  const beds: T.Matrix4[] = [], solids: T.Matrix4[] = [];
  for (const mesh of extra.children) {
    if (!(mesh instanceof T.InstancedMesh)) throw Error('Expected batched rail preview');
    expect(mesh.castShadow).toBe(false);
    const parts = mesh.geometry instanceof T.PlaneGeometry ? beds : solids;
    for (let i = 0; i < mesh.count; i++) {
      const m = new T.Matrix4();
      mesh.getMatrixAt(i, m);
      parts.push(m);
    }
  }
  return { beds, solids, rail };
}

it('splits the standby railway at the same cut as the detailed model, with each interval owned once', () => {
  const date = railwayContent.viaduct.opens;
  const whole = preview(date);
  const north = preview(date, p => p[1] >= 37900);
  const south = preview(date, p => p[1] < 37900);
  const key = (m: T.Matrix4) => m.elements.join(',');
  for (const kind of ['beds', 'solids'] as const) {
    expect(north[kind].length).toBeGreaterThan(0);
    expect(south[kind].length).toBeGreaterThan(0);
    expect([...north[kind], ...south[kind]].map(key).sort()).toEqual(whole[kind].map(key).sort());
  }
  expect(whole.beds.length * 2 + whole.solids.length * 12).toBeLessThan(5000);
});

it('replaces only an omitted river deck and leaves both trimmed approaches to the railway', () => {
  const { rail, beds } = preview('1979-01');
  const [x, z] = rail.bridge!;
  const inSpan = (m: T.Matrix4) => Math.abs(m.elements[14]! - z) < 50;
  // Two strips per segment, four segments between the two abutments.
  expect(beds.filter(inSpan)).toHaveLength(8);
  const kitInView = preview('1979-01', p => p[0] === x && p[1] === z);
  expect(kitInView.beds).toEqual(beds.filter(m => !inSpan(m)));
  for (const end of [-1, 1]) {
    const target = z + end * 50;
    const reaches = (parts: T.Matrix4[], side: number) => parts.some(m =>
      Math.abs(new T.Vector3(0, 0, side / 2).applyMatrix4(m).z - target) < .05);
    expect(reaches(beds.filter(inSpan), end)).toBe(true);
    expect(reaches(kitInView.beds, -end)).toBe(true);
  }
});

it('keeps the track at grade while the viaduct is built and elevates the bed only at opening', () => {
  const middle = (m: T.Matrix4) => m.elements[14]! > 37500 && m.elements[14]! < 38100;
  const before = preview('1979-01'), works = preview('1986-09'), open = preview(railwayContent.viaduct.opens);
  expect(before.solids.filter(middle)).toHaveLength(0);
  expect(works.solids.filter(middle).length).toBeGreaterThan(0);
  expect(works.beds.filter(middle)).toEqual(before.beds.filter(middle));
  const raised = open.beds.filter(middle), ground = before.beds.filter(middle);
  expect(raised.length).toBeGreaterThan(0);
  expect(raised).toHaveLength(ground.length);
  for (const [i, bed] of raised.entries()) {
    expect(bed.elements[13]! - ground[i]!.elements[13]!).toBeCloseTo(railwayContent.viaduct.deck_m, 2);
  }
});
