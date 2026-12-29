/** Local Vite instrumentation for camera-drag.py. No application files are written. */
import { createServer } from 'vite';

const server = await createServer({
  root: 'apps/slice-ui', logLevel: 'error',
  server: { host: '127.0.0.1', hmr: false },
  plugins: [{
    name: 'camera-drag', enforce: 'pre',
    configureServer(s) {
      s.middlewares.use('/bench.html', (_, response) => {
        response.setHeader('Content-Type', 'text/html');
        response.end('<link rel="icon" href="data:,"><style>body{margin:0}canvas{width:1280px;height:720px;display:block}</style><canvas width=1280 height=720></canvas>');
      });
    },
    transform(src, id) {
      const module = id.match(/campaign-(ground|model|three|horizon)\.ts$/)?.[1];
      if (module) src = src.replace(/\byield;/g, (_, at) =>
        `yield '${module}:${src.slice(0, at).split('\n').length}';`);
      if (!id.endsWith('/src/campaign-three.ts')) return module ? src : undefined;
      const start = 'function paint(now: number) {';
      const end = /\n  }\r?\n  function request\(/;
      if (!src.includes(start) || !end.test(src)) throw Error('Update paint instrumentation');
      src = src.replace('if (settling) clearQuiet();', 'if (settling) clearQuiet(); window.finished = true;')
        .replace('const step = draft.next();',
        'const t0 = performance.now(); const step = draft.next(); window.stages.push([step.value && !step.done ? step.value : "ready",performance.now()-t0]);');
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
