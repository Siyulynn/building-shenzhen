/** Local Vite instrumentation for camera-drag.py. No application files are written. */
import { createServer } from 'vite';

const server = await createServer({
  root: 'apps/slice-ui', logLevel: 'error',
  server: { host: '127.0.0.1', port: 5442, strictPort: false, hmr: false },
  plugins: [{
    name: 'camera-drag', enforce: 'pre',
    configureServer(s) {
      s.middlewares.use('/bench.html', (_, response) => {
        response.setHeader('Content-Type', 'text/html');
        response.end('<link rel="icon" href="data:,"><style>body{margin:0}canvas{width:1280px;height:720px;display:block}</style><canvas width=1280 height=720></canvas>');
      });
    },
    transform(src, id) {
      if (id.split('?')[0].endsWith('/src/campaign-terrain.worker.ts')) return src
        .replace('const city =', 'const t0 = performance.now(); const city =')
        .replace('self.postMessage(early);', 'const t1 = performance.now(); self.postMessage(early);')
        .replace('const pixels =', 'const t2 = performance.now(); const pixels =')
        .replace('self.postMessage(result,', 'result.profile = [t1-t0,t2-t1,performance.now()-t2]; self.postMessage(result,');
      if (id.endsWith('/src/campaign-ground.ts') && process.argv.includes('--profile')) {
        const split = src.indexOf('function* groundSteps');
        src = src.slice(0, split) + src.slice(split).replace(/^(  (?:yield\* )?(?:paddies|wash|settled|yards|paintNeighbourhoods|alleys|verges|paintFrontage|setAside|leftovers|doorsteps|outside|waterways)\(.*;)/gm,
          (call) => `{ const start = performance.now(); ${call}
            if (typeof document === 'undefined' && ctx) {
              ctx.getImageData(0,0,1,1);
              console.warn('${call.split('(')[0].trim()}',Math.round(performance.now()-start));
            }
          }`);
      }
      const module = id.match(/campaign-(ground|model|three|horizon)\.ts$/)?.[1];
      if (module) src = src.replace(/\byield;/g, (_, at) =>
        `yield '${module}:${src.slice(0, at).split('\n').length}';`);
      if (!id.endsWith('/src/campaign-three.ts')) return module ? src : undefined;
      const start = 'function paint(now: number) {';
      const end = /\n  }\r?\n  function request\(/;
      if (!src.includes(start) || !end.test(src)) throw Error('Update paint instrumentation');
      // Retain one projected transform per preview draw. Test its vertices after
      // the drag so the visibility check itself does not slow down input.
      src = src.replace('preview.receiveShadow = true;', `
        preview.receiveShadow = true;
        window.resources = () => ({ ...renderer.info.memory, programs: renderer.info.programs.length });
        const original = renderer.shadowMap.render.bind(renderer.shadowMap);
        renderer.shadowMap.render = (...args) => {
          const t = performance.now();
          original(...args);
          window.stages.push(['shadows',performance.now()-t]);
        };
        preview.onAfterRender = () => {
          const vp = new T.Matrix4().multiplyMatrices(view.camera.projectionMatrix, view.camera.matrixWorldInverse);
          window.previews.push([performance.now(), vp.elements, preview.geometry.attributes.position.array]);
        };`)
        .replace('const city = early?.city', 'if (early) window.events.layout = performance.now(); const city = early?.city')
        .replace('if (baked && canvas && plane) {', 'if (baked && canvas && plane) { window.events.ground = performance.now(); window.events.worker = baked.profile;')
        .replace('return shadowSun.shadow;', 'window.events.shadow = performance.now(); return shadowSun.shadow;')
        .replace('if (settling) clearQuiet();', 'if (settling) clearQuiet(); window.finished = true;')
        .replace('const step = draft!.next();',
        'const t0 = performance.now(); const step = draft!.next(); window.stages.push([step.value && !step.done ? step.value : "ready",performance.now()-t0]);');
      for (const key of ['horizon.look(', 'crowd.look(', 'renderer.render(world, view.camera);']) {
        const at = src.lastIndexOf(key);
        const end = src.indexOf(';',at)+1;
        src = src.slice(0,at) + '{const t0=performance.now();' + src.slice(at,end)
          + `window.stages.push(['${key}',performance.now()-t0]);}` + src.slice(end);
      }
      return src.replace(start, start + 'const startPaint = performance.now(); try {')
        .replace(end, '\n} finally {window.times.push([startPaint, performance.now()-startPaint, canvas.width])}\n  }\n  function request(');
    },
  }],
});
await server.listen();
console.log(server.resolvedUrls.local[0]);
