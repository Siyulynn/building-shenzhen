import { createLiveView } from '/src/campaign-three.ts';
import { fixtures } from './fixtures.js';

const {slice, cases} = await fixtures();
const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
let live;

export const inventory = cases.map(({scene, ...info}) => info);

export async function measure({name, omit, repeat, roundtrip}) {
  live?.dispose();
  const {scene, focus, scale} = cases.find(c => c.name === name);
  const canvas = document.createElement('canvas');
  canvas.id = 'city';
  document.querySelector('main').replaceChildren(canvas);
  window.samples = [];
  window.omitGround = omit;
  let failed = false;
  live = createLiveView(canvas, slice, {}, focus, () => { failed = true; });
  await frame();
  await frame(); // allow initial resize without rendering a scene
  const gl = canvas.getContext('webgl2');
  const renderer = gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL);
  if (!renderer.includes('SwiftShader') || canvas.width !== 1280 || canvas.height !== 720)
    throw Error('Unexpected renderer or dimensions: ' + renderer);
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
  for (let i = 0; i < repeat; i++) warm.push(await draw());
  for (const f of [first, ...warm]) {
    if (String(f.centre) !== String(focus) || Math.abs(f.scale-scale) > 1e-6 ||
        f.pick?.x !== focus[0] || f.pick?.y !== focus[1] ||
        JSON.stringify(f.pick) !== JSON.stringify(first.pick)) throw Error(name + ' camera drift');
  }
  await new Promise(resolve => setTimeout(resolve, 250));
  if (window.samples.length !== repeat + 1) throw Error(name + ' unexpected idle redraw');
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
  }
  return {renderer, first, warm};
}
