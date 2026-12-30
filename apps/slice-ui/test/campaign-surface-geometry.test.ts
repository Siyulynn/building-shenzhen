import { describe, expect, it } from 'vitest';
import * as T from 'three';
import { SurfaceRole } from '../src/campaign-surfaces.js';
import { cityModel } from '../src/campaign-model.js';
import { railScene } from '../src/campaign-rail.js';
import { lookAt, surface } from '../src/campaign-relief.js';
import { transport } from '../src/campaign-streets.js';
import { CampaignCamera } from '../src/campaign-three.js';
import { Trees } from '../src/campaign-trees.js';
import { newSession } from '../src/controller.js';
import { deriveLiveCity } from '../src/live-city.js';
import { loadSlice, readLater } from '../src/load.js';
import { Kit } from '../src/pilot/station-kit.js';
import { sessionFromSave } from '../src/saves.js';
import { sceneOf } from '../src/scene.js';

const slice = loadSlice();
const options = { layer: 'land_use', guide: false, selected: null, plan: null } as const;
const scene = sceneOf(newSession(slice, 1), slice, options);

function road(bridge: boolean, tagged: boolean) {
  const cell = 50 * scene.state.grid.width + 50;
  const roads = [cell, cell + 1];
  const state = { ...scene.state, roads, roadClass: { track: [], street: roads, avenue: [] } };
  const kit = new Kit(undefined, tagged), trees = new Trees({ band: 'near', includes: () => true });
  const bridges = new Set(bridge ? roads : []);
  transport({ ...scene, state, roads, bridges, building: [] }, slice, new Set([cell]), kit, trees, () => .8);
  const group = kit.finish(undefined, () => .25);
  group.updateMatrixWorld();
  return group;
}

describe('optional campaign geometry finishes', () => {
  it.each([false, true])('labels the carriageway and leaves paint neutral (bridge %s)', bridge => {
    const dry = road(bridge, false), tagged = road(bridge, true);
    expect(tagged.children).toHaveLength(dry.children.length);
    for (const [i, child] of tagged.children.entries()) {
      const a = child as T.InstancedMesh, b = dry.children[i] as T.InstancedMesh;
      expect(b.geometry.hasAttribute('aSurfaceRole')).toBe(false);
      const attr = a.geometry.getAttribute('aSurfaceRole');
      expect(attr).toBeInstanceOf(T.InstancedBufferAttribute);
      expect(attr.array).toBeInstanceOf(Uint8Array);
      expect(attr.normalized).toBe(false);
      expect(attr.count).toBe(a.count);
      expect(a.instanceMatrix.array).toEqual(b.instanceMatrix.array);
      expect(a.instanceColor!.array).toEqual(b.instanceColor!.array);
      expect(a.geometry.getAttribute('aGlow').array).toEqual(b.geometry.getAttribute('aGlow').array);
    }
    function top(offset: number) {
      const ray = new T.Raycaster(new T.Vector3(5035, 10, 5000 + offset), new T.Vector3(0, -1, 0));
      const hit = ray.intersectObject(tagged)[0]!;
      return (hit.object as T.InstancedMesh).geometry.getAttribute('aSurfaceRole').getX(hit.instanceId!);
    }
    expect(top(3)).toBe(SurfaceRole.Road);
    expect(top(0)).toBe(SurfaceRole.Unknown);
  });

  it('reaches explicit Luohu roof slabs through the real city model', async () => {
    const late = sessionFromSave(slice, await readLater('data/saves/shenzhen-1988-01-checkpoint.json')).session;
    const sc = sceneOf(late, slice, options);
    const city = deriveLiveCity(sc, slice, [387, 381]);
    const cam = new CampaignCamera([387, 381], surface, lookAt);
    cam.resize(1280, 720);
    const model = cityModel(sc, slice, city, cam.lod, railScene(sc, slice), true, 'none', undefined, true);
    let roof = false;
    model.traverse(obj => {
      if (!(obj instanceof T.InstancedMesh)) return;
      const attr = obj.geometry.getAttribute('aSurfaceRole');
      if (attr?.array.includes(SurfaceRole.Roof)) roof = true;
    });
    expect(roof).toBe(true);
  });
});
