import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as T from 'three';
import { describe, expect, it } from 'vitest';
import { playableAreaOf } from '@sz/sim-core';
import { resolveHouseArchitecture, resolvePlotArchitecture } from '../src/campaign-architecture.js';
import { massesOf } from '../src/campaign-distance.js';
import { houseModel } from '../src/campaign-houses.js';
import { CampaignLod } from '../src/campaign-lod.js';
import { marketFronts } from '../src/campaign-market.js';
import { newSession } from '../src/controller.js';
import { dongmenStyle } from '../src/dongmen-style.js';
import { deriveLiveCity } from '../src/live-city.js';
import { loadSlice } from '../src/load.js';
import { marketRefit, marketVitality, villageRefit } from '../src/old-town.js';
import { sessionFromSave } from '../src/saves.js';
import { sceneOf } from '../src/scene.js';

const slice = loadSlice();
const view = { layer: 'land_use', guide: false, selected: null, plan: null } as const;
const focus: [number, number] = [386, 375];

const loadCheckpoint = (date: string) => {
  const text = readFileSync(join(__dirname, `../../../data/saves/shenzhen-${date}-checkpoint.json`), 'utf8');
  return sceneOf(sessionFromSave(slice, text).session, slice, view);
};

describe('Phase B1 dynamic Dongmen and autonomous village refurbishment', () => {
  it('leaves the 1979 opening and stagnant later-date runs completely untouched (zero calendar branching)', () => {
    const opening = sceneOf(newSession(slice, 1), slice, view);
    expect(marketVitality(opening.state)).toBe(0);
    const city = deriveLiveCity(opening, slice, focus);
    expect(city.houses.some(h => h.refit !== undefined)).toBe(false);
    expect(city.plots.some(p => p.refit !== undefined)).toBe(false);

    // Advancing the calendar date alone with zero completed commercial floor triggers zero Dongmen refits.
    const stagnantState = { ...opening.state, date: { year: 1991, month: 12 } };
    expect(marketVitality(stagnantState)).toBe(0);
    const stagnantCity = deriveLiveCity({ ...opening, state: stagnantState }, slice, focus);
    expect(stagnantCity.houses.filter(h => h.market).some(h => h.refit !== undefined)).toBe(false);
  });

  it('counts completed shop floor by cell in Area 1 and ignores even a large boom elsewhere', () => {
    const { state } = loadCheckpoint('1992-01');
    const shops = state.floor!.filter(r => !r.building && r.use === 'shop' && r.m2 > 0);
    const local = shops.filter(r => playableAreaOf(state, r.cell) === 1);
    const other = shops.find(r => playableAreaOf(state, r.cell) !== 1)!;
    const remote = { ...other, m2: 2_000_000 };
    expect(marketVitality({ ...state, floor: [remote] })).toBe(0);
    expect(marketVitality({ ...state, floor: local })).toBe(marketVitality(state));
    const shop = { ...local[0]!, m2: 237_500 };
    expect(marketVitality({ ...state, floor: [shop, remote, { ...shop, building: true }] })).toBe(0.5);
    expect(marketVitality({ ...state, floor: [{ ...remote, cell: shop.cell }] })).toBe(1);
  });

  it('progresses monotonically by frontage priority (arcade > streetShop > interior) across 1984-1992 checkpoints', () => {
    const opening = sceneOf(newSession(slice, 1), slice, view);
    const checkpoints = ['1984-01', '1987-10', '1988-01', '1992-01'].map(d => ({ date: d, sc: loadCheckpoint(d) }));

    let prevVitality = marketVitality(opening.state);
    for (const { sc } of checkpoints) {
      const v = marketVitality(sc.state);
      expect(v).toBeGreaterThanOrEqual(prevVitality);
      prevVitality = v;
    }
    // Most of the change belongs after 1987, close to the 1990 host building.
    const vitality = checkpoints.map(c => marketVitality(c.sc.state));
    // The 1984 shops are all outside Area 1.
    expect(vitality[0]).toBe(0);
    expect(vitality[1]!).toBeGreaterThan(0.25);
    expect(vitality[1]!).toBeLessThan(vitality[3]! / 2);
    expect(vitality[3]!).toBeGreaterThan(0.85);

    // Offices alone never change a shopping street.
    const { state } = checkpoints[3]!.sc;
    expect(marketVitality({ ...state, floor: state.floor!.filter(r => r.use !== 'shop') })).toBe(0);

    // Check 1992 Dongmen around Guanghua Building.
    const late = checkpoints[3]!.sc;
    const city = deriveLiveCity(late, slice, focus);
    const market = city.houses.filter(h => h.market);
    const main = market.filter(h => h.arcade);
    const side = market.filter(h => h.streetShop);
    const interior = market.filter(h => !h.arcade && !h.streetShop);

    const share = (xs: typeof market, pred: (h: (typeof market)[number]) => boolean) =>
      xs.filter(pred).length / Math.max(1, xs.length);

    expect(share(main, h => h.refit !== undefined)).toBeGreaterThan(share(side, h => h.refit !== undefined));
    expect(share(side, h => h.refit !== undefined)).toBeGreaterThan(share(interior, h => h.refit !== undefined));
    expect(share(main, h => h.refit === 'parapet')).toBeGreaterThan(share(side, h => h.refit === 'parapet'));
    expect(share(side, h => h.refit === 'parapet')).toBeGreaterThan(0.05);
    expect(interior.some(h => h.refit === 'parapet')).toBe(false);

    // Every individual house refit is monotonic as vitality rises from 0 to 1.
    const rank = (r: ReturnType<typeof marketRefit>) => (r === 'parapet' ? 2 : r === 'facade' ? 1 : 0);
    for (const h of market.slice(0, 120)) {
      let last = 0;
      for (let v = 0; v <= 1.001; v += 0.05) {
        const cur = rank(marketRefit(h, Math.min(1, v)));
        expect(cur).toBeGreaterThanOrEqual(last);
        last = cur;
      }
    }
  });

  it('preserves footprints, storeys, dongmenStyle, awning clearances, object identity and plan-only stability', () => {
    const late = loadCheckpoint('1992-01');
    const withRefit = deriveLiveCity(late, slice, focus, undefined, true);
    const withoutRefit = deriveLiveCity(late, slice, focus, undefined, false);
    const moved = deriveLiveCity(late, slice, [387, 376], undefined, true);

    const frontsWith = marketFronts(late, slice, withRefit);
    const frontsWithout = marketFronts(late, slice, withoutRefit);
    const frontsMoved = marketFronts(late, slice, moved);

    const baseById = new Map(withoutRefit.houses.map(h => [h.id, h]));
    const depthWithoutById = new Map([...frontsWithout.shops.entries()].map(([h, d]) => [h.id, d]));

    expect(frontsWith.shops.size).toBe(frontsWithout.shops.size);
    for (const h of withRefit.houses.filter(q => q.market)) {
      const base = baseById.get(h.id)!;
      expect([h.centre, h.yaw, h.width, h.depth, h.floors, h.flat]).toEqual([
        base.centre, base.yaw, base.width, base.depth, base.floors, base.flat,
      ]);
      expect(dongmenStyle(h)).toEqual(dongmenStyle(base));
      if (frontsWith.shops.has(h)) {
        expect(frontsWith.shops.get(h)).toBe(depthWithoutById.get(h.id));
        // Object identity preserved across board refills on the same GameState.
        if (moved.houses.some(m => m.id === h.id)) {
          expect(frontsMoved.shops.get(h)).toBe(frontsWith.shops.get(h));
        }
      }
    }

    // Plan-only change_use must not change marketVitality or any Dongmen house refit.
    const planOnlyState = {
      ...late.state,
      zones: late.state.zones.map(z => z.use === 'industrial' ? { ...z, use: 'commercial' as const } : z),
    };
    expect(marketVitality(planOnlyState)).toBe(marketVitality(late.state));
    const planCity = deriveLiveCity({ ...late, state: planOnlyState }, slice, focus);
    const planById = new Map(planCity.houses.filter(q => q.market).map(q => [q.id, q.refit]));
    for (const h of withRefit.houses.filter(q => q.market)) {
      expect(planById.get(h.id)).toBe(h.refit);
    }
  });

  it('refurbishes autonomous villages smoothly before flat-roof rebuilding without adding draw calls', () => {
    const opening = sceneOf(newSession(slice, 1), slice, view);
    const atRatio = (r: number) =>
      deriveLiveCity({ ...opening, villages: new Map([...opening.villages.keys()].map(k => [k, r])) }, slice, [388, 376]);

    // Pure function monotonicity: undefined -> 'facade' -> undefined (once lifted)
    for (const turn of [0.1, 0.4, 0.7, 0.95]) {
      expect(villageRefit(1.65, turn)).toBeUndefined();
      const liftAt = 1.65 + (5 - 1.65) * turn;
      const mid = 1.65 + (5 - 1.65) * turn * 0.75;
      expect(villageRefit(mid, turn)).toBe('facade');
      expect(villageRefit(liftAt + 0.05, turn)).toBeUndefined();
    }

    const r3 = atRatio(3.0);
    const tracedVillage = r3.houses.filter(h => !h.market);
    const genericVillage = r3.plots.filter(p => p.id.startsWith('site:'));
    expect(tracedVillage.some(h => h.refit === 'facade' && !h.flat)).toBe(true);
    expect(tracedVillage.some(h => h.flat)).toBe(true);
    expect(genericVillage.some(p => p.refit === 'facade' && !p.form)).toBe(true);
    expect(genericVillage.some(p => p.roof === 'terrace')).toBe(true);

    // Refurbished generic settlement plot resolves to distinct wall tone and stableKey.
    const refitPlot = genericVillage.find(p => p.refit === 'facade')!;
    const areaId = playableAreaOf(opening.state, refitPlot.cell);
    const aRefit = resolvePlotArchitecture(refitPlot, areaId);
    const aPlain = resolvePlotArchitecture({ ...refitPlot, refit: undefined }, areaId);
    expect(aRefit.wall).not.toBe(aPlain.wall);
    expect(aRefit.stableKey).toContain('|facade');

    // Rendering check: parapet market, facade market, facade village and rebuilt flat village
    // stay inside the existing 5 instanced batches and preserve index-0 roof colour + far tones.
    const late = loadCheckpoint('1992-01');
    const lateCity = deriveLiveCity(late, slice, focus);
    const areaOf = (cell: number) => playableAreaOf(late.state, cell);
    const lod = new CampaignLod(new T.OrthographicCamera(-1e5, 1e5, 1e5, -1e5), 3);

    const samples = [
      lateCity.houses.find(h => h.market && h.refit === 'parapet')!,
      lateCity.houses.find(h => h.market && h.refit === 'facade')!,
      lateCity.houses.find(h => !h.market && h.refit === 'facade')!,
      lateCity.houses.find(h => !h.market && h.flat)!,
    ];
    for (const h of samples) {
      expect(h).toBeDefined();
      const arch = resolveHouseArchitecture(h, areaOf(h.cell));
      const meshGroup = houseModel([h], lod, new Map(), areaOf);
      expect(meshGroup.children.length).toBeLessThanOrEqual(5);
      const colour = (idx: number) => {
        const c = new T.Color();
        (meshGroup.children[idx] as T.InstancedMesh).getColorAt(0, c);
        return '#' + c.getHexString();
      };
      expect(colour(0)).toBe(arch.wall);
      expect(colour(h.flat ? meshGroup.children.length - 1 : 1)).toBe(arch.roof);
      const far = massesOf(late, slice, { ...lateCity, plots: [], houses: [h] }).get(h.cell)![0]!;
      expect(far.wall).toBe(arch.farWall);
      expect(far.roof).toBe(arch.farRoof);
    }
  });
});
