"""Windows hardware WebGL shader & first-paint check (campaign-3d.md Â§1).
Compares the shaded WallBatch path against --simple-walls in fresh normal Chrome sessions.
Do not compare these hardware timings against the SwiftShader baseline."""
from io import BytesIO
from statistics import median
from PIL import Image
import subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
VIEWS = ['overview', 'luohu-1988', 'wide-1988']


def measure(page, name, simple):
    data = page.evaluate('opts => window.probe.measure(opts)',
                         dict(name=name, hardware=True, simpleWalls=simple, repeat=7))
    first = data['first']
    for frame in [first, *data['warm']]:
        if not frame['programs'] or not frame['triangles'] or not frame['calls']:
            raise RuntimeError(f'{name}: missing shader or drawing work')
        if frame['programs'] != first['programs'] or frame['wallProgram'] != first['wallProgram']:
            raise RuntimeError(f'{name}: warm shader set changed')
    if simple and first['wallProgram']:
        raise RuntimeError(f'{name}: unexpected wall shader in simple mode')
    image = Image.open(BytesIO(page.screenshot())).convert('RGB')
    if not any(hi - lo > 10 for lo, hi in image.crop((320, 180, 960, 540)).getextrema()):
        raise RuntimeError(f'{name}: blank render')
    warm = median(f['ms'] for f in data['warm'])
    print(f"{name:12} first={first['ms']:.0f}ms warm={warm:.0f}ms programs={first['programs']} "
          f"wall={first['wallProgram']} parallel={data['parallel']} | {data['renderer']}", flush=True)
    return data['renderer'], first['wallProgram']


def main():
    server = subprocess.Popen(['node', 'scripts/campaign-3d/server.mjs'], cwd=ROOT, stdout=subprocess.PIPE, text=True)
    try:
        url = server.stdout.readline().strip()
        if not url.startswith('http://127.0.0.1:'):
            raise RuntimeError('Vite startup failed: ' + url)
        module = '/@fs/' + (ROOT / 'scripts/campaign-3d/probe.js').resolve().as_posix()
        adapters = set()
        with sync_playwright() as pw:
            for label, simple in [('wall-shader', False), ('simple-walls', True)]:
                browser = pw.chromium.launch(channel='chrome', headless=False)
                page = browser.new_page(viewport={'width': 1280, 'height': 720}, device_scale_factor=1, reduced_motion='reduce')
                errors = []
                page.on('pageerror', lambda e: errors.append(str(e)))
                page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
                page.goto(url + '/probe.html')
                page.evaluate('async path => { window.probe = await import(path) }', module)
                print(f'=== {label} (Chrome {browser.version}) ===', flush=True)
                shaded = False
                for name in VIEWS:
                    adapter, wall = measure(page, name, simple)
                    adapters.add(adapter)
                    shaded |= wall
                # Separate from timings. Exercise both compile orders with real lamp pools.
                for start in ['evening', 'golden-afternoon']:
                    page.evaluate('opts => window.probe.measure(opts)',
                                  dict(name='luohu-1988', hardware=True, simpleWalls=simple, repeat=1,
                                       daylight=start, toggleCheck=True))
                    print(f'Luohu light round trips from {start}: identical pixels', flush=True)
                browser.close()
                if errors:
                    raise RuntimeError(errors)
                if len(adapters) != 1 or (not simple and not shaded):
                    raise RuntimeError('Adapter changed or WallBatch was never exercised')
    finally:
        server.terminate()
        server.wait()


if __name__ == '__main__':
    main()
