"""P0 Luohu navigation timings. Use --capture separately to save the first wide frame and settled view."""
import argparse
import base64
import json
import math
from pathlib import Path
import statistics
import subprocess

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
VIEWPORT = dict(width=1440, height=900)
RUN = """async ({path, capture, viewport}) => {
  const {fixtures} = await import(path);
  const {createLiveView} = await import('/src/campaign-three.ts');
  const {slice, cases} = await fixtures();
  const {scene, focus} = cases.find(f => f.name === 'luohu-1988');
  const samples = [], frames = [], phases = {}, images = {}, canvas = document.querySelector('canvas');
  let phase, done, resources;
  function begin(name) {
    phase = name;
    phases[name] = {start: performance.now()};
  }
  function finish() {
    phases[phase].end = performance.now();
    phases[phase].resources = resources;
  }
  const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
  function settled() {
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        const recent = samples.filter(([, t]) => t >= performance.now() - 1000);
        const counts = key => recent.filter(([kind]) => kind === key).length;
        reject(Error('No complete frame for ' + phase + ' ' + JSON.stringify({
          visibility: document.visibilityState, rafLastSecond: counts('raf'), paintsLastSecond: counts('paint'),
          lastFrame: frames.at(-1), lastSubmissionResources: resources
        })));
      }, 30000);
      done = () => { clearTimeout(timeout); resolve(); };
    });
  }

  window.record = (key, t) => samples.push([key, t, performance.now() - t]);
  window.measure = (key, fn) => {
    const t = performance.now(), value = fn();
    record(key, t);
    return value;
  };
  window.submitted = (kind, start, target, info, camera, baker) => {
    record(kind, start);
    if (target.width !== viewport.width || target.height !== viewport.height || Math.abs(devicePixelRatio - 1) > 1e-5 ||
        target.clientWidth !== target.width || target.clientHeight !== target.height) throw Error('Resolution changed to ' + target.width + 'x' + target.height + ' at ' + innerWidth + 'x' + innerHeight + ' DPR ' + devicePixelRatio);
    resources = {...info.memory, programs: info.programs.length, workerBusy: baker.busy !== undefined,
                 workerFallback: baker.disabled};
    frames.push({phase, kind, start, calls: info.render.calls, triangles: info.render.triangles,
                 position: camera.position.toArray(), halfWidth: camera.right, width: target.width,
                 height: target.height});
    if (capture && phase === 'zoom' && !images[kind]) images[kind] = target.toDataURL();
    if (kind === 'complete' && done) { done(); done = null; }
  };
  // Sync query latency includes waiting for the driver and earlier work.
  const gl = WebGL2RenderingContext.prototype;
  for (const key of ['getProgramInfoLog', 'getProgramParameter', 'getUniformLocation']) {
    const original = gl[key];
    gl[key] = function(...args) {
      const t = performance.now(), value = original.apply(this, args);
      if (performance.now() - t >= 1) record(key, t);
      return value;
    };
  }
  const long = entries => entries.forEach(e => samples.push(['longTask', e.startTime, e.duration]));
  const observer = new PerformanceObserver(list => long(list.getEntries()));
  observer.observe({type:'longtask'});
  function tick(t) { samples.push(['raf',t,0]); requestAnimationFrame(tick); }
  await new Promise(requestAnimationFrame);
  requestAnimationFrame(tick);
  begin('open');
  const live = createLiveView(canvas, slice, {hover(){}, click(){}, drag(){}}, focus,
    () => {throw Error('3D unavailable')});
  live.setPresentation({mode:'city', showZones:false});
  let ready = settled();
  live.setScene(scene);
  live.jump(focus);
  await ready;
  finish();
  const context = canvas.getContext('webgl2');
  const adapter = context.getParameter(context.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL);
  if (/swiftshader|llvmpipe|software|basic render/i.test(adapter)) throw Error('Hardware required: ' + adapter);
  await sleep(3000);
  begin('idle'); await sleep(1000); finish();
  begin('zoom');
  ready = settled();
  live.zoomBy(.39, true);
  await ready;
  finish();
  if (!capture) {
    begin('steer');
    live.steer(1, 0);
    await sleep(3600);
    finish();
    begin('release');
    ready = settled();
    live.steer(0, 0);
    await ready;
    finish();
  }
  await sleep(150); // allow delayed long-task observer delivery
  long(observer.takeRecords());
  observer.disconnect();
  live.dispose();
  return {adapter, dpr: devicePixelRatio, phases, samples, images, frames,
          motion: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'reduce' : 'normal',
          route: {focus, zoomFactor: .39, steer: capture ? null : [1,0], holdMs: capture ? 0 : 3600}};
}"""


def stats(values):
    ordered = sorted(values)
    if not ordered:
        return {'count': 0}
    return dict(count=len(values), total=sum(values), median=statistics.median(values),
                p95=ordered[math.ceil(len(values) * .95) - 1], max=ordered[-1],
                **{f'over{ms}': sum(t > ms for t in values) for ms in (33, 50, 100)})


def summarize(data):
    for name, phase in data['phases'].items():
        start = phase['start']
        rows = sorted((t, k, dt) for k, t, dt in data['samples'] if start <= t < phase['end'])
        for key in ['raf', 'submission']:
            times = [t for t, k, _ in rows if k == 'raf'] if key == 'raf' else [
                t for t, k, _ in rows if k in ('preview', 'complete')]
            phase[key + 'Count'] = len(times)
            phase[key + 'Gaps'] = stats([b - a for a, b in zip(times, times[1:])])
        for key in ('preview', 'complete'):
            ends = [t + dt - start for t, k, dt in rows if k == key]
            if ends:
                phase[key + 'Ms'] = ends[0]
        phase['durations'] = {k: stats([dt for _, kind, dt in rows if kind == k])
                              for k in sorted({k for _, k, _ in rows} - {'raf'})}
        print(name, 'raf', phase['rafCount'], 'submissions', phase['submissionCount'],
              'preview/complete ms', phase.get('previewMs'), phase.get('completeMs'),
              'max paint ms', phase['durations'].get('paint', {}).get('max'))
        if name in ('zoom', 'steer') and 'previewMs' not in phase:
            raise RuntimeError(f'Missing {name} preview')
    if not data['phases']['zoom']['durations'].get('advance'):
        raise RuntimeError('Expected staged zoom preparation')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('name')
    parser.add_argument('--capture', action='store_true', help='Visual check only, skips held keys and adds PNG readbacks')
    parser.add_argument('--rail-preview', action='store_true', help='Enable the P1 railway pilot')
    args = parser.parse_args()
    if Path(args.name).name != args.name or args.name in ('', '..'):
        parser.error('Use a new run name without a directory')
    def git(*args):
        return subprocess.check_output(['git', *args], cwd=ROOT, text=True).strip()
    revision = dict(commit=git('rev-parse', 'HEAD'), branch=git('branch', '--show-current'),
                    dirty=bool(git('status', '--porcelain')))
    out = ROOT / 'build/campaign-3d' / args.name
    out.mkdir(parents=True, exist_ok=False)
    command = ['node', 'scripts/campaign-3d/navigation.mjs']
    if args.rail_preview:
        command.append('--rail-preview')
    server = subprocess.Popen(command, cwd=ROOT, stdout=subprocess.PIPE, text=True)
    try:
        url = next(line.strip() for line in server.stdout if line.startswith('http://'))
        with sync_playwright() as pw:
            browser = pw.chromium.launch(channel='chrome', headless=False, args=['--use-angle=d3d11'])
            page = browser.new_page(viewport=VIEWPORT, device_scale_factor=1, reduced_motion='reduce')
            errors = []
            def error(message):
                errors.append(str(message))
                print(message, flush=True)
            page.on('pageerror', error)
            page.on('console', lambda m: error(m.text) if m.type == 'error' else None)
            page.goto(url + 'navigation.html')
            data = page.evaluate(RUN, dict(path='/@fs/' + Path(__file__).with_name('fixtures.js').resolve().as_posix(),
                                           capture=args.capture, viewport=VIEWPORT))
            data.update(browser=browser.version, viewport=VIEWPORT, capture=args.capture, fixture='luohu-1988',
                        railPreview=args.rail_preview, light='day', presentation='city', **revision)
            browser.close()
            if errors:
                raise RuntimeError(errors)
        images = data.pop('images')
        if args.capture:
            for key, filename in [('preview', 'zoom-preview.png'), ('complete', 'zoom-settled.png')]:
                (out / filename).write_bytes(base64.b64decode(images[key].split(',')[1]))
        print(data['adapter'])
        summarize(data)
        (out / 'navigation.json').write_text(json.dumps(data, indent=2), encoding='utf8')
    finally:
        server.terminate()
        server.wait()


if __name__ == '__main__':
    main()
