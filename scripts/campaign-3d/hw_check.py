"""Windows hardware WebGL shader & first-paint check (campaign-3d.md §1).
Compares the shaded WallBatch path against --simple-walls in fresh normal Chrome sessions.
Do not compare these hardware timings against the SwiftShader baseline."""
import json
import subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
VIEWS = ['overview', 'luohu-1988', 'wide-1988']

EVAL_JS = """async ({ fixturesPath, simple }) => {
  const [{ fixtures }, { createLiveView }, { DEFAULT_CROWD_STYLE }, { DEFAULT_DAYLIGHT }] = await Promise.all([
    import(fixturesPath),
    import('/src/campaign-three.ts'),
    import('/src/street-colours.ts'),
    import('/src/campaign-daylight.ts'),
  ]);
  const { slice, cases } = await fixtures();
  const results = [];
  for (const name of ['overview', 'luohu-1988', 'wide-1988']) {
    const { scene, focus, scale } = cases.find(c => c.name === name);
    const canvas = document.createElement('canvas');
    canvas.id = 'city';
    document.querySelector('main').replaceChildren(canvas);
    window.samples = [];
    window.simpleWalls = simple;
    let lost = false, failed = false;
    canvas.addEventListener('webglcontextlost', () => { lost = true; });
    const live = createLiveView(canvas, slice, {}, focus, () => { failed = true; }, DEFAULT_CROWD_STYLE, DEFAULT_DAYLIGHT);
    live.setPresentation({ mode: 'city', showZones: false });
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    const gl = canvas.getContext('webgl2');
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
    const parallel = !!gl.getExtension('KHR_parallel_shader_compile');
    live.setScene(scene);
    live.zoomBy(scale / 1.24);
    live.jump(focus);
    await new Promise(r => requestAnimationFrame(r));
    const first = window.samples.at(-1);
    const warm = [];
    for (let i = 0; i < 5; i++) {
      live.setScene(scene);
      await new Promise(r => requestAnimationFrame(r));
      warm.push(window.samples.at(-1).ms);
    }
    live.dispose();
    warm.sort((a, b) => a - b);
    results.push({
      name, renderer, parallel, lost, failed,
      firstMs: Math.round(first.ms),
      warmMedMs: Math.round(warm[2]),
      programs: first.memory.programs,
      calls: first.calls,
      tris: first.triangles,
      phases: first.phases,
    });
  }
  return results;
}"""


def main():
    server = subprocess.Popen(['node', 'scripts/campaign-3d/server.mjs'], cwd=ROOT, stdout=subprocess.PIPE, text=True)
    try:
        url = server.stdout.readline().strip()
        if not url.startswith('http://127.0.0.1:'):
            raise RuntimeError('Vite startup failed: ' + url)
        fixtures_path = '/@fs/' + (ROOT / 'scripts/campaign-3d/fixtures.js').resolve().as_posix()
        with sync_playwright() as pw:
            for label, simple in [('wall-shader', False), ('simple-walls', True)]:
                browser = pw.chromium.launch(channel='chrome', headless=False)
                page = browser.new_page(viewport={'width': 1280, 'height': 720}, device_scale_factor=1, reduced_motion='reduce')
                errors = []
                page.on('pageerror', lambda e: errors.append(str(e)))
                page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
                page.goto(url + '/probe.html')
                res = page.evaluate(EVAL_JS, {'fixturesPath': fixtures_path, 'simple': simple})
                print(f'=== HARDWARE {label} (chrome={browser.version}, errors={errors}) ===', flush=True)
                for r in res:
                    ph = ' '.join(f'{k}:{v:.0f}' for k, v in r['phases'].items())
                    print(f"  {r['name']:12} first={r['firstMs']:4d}ms warm={r['warmMedMs']:3d}ms progs={r['programs']} lost={r['lost']} fail={r['failed']} parallel={r['parallel']} | {r['renderer']} | {ph}", flush=True)
                browser.close()
                if errors or any(r['lost'] or r['failed'] for r in res):
                    raise SystemExit(1)
    finally:
        server.terminate()
        server.wait()


if __name__ == '__main__':
    main()
