// Test-only Vite instance. Neither the measurement hooks nor the harness enter a game build.
import { createServer } from 'vite';

function inject(source, anchor, replacement) {
  if (source.split(anchor).length !== 2) throw Error('Update campaign probe for ' + anchor);
  return source.replace(anchor, () => replacement);
}

// C3B exploratory shader for fixed middle-distance captures only. No production shader variant.
const courtBays = process.argv.includes('--court-bays');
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
      // False colours over every tagged receiver, in place of its finished colour. Untagged parts keep their own.
      if (id.endsWith('/src/campaign-weather.ts')) {
        return inject(code, "fragment = after(fragment, '#include <aomap_fragment>', SHEEN);", `
          fragment = after(fragment, '#include <aomap_fragment>', SHEEN);
          if (window.wetView) fragment = after(fragment, '#include <opaque_fragment>', \`
            #ifdef SZ_WET_GRID
              int szShown = int(texture2D(szRoles, vMapUv * szRoleUv.xy + szRoleUv.zw).r * 255.0 + 0.5);
            #else
              int szShown = vWetUp > 0.55 ? int(vWetRole + 0.5) : 0;
            #endif
            const vec3 SZ_SHOW[8] = vec3[8](vec3(.02), vec3(.06, .22, .72), vec3(.67, .11, .05), vec3(.81, .72, .4),
              vec3(.31, .12, .03), vec3(.13, .45, .08), vec3(.05, .59, .61), vec3(.4, .19, .74));
            gl_FragColor.rgb = \${window.wetView === 'roles' ? 'SZ_SHOW[szShown]' : 'vec3(1.0 - szWetNow.x, szWetNow.y * 2.0, 1.0 - szWetNow.w)'};\`);`);
      }
      if (id.endsWith('/src/campaign-horizon.ts')) {
        return inject(code, 'prepareLoadingTiles(scene, this.slice, city);',
          'if (!window.skipLoadingLinks) { const began = performance.now(); prepareLoadingTiles(scene, this.slice, city); window.joinMs += performance.now() - began; }');
      }
      // C1's own bypass. The layout still resolves its groups; only their ground is left out.
      if (id.endsWith('/src/campaign-ground.ts')) {
        return inject(code, 'own = treated(layout.groups);',
          'own = treated(window.skipNeighbourhoods ? [] : layout.groups);')
          .replace('paintNeighbourhoods(ctx, layout.groups, scale, writer);', 'if (!window.skipNeighbourhoods) $&');
      }
      if (id.endsWith('/src/campaign-aprons.ts')) {
        return inject(code, 'const links = linksFor(scene, slice, city, lanes, clearLink);',
          'const began = performance.now(); const links = window.skipLoadingLinks ? [] : linksFor(scene, slice, city, lanes, clearLink); window.joinMs += performance.now() - began;');
      }
      // Test-only records from emitted transforms. Collect on the second tour return,
      // outside first-frame and warm timing. Do not derive heights from terrain here.
      if (id.endsWith('/src/campaign-houses.ts')) {
        const wall = code.match(/walling\.add\([^;]+;/)?.[0];
        if (!wall) throw Error('Update house inspection probe');
        return inject(code, wall, wall + `
          window.footings?.houses.push({ id: p.id, matrix: walling.rows.at(-1).m.elements });`);
      }
      if (courtBays && id.endsWith('/src/campaign-walls.ts')) {
        // Eligible walk-ups have no podium. A negative podium height marks the long faces for this trial.
        code = inject(code, 'this.style.push(solidFace ? 0 : spec.podiumBandM,',
          'this.style.push(solidFace ? 0 : spec.courtRelief && !endFace ? -1 : spec.podiumBandM,');
        const relief = 'szWallMod *= 1.0 - 0.14 * szRelief * szVisStair;';
        return inject(code, relief, relief + `
          if (vStyle.x < -0.5) {
            float band = smoothstep(0.06, 0.20, szFrac.x) * (1.0 - smoothstep(0.80, 0.94, szFrac.x));
            szWallMod *= 1.0 - 0.42 * szInStair * mix(0.75, band, szVisX) * szVisStair;
          }`);
      }
      if (id.endsWith('/src/campaign-model.ts')) {
        if (courtBays) {
          const ends = 'solidEnds: hasIndustrialGables(arch, p),';
          code = inject(code, ends, ends + ' courtRelief: court,');
          code = inject(code, 'const pieces = court ? courtStairs(original, w, d) : original;', 'const pieces = original;');
        }
        code = inject(code, 'const courtTrial = false;', courtBays ? 'const courtTrial = true;' : 'const courtTrial = !!window.courtTrial;');
        code = inject(code, 'const hallCrowns = true;', "const hallCrowns = window.hallCrowns !== 'original';");
        code = inject(code, "kit.box('#818883', x, top - thickness",
          "kit.box(window.hallCrowns === 'pale' ? '#acb3a7' : '#818883', x, top - thickness");
        const base = 'const { level, drop } = footing(x, z, w, d, yaw);';
        code = inject(code, base, base + `
          const before = window.footings && kit.parts.get('box')?.matrices.length;`);
        code = inject(code, '  return level;', `
          if (window.footings) {
            const boxes = kit.parts.get('box')?.matrices;
            window.footings.last = { x, z, w, d, yaw, seat: kit.seat,
              support: boxes?.length > (before ?? 0) ? boxes.at(-1).elements : undefined };
          }
          return level;`);
        code = inject(code, 'levels.set(p, level);', `levels.set(p, level);
          window.footings?.plots.push({ id: p.id, ...window.footings.last, level });`);
        code = inject(code, 'const plain = lod.band', `
          if (window.footings && l.size) window.footings.landmarks.push({ id: l.id, ...window.footings.last });
          const plain = lod.band`);
        // Suppress only the hosted sign geometry. Leave its host, reservation,
        // clearance checks and place directory untouched.
        code = inject(code, 'const shafts = wallBatch?.finish(model, true, useVectorAo);',
          'const shafts = wallBatch?.finish(model, true, useVectorAo, !!window.c2Control);');
        return inject(code, 'for (const l of sites) {', `for (const l of sites) {
          if (window.hideShopSigns && l.kit === 'guanghua-shop-signs') continue;`);
      }
      if (id.endsWith('/src/campaign-architecture.ts')) {
        return inject(code, "return arch.familyId === 'industrial_shed' && p.roof !== 'terrace';",
          "return !window.c2Control && arch.familyId === 'industrial_shed' && p.roof !== 'terrace';");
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
      code = inject(code, "const land = new T.Group().add(terrain(scene, slice, city, surfaces));",
        `rebuild.terrain = true;
        if (surfaces) surfaces.replay = (ground, tile) => {
          horizon.replaySurfaces(scene, tile);
          return ground(scene, slice, city);
        };
        const land = new T.Group().add(terrain(scene, slice, city, surfaces));`);
      code = inject(code, 'visible = { lod, model: cityModel(scene, slice, board.city, lod, life.rail, true, ambientMode, ambientFocus, true) };',
        `rebuild.model = true; if (window.footings) window.footings.lod = lod;\n        visible = { lod, model: cityModel(scene, slice, board.city, lod, life.rail, !window.simpleWalls, ambientMode, ambientFocus, true) };`);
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
        const {calls, triangles, lines} = renderer.info.render;
        if (gl.getError() !== gl.NO_ERROR) throw Error('WebGL readback failed');
        const programs = renderer.info.programs;
        const wallProgram = programs.some(p => p.cacheKey.includes('campaign-walls-'));
        window.samples.push({ms, ...(surfaces instanceof Weather ? {roleUploads: {...surfaces.uploads}} : {}), ambientBakeMs: lastAmbientBakeMs, ambientGroundMs, programs: programs.length, wallProgram, phases, calls, triangles, lines, centre, scale:lod.scale, rebuild,
          horizon: horizon.group.visible ? horizon.triangles : 0, memory: {...renderer.info.memory},
          pick:view.pick([640,360],scene.state.grid,board.centre)});
      `);
    },
  }],
});
await server.listen();
console.log('http://127.0.0.1:' + server.httpServer.address().port);
