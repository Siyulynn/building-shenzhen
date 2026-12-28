import * as T from 'three';
import { describe, expect, it } from 'vitest';
import { autoDaylight, daylightFor, daylightPreset, DAYLIGHT_PRESET_IDS, DEFAULT_DAYLIGHT, hasActiveTyphoon, TYPHOON_EVENT_ID } from '../src/campaign-daylight.js';
import { Night } from '../src/campaign-night.js';
import { airBox, Rain, scatter, STREAKS } from '../src/campaign-rain.js';
import { eye } from '../src/campaign-relief.js';
import { createSurfaceGrid, paintSurfaceSeam, SURFACE_ROLES, surfaceRoleStrip, SurfaceRole, surfaceWriter } from '../src/campaign-surfaces.js';
import { CampaignCamera } from '../src/campaign-three.js';
import { Weather, WET, wet } from '../src/campaign-weather.js';
import { Kit } from '../src/pilot/station-kit.js';

const day = daylightPreset(), rain = daylightPreset('rain'), overcast = daylightPreset('overcast'), evening = daylightPreset('evening');
const ground = () => new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshStandardMaterial({ map: new T.Texture() }));
const shader = () => ({ vertexShader: T.ShaderLib.standard.vertexShader, fragmentShader: T.ShaderLib.standard.fragmentShader, uniforms: {} as Record<string, { value: any }> });
const compile = (m: T.Material) => { const s = shader(); m.onBeforeCompile(s as never, undefined as never); return s; };
const material = (o: T.Object3D) => (o as T.Mesh).material as T.MeshStandardMaterial;
function kit(tagged = true) {
  const k = new Kit(undefined, tagged);
  k.box('#aaaaaa', 0, 0, 0, 4, 4, 4, 0, SurfaceRole.Roof);
  k.stripe('#444444', [0, 0], [20, 0], 1, 8, 0, .07, SurfaceRole.Road);
  return k.finish();
}
/** A view with a board, scenery and buildings. */
function view(light = day) {
  const weather = new Weather(), scenery = ground(), board = ground(), model = kit();
  weather.daylight(light);
  weather.horizon(scenery);
  const grid = createSurfaceGrid(-50, -50, 800, 800);
  paintSurfaceSeam(surfaceWriter(grid));
  weather.board(grid, board);
  weather.tile(grid, 0, 0);
  weather.model(model);
  return { weather, scenery, board, model, grid, all: [scenery, board, model.children[0]!] };
}

describe('weather presets', () => {
  it('only make Rain wet, and keep both skies dry-shaped by day', () => {
    for (const id of DAYLIGHT_PRESET_IDS) {
      const p = daylightPreset(id);
      expect([p.wetness ?? 0, p.streaks ?? 0]).toEqual(id === 'rain' ? [1, 1] : [0, 0]);
    }
    for (const p of [overcast, rain]) {
      expect(p.night).toBeUndefined();
      expect(p.background).toBe(p.fog);
      expect(p.sunIntensity).toBeLessThan(day.sunIntensity / 2);
    }
  });
});

describe('wet looks', () => {
  it('leave unknown surfaces and water alone, and rank the rest', () => {
    for (const id of [SurfaceRole.Unknown, SurfaceRole.Water]) expect(WET[id]).toEqual({ dim: 1, sheen: 0, broken: 0, rough: 1 });
    for (const id of [SurfaceRole.Earth, SurfaceRole.Vegetation]) {
      expect(WET[id].sheen).toBe(0);
      expect(WET[id].dim).toBeLessThan(1);
    }
    expect(WET[SurfaceRole.Road].sheen).toBeGreaterThan(WET[SurfaceRole.Paving].sheen);
    expect(WET[SurfaceRole.Paving].sheen).toBeGreaterThan(WET[SurfaceRole.Roof].sheen);
    for (const id of SURFACE_ROLES) {
      const w = WET[id];
      // The patches can double the average sheen, and the surface must still show through.
      expect(w.sheen * 2).toBeLessThan(.5);
      expect(w.dim).toBeGreaterThan(.5);
    }
  });

  it('find every place they write to, and stop loudly if Three moves one', () => {
    for (const grid of [true, false]) {
      const s = shader();
      wet(s, grid);
      expect(s.fragmentShader).toContain(`vec4 SZ_WET[${SURFACE_ROLES.length}]`);
      expect(s.fragmentShader.includes('#define SZ_WET_GRID')).toBe(grid);
      expect(s.vertexShader).toContain('attribute float aSurfaceRole');
      // The light terms are changed after the lights are added up, and what glows by itself is not touched.
      expect(s.fragmentShader.indexOf('indirectSpecular += szWetSky')).toBeGreaterThan(s.fragmentShader.indexOf('#include <lights_fragment_end>'));
      expect(s.fragmentShader.match(/totalEmissiveRadiance/g)).toEqual(T.ShaderLib.standard.fragmentShader.match(/totalEmissiveRadiance/g));
    }
    expect(() => wet({ vertexShader: 'void main() {}', fragmentShader: '' }, true)).toThrow('No place');
  });
});

describe('the wet view', () => {
  it('leaves a dry view exactly as it was and uploads nothing', () => {
    const plain = [ground(), kit(false).children[0]!].map(o => material(o).customProgramCacheKey());
    for (const light of [day, overcast, evening]) {
      const { weather, all } = view(light);
      for (const o of all) expect(material(o).version).toBe(0);
      expect([material(all[0]!).customProgramCacheKey(), material(all[2]!).customProgramCacheKey()]).toEqual(plain);
      expect(weather.uploads).toEqual({ board: 0, horizon: 0 });
    }
  });

  it('prepares an open city once for the first rain, and reuses it', () => {
    const { weather, all, grid } = view();
    weather.daylight(rain);
    const sent = () => all.slice(0, 2).map(o => { const t = compile(material(o)).uniforms.szRoles!.value as T.DataTexture; return [t.image.data!.length, t.version]; });
    const before = sent();
    expect(before.map(b => b[0])).toEqual([2200 * 2200, grid.data.length]);
    const keys = all.map(o => material(o).customProgramCacheKey());
    for (const light of [day, rain, overcast, rain]) weather.daylight(light);
    expect(sent()).toEqual(before);
    expect(all.map(o => material(o).customProgramCacheKey())).toEqual(keys);
    expect(all.every(o => compile(material(o)).fragmentShader.includes('szWetNow'))).toBe(true);
  });

  it.each([['before', day], ['after', evening]] as const)('keeps its place beside the Evening shader, first worn %s it', (_, start) => {
    const { weather, all } = view(start), night = new Night(), group = new T.Group().add(...all);
    const go = (p: typeof day) => { weather.daylight(p); night.on = !!p.night; night.dress(group); };
    go(start);
    const seen = new Map<string, string[]>();
    for (const [name, p] of [['day', day], ['rain', rain], ['evening', evening], ['rain', rain], ['day', day], ['evening', evening], ['overcast', overcast]] as const) {
      go(p);
      const keys = all.map(o => material(o).customProgramCacheKey());
      expect(keys).toEqual(seen.get(name) ?? keys);
      seen.set(name, keys);
      for (const o of all) {
        const s = compile(material(o));
        expect(s.fragmentShader.includes('szWetNow')).toBe(name === 'rain');
        expect(s.fragmentShader.includes('szLamps')).toBe(name === 'evening');
      }
    }
    expect(seen.get('overcast')).toEqual(seen.get('day'));
    // Whichever version was compiled last, the live values are there.
    for (const o of all) for (const key of ['szWetness', 'szWetSky', 'szLamps']) expect(compile(material(o)).uniforms[key]).toBeDefined();
    night.dispose();
  });

  it('gives untagged parts nothing', () => {
    const weather = new Weather(), model = kit(false);
    weather.model(model);
    weather.daylight(rain);
    expect(material(model.children[0]!).version).toBe(0);
  });

  it('defers the horizon sheet and keeps the same dry model on first rain', () => {
    const weather = new Weather(), land = ground(), model = kit(), mesh = model.children[0]!;
    const original = material(mesh);
    weather.horizon(land);
    weather.model(model);
    weather.daylight(rain);
    expect(compile(material(land)).uniforms.szRoles!.value).toBeNull();
    expect(material(mesh)).toBe(original);
    expect(original.customProgramCacheKey()).toContain('wet-parts');
    weather.tile(createSurfaceGrid(-50, -50, 800, 800), 0, 0);
    const sheet = compile(material(land)).uniforms.szRoles!.value;
    expect(sheet).toBeInstanceOf(T.DataTexture);
    weather.daylight(day);
    weather.daylight(rain);
    expect(compile(material(land)).uniforms.szRoles!.value).toBe(sheet);
    weather.dispose();
  });

  it('reads the board upside down and the horizon the right way up', () => {
    const { weather, board, scenery, grid } = view(rain);
    const look = (o: T.Object3D, u: number, v: number) => {
      const { szRoles, szRoleUv, szRoleSize } = compile(material(o)).uniforms, t = szRoleUv!.value as T.Vector4, size = szRoleSize!.value as T.Vector2;
      const { data, width } = (szRoles!.value as T.DataTexture).image;
      return data![Math.floor((v * t.y + t.w) * size.y) * width + Math.floor((u * t.x + t.z) * size.x)];
    };
    // The published seam fixture, in world metres. The board plane's v runs north, the sheet's runs south.
    for (const [x, z, role] of [[728, 48, 0], [732, 40, SurfaceRole.Earth], [748, 48, SurfaceRole.Paving], [748, 32, SurfaceRole.Earth]] as const) {
      expect(look(board, (x + 50) / 800, 1 - (z + 50) / 800)).toBe(role);
      expect(look(scenery, (x + 50) / 8800, (z + 50) / 8800)).toBe(role);
    }
    expect(grid.data.includes(SurfaceRole.Paving)).toBe(true);
    const t = compile(material(board)).uniforms.szRoles!.value as T.DataTexture;
    expect([t.format, t.magFilter, t.minFilter, t.generateMipmaps, t.colorSpace]).toEqual([T.RedFormat, T.NearestFilter, T.NearestFilter, false, T.NoColorSpace]);
    weather.dispose();
  });

  it('replaces a used slot whole, and forgets everything when the city changes', () => {
    const { weather, scenery } = view(rain);
    const sheet = () => (compile(material(scenery)).uniforms.szRoles!.value as T.DataTexture).image.data as Uint8Array;
    expect(sheet().some(Boolean)).toBe(true);
    weather.tile(createSurfaceGrid(8750, -50, 800, 800), 0, 0);
    expect(sheet().some(Boolean)).toBe(false);
    const full = createSurfaceGrid(-50, -50, 800, 800);
    full.data.fill(SurfaceRole.Road);
    weather.daylight(day);
    weather.tile(full, 10, 10);
    expect(sheet().some(Boolean)).toBe(false);
    weather.daylight(rain);
    expect(sheet().at(-1)).toBe(SurfaceRole.Road);
    expect(sheet().reduce((n, v) => n + Number(v > 0), 0)).toBe(200 * 200);
    weather.daylight(day);
    weather.tile(full, 3, 3);
    weather.resetHorizon();
    weather.daylight(rain);
    expect(sheet().some(Boolean)).toBe(false);
  });

  it('keeps one board texture, replaced only when the board changes size', () => {
    const weather = new Weather();
    weather.daylight(rain);
    const land = (w: number) => {
      const mesh = ground();
      weather.board(createSurfaceGrid(0, 0, w, 100), mesh);
      return compile(material(mesh)).uniforms.szRoles!.value as T.DataTexture;
    };
    const a = land(100), b = land(100);
    let gone = 0;
    a.addEventListener('dispose', () => { gone++; });
    expect(b).toBe(a);
    const c = land(200);
    expect([c === a, gone]).toEqual([false, 1]);
    c.addEventListener('dispose', () => { gone++; });
    weather.dispose();
    expect(gone).toBe(2);
  });

  it('accepts a strip of every role and refuses a tile of the wrong size', () => {
    const weather = new Weather(), mesh = ground();
    weather.daylight(rain);
    weather.board(surfaceRoleStrip(), mesh);
    expect([...(compile(material(mesh)).uniforms.szRoles!.value as T.DataTexture).image.data as Uint8Array]).toEqual([...SURFACE_ROLES]);
    expect(() => weather.tile(surfaceRoleStrip(), 0, 0)).toThrow(RangeError);
  });
});

describe('falling rain', () => {
  it('is one small batch that repeats exactly and spreads evenly', () => {
    const a = scatter(STREAKS);
    expect(a).toEqual(scatter(STREAKS));
    expect(a.every(v => v >= 0 && v < 1)).toBe(true);
    for (let k = 0; k < 3; k++) for (let part = 0; part < 4; part++) {
      let n = 0;
      for (let i = 0; i < STREAKS; i++) if (Math.floor(a[i * 6 + k]! * 4) === part) n++;
      expect(n / STREAKS).toBeCloseTo(.25, 1);
    }
  });

  it('fills the whole picture at every zoom', () => {
    for (const scale of [.48, 1.24, 5]) for (const [w, h] of [[1280, 720], [400, 900]] as const) {
      const view = new CampaignCamera([386, 378]);
      view.resize(w, h);
      view.zoom(scale / 1.24, { width: 1000, height: 1000 } as never);
      const { camera } = view, box = airBox(camera.right, camera.top, scale), run = Math.hypot(eye[0], eye[2]);
      const focus = camera.position.clone().sub(new T.Vector3(...eye)), at = new T.Vector3();
      const on = (across: number, away: number, up: number) => at.set(
        focus.x + (across * eye[2] - away * eye[0]) / run, focus.y + up, focus.z - (across * eye[0] + away * eye[2]) / run).project(camera);
      // At every height, the box's own edges lie outside the picture.
      for (const up of [0, box.rise]) {
        expect(Math.abs(on(box.across / 2, 0, up).x)).toBeGreaterThan(1);
        expect(on(0, box.away / 2, up).y).toBeGreaterThan(1);
        expect(on(0, -box.away / 2, up).y).toBeLessThan(-1);
      }
    }
  });

  it('is not drawn at all without strength', () => {
    const rain = new Rain(), { camera, lod } = new CampaignCamera([386, 378]);
    rain.step(3, 0, camera, lod.scale);
    expect(rain.lines.visible).toBe(false);
    rain.step(3, 1, camera, lod.scale);
    expect(rain.lines.visible).toBe(true);
    expect([rain.lines.castShadow, rain.lines.material.depthWrite, rain.lines.material.depthTest]).toEqual([false, false, true]);
    rain.dispose();
  });
});

describe('auto weather mode and typhoon hook', () => {
  it('opens clear in Jan 1979, varies deterministically across turns, and hooks active typhoon events to Overcast', () => {
    expect(autoDaylight(undefined)).toBe(DEFAULT_DAYLIGHT);
    expect(autoDaylight({ date: 1979 * 12, pendingCards: [] })).toBe(DEFAULT_DAYLIGHT);
    expect(hasActiveTyphoon({ date: 1982 * 12 + 6, pendingCards: [{ card: 'event.fire' }] })).toBe(false);
    expect(hasActiveTyphoon({ date: 1982 * 12 + 6, pendingCards: [{ card: TYPHOON_EVENT_ID }] })).toBe(true);

    // An active typhoon card always forces Auto to Overcast, even on a turn that would otherwise be sunny or rainy.
    for (let d = 1979 * 12 + 1; d < 1983 * 12; d++) {
      expect(autoDaylight({ date: d, pendingCards: [{ card: TYPHOON_EVENT_ID }] })).toBe('overcast');
      expect(daylightFor('auto', { date: d, pendingCards: [{ card: TYPHOON_EVENT_ID }] })).toBe('overcast');
    }
    // Explicit user overrides always win over Auto, even during a typhoon.
    const typhoon = { date: 1982 * 12 + 6, pendingCards: [{ card: TYPHOON_EVENT_ID }] };
    expect(daylightFor('day', typhoon)).toBe(DEFAULT_DAYLIGHT);
    expect(daylightFor('rain', typhoon)).toBe('rain');
    expect(daylightFor('evening', typhoon)).toBe('evening');

    // Over 120 turns without a typhoon, Auto deterministically visits clear, overcast and rain (mostly clear).
    const seen = new Map<string, number>();
    for (let d = 1979 * 12 + 1; d <= 1989 * 12; d++) {
      const p = autoDaylight({ date: d, pendingCards: [] });
      expect(autoDaylight({ date: d, pendingCards: [] })).toBe(p);
      seen.set(p, (seen.get(p) ?? 0) + 1);
    }
    expect(seen.get(DEFAULT_DAYLIGHT) ?? 0).toBeGreaterThan(60);
    expect(seen.get('overcast') ?? 0).toBeGreaterThan(10);
    expect(seen.get('rain') ?? 0).toBeGreaterThan(5);
  });
});
