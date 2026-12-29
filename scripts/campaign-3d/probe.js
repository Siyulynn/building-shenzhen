import { replayGround } from '/src/campaign-ground.ts';
import { SURFACE_ROLES, SurfaceRole } from '/src/campaign-surfaces.ts';
import { createLiveView } from '/src/campaign-three.ts';
import { daylightPreset, DEFAULT_DAYLIGHT, isDaylightPresetId } from '/src/campaign-daylight.ts';
import { Weather } from '/src/campaign-weather.ts';
import { DEFAULT_CROWD_STYLE } from '/src/street-colours.ts';
import { fixtures } from './fixtures.js';
import { inspectStop, TOUR_STOPS } from './inspect.js';

const {slice, cases} = await fixtures();
const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
let live;

function checkRenderer(renderer, canvas, hardware) {
  const expected = hardware
    ? /ANGLE.*(Direct3D11|D3D11)/i.test(renderer) && !/SwiftShader|WARP|Basic Render|software|llvmpipe/i.test(renderer)
    : renderer.includes('SwiftShader');
  if (!expected || canvas.width !== 1280 || canvas.height !== 720)
    throw Error(`Unexpected renderer or dimensions: ${renderer}, ${canvas.width}x${canvas.height}, hardware=${hardware}, DPR=${devicePixelRatio}`);
}

export const inventory = cases.map(({scene, ...info}) => info);
export const tourStops = TOUR_STOPS;

export async function measure({name, omit, repeat, roundtrip, presentation = 'city', toggleCheck = false, freshState = false, hideShopSigns = false, skipLoadingLinks = false, skipNeighbourhoods = false, simpleWalls = false, c2Control = false, hallCrowns = 'muted', courtTrial = false, courtBays = true, luohuCaps = true, hardware = false, daylight = DEFAULT_DAYLIGHT, surfaces = false, weather = false, lazyRain = false, wetView = null, ambient = 'none'}) {
  if (!isDaylightPresetId(daylight)) throw Error('Unknown daylight preset: ' + daylight);
  live?.dispose();
  const {scene: original, focus, scale, expectedPick = focus} = cases.find(c => c.name === name);
  const scene = freshState ? { ...original, state: { ...original.state } } : original;
  const canvas = document.createElement('canvas');
  canvas.id = 'city';
  // Headed Chrome can round 100vw up by one CSS pixel under Windows scaling.
  if (hardware) canvas.style.cssText = 'width:1280px;height:720px';
  document.querySelector('main').replaceChildren(canvas);
  window.samples = [];
  window.omitGround = omit;
  window.hideShopSigns = hideShopSigns;
  window.simpleWalls = simpleWalls;
  window.c2Control = c2Control;
  window.hallCrowns = hallCrowns;
  window.courtTrial = courtTrial;
  window.courtBays = courtBays;
  window.luohuCaps = luohuCaps;
  window.skipLoadingLinks = skipLoadingLinks;
  window.skipNeighbourhoods = skipNeighbourhoods;
  window.wetView = wetView;
  let failed = false;
  const daylightValues = daylightPreset(daylight);
  const coverage = surfaces ? surfaceProbe() : undefined;
  const wetness = weather ? new Weather() : undefined;
  live = createLiveView(canvas, slice, { hover() {}, click() {}, drag() {} }, focus, () => { failed = true; }, DEFAULT_CROWD_STYLE, daylightValues.id, ambient, both(coverage, wetness));
  live.setPresentation({ mode: presentation, showZones: presentation === 'planning' });
  await frame();
  await frame(); // allow initial resize without rendering a scene
  const gl = canvas.getContext('webgl2');
  const debug = gl?.getExtension('WEBGL_debug_renderer_info');
  if (!debug) throw Error('Cannot identify the WebGL backend');
  const renderer = gl.getParameter(debug.UNMASKED_RENDERER_WEBGL);
  checkRenderer(renderer, canvas, hardware);
  let lost = false;
  canvas.addEventListener('webglcontextlost', () => { lost = true; });
  const draw = async (setup = () => {}) => {
    const before = window.samples.length;
    live.setScene(scene);
    setup();
    await frame();
    if (failed || window.samples.length !== before + 1) throw Error(name + ' paint failed');
    return window.samples.at(-1);
  };
  const first = await draw(() => {
    live.zoomBy(scale / 1.24);
    live.jump(focus); // zoom re-anchors against relief
  });
  const initial = coverage?.snapshot();
  const warm = [];
  for (let i = 0; i < repeat; i++) {
    const sample = await draw();
    if (!sample.rebuild?.ink || sample.rebuild.terrain || sample.rebuild.model || sample.rebuild.shadows) {
      throw Error(`${name} unexpected warm rebuild: ${JSON.stringify(sample.rebuild)}`);
    }
    coverage?.check(initial, true);
    warm.push(sample);
  }
  for (const f of [first, ...warm]) {
    if (String(f.centre) !== String(focus) || Math.abs(f.scale-scale) > 1e-6 ||
        f.pick?.x !== expectedPick[0] || f.pick?.y !== expectedPick[1] ||
        JSON.stringify(f.pick) !== JSON.stringify(first.pick)) throw Error(name + ' camera drift');
  }
  await new Promise(resolve => setTimeout(resolve, 250));
  if (window.samples.length !== repeat + 1) throw Error(name + ' unexpected idle redraw');
  if (lazyRain && roundtrip) {
    // Leave some dry slots resident outside the current picture for the wet trip below.
    await draw(() => live.jump([focus[0] + 14, focus[1]]));
    await draw(() => live.jump(focus));
  }
  let toggle = null;
  if (toggleCheck) {
    const other = presentation === 'city' ? 'planning' : 'city';
    const flip = async (mode) => {
      const before = window.samples.length;
      live.setPresentation({ mode, showZones: mode === 'planning' });
      await frame();
      if (failed || window.samples.length !== before + 1) throw Error(`${name} toggle paint failed (${mode})`);
      const sample = window.samples.at(-1);
      if (!sample.rebuild?.ink || sample.rebuild.terrain || sample.rebuild.model || sample.rebuild.shadows) {
        throw Error(`${name} stationary toggle rebuilt non-presentation resources (${mode}): ${JSON.stringify(sample.rebuild)}`);
      }
      if (String(sample.centre) !== String(focus) || Math.abs(sample.scale - scale) > 1e-6 ||
          JSON.stringify(sample.pick) !== JSON.stringify(first.pick)) {
        throw Error(`${name} stationary toggle camera drift (${mode})`);
      }
      return sample;
    };
    const toOther = await flip(other);
    const back = await flip(presentation);
    // Read only after the timed draws, in the same animation frame as each repaint.
    const pixels = () => {
      const bytes = new Uint8Array(canvas.width * canvas.height * 4);
      gl.readPixels(0, 0, canvas.width, canvas.height, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
      return bytes;
    };
    const reference = new Map([[daylight, pixels()]]);
    // The Day / Evening switch changes materials and lights only.
    const light = async (id) => {
      const before = window.samples.length;
      const start = performance.now();
      live.setDaylight(id);
      await frame();
      const sample = window.samples.at(-1);
      sample.switchMs = performance.now() - start;
      if (failed || window.samples.length !== before + 1) throw Error(`${name} light change paint failed (${id})`);
      if (sample.rebuild?.terrain || sample.rebuild?.model || sample.rebuild?.shadows) throw Error(`${name} light change rebuilt the city (${id}): ${JSON.stringify(sample.rebuild)}`);
      const now = pixels(), prior = reference.get(id);
      if (prior) {
        if (now.some((v, i) => v !== prior[i])) throw Error(`${name} pixels changed on return to ${id}`);
      } else {
        const original = reference.get(daylight);
        if (now.every((v, i) => v === original[i])) throw Error(`${name} no visible change to ${id}`);
        reference.set(id, now);
      }
      return sample;
    };
    const toLight = await light(daylight === 'evening' ? DEFAULT_DAYLIGHT : 'evening'), lightBack = await light(daylight);
    const again = await light(daylight === 'evening' ? DEFAULT_DAYLIGHT : 'evening'), againBack = await light(daylight);
    if (JSON.stringify(again.memory) !== JSON.stringify(toLight.memory) || JSON.stringify(againBack.memory) !== JSON.stringify(lightBack.memory))
      throw Error(`${name} light change left something behind: ${JSON.stringify([toLight.memory, again.memory, lightBack.memory, againBack.memory])}`);
    // Every weather change in both directions, then the same again. Each light must come back pixel for pixel.
    let cycle;
    if (weather) {
      const around = [DEFAULT_DAYLIGHT, 'overcast', 'rain', 'evening', DEFAULT_DAYLIGHT, 'evening', 'rain', 'overcast', DEFAULT_DAYLIGHT];
      cycle = [];
      const held = new Map();
      let worn = daylight;
      for (const id of [...around, ...around, daylight]) {
        if (id === worn) continue; // no change, so no paint
        worn = id;
        const { ms, programs, memory, calls, triangles } = await light(id), uploads = { ...wetness.uploads };
        // The first pass may still compile or upload. After it, nothing may grow.
        const now = JSON.stringify([programs, memory, uploads]);
        if (cycle.length >= around.length) {
          if (held.size && now !== held.get('all')) throw Error(`${name} weather left something behind: ${now} after ${held.get('all')}`);
          held.set('all', now);
        }
        cycle.push({ id, ms, programs, calls, triangles, memory, uploads });
      }
    }
    if (lazyRain) {
      if (first.roleUploads) throw Error(name + ' expected a dry start without Weather');
      cycle = [];
      for (const id of ['rain', daylight, 'rain']) {
        const sample = await light(id);
        const { roleUploads, memory, programs, rebuild, ms, pick } = sample;
        if (!roleUploads?.board || JSON.stringify(pick) !== JSON.stringify(first.pick) || rebuild.ink)
          throw Error(name + ' invalid lazy switch ' + JSON.stringify(sample));
        if (cycle.length && JSON.stringify(roleUploads) !== JSON.stringify(cycle[0].roleUploads))
          throw Error(name + ' redundant role upload');
        cycle.push({ id, ms, elapsedMs: sample.switchMs, memory, programs, roleUploads });
      }
      if (JSON.stringify(cycle[0].memory) !== JSON.stringify(cycle[2].memory) || cycle[0].programs !== cycle[2].programs)
        throw Error(name + ' lazy Rain resource growth');
    }
    coverage?.check(initial, true);
    toggle = { toOther, back, toLight, lightBack, ...(cycle ? { cycle } : {}) };
  }
  if (roundtrip) {
    await draw(() => live.jump([focus[0]+5, focus[1]-4]));
    await draw(() => live.zoomBy(0.48 / scale));
    await draw(() => live.zoomBy(5 / 0.48));
    const back = await draw(() => {
      live.zoomBy(scale / 5);
      live.jump(focus);
    });
    if (JSON.stringify(back.pick) !== JSON.stringify(first.pick) ||
        String(back.centre) !== String(focus) || Math.abs(back.scale-scale) > 1e-6)
      throw Error(name + ' return drift');
    // A second trip over the same ground must not leave anything behind.
    const trip = async () => {
      for (const at of [[focus[0]+14, focus[1]], [focus[0], focus[1]+14], [focus[0]-14, focus[1]], [focus[0], focus[1]-14], focus]) await draw(() => live.jump(at));
      return window.samples.at(-1).memory;
    };
    const once = await trip(), twice = await trip();
    if (JSON.stringify(once) !== JSON.stringify(twice)) throw Error(`${name} resources grew: ${JSON.stringify([once, twice])}`);
  }
  if (failed || lost || gl.isContextLost()) throw Error(name + ' lost WebGL context or renderer');
  return {...coverage?.report(true), ...(wetness ? { uploads: { ...wetness.uploads } } : {}), renderer, ...(hardware ? {parallel: !!gl.getExtension('KHR_parallel_shader_compile')} : {}), daylight: lazyRain ? daylightPreset('rain') : daylightValues, first, warm, ...(toggle ? {toggle} : {})};
}

/**
 * Repeatable city-inspection stop: verifies pick, 8-cell horizon-cut sweep & return pixels at fixed zoom,
 * retained GPU resources across two sweeps, base corners vs terrain, doorway clearances, and hosted signs.
 */
export async function tour({name, presentation = 'city', daylight = DEFAULT_DAYLIGHT, hardware = false, surfaces = false, weather = false, ambient = 'none', hallCrowns = 'muted', courtTrial = false, courtBays = true, luohuCaps = true, sweepCells = 8}) {
  if (!isDaylightPresetId(daylight)) throw Error('Unknown daylight preset: ' + daylight);
  live?.dispose();
  const {scene, focus, scale, expectedPick = focus} = cases.find(c => c.name === name);
  const canvas = document.createElement('canvas');
  canvas.id = 'city';
  if (hardware) canvas.style.cssText = 'width:1280px;height:720px';
  document.querySelector('main').replaceChildren(canvas);
  window.samples = [];
  window.omitGround = false;
  window.hideShopSigns = false;
  window.simpleWalls = false;
  window.skipLoadingLinks = false;
  window.skipNeighbourhoods = false;
  window.hallCrowns = hallCrowns;
  window.courtTrial = courtTrial;
  window.courtBays = courtBays;
  window.luohuCaps = luohuCaps;
  window.wetView = null;
  let failed = false;
  const daylightValues = daylightPreset(daylight);
  const coverage = surfaces ? surfaceProbe() : undefined;
  const wetness = weather ? new Weather() : undefined;
  live = createLiveView(canvas, slice, { hover() {}, click() {}, drag() {} }, focus, () => { failed = true; }, DEFAULT_CROWD_STYLE, daylightValues.id, ambient, both(coverage, wetness));
  live.setPresentation({ mode: presentation, showZones: presentation === 'planning' });
  await frame();
  await frame();
  const gl = canvas.getContext('webgl2');
  const debug = gl?.getExtension('WEBGL_debug_renderer_info');
  if (!debug) throw Error('Cannot identify the WebGL backend');
  const renderer = gl.getParameter(debug.UNMASKED_RENDERER_WEBGL);
  checkRenderer(renderer, canvas, hardware);
  let lost = false;
  canvas.addEventListener('webglcontextlost', () => { lost = true; });
  const draw = async (setup = () => {}) => {
    const before = window.samples.length;
    live.setScene(scene);
    setup();
    await frame();
    if (failed || window.samples.length !== before + 1) throw Error(name + ' tour paint failed');
    return window.samples.at(-1);
  };
  const readRgba = () => {
    const bytes = new Uint8Array(canvas.width * canvas.height * 4);
    gl.readPixels(0, 0, canvas.width, canvas.height, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
    return bytes;
  };
  const first = await draw(() => {
    live.zoomBy(scale / 1.24);
    live.jump(focus);
  });
  if (String(first.centre) !== String(focus) || Math.abs(first.scale - scale) > 1e-6) throw Error(name + ' initial camera drift');
  const initial = coverage?.snapshot();
  const warm = [];
  for (let i = 0; i < 7; i++) {
    const sample = await draw();
    if (sample.ambientBakeMs !== 0 || sample.ambientGroundMs !== 0) throw Error(name + ' warm ambient bake');
    if (!sample.rebuild.ink || sample.rebuild.terrain || sample.rebuild.model || sample.rebuild.shadows)
      throw Error(name + ' unexpected warm rebuild');
    coverage?.check(initial, true);
    warm.push(sample);
  }
  const beforePixels = readRgba();
  if (!beforePixels.some((v, i) => i % 4 < 3 && v !== beforePixels[i % 4])) throw Error(name + ' blank baseline');
  const pickOk = first.pick?.x === expectedPick[0] && first.pick?.y === expectedPick[1];

  const sweeps = [];
  const emitted = { houses: [], plots: [], landmarks: [] };
  let changedPixels = 0, maxPixelDiff = 0, returnPickOk = true;
  // A previously unseen shader can compile late in the first sweep. If the
  // per-hop program counts differ, require two identical warmed sweeps.
  const programs = pass => pass.map(s => s.programs).join(',');
  for (let pass = 0; pass < 3; pass++) {
    if (pass === 2 && programs(sweeps[0]) === programs(sweeps[1])) break;
    const samples = [];
    for (const at of [[focus[0] + sweepCells, focus[1]], [focus[0], focus[1] + sweepCells],
      [focus[0] - sweepCells, focus[1]], [focus[0], focus[1] - sweepCells], focus]) {
      if (pass === 1 && at === focus) window.footings = emitted;
      try {
        const sample = await draw(() => live.jump(at));
        if (String(sample.centre) !== String(at) || Math.abs(sample.scale - scale) > 1e-6)
          throw Error(name + ' sweep camera drift at ' + at + ' got ' + sample.centre);
        samples.push(sample);
      } finally {
        window.footings = undefined;
      }
    }
    coverage?.check(initial, false);
    sweeps.push(samples);
    const afterPixels = readRgba();
    let changed = 0;
    for (let i = 0; i < beforePixels.length; i += 4) {
      const d = Math.max(Math.abs(beforePixels[i] - afterPixels[i]), Math.abs(beforePixels[i + 1] - afterPixels[i + 1]),
        Math.abs(beforePixels[i + 2] - afterPixels[i + 2]));
      if (d) changed++;
      maxPixelDiff = Math.max(maxPixelDiff, d);
    }
    changedPixels = Math.max(changedPixels, changed);
    returnPickOk &&= JSON.stringify(samples.at(-1).pick) === JSON.stringify(first.pick);
  }

  const memory = sweeps.map(pass => JSON.stringify(pass.map(s => s.memory)));
  const programsStable = programs(sweeps.at(-2)) === programs(sweeps.at(-1));
  const resourcesStable = memory.every(m => m === memory[0]) && programsStable;
  const inspection = inspectStop(scene, slice, focus, scale, emitted, name);
  if (name === 'wide-1988' && !first.horizon) inspection.issues.push({ kind: 'missing-horizon' });
  if (failed || lost || gl.isContextLost()) throw Error(name + ' lost WebGL context during tour');
  return {
    ...coverage?.report(false), ...(wetness ? { uploads: { ...wetness.uploads } } : {}), name, renderer, ambient, daylight, presentation, focus, scale, first, warm, sweeps, sweepCells,
    pickOk, returnPickOk, changedPixels, maxPixelDiff, resourcesStable, programsStable, inspection,
  };
}

/** Pass every receiver to each consumer in use. */
function both(...consumers) {
  const list = consumers.filter(Boolean);
  if (list.length < 2) return list[0];
  const all = Object.fromEntries(['board', 'horizon', 'resetHorizon', 'tile', 'model', 'daylight', 'dispose']
    .map(k => [k, (...args) => { for (const c of list) c[k]?.(...args); }]));
  // The server hands the view's replay to whatever consumer it was given.
  return Object.defineProperty(all, 'replay', { set(replay) { for (const c of list) c.replay = replay; } });
}

/**
 * Falling rain on a real clock, apart from every still check: the page must not ask for reduced motion. The same camera
 * is timed with the rain's streaks and without them, first still and then panning.
 */
export async function motion({name, seconds = 30, daylight = 'rain', hardware = false}) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) throw Error('Motion needs a page without reduced motion');
  live?.dispose();
  const {scene, focus, scale} = cases.find(c => c.name === name);
  const canvas = document.createElement('canvas');
  canvas.id = 'city';
  if (hardware) canvas.style.cssText = 'width:1280px;height:720px';
  document.querySelector('main').replaceChildren(canvas);
  Object.assign(window, { samples: [], omitGround: false, hideShopSigns: false, simpleWalls: false, skipLoadingLinks: false, wetView: null });
  let failed = false;
  live = createLiveView(canvas, slice, { hover() {}, click() {}, drag() {} }, focus, () => { failed = true; }, DEFAULT_CROWD_STYLE, daylight, 'none', new Weather());
  live.setScene(scene);
  live.zoomBy(scale / 1.24);
  live.jump(focus);
  await frame(); await frame(); await frame();
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  const spread = list => {
    const s = [...list].sort((a, b) => a - b), at = q => s.length ? s[Math.min(s.length - 1, Math.floor(q * s.length))] : null;
    return { frames: s.length, median: at(.5), p95: at(.95), most: at(1), stalls: s.filter(v => v > 200).length };
  };
  const run = async (pan) => {
    const from = window.samples.length, times = [], end = performance.now() + seconds * 1000 / 4;
    let last = performance.now(), seen = from, step = 0;
    while (performance.now() < end) {
      if (pan) live.jump([focus[0] + 1.5 * Math.sin(step++ / 40), focus[1]]);
      await frame();
      if (window.samples.length > seen) { const now = performance.now(); times.push(now - last); last = now; seen = window.samples.length; }
    }
    const drawn = window.samples.slice(from + 1);
    // A slow computer drops the streaks partway through, so frames with and without them are timed apart.
    const part = list => ({ ms: spread(list.map(s => s.ms)), calls: Math.max(0, ...list.map(s => s.calls)), lines: list.at(-1)?.lines ?? 0 });
    return { gaps: spread(times), falling: part(drawn.filter(s => s.lines)), without: part(drawn.filter(s => !s.lines)), shadows: drawn.filter(s => s.rebuild.shadows).length };
  };
  const report = {};
  // Planning hides the streaks and keeps the wet city, so it is the control for the same camera.
  for (const [key, mode, pan] of [['still-rain', 'city', false], ['still-none', 'planning', false], ['pan-rain', 'city', true], ['pan-none', 'planning', true]]) {
    live.setPresentation({ mode, showZones: false });
    live.jump(focus);
    await frame();
    report[key] = await run(pan);
  }
  // A view that is put away must fall silent, and come back.
  live.setPresentation({ mode: 'city', showZones: false });
  live.setActive(false);
  await wait(100);
  const away = window.samples.length;
  await wait(400);
  if (window.samples.length !== away) throw Error('Rain kept drawing a hidden view');
  live.setActive(true);
  await wait(400);
  if (window.samples.length === away || failed) throw Error('Rain did not come back');
  live.dispose();
  live = undefined;
  const gone = window.samples.length;
  await wait(300);
  if (window.samples.length !== gone) throw Error('Rain outlived its view');
  return report;
}

// Diagnostic consumer. Keep all summaries and byte comparisons outside timed frames.
function surfaceProbe() {
  let board, model, writes = 0;
  const slots = new Map();
  const counts = () => Object.fromEntries(SURFACE_ROLES.map(id => [SurfaceRole[id], 0]));
  function count(values, totals) {
    for (const id of values) {
      if (SurfaceRole[id] === undefined) throw Error('Unknown surface byte ' + id);
      totals[SurfaceRole[id]]++;
    }
  }
  return {
    board(grid) { board = grid; writes++; },
    horizon() {},
    model(group) { model = group; writes++; },
    resetHorizon() { slots.clear(); writes++; },
    tile(grid, x, z) {
      const slot = m => ((m + 50) / 800 % 11 + 11) % 11;
      if (grid.width !== 200 || grid.height !== 200 || slot(grid.left) !== x || slot(grid.top) !== z)
        throw Error('Misplaced surface tile');
      slots.set(x + ',' + z, grid);
      writes++;
    },
    dispose() { slots.clear(); board = model = undefined; },
    snapshot() { return {board, writes}; },
    check(initial, warm) {
      if (warm && writes !== initial.writes) throw Error('Warm surface rebuild');
      const old = initial.board;
      if (!warm && (old.left !== board.left || old.top !== board.top || old.width !== board.width ||
          old.height !== board.height || old.data.some((id, i) => id !== board.data[i])))
        throw Error('Surface grid changed on return');
    },
    report(exportGrid) {
      const verify = (expected, actual) => {
        if (!expected || expected.left !== actual.left || expected.top !== actual.top ||
            expected.width !== actual.width || expected.height !== actual.height)
          throw Error('Wrong surface replay extent');
        const i = expected.data.findIndex((id, i) => id !== actual.data[i]);
        if (i >= 0) throw Error('Surface replay mismatch at ' +
          [expected.left + i % expected.width * 4 + 2, expected.top + Math.floor(i / expected.width) * 4 + 2] +
          ' expected ' + expected.data[i] + ' got ' + actual.data[i]);
      };
      const start = performance.now();
      const seen = new Set();
      const replay = this.replay(replayGround, (grid, x, z) => {
        const key = x + ',' + z;
        verify(slots.get(key), grid);
        seen.add(key);
      });
      verify(board, replay);
      if (seen.size !== slots.size) throw Error('Incomplete horizon replay');
      const replayCheckMs = performance.now() - start;
      const land = counts(), horizon = counts(), instances = counts();
      count(board.data, land);
      for (const grid of slots.values()) count(grid.data, horizon);
      model.traverse(obj => {
        const a = obj.geometry?.getAttribute('aSurfaceRole');
        if (!a) return;
        if (a.normalized || a.count !== obj.count) throw Error('Misaligned surface attribute');
        count(a.array, instances);
      });
      const {left, top, width, height, data} = board;
      let bytes = '';
      if (exportGrid) for (let i = 0; i < data.length; i += 8192)
        bytes += String.fromCharCode(...data.subarray(i, i + 8192));
      return {surfaces: {left, top, width, height, land, instances, horizon, slots: slots.size, writes, replayCheckMs},
        ...(exportGrid ? {roleData: btoa(bytes)} : {})};
    },
  };
}
