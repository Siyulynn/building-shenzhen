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
        response.end('<style>body{margin:0}canvas{width:1280px;height:720px;display:block}</style><canvas width=1280 height=720></canvas>');
      });
    },
    transform(src, id) {
      if (!id.endsWith('/src/campaign-three.ts')) return;
      const start = 'function paint(now: number) {';
      const end = /\n  }\r?\n  function request\(/;
      if (!src.includes(start) || !end.test(src)) throw Error('Update paint instrumentation');
      if (process.argv.includes('--reuse')) {
        const marker = 'const margin = pointer';
        if (!src.includes(marker)) throw Error('Update pan experiment');
        src = src.replace(marker, `
          if (pointer && !pointer.from && !pointer.picking && board && visible &&
              board.state === scene.state && !dirty) {
            renderer.render(world, view.camera);
            return;
          }
          ${marker}`);
      }
      return src.replace(start, start + 'const startPaint = performance.now(); try {')
        .replace(end, '\n} finally {window.times.push([startPaint, performance.now()-startPaint, canvas.width])}\n  }\n  function request(');
    },
  }],
});
await server.listen();
console.log(server.resolvedUrls.local[0]);
