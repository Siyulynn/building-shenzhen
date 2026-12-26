"""Capture and compare live campaign views. Run from the repository root."""
import argparse
import hashlib
import json
import re
import statistics
import subprocess
from pathlib import Path

from PIL import Image, ImageChops
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
OUTPUT = ROOT / 'build/campaign-3d'
LIMITS = dict(overview=350, village=300, road=180, station=180)


def label(value):
    if not re.fullmatch(r'[A-Za-z0-9_-]+', value):
        raise argparse.ArgumentTypeError('Use letters, digits, underscores or hyphens')
    return value


def misses(name, first, warm, median):
    limits = []
    if name in LIMITS:
        for key, bound in [('triangles', 500000), ('calls', 64), ('ms', 3500)]:
            if first[key] > bound:
                limits.append('first ' + key)
        if median > LIMITS[name]:
            limits.append('warm ms')
        if max(f['calls'] for f in warm) > 32:
            limits.append('warm calls')
    if name in LIMITS or name.startswith('headroom-'):
        if max(f['triangles'] for f in warm) > 250000:
            limits.append('warm triangles')
    return limits


def capture(pw, url, args, out):
    browser = pw.chromium.launch(channel=args.channel, args=[
        '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport={'width': 1280, 'height': 720},
                            device_scale_factor=1, reduced_motion='reduce')
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda msg: errors.append((msg.text, msg.location)) if msg.type == 'error' else None)
    page.goto(url + '/probe.html')
    module = '/@fs/' + Path(__file__).with_name('probe.js').resolve().as_posix()
    cases = page.evaluate('async path => (window.probe = await import(path)).inventory', module)
    selected = set(args.only or [c['name'] for c in cases])
    if selected.difference(c['name'] for c in cases):
        raise ValueError('Unknown fixture')
    git = lambda *cmd: subprocess.check_output(['git', *cmd], cwd=ROOT, text=True).strip()
    config = dict(browser=browser.version, pixels=[1280, 720], dpr=1, seed=1,
                  reducedMotion=True, layer='land_use', presentation='current', pixelTolerance=0)
    inputs = [Path(__file__).with_name('fixtures.js'), ROOT / 'params/slice.yaml']
    for folder in ['data/saves', 'data/starts', 'content/slice']:
        inputs.extend(sorted(p for p in (ROOT / folder).iterdir() if p.suffix in {'.json', '.yaml'}))
    config['inputs'] = {p.relative_to(ROOT).as_posix(): hashlib.sha256(p.read_bytes()).hexdigest()
                        for p in inputs}
    report = dict(config=config, revision=git('rev-parse', 'HEAD'), roundtrip=args.roundtrip,
                  changes=git('status', '--short', '--', 'apps/slice-ui', 'packages', 'scripts/campaign-3d'),
                  cases={})
    baseline = OUTPUT / args.compare if args.compare else None
    prior = json.loads((baseline / 'manifest.json').read_text()) if baseline else None
    differences = []
    for case in cases:
        name = case['name']
        if name not in selected:
            continue
        data = page.evaluate('opts => window.probe.measure(opts)',
                             dict(name=name, omit=args.omit_ground, repeat=0 if args.visual_only else 7,
                                  roundtrip=args.roundtrip))
        config['renderer'] = data.pop('renderer')
        if errors:
            raise RuntimeError(errors)
        path = out / (name + '.png')
        page.screenshot(path=path)
        image = Image.open(path).convert('RGB')
        if not any(hi-lo > 10 for lo, hi in image.crop((320, 180, 960, 540)).getextrema()):
            raise ValueError('Blank render ' + name)
        median = statistics.median(f['ms'] for f in data['warm']) if data['warm'] else None
        failures = [] if args.visual_only else misses(name, data['first'], data['warm'], median)
        record = dict(fixture=case, **data, medianMs=median, misses=failures)
        report['cases'][name] = record
        if prior:
            prev = prior['cases'][name]
            if prior['config'] != config or prev['fixture'] != case:
                raise ValueError('Different environment or fixture ' + name)
            if prev['first']['pick'] != data['first']['pick']:
                raise ValueError('Changed pick ' + name)
            diff = ImageChops.difference(image, Image.open(baseline / path.name).convert('RGB'))
            if diff.getbbox():
                differences.append(name)
                diff.save(out / (name + '-diff.png'))
        print(name, 'first', data['first']['triangles'], 'visual only' if args.visual_only else
              f"warm {data['warm'][0]['triangles']} {median:.0f} ms {failures}", flush=True)
    browser.close()
    report.update(differences=differences, omittedGround=args.omit_ground)
    (out / 'manifest.json').write_text(json.dumps(report, indent=2))
    print(out, 'changed images', differences)
    if differences or (args.strict and any(c['misses'] for c in report['cases'].values())):
        raise SystemExit(1)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('name', type=label)
    parser.add_argument('--compare', type=label)
    parser.add_argument('--only', nargs='+')
    parser.add_argument('--strict', action='store_true')
    parser.add_argument('--omit-ground', action='store_true')
    parser.add_argument('--roundtrip', action='store_true')
    parser.add_argument('--visual-only', action='store_true')
    parser.add_argument('--channel', default='chrome')
    args = parser.parse_args()
    if args.strict and args.visual_only:
        parser.error('Strict budgets require warm repaints')
    out = OUTPUT / args.name
    out.mkdir(parents=True, exist_ok=False)
    server = subprocess.Popen(['node', 'scripts/campaign-3d/server.mjs'], cwd=ROOT,
                              stdout=subprocess.PIPE, text=True)
    try:
        address = server.stdout.readline().strip()
        if not address.startswith('http://127.0.0.1:'):
            raise RuntimeError('Vite startup failed: ' + address)
        with sync_playwright() as pw:
            capture(pw, address, args, out)
    finally:
        server.terminate()
        server.wait()
