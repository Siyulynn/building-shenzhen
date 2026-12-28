import * as T from 'three';
import { describe, expect, it } from 'vitest';
import { playableAreaOf } from '@sz/sim-core';
import { newSession } from '../src/controller.js';
import { daylightFor, daylightPreset, DEFAULT_DAYLIGHT, readStoredTime, storeTime } from '../src/campaign-daylight.js';
import type { Lamp } from '../src/campaign-lamps.js';
import { ALWAYS, evening, lampMap, Night, partGlow, powerGlow } from '../src/campaign-night.js';
import { createWallMaterial } from '../src/campaign-walls.js';
import { loadSlice } from '../src/load.js';
import { renderSettings } from '../src/menu.js';
import { powerView } from '../src/views.js';

const flat = () => 0, full = () => 1;
const lamp = (x: number, z: number): Lamp => ({ id: `${x}:${z}`, cell: 0, at: [x, z], over: [1, 0] });
/** Brightness of the ground at a place in the world. */
const at = (m: ReturnType<typeof lampMap>, x: number, z: number, size = 512) => {
  const [x0, z0, side] = m.box, i = Math.floor((x - x0) / side * size), j = Math.floor((z - z0) / side * size);
  return i < 0 || j < 0 || i >= size || j >= size ? 0 : m.data[4 * (j * size + i)]!;
};

describe('evening lamp light', () => {
  it('falls under the lamp head and fades to nothing', () => {
    const m = lampMap([lamp(1000, 1000), lamp(1400, 1200)], flat, full);
    expect(at(m, 1002.8, 1000)).toBeGreaterThan(240);
    expect(at(m, 1012, 1000)).toBeLessThan(at(m, 1006, 1000));
    expect(at(m, 1025, 1000)).toBe(0);
    expect(at(m, 1200, 1100)).toBe(0);
  });

  it('leaves the edge of the map dark, so it never smears past the lamps', () => {
    const size = 512, { data } = lampMap([lamp(1000, 1000), lamp(1400, 1200)], flat, full);
    for (let i = 0; i < size; i++) for (const k of [i, (size - 1) * size + i, i * size, i * size + size - 1]) expect(data[4 * k]).toBe(0);
  });

  it('stops at a building', () => {
    const wall = { centre: [1010, 1000] as const, yaw: 0, width: 3, depth: 30 };
    const m = lampMap([lamp(1000, 1000)], flat, full, [{ ...wall, centre: [...wall.centre] }]);
    expect(at(m, 1006, 1000)).toBeGreaterThan(0);
    expect(at(m, 1015, 1000)).toBe(0);
  });

  it('keeps the height of the ground, follows the supply and copes with no lamps', () => {
    const hill = lampMap([lamp(1000, 1000), lamp(1400, 1000)], x => (x > 1200 ? 30 : 10), x => (x > 1200 ? .5 : 1));
    expect([hill.low, hill.rise]).toEqual([10, 20]);
    expect(at(hill, 1402.8, 1000)).toBeLessThan(at(hill, 1002.8, 1000));
    expect(lampMap([], flat, full).data.some(Boolean)).toBe(false);
  });
});

describe('evening windows', () => {
  it('are as bright as the area is supplied, whatever the date', () => {
    const slice = loadSlice(), { state } = newSession(slice, 1), glow = powerGlow(state, slice);
    const area = powerView(state, slice).areas[0]!, { width, height } = state.grid;
    const cell = Array.from({ length: width * height }, (_, i) => i).find(c => playableAreaOf(state, c) === area.id)!;
    const [x, z] = [cell % state.grid.width * 100, Math.floor(cell / state.grid.width) * 100];
    expect(area.need).toBe(0);
    expect(glow(x, z)).toBeCloseTo(.25 + .75 * area.share);
    const dark = { ...state, areas: state.areas.map(a => ({ ...a, utilities: { ...a.utilities, powerCap: 0 } })) };
    expect(powerGlow(dark, slice)(x, z)).toBe(0);
    expect(glow(-500, -500)).toBeGreaterThan(0);
  });

  it('belong to glass only', () => {
    expect(partGlow('#273f43', .6)).toBe(.6);
    expect(partGlow('#e9e4d1', .6)).toBe(ALWAYS);
    expect(partGlow('#e9e4d1', 0)).toBe(0);
    expect(partGlow('#a8a699', 1)).toBe(0);
  });
});

describe('the Day and Evening switch', () => {
  const shader = () => ({ vertexShader: T.ShaderLib.standard.vertexShader, fragmentShader: T.ShaderLib.standard.fragmentShader, uniforms: {} });

  it('finds every place it writes to in the shaders it changes', () => {
    for (const lib of [T.ShaderLib.standard, T.ShaderLib.lambert]) for (const windows of [true, false]) {
      const s = { vertexShader: lib.vertexShader, fragmentShader: lib.fragmentShader };
      evening(s, windows);
      expect(s.vertexShader).toContain('vNightAt =');
      expect(s.fragmentShader).toContain('texture2D(szLamps');
      expect(s.fragmentShader.includes('szLit(')).toBe(windows);
    }
    const s = shader();
    createWallMaterial().onBeforeCompile(s as never, undefined as never);
    evening(s);
    expect(s.fragmentShader).toContain('szGlassNow = szGlassRole');
  });

  it('preserves Day shaders and binds the same lamp uniforms even if Day compiles second', () => {
    const night = new Night(), group = new T.Group(), wall = createWallMaterial(), plain = new T.MeshStandardMaterial();
    group.add(new T.Mesh(new T.BoxGeometry(), wall), new T.Mesh(new T.BoxGeometry(), plain));
    const before = [wall, plain].map(m => [m.onBeforeCompile, m.customProgramCacheKey(), m.version]);
    night.dress(group);
    expect([wall, plain].map(m => [m.onBeforeCompile, m.customProgramCacheKey(), m.version])).toEqual(before);
    night.on = true;
    night.dress(group);
    const keys = [wall, plain].map(m => m.customProgramCacheKey());
    expect(new Set([...keys, ...before.map(b => b[1])]).size).toBe(4);
    night.dress(group);
    expect([wall, plain].map(m => m.version)).toEqual([1, 1]);
    const compile = () => [wall, plain].map(m => {
      const s = shader();
      m.onBeforeCompile(s as never, undefined as never);
      return s;
    });
    const lit = compile();
    night.on = false;
    night.dress(group);
    expect([wall, plain].map(m => m.customProgramCacheKey())).toEqual(before.map(b => b[1]));
    compile().forEach((s, i) => {
      expect(s.fragmentShader).not.toContain('szLamps');
      for (const key of ['szLamps', 'szLampBox', 'szLampRise'] as const) {
        const binding = Reflect.get(s.uniforms, key);
        expect(binding).toBeDefined();
        expect(binding).toBe(Reflect.get(lit[i]!.uniforms, key));
      }
    });
    night.on = true;
    night.dress(group);
    expect([wall, plain].map(m => m.customProgramCacheKey())).toEqual(keys);
    night.dispose();
  });

  it('starts on Auto, is remembered, and survives blocked storage', () => {
    const kept = new Map<string, string>();
    const storage = () => ({ getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => { kept.set(k, v); } }) as unknown as Storage;
    expect(readStoredTime(storage)).toBe('auto');
    storeTime('evening', storage);
    expect(readStoredTime(storage)).toBe('evening');
    storeTime('overcast', storage);
    expect(readStoredTime(storage)).toBe('overcast');
    storeTime('rain', storage);
    expect(readStoredTime(storage)).toBe('rain');
    for (const unknown of ['golden-afternoon', 'storm', '']) {
      kept.set('sz.slice-ui.time-of-day', unknown);
      expect(readStoredTime(storage)).toBe('auto');
    }
    const blocked = () => { throw new Error('blocked'); };
    expect(readStoredTime(blocked)).toBe('auto');
    expect(() => storeTime('evening', blocked)).not.toThrow();
    expect(daylightFor('auto')).toBe(DEFAULT_DAYLIGHT);
    expect(daylightFor('day')).toBe(DEFAULT_DAYLIGHT);
    expect(daylightPreset(daylightFor('evening')).night).toBe(true);
    expect(daylightPreset(DEFAULT_DAYLIGHT).night).toBeUndefined();
    expect(daylightFor('overcast')).toBe('overcast');
    expect(daylightFor('rain')).toBe('rain');
  });

  it('is in Settings in both languages', () => {
    const prefs = { theme: 'auto', guidance: 'full', banner: true, time: 'evening' } as const;
    expect(renderSettings('en', prefs)).toMatch(/data-act="timeOfDay" data-mode="evening" class="sel" aria-pressed="true">Evening/);
    expect(renderSettings('zh', prefs)).toContain('傍晚');
    const modes = (lang: 'en' | 'zh') => [...renderSettings(lang, { ...prefs, time: 'overcast' })
      .matchAll(/data-act="timeOfDay" data-mode="(\w+)" class="(?:sel)?" aria-pressed="(\w+)">([^<]+)/g)].map(m => m.slice(1));
    expect(modes('en')).toEqual([
      ['auto', 'false', 'Auto'],
      ['day', 'false', 'Day'],
      ['overcast', 'true', 'Overcast'],
      ['rain', 'false', 'Rain'],
      ['evening', 'false', 'Evening'],
    ]);
    expect(modes('zh').map(m => m[2])).toEqual(['自动', '白天', '阴天', '雨天', '傍晚']);
  });
});
