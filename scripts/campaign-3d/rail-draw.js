// Diagnostic only. Paired submissions of the same first wide frame. Collect
// timer queries later, never synchronously read pixels or force GPU completion.
export function sampleDraws(renderer, world, camera, rail) {
  if (!rail?.visible) throw Error('Expected a visible railway preview');
  const gl = renderer.getContext();
  const ext = gl.getExtension('EXT_disjoint_timer_query_webgl2');
  if (ext) gl.getParameter(ext.GPU_DISJOINT_EXT);
  const trials = [];
  try {
    for (let pair = -2; pair < 24; pair++) {
      for (const shown of pair % 2 ? [true, false] : [false, true]) {
        rail.visible = shown;
        const query = ext && pair >= 0 && gl.createQuery();
        if (query) gl.beginQuery(ext.TIME_ELAPSED_EXT, query);
        const start = performance.now();
        renderer.render(world, camera);
        const cpuMs = performance.now() - start;
        if (query) gl.endQuery(ext.TIME_ELAPSED_EXT);
        const {calls, triangles} = renderer.info.render;
        if (pair >= 0) trials.push({pair, shown, cpuMs, calls, triangles, query});
      }
    }
  } finally {
    rail.visible = true;
  }
  return async () => {
    let disjoint = false;
    for (let i = 0; ext && i < 120; i++) {
      if (gl.getParameter(ext.GPU_DISJOINT_EXT)) { disjoint = true; break; }
      if (trials.every(t => t.query && gl.getQueryParameter(t.query, gl.QUERY_RESULT_AVAILABLE))) break;
      await new Promise(requestAnimationFrame);
    }
    const samples = trials.map(({query, ...row}) => {
      const gpuMs = !disjoint && query && gl.getQueryParameter(query, gl.QUERY_RESULT_AVAILABLE)
        ? gl.getQueryParameter(query, gl.QUERY_RESULT) / 1e6 : null;
      if (query) gl.deleteQuery(query);
      return {...row, gpuMs};
    });
    return {timerSupported: !!ext, disjoint, samples};
  };
}

// Work on throwaway models after the real build has warmed the height cache.
// Keep the real scene and its wall list untouched. Exclude cleanup from timing.
export function sampleBuilds(build) {
  const samples = [];
  for (let pair = -2; pair < 24; pair++) {
    for (const enabled of pair % 2 ? [true, false] : [false, true]) {
      const start = performance.now();
      const model = build(enabled);
      const cpuMs = performance.now() - start;
      if (!!model.getObjectByName('rail-preview') !== enabled) throw Error('Wrong build treatment');
      if (pair >= 0) samples.push({pair, enabled, cpuMs});
      const materials = new Set();
      model.traverse(obj => {
        if (!obj.isMesh) return;
        if (obj.isInstancedMesh) obj.dispose();
        obj.geometry.dispose();
        materials.add(obj.material);
      });
      for (const material of materials) material.dispose();
    }
  }
  return samples;
}
