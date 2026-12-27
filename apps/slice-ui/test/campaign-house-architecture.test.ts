import * as T from 'three';
import { expect, it } from 'vitest';
import { playableAreaOf } from '@sz/sim-core';
import { resolveHouseArchitecture } from '../src/campaign-architecture.js';
import { massesOf } from '../src/campaign-distance.js';
import { houseModel } from '../src/campaign-houses.js';
import { CampaignLod } from '../src/campaign-lod.js';
import { newSession } from '../src/controller.js';
import { dongmenStyle } from '../src/dongmen-style.js';
import { deriveLiveCity } from '../src/live-city.js';
import { loadSlice } from '../src/load.js';
import { sceneOf } from '../src/scene.js';

it('uses the resolved traced wall and roof on the board and beyond it', () => {
  const slice = loadSlice();
  const sc = sceneOf(newSession(slice, 1), slice, { layer: 'land_use', guide: false, selected: null, plan: null });
  const city = deriveLiveCity(sc, slice, [386, 375]);
  const areaOf = (cell: number) => playableAreaOf(sc.state, cell);
  const lod = new CampaignLod(new T.OrthographicCamera(-1e5, 1e5, 1e5, -1e5), 3);
  const market = city.houses.find(h => h.market && h.arcade)!;
  const side = city.houses.find(h => h.market && h.streetShop)!;
  const dwelling = city.houses.find(h => !h.market)!;
  for (const house of [market, side, { ...dwelling, flat: false }, { ...dwelling, flat: true }]) {
    const arch = resolveHouseArchitecture(house, areaOf(house.cell));
    if (house.market) {
      const style = dongmenStyle(house)!;
      expect(arch.trim).toBe(style.fascia);
      expect(arch.accent).toBe(style.cloth);
    }
    const near = houseModel([house], lod, new Map(), areaOf);
    const colour = (index: number) => {
      const c = new T.Color();
      (near.children[index] as T.InstancedMesh).getColorAt(0, c);
      return '#' + c.getHexString();
    };
    expect(colour(0)).toBe(arch.wall);
    expect(colour(house.flat ? near.children.length - 1 : 1)).toBe(arch.roof);
    const far = massesOf(sc, slice, { ...city, plots: [], houses: [house] }).get(house.cell)![0]!;
    expect(far.wall).toBe(arch.wall);
    expect(far.roof).toBe(arch.roof);
  }
  const first = resolveHouseArchitecture({ ...dwelling, palette: 0 }, undefined);
  const second = resolveHouseArchitecture({ ...dwelling, palette: 3 }, undefined);
  expect(first.variantId).toBe(second.variantId);
  expect(first.wall).not.toBe(second.wall);
});
