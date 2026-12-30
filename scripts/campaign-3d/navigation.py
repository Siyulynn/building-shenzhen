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
RUN = """async ({path, capture, viewport, fixture, groundStudy, drawStudy, light, coldZoom, repeatZoom, delayMs, noParallel, zoomOnly}) => {
  const {fixtures} = await import(path);
  const {createLiveView} = await import('/src/campaign-three.ts');
  const {daylightFor} = await import('/src/campaign-daylight.ts');
  const {slice, cases} = await fixtures();
  const {scene, focus} = cases.find(f => f.name === fixture);
  const samples = [], frames = [], phases = {}, images = {}, canvas = document.querySelector('canvas');
  let phase, done, resources;
  if (groundStudy) {
    const {study} = await import(path.replace('fixtures.js', 'ground-study.js'));
    window.auditGround = (renderer, world, camera, mesh) => {
      if (phase === 'zoom' && !images.mask) study(renderer, world, camera, mesh, scene, slice, images);
    };
  }
  let collect;
  const buildPairs = {};
  if (drawStudy) {
    const {sampleDraws, sampleBuilds} = await import(path.replace('fixtures.js', 'rail-draw.js'));
    window.auditBuilds = build => {
      buildPairs[phase] ??= sampleBuilds(build);
    };
    window.auditDraws = (...args) => {
      if (phase === 'zoom' && !collect) collect = sampleDraws(...args);
    };
  }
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
  window.submitted = (kind, start, target, info, camera, baker, backdrop) => {
    record(kind, start);
    if (target.width !== viewport.width || target.height !== viewport.height || Math.abs(devicePixelRatio - 1) > 1e-5 ||
        target.clientWidth !== target.width || target.clientHeight !== target.height) throw Error('Resolution changed to ' + target.width + 'x' + target.height + ' at ' + innerWidth + 'x' + innerHeight + ' DPR ' + devicePixelRatio);
    resources = {...info.memory, programs: info.programs.length, workerBusy: baker.busy !== undefined,
                 workerFallback: baker.disabled};
    frames.push({phase, kind, start, backdropVisible: backdrop.visible,
                 cachedGround: backdrop.visible && backdrop.material.isMeshStandardMaterial === true,
                 calls: info.render.calls, triangles: info.render.triangles,
                 position: camera.position.toArray(), halfWidth: camera.right, width: target.width,
                 height: target.height});
    if (capture && phase === 'zoom' && !images[kind]) images[kind] = target.toDataURL();
    if (kind === 'complete' && done) { done(); done = null; }
  };
  // Sync query latency includes waiting for the driver and earlier work.
  const gl = WebGL2RenderingContext.prototype;
  if (noParallel) {
    const original = gl.getExtension;
    gl.getExtension = function(name) {
      return name === 'KHR_parallel_shader_compile' ? null : original.call(this, name);
    };
  }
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
    () => {throw Error('3D unavailable')}, undefined, daylightFor(light, scene.state));
  live.setPresentation({mode:'city', showZones:false});
  let ready = settled();
  live.setScene(scene);
  live.jump(focus);
  await ready;
  finish();
  const context = canvas.getContext('webgl2');
  const adapter = context.getParameter(context.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL);
  if (/swiftshader|llvmpipe|software|basic render/i.test(adapter)) throw Error('Hardware required: ' + adapter);
  const parallel = !!context.getExtension('KHR_parallel_shader_compile');
  if (delayMs !== null) await sleep(delayMs);
  else if (!coldZoom) {
    await sleep(3000);
    begin('idle'); await sleep(1000); finish();
  }
  begin('zoom');
  ready = settled();
  live.zoomBy(.39, true);
  await ready;
  finish();
  if (repeatZoom) {
    for (let i = 1; i <= 3; i++) {
      for (const [label, factor] of [['in', 1/.39], ['out', .39]]) {
        begin(label+i);
        ready = settled();
        live.zoomBy(factor, true);
        await ready;
        finish();
      }
    }
  }
  if (!capture && !drawStudy && !repeatZoom && !zoomOnly) {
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
  const drawPairs = drawStudy ? await collect() : null;
  live.dispose();
  return {adapter, parallel, dpr: devicePixelRatio, phases, samples, images, frames, drawPairs, buildPairs,
          motion: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'reduce' : 'normal',
          route: {focus, zoomFactor: .39, steer: capture || drawStudy || repeatZoom || zoomOnly ? null : [1,0], holdMs: capture || drawStudy || repeatZoom || zoomOnly ? 0 : 3600}};
}"""


def stats(values):
    ordered = sorted(values)
    if not ordered:
        return {'count': 0}
    return dict(count=len(values), total=sum(values), median=statistics.median(values),
                p95=ordered[math.ceil(len(values) * .95) - 1], max=ordered[-1],
                **{f'over{ms}': sum(t > ms for t in values) for ms in (33, 50, 100)})


def backdrop_errors(out):
    from PIL import Image
    def pixels(key):
        with Image.open(out / f'zoom-{key}.png') as im:
            if im.size != (VIEWPORT['width'], VIEWPORT['height']):
                raise RuntimeError('Unexpected image size')
            return im.convert('RGB').tobytes()

    before, after, settled, mask = map(pixels, ('preview', 'study', 'settled', 'mask'))
    count = old = new = 0
    for i in range(0, len(mask), 3):
        if mask[i] > 245 and mask[i+1] < 10 and mask[i+2] > 245:
            count += 1
            for j in range(i, i+3):
                old += abs(before[j] - settled[j])
                new += abs(after[j] - settled[j])
        elif before[i:i+3] == mask[i:i+3] and before[i:i+3] != after[i:i+3]:
            if any(abs(before[j] - after[j]) > 3 for j in range(i, i+3)):
                raise RuntimeError('Study changed retained detail')
    if not count:
        raise RuntimeError('No visible backdrop pixels')
    return dict(pixels=count, fraction=3*count/len(mask), previewMae=old/(3*count), studyMae=new/(3*count))


def paired_cost(rows, flag, metric):
    # Keep each pair together even when the visible treatment goes first.
    a, b = ({r['pair']: r[metric] for r in rows if r[flag] == state} for state in (False, True))
    if len(a) != 24 or a.keys() != b.keys() or len(rows) != 48:
        raise RuntimeError('Incomplete railway comparison')
    if None in a.values() or None in b.values():
        return None
    return statistics.median(b[i] - a[i] for i in a)


def summarize(data):
    # Idle preparation can run in the gap between the first frame and the idle control.
    durations = [dt for key, _, dt in data['samples'] if key == 'groundSlice']
    data['groundSlices'] = stats(durations) if durations else dict(count=0, max=0, total=0)
    pre = [row for row in data['samples'] if data['phases']['open']['end'] <= row[1] < data['phases']['zoom']['start']]
    data['stationary'] = {kind: stats([dt for k, _, dt in pre if k == kind])
                          for kind in ['groundSlice', 'longTask', 'getProgramInfoLog']}
    if 'shaderWarmup' in data:
        opening = data['phases']['open']
        for kind in ('shaderWarmup', 'fallbackWarmup'):
            starts = [t for k, t, _ in data['samples'] if k == kind]
            if len(starts) != int(data['shaderWarmup']) or any(not opening['start'] <= t < opening['end'] for t in starts):
                raise RuntimeError(f'Unexpected {kind} scheduling')
    if data.get('groundCache') is not None:
        if any(f['backdropVisible'] and f['kind'] == 'complete' for f in data['frames']):
            raise RuntimeError('Backdrop visible on a detailed draw')
        previews = [f for f in data['frames'] if f['phase'] == 'zoom' and f['kind'] == 'preview']
        if not previews or not previews[0]['backdropVisible'] or (
                data.get('delayMs') is None and previews[0]['cachedGround'] != (data['groundCache'] and not data['coldZoom'])):
            raise RuntimeError('Unexpected initial zoom ground')
        if any(k == 'groundSlice' and p['start'] <= t < p['end'] for k, t, _ in data['samples']
               for name, p in data['phases'].items() if name not in ('open', 'idle')):
            raise RuntimeError('Backdrop preparation during motion')
        if data.get('repeatZoom'):
            warm = [data['phases'][f'out{i}']['resources'] for i in range(1, 4)]
            if any(r != warm[0] for r in warm[1:]):
                raise RuntimeError(f'Unstable wide return counts {warm}')
    if data.get('drawPairs'):
        draws = data['drawPairs']['samples']
        costs = {key: paired_cost(data['buildPairs'][key], 'enabled', 'cpuMs') for key in ('open', 'zoom')}
        costs.update({key: paired_cost(draws, 'shown', key) for key in ('cpuMs', 'gpuMs')})
        data['medianPairedDeltaMs'] = costs
        print('Fixed-camera paired differences in ms', costs)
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
    if 'shaderWarmup' in data:
        zoom = data['phases']['zoom']
        data['openingToPreviewMs'] = zoom['start'] + zoom['previewMs'] - opening['start']
        data['openingToDetailMs'] = zoom['start'] + zoom['completeMs'] - opening['start']
    if not data['phases']['open']['durations'].get('railModel'):
        raise RuntimeError('Missing rail build timing')
    if not data['phases']['zoom']['durations'].get('advance'):
        raise RuntimeError('Expected staged zoom preparation')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('name')
    parser.add_argument('--capture', action='store_true', help='Visual check only, skips held keys and adds PNG readbacks')
    rail = parser.add_mutually_exclusive_group()
    rail.add_argument('--rail-build-only', action='store_true', help='Build the railway pilot but suppress both motion draws')
    rail.add_argument('--rail-preview', action='store_true', help='Enable the P1 railway pilot')
    rail.add_argument('--rail-draw-study', action='store_true', help='Pair repeated builds and draws at a fixed camera')
    parser.add_argument('--zoom-only', action='store_true', help='Stop after zoom settlement')
    parser.add_argument('--no-shader-warmup', action='store_true', help='Control without initial shader linking')
    parser.add_argument('--trace-shaders', action='store_true', help='Attribute slow first preview draws to materials')
    parser.add_argument('--no-ground-cache', action='store_true', help='Use the coarse relief control during motion')
    parser.add_argument('--repeat-zoom', action='store_true', help='Repeat three close/wide cycles and check resource stability')
    parser.add_argument('--no-parallel', action='store_true', help='Hide the parallel compile extension from Three')
    wait = parser.add_mutually_exclusive_group()
    wait.add_argument('--delay-ms', type=int, help='Zoom this many ms after opening instead of waiting for the idle control')
    wait.add_argument('--cold-zoom', action='store_true', help='Zoom immediately after the first complete frame')
    parser.add_argument('--light', choices=['day', 'evening', 'rain'], default='day')
    parser.add_argument('--ground-study', action='store_true', help='Capture the backdrop mask and a current-state colour study')
    parser.add_argument('--fixture', default='luohu-1988', choices=['luohu-1988', 'hills', 'water-shore', 'crossing'])
    args = parser.parse_args()
    if args.zoom_only and args.repeat_zoom:
        parser.error('Choose either one zoom or repeated cycles')
    if args.delay_ms is not None and args.delay_ms < 0:
        parser.error('Use a non-negative delay')
    if args.ground_study:
        args.capture = True
        args.no_ground_cache = True
    if args.repeat_zoom and (args.rail_draw_study or args.cold_zoom or args.capture):
        parser.error('Run repeated zoom separately from capture, paired draws and cold zoom')
    if args.rail_draw_study:
        if args.capture:
            parser.error('Run paired drawing separately from PNG readback')
        args.rail_preview = True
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
    if args.rail_build_only:
        command.append('--rail-build-only')
    if args.no_ground_cache:
        command.append('--no-ground-cache')
    if args.ground_study:
        command.append('--ground-study')
    if args.rail_draw_study:
        command.append('--rail-draw-study')
    if args.no_shader_warmup:
        command.append('--no-shader-warmup')
    if args.trace_shaders:
        command.append('--trace-shaders')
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
                                           capture=args.capture, viewport=VIEWPORT, fixture=args.fixture, light=args.light,
                                           coldZoom=args.cold_zoom, delayMs=args.delay_ms, noParallel=args.no_parallel, zoomOnly=args.zoom_only, repeatZoom=args.repeat_zoom, groundStudy=args.ground_study, drawStudy=args.rail_draw_study))
            data.update(browser=browser.version, viewport=VIEWPORT, capture=args.capture, fixture=args.fixture, groundStudy=args.ground_study,
                        shaderWarmup=not args.no_shader_warmup, traceShaders=args.trace_shaders, groundCache=not args.no_ground_cache, repeatZoom=args.repeat_zoom, coldZoom=args.cold_zoom, delayMs=args.delay_ms, light=args.light,
                        railPreview=args.rail_preview, railBuilt=args.rail_preview or args.rail_build_only, presentation='city', **revision)
            browser.close()
            if errors:
                raise RuntimeError(errors)
        images = data.pop('images')
        if args.capture:
            files = [('preview', 'zoom-preview.png'), ('complete', 'zoom-settled.png')]
            if args.ground_study:
                files.extend([('mask', 'zoom-mask.png'), ('study', 'zoom-study.png')])
            for key, filename in files:
                (out / filename).write_bytes(base64.b64decode(images[key].split(',')[1]))
        if args.ground_study:
            data['backdrop'] = backdrop_errors(out)
            print('Backdrop comparison', data['backdrop'])
        print(data['adapter'])
        summarize(data)
        (out / 'navigation.json').write_text(json.dumps(data, indent=2), encoding='utf8')
    finally:
        server.terminate()
        server.wait()


if __name__ == '__main__':
    main()
