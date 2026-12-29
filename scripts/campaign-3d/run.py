"""Capture and compare live campaign views. Run from the repository root."""
import argparse
import base64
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
    if max(f['horizon'] for f in [first, *warm]) > 15000:
        limits.append('horizon triangles')
    return limits


def capture_one(page, browser, cases, selected, args, out, presentation, baseline):
    errors = []
    on_pageerror = lambda e: errors.append(str(e))
    on_console = lambda msg: errors.append((msg.text, msg.location)) if msg.type == 'error' else None
    page.on('pageerror', on_pageerror)
    page.on('console', on_console)
    try:
        git = lambda *cmd: subprocess.check_output(['git', *cmd], cwd=ROOT, text=True).strip()
        config = dict(browser=browser.version, pixels=[1280, 720], dpr=1, seed=1,
                      reducedMotion=True, layer='land_use', presentation=presentation, pixelTolerance=0)
        if args.cpu_canvas:
            config['canvas2d'] = 'forced-software'
        inputs = [Path(__file__).with_name('fixtures.js'), ROOT / 'params/slice.yaml']
        for folder in ['data/saves', 'data/starts', 'content/slice']:
            inputs.extend(sorted(p for p in (ROOT / folder).iterdir() if p.suffix in {'.json', '.yaml'}))
        config['inputs'] = {p.relative_to(ROOT).as_posix(): hashlib.sha256(p.read_bytes()).hexdigest()
                            for p in inputs}
        report = dict(config=config, revision=git('rev-parse', 'HEAD'), roundtrip=args.roundtrip,
                      hideShopSigns=args.hide_shop_signs, skipLoadingLinks=args.skip_loading_links, skipNeighbourhoods=args.skip_neighbourhoods, freshState=args.fresh_state, simpleWalls=args.simple_walls, c2Control=args.c2_control, hallCrowns=args.hall_crowns, courtTrial=args.court_trial, courtBays=args.court_bays, luohuCaps=args.luohu_caps, yuminTerraces=args.yumin_terraces,
                      surfaces=args.surfaces, weather=args.weather, lazyRain=args.lazy_rain, ambient=args.ambient, hardware=args.hardware,
                      changes=git('status', '--short', '--', 'apps/slice-ui', 'packages', 'scripts/campaign-3d'),
                      cases={})
        prior = json.loads((baseline / 'manifest.json').read_text()) if baseline else None
        differences = []
        for case in cases:
            name = case['name']
            if name not in selected:
                continue
            data = page.evaluate('opts => window.probe.measure(opts)',
                                 dict(name=name, omit=args.omit_ground, repeat=0 if args.visual_only else 7,
                                      roundtrip=args.roundtrip, presentation=presentation,
                                      toggleCheck=args.toggle_check, hideShopSigns=args.hide_shop_signs,
                                      skipLoadingLinks=args.skip_loading_links, skipNeighbourhoods=args.skip_neighbourhoods, freshState=args.fresh_state, simpleWalls=args.simple_walls, c2Control=args.c2_control, hallCrowns=args.hall_crowns, courtTrial=args.court_trial, courtBays=args.court_bays, luohuCaps=args.luohu_caps,
                                      surfaces=args.surfaces, weather=args.weather, lazyRain=args.lazy_rain, ambient=args.ambient, hardware=args.hardware,
                                      wetView=args.wet_view,
                                      **({'daylight': args.daylight} if args.daylight else {})))
            config['renderer'] = data.pop('renderer')
            # Kept out of config so two light treatments can be compared.
            report['daylight'] = data.pop('daylight')
            if errors:
                raise RuntimeError(errors)
            path = out / (name + '.png')
            page.screenshot(path=path)
            if args.surfaces:
                info = data['surfaces']
                roles = Image.frombytes('P', (info['width'], info['height']), base64.b64decode(data.pop('roleData')))
                roles.putpalette(bytes.fromhex('202028 4080dc d65c42 e8dca4 976132 66b250 42cace aa78df'))
                roles.save(out / (name + '-roles.png'))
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
            print(f'[{presentation}]', name, 'first', data['first']['triangles'],
                  'visual only' if args.visual_only else
                  f"warm {data['warm'][0]['triangles']} {median:.0f} ms {failures}", flush=True)
        report.update(differences=differences, omittedGround=args.omit_ground, toggleCheck=args.toggle_check)
        (out / 'manifest.json').write_text(json.dumps(report, indent=2))
        print(out, 'changed images', differences)
        return differences, any(c['misses'] for c in report['cases'].values())
    finally:
        page.remove_listener('pageerror', on_pageerror)
        page.remove_listener('console', on_console)


def launch(pw, args):
    flags = ['--disable-accelerated-2d-canvas'] if args.cpu_canvas else []
    if not args.hardware:
        flags.extend(['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    return pw.chromium.launch(channel=args.channel, headless=not args.hardware, args=flags)


def capture(pw, url, args, out):
    browser = launch(pw, args)
    page = browser.new_page(viewport={'width': 1280, 'height': 720},
                            device_scale_factor=1, reduced_motion='reduce')
    page.goto(url + '/probe.html')
    module = '/@fs/' + Path(__file__).with_name('probe.js').resolve().as_posix()
    cases = page.evaluate('async path => (window.probe = await import(path)).inventory', module)
    selected = set(args.only or [c['name'] for c in cases])
    if selected.difference(c['name'] for c in cases):
        raise ValueError('Unknown fixture')
    presentations = ['city', 'planning'] if args.presentation == 'both' else [args.presentation]
    any_diff = False
    any_miss = False
    try:
        for pres in presentations:
            sub_out = out / pres if len(presentations) > 1 else out
            sub_out.mkdir(parents=True, exist_ok=True)
            baseline = None
            if args.compare:
                base_root = OUTPUT / args.compare
                baseline = base_root / pres if (base_root / pres / 'manifest.json').exists() else base_root
            diffs, missed = capture_one(page, browser, cases, selected, args, sub_out, pres, baseline)
            any_diff = any_diff or bool(diffs)
            any_miss = any_miss or missed
    finally:
        browser.close()
    if any_diff or (args.strict and any_miss):
        raise SystemExit(1)


def run_motion(pw, url, args, out):
    browser = launch(pw, args)
    page = browser.new_page(viewport={'width': 1280, 'height': 720}, device_scale_factor=1, reduced_motion='no-preference')
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda msg: errors.append((msg.text, msg.location)) if msg.type == 'error' else None)
    try:
        page.goto(url + '/probe.html')
        module = '/@fs/' + Path(__file__).with_name('probe.js').resolve().as_posix()
        page.evaluate('async path => { window.probe = await import(path); }', module)
        results = {}
        for name in args.only or ['luohu-1988']:
            results[name] = page.evaluate('opts => window.probe.motion(opts)', dict(name=name, seconds=args.motion, hardware=args.hardware))
            if errors:
                raise RuntimeError(errors)
            for key, r in results[name].items():
                print(f'[motion] {name} {key}', json.dumps(r), flush=True)
        (out / 'motion.json').write_text(json.dumps(dict(browser=browser.version, views=results), indent=2))
    finally:
        browser.close()


def run_tour(pw, url, args, out, pres):
    browser = launch(pw, args)
    page = browser.new_page(viewport={'width': 1280, 'height': 720},
                            device_scale_factor=1, reduced_motion='reduce')
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda msg: errors.append((msg.text, msg.location)) if msg.type == 'error' else None)
    try:
        page.goto(url + '/probe.html')
        module = '/@fs/' + Path(__file__).with_name('probe.js').resolve().as_posix()
        stops = page.evaluate('async path => { window.probe = await import(path); return window.probe.tourStops; }', module)
        selected = [s for s in stops if not args.only or s in args.only]
        if not selected or set(args.only or []) - set(stops):
            raise ValueError('Unknown tour stop. Available: ' + ', '.join(stops))
        results = {}
        failures = []
        over_budget = []
        for name in selected:
            res = page.evaluate('opts => window.probe.tour(opts)',
                                dict(name=name, presentation=pres, hallCrowns=args.hall_crowns, courtTrial=args.court_trial, courtBays=args.court_bays, luohuCaps=args.luohu_caps, surfaces=args.surfaces, weather=args.weather, ambient=args.ambient, hardware=args.hardware,
                                     **({'daylight': args.daylight} if args.daylight else {})))
            if errors:
                raise RuntimeError(errors)
            first, warm = res['first'], res['warm']
            hops = [f for sweep in res['sweeps'] for f in sweep]
            res['medianMs'] = statistics.median(f['ms'] for f in warm)
            # Apply the common geometry and cold envelope to all tour stops.
            # Only the named timing fixtures have defined warm time limits.
            bounds = {'first': {'triangles': 500000, 'calls': 64, 'ms': 3500},
                      'warm': {'triangles': 250000, 'calls': 32},
                      'sweep': {'triangles': 500000, 'calls': 64}}
            budget_misses = []
            for phase, frames in [('first', [first]), ('warm', warm), ('sweep', hops)]:
                bounds[phase]['horizon'] = 15000
                for key, limit in bounds[phase].items():
                    if max(f[key] for f in frames) > limit:
                        budget_misses.append(phase + ' ' + key)
            if name in LIMITS and res['medianMs'] > LIMITS[name]:
                budget_misses.append('warm ms')
            res['budgets'] = dict(**bounds, warmMedianMs=LIMITS.get(name))
            res['budgetMisses'] = budget_misses
            if budget_misses:
                over_budget.append(name)
            stop_ok = (res['pickOk'] and res['returnPickOk'] and res['changedPixels'] == 0
                       and res['resourcesStable'] and not res['inspection']['issues'])
            results[name] = res
            if not stop_ok:
                failures.append(name)
            c = res['inspection']['counts']
            print(f"[tour:{pres}] {name:22} pick={res['pickOk']}/{res['returnPickOk']} "
                  f"returnDiff={res['changedPixels']} memOk={res['resourcesStable']} "
                  f"checked=(H:{c['houses']} P:{c['plots']} L:{c['landmarks']} M:{c['marketFronts']} D:{c['doors']} S:{c['hosted']}) "
                  f"issues={len(res['inspection']['issues'])} budget={budget_misses}", flush=True)
        (out / 'tour.json').write_text(json.dumps(dict(browser=browser.version, hallCrowns=args.hall_crowns, courtTrial=args.court_trial, courtBays=args.court_bays, luohuCaps=args.luohu_caps, stops=results,
                                                           failures=failures, overBudget=over_budget), indent=2))
        print(out / 'tour.json', 'failures:', failures)
        return bool(failures or (args.strict and over_budget))
    finally:
        browser.close()


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('name', type=label)
    parser.add_argument('--compare', type=label)
    parser.add_argument('--only', nargs='+')
    parser.add_argument('--strict', action='store_true')
    parser.add_argument('--hardware', action='store_true', help='Run headed Chrome and require Windows ANGLE D3D11')
    parser.add_argument('--tour', action='store_true', help='Run repeatable city inspection tour across checkpoints')
    parser.add_argument('--cpu-canvas', action='store_true', help='Diagnostic only. Force software 2D canvas rasterization alongside SwiftShader.')
    parser.add_argument('--omit-ground', action='store_true')
    parser.add_argument('--roundtrip', action='store_true')
    parser.add_argument('--visual-only', action='store_true')
    parser.add_argument('--presentation', choices=['city', 'planning', 'both'], help='Default City on tours, both otherwise')
    parser.add_argument('--daylight', type=label)
    parser.add_argument('--surfaces', action='store_true', help='Collect pilot surface roles and export live role maps')
    parser.add_argument('--lazy-rain', action='store_true', help='Start dry without a consumer, check first Rain and repeat, capture Rain')
    parser.add_argument('--weather', action='store_true', help='Use the wet-surface consumer. Always on with --daylight rain')
    parser.add_argument('--wet-view', choices=['roles', 'response'], help='Show the surface roles, or the wet response, as false colours')
    parser.add_argument('--motion', type=float, metavar='SECONDS', help='Time falling rain for this long in each view, with and without its streaks')
    parser.add_argument('--ambient', choices=['none', 'vector', 'selective', 'patch'], default='none', help='Local ambient shading prototype mode')
    parser.add_argument('--toggle-check', action='store_true')
    parser.add_argument('--hide-shop-signs', action='store_true', help='Omit the Guanghua shop sign kit for a host comparison')
    parser.add_argument('--fresh-state', action='store_true', help='Use a fresh state identity per fixture for cold renderer caches')
    parser.add_argument('--skip-loading-links', action='store_true', help='Leave the Part 3 yards in place without the industrial joins')
    parser.add_argument('--skip-neighbourhoods', action='store_true', help='Leave out the C1 shared ground of courts and yards')
    parser.add_argument('--simple-walls', action='store_true', help='Disable the Part 5 WallBatch shader and fall back to simple walls')
    parser.add_argument('--c2-control', action='store_true', help='Use the pre-C2 isotropic WallBatch filter as the comparison control')
    parser.add_argument('--hall-crowns', choices=['original', 'pale', 'muted'], default='muted',
                        help='Compare the original and pale monitor roofs against production muted Shangbu halls')
    parser.add_argument('--court-trial', action='store_true', help='C3B broader stair heads on eligible Area 7 courtyard housing')
    parser.add_argument('--court-bays', action=argparse.BooleanOptionalAction, default=True, help='Vertical court stair bays (disable for control)')
    parser.add_argument('--channel', default='chrome')
    parser.add_argument('--luohu-caps', action=argparse.BooleanOptionalAction, default=True, help='Luohu single-block roof edges (disable for control)')
    parser.add_argument('--yumin-terraces', action='store_true', help='C3E stills only, use the existing trim tone on selected Yumin flat roofs')
    args = parser.parse_args()
    if args.yumin_terraces and (args.motion or args.tour):
        parser.error('The Yumin terrace trial only applies to still captures')
    args.presentation = args.presentation or ('city' if args.tour else 'both')
    if (args.hall_crowns != 'muted' or args.court_trial or not args.court_bays or not args.luohu_caps) and args.motion:
        parser.error('The architecture controls apply to still captures and tours only')
    if args.lazy_rain:
        if args.tour or args.weather or args.surfaces or args.motion or args.daylight == 'rain' or args.wet_view:
            parser.error('--lazy-rain needs a dry start without an injected consumer')
        args.toggle_check = True
    if args.tour and any([args.visual_only, args.compare, args.omit_ground, args.roundtrip, args.toggle_check,
                         args.hide_shop_signs, args.skip_loading_links, args.skip_neighbourhoods, args.simple_walls, args.c2_control, args.fresh_state]):
        parser.error('Only --only, --presentation, --daylight, --ambient, --surfaces, --hall-crowns, --court-trial, --no-court-bays, --no-luohu-caps, --strict and backend options apply to --tour')
    args.weather = args.weather or args.daylight == 'rain'
    if args.wet_view and not args.weather:
        parser.error('--wet-view needs --daylight rain')
    if args.strict and args.visual_only:
        parser.error('Strict budgets require warm repaints')
    out = OUTPUT / args.name
    out.mkdir(parents=True, exist_ok=False)
    command = ['node', 'scripts/campaign-3d/server.mjs']
    if args.yumin_terraces:
        command.append('--yumin-terraces')
    server = subprocess.Popen(command, cwd=ROOT,
                              stdout=subprocess.PIPE, text=True)
    try:
        address = server.stdout.readline().strip()
        if not address.startswith('http://127.0.0.1:'):
            raise RuntimeError('Vite startup failed: ' + address)
        with sync_playwright() as pw:
            if args.motion:
                run_motion(pw, address, args, out)
            elif args.tour:
                failed = False
                for pres in ['city', 'planning'] if args.presentation == 'both' else [args.presentation]:
                    folder = out / pres if args.presentation == 'both' else out
                    folder.mkdir(exist_ok=True)
                    failed |= run_tour(pw, address, args, folder, pres)
                if failed:
                    raise SystemExit(1)
            else:
                capture(pw, address, args, out)
    finally:
        server.terminate()
        server.wait()
