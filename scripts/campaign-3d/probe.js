import { replayGround } from '/src/campaign-ground.ts';
import { SURFACE_ROLES, SurfaceRole } from '/src/campaign-surfaces.ts';
import { createLiveView } from '/src/campaign-three.ts';
import { daylightPreset, DEFAULT_DAYLIGHT, isDaylightPresetId } from '/src/campaign-daylight.ts';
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

export async function measure({name, omit, repeat, roundtrip, presentation = 'city', toggleCheck = false, freshState = false, hideShopSigns = false, skipLoadingLinks = false, simpleWalls = false, hardware = false, daylight = DEFAULT_DAYLIGHT, surfaces = false, ambient = 'none'}) {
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
  window.skipLoadingLinks = skipLoadingLinks;
  let failed = false;
  const daylightValues = daylightPreset(daylight);
  const coverage = surfaces ? surfaceProbe() : undefined;
  live = createLiveView(canvas, slice, { hover() {}, click() {}, drag() {} }, focus, () => { failed = true; }, DEFAULT_CROWD_STYLE, daylightValues.id, ambient, coverage);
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
      live.setDaylight(id);
      await frame();
      const sample = window.samples.at(-1);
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
    coverage?.check(initial, true);
    toggle = { toOther, back, toLight, lightBack };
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
  return {...coverage?.report(true), renderer, ...(hardware ? {parallel: !!gl.getExtension('KHR_parallel_shader_compile')} : {}), daylight: daylightValues, first, warm, ...(toggle ? {toggle} : {})};
}

/**
 * Repeatable city-inspection stop: verifies pick, 8-cell horizon-cut sweep & return pixels at fixed zoom,
 * retained GPU resources across two sweeps, base corners vs terrain, doorway clearances, and hosted signs.
 */
export async function tour({name, presentation = 'city', daylight = DEFAULT_DAYLIGHT, hardware = false, surfaces = false, ambient = 'none', sweepCells = 8}) {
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
  let failed = false;
  const daylightValues = daylightPreset(daylight);
  const coverage = surfaces ? surfaceProbe() : undefined;
  live = createLiveView(canvas, slice, { hover() {}, click() {}, drag() {} }, focus, () => { failed = true; }, DEFAULT_CROWD_STYLE, daylightValues.id, ambient, coverage);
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
    ...coverage?.report(false), name, renderer, ambient, daylight, presentation, focus, scale, first, warm, sweeps, sweepCells,
    pickOk, returnPickOk, changedPixels, maxPixelDiff, resourcesStable, programsStable, inspection,
  };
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
