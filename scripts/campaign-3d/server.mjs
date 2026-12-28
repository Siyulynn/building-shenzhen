// Test-only Vite instance. Neither the measurement hooks nor the harness enter a game build.
import { createServer } from 'vite';

function inject(source, anchor, replacement) {
  if (source.split(anchor).length !== 2) throw Error('Update campaign probe for ' + anchor);
  return source.replace(anchor, () => replacement);
}

const server = await createServer({
  root: 'apps/slice-ui', logLevel: 'error',
  server: { host: '127.0.0.1', port: 5281, strictPort: false, hmr: false },
  plugins: [{
    name: 'campaign-probe', enforce: 'pre',
    configureServer(s) {
      s.middlewares.use('/probe.html', (_, res) => {
        res.setHeader('Content-Type', 'text/html');
        res.end('<!doctype html><link rel="icon" href="data:,"><style>body{margin:0}#city{width:100vw;height:100vh;display:block}</style><main></main>');
      });
    },
    transform(code, id) {
      if (id.endsWith('/src/campaign-horizon.ts')) {
        return inject(code, 'prepareLoadingTiles(scene, this.slice, city);',
          'if (!window.skipLoadingLinks) { const began = performance.now(); prepareLoadingTiles(scene, this.slice, city); window.joinMs += performance.now() - began; }');
      }
      if (id.endsWith('/src/campaign-aprons.ts')) {
        return inject(code, 'const links = linksFor(scene, slice, city, lanes, clearLink);',
          'const began = performance.now(); const links = window.skipLoadingLinks ? [] : linksFor(scene, slice, city, lanes, clearLink); window.joinMs += performance.now() - began;');
      }
      if (id.endsWith('/src/campaign-model.ts')) {
        // Suppress only the hosted sign geometry. Leave its host, reservation,
        // clearance checks and place directory untouched.
        return inject(code, 'for (const l of sites) {', `for (const l of sites) {
          if (window.hideShopSigns && l.kit === 'guanghua-shop-signs') continue;`);
      }
      if (!id.endsWith('/src/campaign-three.ts')) return;
      code = inject(code, 'function paint(now: number) {', `function paint(now: number) {
        const started = performance.now();
        let last = started;
        const phases = {}; window.joinMs = 0;
        function mark(name) {
          const next = performance.now();
          phases[name] = next - last;
          last = next;
        }
        const rebuild = { terrain: false, model: false, shadows: false, ink: false };`);
      // Record the elapsed interval at each reached boundary. Repaints skip
      // cached phases. GPU and canvas work can finish in a later interval.
      for (const [anchor, phase] of [
        ['const city = deriveLiveCity(scene, slice, centre);', 'derive'],
        ['horizon.surround(centre);', 'terrain'],
        ['const lod = view.lod;', 'horizon'],
        ['world.add(visible.model);', 'modelAndLife'],
      ]) code = inject(code, anchor, anchor + ' mark("' + phase + '");');
      code = inject(code, 'const land = new T.Group().add(terrain(scene, slice, city));',
        `rebuild.terrain = true;\n        const land = new T.Group().add(terrain(scene, slice, city));`);
      code = inject(code, 'visible = { lod, model: cityModel(scene, slice, board.city, lod, life.rail) };',
        `rebuild.model = true;\n        visible = { lod, model: cityModel(scene, slice, board.city, lod, life.rail, !window.simpleWalls) };`);
      code = inject(code, 'renderer.shadowMap.needsUpdate = true;',
        `rebuild.shadows = true;\n        renderer.shadowMap.needsUpdate = true;`);
      code = inject(code, 'ink = planningInk(scene, slice, board.cells, draw, zoning, ghost, lod, presentation);',
        `rebuild.ink = true;\n        ink = planningInk(scene, slice, board.cells, draw, zoning, ghost, lod, presentation);`);
      return inject(code, 'renderer.render(world, view.camera);', `
        mark('overlayAndCrowd');
        renderer.info.autoReset = false;
        renderer.info.reset();
        if (window.omitGround) board.land.visible = false;
        const gl = renderer.getContext();
        renderer.render(world, view.camera);
        mark('submit');
        gl.readPixels(640, 360, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
        mark('readback');
        const ms = last - started; phases.joins = window.joinMs;
        const {calls, triangles} = renderer.info.render;
        if (gl.getError() !== gl.NO_ERROR) throw Error('WebGL readback failed');
        const programs = renderer.info.programs;
        const wallProgram = programs.some(p => p.cacheKey.includes('campaign-walls-'));
        window.samples.push({ms, programs: programs.length, wallProgram, phases, calls, triangles, centre, scale:lod.scale, rebuild,
          horizon: horizon.group.visible ? horizon.triangles : 0, memory: {...renderer.info.memory},
          pick:view.pick([640,360],scene.state.grid,board.centre)});
      `);
    },
  }],
});
await server.listen();
console.log('http://127.0.0.1:' + server.httpServer.address().port);
