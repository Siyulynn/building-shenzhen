import { createLiveView } from '/src/campaign-three.ts';
import { daylightPreset, DEFAULT_DAYLIGHT, isDaylightPresetId } from '/src/campaign-daylight.ts';
import { DEFAULT_CROWD_STYLE } from '/src/street-colours.ts';
import { fixtures } from './fixtures.js';

const {slice, cases} = await fixtures();
const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
let live;

export const inventory = cases.map(({scene, ...info}) => info);

export async function measure({name, omit, repeat, roundtrip, presentation = 'city', toggleCheck = false, freshState = false, hideShopSigns = false, skipLoadingLinks = false, simpleWalls = false, hardware = false, daylight = DEFAULT_DAYLIGHT}) {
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
  live = createLiveView(canvas, slice, { hover() {}, click() {}, drag() {} }, focus, () => { failed = true; }, DEFAULT_CROWD_STYLE, daylightValues.id);
  live.setPresentation({ mode: presentation, showZones: presentation === 'planning' });
  await frame();
  await frame(); // allow initial resize without rendering a scene
  const gl = canvas.getContext('webgl2');
  const debug = gl?.getExtension('WEBGL_debug_renderer_info');
  if (!debug) throw Error('Cannot identify the WebGL backend');
  const renderer = gl.getParameter(debug.UNMASKED_RENDERER_WEBGL);
  const expected = hardware
    ? /ANGLE.*(Direct3D11|D3D11)/i.test(renderer) && !/SwiftShader|WARP|Basic Render|software|llvmpipe/i.test(renderer)
    : renderer.includes('SwiftShader');
  if (!expected || canvas.width !== 1280 || canvas.height !== 720)
    throw Error(`Unexpected renderer or dimensions: ${renderer}, ${canvas.width}x${canvas.height}, hardware=${hardware}, DPR=${devicePixelRatio}`);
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
  const warm = [];
  for (let i = 0; i < repeat; i++) {
    const sample = await draw();
    if (!sample.rebuild?.ink || sample.rebuild.terrain || sample.rebuild.model || sample.rebuild.shadows) {
      throw Error(`${name} unexpected warm rebuild: ${JSON.stringify(sample.rebuild)}`);
    }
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
  return {renderer, ...(hardware ? {parallel: !!gl.getExtension('KHR_parallel_shader_compile')} : {}), daylight: daylightValues, first, warm, ...(toggle ? {toggle} : {})};
}
