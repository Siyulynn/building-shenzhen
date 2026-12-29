import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Color } from 'three';
import { describe, expect, it } from 'vitest';
import { playableAreaOf } from '@sz/sim-core';
import {
  ARCHITECTURE_CATALOG,
  architectureErrors,
  architectureReservations,
  architectureInventory,
  familyOfPlot,
  resolveHouseArchitecture,
  mixedDoors, resolvePlotArchitecture,
} from '../src/campaign-architecture.js';
import { CampaignCamera } from '../src/campaign-three.js';
import { massesOf, previewBuildings } from '../src/campaign-distance.js';
import { choose, enqueue, newSession, submit, unanswered } from '../src/controller.js';
import { deriveLiveCity, type LivePlot } from '../src/live-city.js';
import { loadSlice } from '../src/load.js';
import { sessionFromSave } from '../src/saves.js';
import { sceneOf } from '../src/scene.js';

const slice = loadSlice();
const view = { layer: 'land_use', guide: false, selected: null, plan: null } as const;

function loadAllClaimIds(): Set<string> {
  const claimsDir = join(__dirname, '../../../data/evidence/claims');
  const ids = new Set<string>();
  for (const file of readdirSync(claimsDir)) {
    if (!file.endsWith('.yaml')) continue;
    const text = readFileSync(join(claimsDir, file), 'utf8');
    for (const match of text.matchAll(/^-\s+id:\s+["']?([^"'\s#]+)["']?/gm)) ids.add(match[1]!);
  }
  return ids;
}

const basePlot: LivePlot = {
  id: 'zone:1:100:lot:0',
  cell: 100,
  centre: [1000, 1000],
  width: 24,
  depth: 16,
  yaw: 0,
  height: 12,
  roof: 'terrace',
  palette: 0,
  stage: 'settled',
  builtUse: 'commercial',
  form: 'block',
};

describe('Part 5 architecture catalog validation', () => {
  it('validates all families, variants, profiles, bilingual names, weights and evidence claim IDs', () => {
    const knownClaims = loadAllClaimIds();
    expect(knownClaims.size).toBeGreaterThan(50);
    expect(architectureErrors(ARCHITECTURE_CATALOG, knownClaims)).toEqual([]);
  });

  it('rejects duplicate IDs, non-positive weights, missing bilingual names and ambiguous equal-priority overlaps', () => {
    const bad = {
      ...ARCHITECTURE_CATALOG,
      profiles: [
        ...ARCHITECTURE_CATALOG.profiles,
        {
          id: 'luohu-overlap',
          name: { zh: '', en: 'Overlap' },
          priority: 'area' as const,
          areaIds: [2],
          compatibleFamilies: ['commercial_podium' as const],
          variantWeights: { 'comm_podium.luohu_cream': 0 },
          claimIds: ['nonexistent.claim.id'],
          uncertainties: [],
          artisticChoices: [],
        },
      ],
    };
    const errs = architectureErrors(bad, loadAllClaimIds());
    expect(errs.some(e => e.includes('missing bilingual name'))).toBe(true);
    expect(errs.some(e => e.includes('ambiguous equal-priority overlap'))).toBe(true);
    expect(errs.some(e => e.includes('non-positive weight'))).toBe(true);
    expect(errs.some(e => e.includes('unknown claim'))).toBe(true);
  });
});

describe('Part 5 district recognition and architectural continuity', () => {
  it('distinguishes Luohu commercial from Shangbu industrial and Futian fallback on identical shells', () => {
    const luohuComm = resolvePlotArchitecture(basePlot, 2);
    const futianComm = resolvePlotArchitecture(basePlot, 10);
    const shangbuInd = resolvePlotArchitecture({ ...basePlot, builtUse: 'industrial' }, 7);
    const shangbuComm = resolvePlotArchitecture(basePlot, 7);

    expect(luohuComm.profileId).toBe('luohu-commercial');
    expect(luohuComm.parapetBreak).toBe(true);
    expect(luohuComm.podiumBandM).toBeGreaterThanOrEqual(3.5);
    expect(luohuComm.fallbackReason).toBeUndefined();

    expect(futianComm.profileId).toBe('generic-fallback');
    expect(futianComm.fallbackReason).toBe('no_local_profile_for_area');
    expect(futianComm.variantId).toBe('comm_podium.neutral');

    expect(shangbuInd.profileId).toBe('shangbu-industrial');
    expect(shangbuInd.bandMode).toBe('ribbon');
    expect(shangbuInd.bayM).toBeGreaterThan(luohuComm.bayM);
    expect(shangbuInd.podiumBandM).toBe(0);
    expect(shangbuInd.retrofitShopfront).toBe(false);

    // Two uses within the same area resolve to distinct families and profiles.
    expect(shangbuComm.familyId).not.toBe(shangbuInd.familyId);
    expect(shangbuComm.profileId).toBe('generic-fallback');
    expect(shangbuComm.fallbackReason).toBe('no_local_treatment_for_family');
  });

  it('applies Shangbu shallow commercial retrofit ONLY on real mixed industrial+commercial shells in Area 7', () => {
    const pureFactory = resolvePlotArchitecture({ ...basePlot, builtUse: 'industrial', form: 'block' }, 7);
    const mixedFactory = resolvePlotArchitecture({ ...basePlot, builtUse: 'industrial', form: 'block', mixedFrontage: 'commercial' }, 7, true);
    const outsideMixed = resolvePlotArchitecture({ ...basePlot, builtUse: 'industrial', form: 'block', mixedFrontage: 'commercial' }, 5, true);

    expect(pureFactory.profileId).toBe('shangbu-industrial');
    expect(pureFactory.retrofitShopfront).toBe(false);
    expect(pureFactory.podiumBandM).toBe(0);

    expect(mixedFactory.profileId).toBe('shangbu-industrial');
    expect(mixedFactory.retrofitShopfront).toBe(true);
    expect({ ...mixedFactory, retrofitShopfront: false, evidenceClaims: pureFactory.evidenceClaims }).toEqual(pureFactory);
    const a: LivePlot = { ...basePlot, id: 'a', builtUse: 'industrial', mixedFrontage: 'commercial' };
    const b = { ...a, id: 'b' };
    expect(resolvePlotArchitecture(a, 7).retrofitShopfront).toBe(false);
    expect([...mixedDoors(new Set([b, a]))]).toEqual([a]);
    expect([...mixedDoors(new Set([a, b]))]).toEqual([a]);
    expect([...mixedDoors(new Set([b]))]).toEqual([b]);

    expect(outsideMixed.profileId).toBe('generic-fallback');
    expect(outsideMixed.retrofitShopfront).toBe(false);
  });

  it('keeps planned courts (Yuanling), settlements (Yumin/Hubei) and construction stages distinct', () => {
    const court = resolvePlotArchitecture({ ...basePlot, builtUse: 'residential', court: true, form: undefined }, 7);
    const otherCourt = resolvePlotArchitecture({ ...basePlot, builtUse: 'residential', court: true, form: undefined }, 4);
    expect(court.profileId).toBe('shangbu-planned-courts');
    expect(court.stairBay).toBeGreaterThan(0);
    expect(court.parapetBreak).toBe(true);
    expect(otherCourt.profileId).toBe('generic-fallback');

    expect(resolvePlotArchitecture({ ...basePlot, builtUse: 'residential', court: false }, 7).profileId).toBe('generic-fallback');
    expect(resolvePlotArchitecture({ ...basePlot, id: 'site:cover-1', builtUse: undefined, form: 'rental' }, 1).profileId).toBe('generic-fallback');
    expect(resolvePlotArchitecture(basePlot, 0).fallbackReason).toBe('outside_playable_area');
    const yuminLow = resolvePlotArchitecture({ ...basePlot, id: 'site:site.yumin:0:0:0', builtUse: undefined, form: undefined }, 2);
    const hubeiRental = resolvePlotArchitecture({ ...basePlot, id: 'site:site.hubei:0:0:0', builtUse: undefined, form: 'rental' }, 1);
    expect(yuminLow.familyId).toBe('settlement_house');
    expect(yuminLow.profileId).toBe('yumin-low-houses');
    expect(hubeiRental.familyId).toBe('settlement_rental');
    expect(hubeiRental.profileId).toBe('hubei-rentals');

    const works = resolvePlotArchitecture({ ...basePlot, stage: 'frame' }, 2);
    expect(familyOfPlot({ ...basePlot, stage: 'frame' })).toBe('construction_works');
    expect(works.familyId).toBe('construction_works');
    expect(works.fallbackReason).toBe('construction_stage');
  });

  it('preserves resolved keys and finishes across plan-only change_use, reordered plots and distant massing', () => {
    const text = readFileSync(join(__dirname, '../../../data/saves/shenzhen-1984-01-checkpoint.json'), 'utf8');
    const { session: early } = sessionFromSave(slice, text);
    const factoryZone = early.state.zones.find(z => z.use === 'industrial' && !z.protected &&
      (early.state.floor ?? []).some(f => f.zone === z.id && (f.use === 'factory' || f.use === 'workshop') && f.m2 > 0))!;
    const builtCell = (early.state.floor ?? []).find(f => f.zone === factoryZone.id && (f.use === 'factory' || f.use === 'workshop') && f.m2 > 0)!.cell;
    const W = early.state.grid.width;
    const focus: [number, number] = [builtCell % W, Math.floor(builtCell / W)];

    const beforeScene = sceneOf(early, slice, view);
    const beforeCity = deriveLiveCity(beforeScene, slice, focus);
    const beforeMap = new Map(beforeCity.plots.filter(p => p.cell === builtCell).map(p => [
      p.id, resolvePlotArchitecture(p, playableAreaOf(beforeScene.state, p.cell)),
    ]));
    expect(beforeMap.size).toBeGreaterThan(0);

    // Plan-only change of use (before any new commercial floor is built) must not repaint
    // or retrofit the surviving factory shells.
    const planOnlyState = {
      ...early.state,
      zones: early.state.zones.map(z => z.id === factoryZone.id ? { ...z, use: 'commercial' as const } : z),
    };
    const planOnlyScene = sceneOf({ ...early, state: planOnlyState }, slice, view);
    const planOnlyCity = deriveLiveCity(planOnlyScene, slice, focus);
    for (const p of planOnlyCity.plots.filter(q => q.cell === builtCell)) {
      const prev = beforeMap.get(p.id);
      if (!prev) continue;
      const next = resolvePlotArchitecture(p, playableAreaOf(planOnlyScene.state, p.cell));
      expect(next.stableKey).toBe(prev.stableKey);
      expect(next.retrofitShopfront).toBe(false);
    }

    // After running a quarter under the commercial plan, real completed commercial floor
    // on an Area 7 industrial cell can trigger the Huaqiangbei mixed-frontage retrofit.
    let rezoned = enqueue(early, { type: 'change_use', zone: factoryZone.id, use: 'commercial' });
    for (const card of unanswered(rezoned)) rezoned = choose(rezoned, card.id, card.options[0]!);
    rezoned = submit(rezoned);
    const afterScene = sceneOf(rezoned, slice, view);
    const afterCity = deriveLiveCity(afterScene, slice, focus);
    const retrofitted = afterCity.plots.filter(q => q.cell === builtCell && q.mixedFrontage === 'commercial');
    for (const p of retrofitted) {
      const next = resolvePlotArchitecture(p, playableAreaOf(afterScene.state, p.cell), true);
      expect(next.retrofitShopfront).toBe(playableAreaOf(afterScene.state, p.cell) === 7);
    }

    // Reordering input plots changes nothing, and distant massing uses identical representative tones.
    const reversed = [...beforeCity.plots].reverse();
    for (const p of reversed) {
      const areaId = playableAreaOf(beforeScene.state, p.cell);
      expect(resolvePlotArchitecture(p, areaId)).toEqual(resolvePlotArchitecture(p, areaId));
    }
    const distant = massesOf(beforeScene, slice, beforeCity);
    const cellPlot = beforeCity.plots.find(p => p.cell === builtCell && p.stage !== 'yard' && p.stage !== 'frame')!;
    const expectedArch = resolvePlotArchitecture(cellPlot, playableAreaOf(beforeScene.state, builtCell));
    const cellMasses = distant.get(builtCell) ?? [];
    expect(cellMasses.some(m => m.wall === expectedArch.farWall && m.roof === expectedArch.farRoof)).toBe(true);
  });

  it('produces a complete architecture inventory across opening and checkpoints', () => {
    const opening = sceneOf(newSession(slice, 1), slice, view);
    const openCity = deriveLiveCity(opening, slice, [386, 375]);
    const openInv = architectureInventory(opening, slice, openCity);
    expect(openInv.totalShells).toBeGreaterThan(100);
    expect(openInv.byProfile['dongmen-market']).toBeGreaterThan(50);

    for (const [date, focus, expectedProfile] of [
      ['1984-01', [387, 381], 'luohu-commercial'],
      ['1987-10', [355, 378], 'shangbu-industrial'],
      ['1988-01', [387, 381], 'luohu-commercial'],
      ['1992-01', [386, 374], 'dongmen-market'],
    ] as const) {
      const text = readFileSync(join(__dirname, `../../../data/saves/shenzhen-${date}-checkpoint.json`), 'utf8');
      const sc = sceneOf(sessionFromSave(slice, text).session, slice, view);
      const city = deriveLiveCity(sc, slice, [...focus]);
      const inv = architectureInventory(sc, slice, city);
      expect(inv.totalShells).toBeGreaterThan(0);
      expect(inv.byProfile[expectedProfile]).toBeGreaterThan(0);
    }

    const house = openCity.houses.find(h => h.market && h.arcade)!;
    expect(resolveHouseArchitecture(house, playableAreaOf(opening.state, house.cell)).profileId).toBe('dongmen-market');
  });
});

describe('Yumin terrace finish', () => {
  const terrace: LivePlot = { ...basePlot, builtUse: undefined, form: undefined, id: 'site:site.yumin:0:0:0', height: 6 };
  it('uses the trim on settled two-storey terraces only, retaining other finishes and the original seed', () => {
    const muted = resolvePlotArchitecture(terrace, 2);
    const brown = resolvePlotArchitecture(terrace, 2, false, new Set([terrace.cell]));
    expect(muted).toEqual({ ...brown, roof: '#aba08b', farRoof: '#aba08b', stableKey: brown.stableKey + '|muted-terrace' });
    expect(brown.roof).toBe('#79685a');
    for (const change of [{ stage: 'extended' }, { stage: 'frame' }, { stage: 'yard' }, { roof: 'gable' },
      { roof: 'lean' }, { height: 3 }, { height: 9 }, { refit: 'facade' }] as const) {
      expect(resolvePlotArchitecture({ ...terrace, ...change }, 2).roof).not.toBe(muted.roof);
    }
    expect(resolvePlotArchitecture({ ...terrace, id: 'site:site.hubei:0:0:0' }, 1).roof).not.toBe(muted.roof);
    expect(resolvePlotArchitecture(terrace, 1).roof).not.toBe(muted.roof);
  });

  it('keeps the opening example and the 1984 group consistent through preview and horizon handoffs', () => {
    const focus = slice.startSites.find(site => site.id === 'site.yumin')!.landCell!;
    const camera = new CampaignCamera([350, 370]);
    camera.resize(1280, 720);
    const early = sessionFromSave(slice, readFileSync(join(__dirname, '../../../data/saves/shenzhen-1984-01-checkpoint.json'), 'utf8')).session;
    for (const [session, count] of [[newSession(slice, 1), 1], [early, 20]] as const) {
      const sc = sceneOf(session, slice, view);
      const city = deriveLiveCity(sc, slice, [...focus]);
      const reserved = architectureReservations(sc, city);
      const chosen = city.plots.filter(p => resolvePlotArchitecture(p, playableAreaOf(sc.state, p.cell), false, reserved)
        .stableKey.endsWith('|muted-terrace'));
      expect(chosen).toHaveLength(count);
      const plot = chosen[0]!, cell = plot.cell;
      const sample = { ...city, plots: [plot], cells: [cell], houses: [], landmarks: [] };
      for (const [scene, roof] of [[sc, '#aba08b'], [{ ...sc, planned: [cell] }, '#79685a']] as const) {
        expect(massesOf(scene, slice, sample).get(cell)![0]!.roof).toBe(roof);
        const preview = previewBuildings(scene, sample, camera.lod, () => 0).next();
        if (!preview.done) throw Error('unexpected yield');
        const top = preview.value.getAttribute('color');
        expect(new Color(top.getX(0), top.getY(0), top.getZ(0)).getHexString()).toBe(roof.slice(1));
        preview.value.dispose();
      }
      expect(architectureReservations({ ...sc, building: [{ cell, bridge: false }] }, sample)?.has(cell)).toBe(true);
      expect(architectureReservations({ ...sc, structures: [{ cell, kind: 'shop', built: true, hosted: true }] }, sample)?.has(cell)).toBe(true);
      expect(architectureReservations(sc, { ...sample, landmarks: [{ ...city.landmarks[0]!, cells: [cell] }] })?.has(cell)).toBe(true);
    }
  });
});
