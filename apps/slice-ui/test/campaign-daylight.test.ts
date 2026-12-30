import { describe, expect, it } from 'vitest';
import {
  DAYLIGHT_PRESETS,
  DAYLIGHT_PRESET_IDS,
  DEFAULT_DAYLIGHT,
  daylightPreset,
  fogPlanes,
  initialFogPlanes,
  isDaylightPresetId,
} from '../src/campaign-daylight.js';
import { eye as towards, lookAt, surface } from '../src/campaign-relief.js';
import { CampaignCamera } from '../src/campaign-three.js';
import { loadSlice } from '../src/load.js';
import { newSession } from '../src/controller.js';

const DISTANCE = Math.hypot(towards[0], towards[1], towards[2]);
const SLOPE_RATIO = Math.hypot(towards[0], towards[2]) / towards[1];
const spanFor = (top: number) => top * SLOPE_RATIO;

describe('Part 7A · campaign-daylight module', () => {
  it('reproduces the exact shared 75fbb66 reference lighting and fog coefficients', () => {
    const ref = daylightPreset('reference');
    expect(ref).toEqual({
      id: 'reference',
      background: '#c0cfca',
      fog: '#c7d9de',
      sky: '#d2e5ff',
      ground: '#c4ab8c',
      hemiIntensity: 1.15,
      sun: '#ffe3b6',
      sunIntensity: 3.9,
      fogNearScale: 0.27,
      fogFarScale: 5.7,
    });
    expect(isDaylightPresetId(DEFAULT_DAYLIGHT)).toBe(true);
    for (const id of DAYLIGHT_PRESET_IDS) {
      const p = DAYLIGHT_PRESETS[id];
      expect(p.id).toBe(id);
      expect(p.hemiIntensity).toBeGreaterThan(0);
      expect(p.sunIntensity).toBeGreaterThan(0);
      expect(p.fogNearScale + p.fogFarScale).toBeGreaterThan(0);
    }
  });

  it('computes exact ordered reference fog planes at minimum, normal, and close zoom and stays identical on return', () => {
    const slice = loadSlice();
    const grid = newSession(slice, 1).state.grid;
    const ref = daylightPreset('reference');
    const cam = new CampaignCamera([386, 378], surface, lookAt);
    cam.resize(1280, 720);

    const measureAt = (scale: number) => {
      cam.zoom(scale / cam.lod.scale, grid);
      cam.jump([386, 378]);
      const span = spanFor(cam.camera.top);
      return fogPlanes(DISTANCE, span, ref);
    };

    const atMin = measureAt(0.48);
    const atNormal = measureAt(1.24);
    const atClose = measureAt(5.0);

    expect(atMin.near).toBeCloseTo(DISTANCE - 0.27 * spanFor(720 / (2 * 0.48)), 6);
    expect(atMin.far).toBeCloseTo(DISTANCE + 5.7 * spanFor(720 / (2 * 0.48)), 6);
    expect(atNormal.near).toBeCloseTo(DISTANCE - 0.27 * spanFor(720 / (2 * 1.24)), 6);
    expect(atNormal.far).toBeCloseTo(DISTANCE + 5.7 * spanFor(720 / (2 * 1.24)), 6);
    expect(atClose.near).toBeCloseTo(DISTANCE - 0.27 * spanFor(720 / (2 * 5.0)), 6);
    expect(atClose.far).toBeCloseTo(DISTANCE + 5.7 * spanFor(720 / (2 * 5.0)), 6);

    // Every zoom produces finite strictly ordered planes, wider span at wider zoom.
    for (const p of [atMin, atNormal, atClose]) {
      expect(Number.isFinite(p.near)).toBe(true);
      expect(Number.isFinite(p.far)).toBe(true);
      expect(p.near).toBeLessThan(p.far);
    }
    expect(atMin.far - atMin.near).toBeGreaterThan(atNormal.far - atNormal.near);
    expect(atNormal.far - atNormal.near).toBeGreaterThan(atClose.far - atClose.near);

    // Continuity across both LOD thresholds (1.5 and 2.75 px/m) and exact return to normal zoom.
    const below15 = measureAt(1.49);
    const above15 = measureAt(1.51);
    expect(Math.abs(above15.far - below15.far)).toBeLessThan(60);
    const below275 = measureAt(2.74);
    const above275 = measureAt(2.76);
    expect(Math.abs(above275.far - below275.far)).toBeLessThan(20);
    const returned = measureAt(1.24);
    expect(returned.near).toBeCloseTo(atNormal.near, 6);
    expect(returned.far).toBeCloseTo(atNormal.far, 6);
  });

  it('guards against non-positive or non-finite spans and preserves the last valid calculation', () => {
    const ref = daylightPreset('reference');
    const valid = fogPlanes(DISTANCE, 500, ref);
    for (const badSpan of [0, -10, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
      expect(fogPlanes(DISTANCE, badSpan, ref, valid)).toEqual(valid);
      const fallback = fogPlanes(DISTANCE, badSpan, ref);
      expect(fallback).toEqual(initialFogPlanes(DISTANCE, ref));
      expect(fallback.near).toBeLessThan(fallback.far);
    }
    expect(fogPlanes(Number.NaN, 500, ref, valid)).toEqual(valid);
    expect(fogPlanes(-1, 500, ref, valid)).toEqual(valid);
  });
});
