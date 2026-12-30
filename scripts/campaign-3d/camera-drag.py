"""Measure JavaScript paint intervals in a fixed Luohu pan on Windows Chrome."""
import argparse
import hashlib
import statistics
import subprocess
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
SETUP = """async path => {
  window.times = []; window.stages = []; window.previews = []; window.events = {};
  const {fixtures} = await import(path);
  const {createLiveView} = await import('/src/campaign-three.ts');
  const {slice, cases} = await fixtures();
  const {scene, focus} = cases.find(f => f.name === 'luohu-1988');
  const canvas = document.querySelector('canvas');
  window.live = createLiveView(canvas, slice, {hover(){}, click(){}, drag(){}}, focus,
    () => {window.failed = true});
  live.setPresentation({mode:'city', showZones:false});
  await new Promise(requestAnimationFrame);
  live.setScene(scene);
  live.jump(focus);
  const gl = canvas.getContext('webgl2');
  return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL);
}"""


def measure(page, x, output, interrupt, capture):
    page.mouse.move(x, 360)
    page.mouse.down(button='right')
    page.evaluate('times=[];stages=[];previews=[];events={};finished=false')
    page.mouse.move(1280-x, 360, steps=40)
    if capture:
        page.screenshot(path=output.with_name(output.stem + '-pan.png'))
    release = page.evaluate('performance.now()')
    page.mouse.up(button='right')
    if interrupt == 'shadow':
        page.wait_for_function('!!events.shadow || !!window.failed || finished', timeout=20000)
        if page.evaluate('finished || !events.shadow'):
            raise RuntimeError('Missed the pending shadow swap')
    elif interrupt:
        page.wait_for_timeout(270)
    else:
        page.wait_for_function('window.finished === true || !!window.failed', timeout=20000)
    paints = page.evaluate('times')
    frames = [v for v in paints if v[0] < release]
    rest = [[round(t-release), round(dt)] for t, dt, _ in paints if t >= release]
    gaps = sorted(r[0]-l[0] for l, r in zip(frames, frames[1:]))
    if not gaps or not rest or page.evaluate('!!window.failed'):
        raise RuntimeError('Missing drag or release paints, or WebGL failed')
    print('paints', len(frames), 'median/p95/max ms',
          [round(v) for v in (statistics.median(gaps), gaps[int(.95*len(gaps))], max(gaps))],
          'widths', sorted({v[2] for v in paints}), 'after [offset, duration]', rest)
    print('steps >20 ms', page.evaluate('stages.filter(v=>v[1]>20).map(([k,t])=>[k,Math.round(t)])'))
    print('preview and worker ms', page.evaluate("""release => {
      const shown = previews.find(([,m,a]) => {
        for (let i=0; i<a.length; i+=3) {
          const axis = j => a[i]*m[j] + a[i+1]*m[4+j] + a[i+2]*m[8+j] + m[12+j];
          if (Math.abs(axis(0)) < 1 && Math.abs(axis(1)) < 1 && Math.abs(axis(2)) < 1) return true;
        }
      });
      return {firstInViewFromPan: shown ? Math.round(shown[0]-times[0][0]) : null,
        beforeRelease: shown ? Math.round(release-shown[0]) : null,
        layout: Math.round(events.layout-release), shadow: Math.round(events.shadow-release), ground: Math.round(events.ground-release),
        derivePaintRead: events.worker?.map(Math.round)};
    }""", release))
    if interrupt:
        return
    print(output.name, hashlib.sha256(page.screenshot(path=output)).hexdigest())


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--interrupt', action='store_true', help='reverse during the first rebuild')
    parser.add_argument('--light', choices=['evening', 'rain'])
    parser.add_argument('--fallback', action='store_true')
    parser.add_argument('--zoom', action='store_true', help='also test wheel and interactive zoom')
    parser.add_argument('--profile', action='store_true', help='force worker canvas flushes after terrain layers for diagnosis only')
    parser.add_argument('--capture', action='store_true', help='save the in-motion picture, separately from timings')
    parser.add_argument('--interrupt-shadow', action='store_true', help='reverse after shadow generation, before terrain swap')
    parser.add_argument('--repeat', action='store_true', help='warm both directions, then compare two more round trips')
    args = parser.parse_args()
    out = ROOT / 'build/campaign-3d/camera-drag'
    out.mkdir(parents=True, exist_ok=True)
    mode = 'interrupt' if args.interrupt else 'current'
    if args.interrupt_shadow:
        mode = 'shadow-interrupt'
    if args.capture:
        mode += '-capture'
    if args.light:
        mode += '-' + args.light
    if args.fallback:
        mode += '-fallback'
    cmd = ['node', 'scripts/campaign-3d/camera-drag.mjs']
    if args.profile:
        cmd.append('--profile')
    server = subprocess.Popen(cmd, cwd=ROOT, stdout=subprocess.PIPE, text=True)
    try:
        url = next(line.strip() for line in server.stdout if line.startswith('http://'))
        with sync_playwright() as pw:
            browser = pw.chromium.launch(channel='chrome', headless=False, args=['--use-angle=d3d11'])
            page = browser.new_page(viewport={'width': 1280, 'height': 720}, reduced_motion='reduce')
            errors = []
            page.on('console', lambda msg: print(msg.text) if msg.type in ('warning', 'error') else None)
            page.on('pageerror', lambda error: errors.append(str(error)))
            if args.fallback:
                page.add_init_script('window.Worker = undefined')
            page.goto(url+'bench.html')
            print(page.evaluate(SETUP, '/@fs/'+(ROOT/'scripts/campaign-3d/fixtures.js').as_posix()))
            if args.light:
                page.evaluate('id => live.setDaylight(id)', args.light)
            page.wait_for_timeout(4000)
            first = {}
            # The first return can compile additional material variants.
            for cycle in range(3 if args.repeat else 1):
                for i, x in enumerate([300, 980]):
                    interrupt = 'shadow' if args.interrupt_shadow else args.interrupt
                    suffix = f'-repeat{cycle}' if cycle else ''
                    measure(page, x, out/f'{mode}{suffix}-{i}.png', i == 0 and interrupt, args.capture)
                    if i == 0 and interrupt:
                        continue
                    memory = page.evaluate('resources()')
                    print('settled', memory)
                    if cycle == 2 and memory != first[i]:
                        raise RuntimeError(f'Resource counts changed from {first[i]} to {memory}')
                    first[i] = memory
            if args.zoom:
                page.evaluate('times=[];finished=false')
                for _ in range(4):
                    page.mouse.wheel(0, -95)
                page.wait_for_function('window.finished === true')
                print('wheel paints', page.evaluate('times.length'))
                page.evaluate('times=[];finished=false;live.zoomBy(Math.exp(-380 * 0.0015),true)')
                page.wait_for_function('window.finished === true')
                print('zoom control paints', page.evaluate('times.length'))
            if page.evaluate('!!window.failed'):
                raise RuntimeError('WebGL failed')
            browser.close()
            if errors:
                raise RuntimeError(errors)
    finally:
        server.terminate()
        server.wait()


if __name__ == '__main__':
    main()
