/** P0 test hooks only. Fail loudly when a measured call moves. */
import { createServer } from 'vite';

function hook(source, anchor, replacement) {
  if (source.split(anchor).length !== 2) throw Error('Update navigation probe for ' + anchor);
  return source.replaceAll(anchor, () => replacement);
}

function timed(source, name, call) {
  return hook(source, call, "window.measure('" + name + "', () => " + call + ")");
}

const server = await createServer({
  root: 'apps/slice-ui', logLevel: 'error',
  server: { host: '127.0.0.1', port: 5481, strictPort: false, hmr: false },
  plugins: [{
    name: 'navigation', enforce: 'pre',
    configureServer(s) {
      s.middlewares.use('/navigation.html', (_, response) => {
        response.setHeader('Content-Type', 'text/html');
        response.end('<!doctype html><link rel="icon" href="data:,"><style>body{margin:0}canvas{display:block;width:1440px;height:900px}</style><canvas width=1440 height=900></canvas>');
      });
    },
    transform(source, id) {
      if (id.endsWith('/src/campaign-model.ts')) {
        const call = 'railModel(sc, rail, lod, stationNow(city), walls)';
        if (process.argv.includes('--rail-draw-study')) {
          source = hook(source, call + ';', call + '; window.auditBuilds(enabled => railModel(sc, rail, lod, stationNow(city), [], enabled));');
        }
        return timed(source, 'railModel', call);
      }
      if (id.endsWith('/src/campaign-rail.ts') &&
          (process.argv.includes('--rail-preview') || process.argv.includes('--rail-build-only'))) {
        return hook(source, 'const RAIL_PILOT = false;', 'const RAIL_PILOT = true;');
      }
      if (id.endsWith('/src/campaign-horizon.ts')) {
        source = timed(source, 'groundSlice', 'this.advanceGround(steps, upload)');
        source = timed(source, 'tileRead', "this.canvas!.getContext('2d')!.getImageData(0, 0, 1, 1)");
        return timed(source, 'atlasUpload', 'renderer.initTexture(this.land.material.map!)');
      }
      if (!id.endsWith('/src/campaign-three.ts')) return;
      if (process.argv.includes('--no-ground-cache')) {
        source = hook(source, 'const cacheNavigationGround = true;', 'const cacheNavigationGround = false;');
      }
      if (process.argv.includes('--rail-build-only')) {
        const show = 'visible.railPreview.visible = true;';
        if (source.split(show).length !== 3) throw Error('Update rail visibility hooks');
        source = source.replaceAll(show, 'visible.railPreview.visible = false;');
      }
      source = timed(source, 'advance', 'draft!.next()');
      source = timed(source, 'horizon', 'horizon.look(scene, board.centre, c.right, c.top)');
      source = timed(source, 'terrain', 'terrain(scene, slice, city, surfaces)');
      source = timed(source, 'boardUpload', 'renderer.initTexture(stagedTexture)');
      source = hook(source, 'function paint(now: number) {',
        'function paint(now: number) { const tPaint = performance.now(); try {');
      const end = '\n  }\n  function request() {';
      source = hook(source.replaceAll('\r\n', '\n'), end,
        "\n} finally { window.record('paint', tPaint); }" + end);
      // The second branch can also submit a preview during a held-key board swap.
      const draw = 'renderer.render(world, view.camera);';
      const parts = source.split(draw);
      if (parts.length !== 3) throw Error('Update navigation submission hooks');
      const submit = kind => `{
        const start = performance.now();
        renderer.render(world, view.camera);
        window.submitted(${kind}, start, canvas, renderer.info, view.camera, baker, backdrop.mesh);
      }`;
      if (process.argv.includes('--ground-study')) {
        parts[1] = 'window.auditGround(renderer, world, view.camera, backdrop.mesh);' + parts[1];
      }
      if (process.argv.includes('--rail-draw-study')) {
        parts[1] = 'window.auditDraws(renderer, world, view.camera, visible.railPreview);' + parts[1];
      }
      return parts[0] + submit("'preview'") + parts[1] + submit("moving ? 'preview' : 'complete'") + parts[2];
    },
  }],
});
await server.listen();
console.log(server.resolvedUrls.local[0]);
