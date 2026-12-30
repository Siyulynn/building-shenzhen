"""P0. Run npm run build:play, then python scripts/campaign-3d/entry.py <name>."""
import argparse
import hashlib
import json
import subprocess
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
DIST = ROOT / 'apps/slice-ui/dist'
SIZE = {'width': 1440, 'height': 900}

# Timestamps share the page's time origin. Record input dispatch in the browser so
# Playwright delays stay out of the intervals. Never force a GL readback or finish.
PROBE = """(() => {
  const marks = window.entryMarks = {};
  const now = () => performance.now();
  const ready = () => {
    const chapter = document.querySelector('#mainmenu [data-act="menuChapter"][data-id="chapter.third"]:enabled');
    if (chapter?.getClientRects().length) marks.menu = now();
    else requestAnimationFrame(ready);
  };
  requestAnimationFrame(ready);
  addEventListener('click', e => {
    const action = e.target.closest('[data-act]')?.dataset.act;
    if (action === 'menuChapter') marks.chapter = now();
    if (action === 'menuStart') marks.start = now();
    if (action === 'closeDecisions') marks.closeDecisions = now();
  }, true);
  addEventListener('keydown', e => {
    if (e.key.toLowerCase() === 'v') marks.v = now();
  }, true);

  // Only count draws to the visible campaign canvas, never offscreen shadow targets.
  const gl = WebGL2RenderingContext.prototype, bind = gl.bindFramebuffer;
  const targets = new WeakMap();
  gl.bindFramebuffer = function(target, fb) {
    if (target !== this.READ_FRAMEBUFFER) targets.set(this, fb);
    return bind.call(this, target, fb);
  };
  for (const name of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']) {
    const draw = gl[name];
    gl[name] = function(...args) {
      const result = draw.apply(this, args);
      if (marks.v && !marks.draw && this.canvas.id === 'city' && !this.canvas.hidden && !targets.get(this)) {
        marks.draw = now();
        requestAnimationFrame(() => { marks.afterDraw = now(); });
      }
      return result;
    };
  }
})();"""


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(DIST), **kwargs)

    def send_error(self, code, *args, **kwargs):
        self.server.http_errors.append({'path': self.path, 'status': code})
        super().send_error(code, *args, **kwargs)

    def log_message(self, *args):
        pass


def measure(browser, url):
    page = browser.new_page(viewport=SIZE, device_scale_factor=1, reduced_motion='reduce')
    page.set_default_timeout(90000)
    errors, failures = [], []
    page.on('requestfailed', lambda req: failures.append({'url': req.url, 'error': req.failure}))
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.add_init_script(PROBE)
    page.goto(url + '/?lang=en&seed=1', wait_until='commit')
    page.wait_for_function('!!window.entryMarks?.menu')
    page.click('#mainmenu [data-act="menuChapter"][data-id="chapter.third"]')
    page.get_by_role('button', name='Start in January 1988').click()
    page.wait_for_selector('#mainmenu', state='hidden')
    if page.locator('#briefing [data-act="toMap"]').first.is_visible():
        page.locator('#briefing [data-act="toMap"]').first.click()
    # Chapter III opens with pending decisions. Close the panel without selecting a policy.
    close = page.locator('[data-act="closeDecisions"]:visible:enabled').first
    if close.is_visible():
        close.click()
    page.wait_for_selector('#inspector', state='visible')
    # A frame boundary with the 2D map and chapter inspector visible.
    page.wait_for_selector('#map', state='visible')
    page.evaluate('new Promise(resolve => requestAnimationFrame(() => resolve(entryMarks.map = performance.now())))')
    page.keyboard.press('v')
    page.wait_for_function('!!entryMarks.afterDraw')
    page.wait_for_selector('#city', state='visible')
    page.wait_for_selector('#overlay [data-act="cityView"][data-view="city"][aria-pressed="true"]')
    result = page.evaluate("""() => {
      const gl = document.querySelector('#city').getContext('webgl2');
      const debug = gl.getExtension('WEBGL_debug_renderer_info');
      return {adapter: debug && gl.getParameter(debug.UNMASKED_RENDERER_WEBGL),
        viewport: {width: innerWidth, height: innerHeight},
        canvas: {width: gl.canvas.clientWidth, height: gl.canvas.clientHeight},
        buffer: {width: gl.drawingBufferWidth, height: gl.drawingBufferHeight},
        dpr: devicePixelRatio, marksMs: entryMarks};
    }""")
    # Fractional Windows scaling can round a 100vh canvas up by a CSS pixel.
    native = all(abs(result['canvas'][k] - v) <= 1 and
                 result['buffer'][k] == int(result['canvas'][k] * result['dpr']) for k, v in SIZE.items())
    if errors or abs(result['dpr'] - 1) > 1e-5 or not native:
        raise RuntimeError((errors, result))
    result['requestFailures'] = failures
    m = result['marksMs']
    result['intervalsMs'] = {
        'navigationToMenu': m['menu'], 'chapterClickToStartClick': m['start'] - m['chapter'],
        'startClickToMapReady': m['map'] - m['start'], 'mapReadyToV': m['v'] - m['map'],
        'vToFirstCanvasDraw': m['draw'] - m['v'], 'vToNextFrame': m['afterDraw'] - m['v'],
        'chapterClickToNextFrame': m['afterDraw'] - m['chapter'],
    }
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('name')
    name = parser.parse_args().name
    if not name or Path(name).name != name or name == '..':
        parser.error('Expected a new capture name')
    index = DIST / 'index.html'
    if not index.is_file():
        parser.error('Run npm run build:play first')
    out = ROOT / 'build/campaign-3d' / name
    out.mkdir(parents=True, exist_ok=False)
    with ThreadingHTTPServer(('127.0.0.1', 0), Handler) as server:
        server.http_errors = []
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            with sync_playwright() as pw:
                browser = pw.chromium.launch(channel='chrome', headless=False, args=['--use-angle=d3d11'])
                result = measure(browser, f'http://127.0.0.1:{server.server_port}')
                result.update(
                    browser=browser.version, buildIndexSha256=hashlib.sha256(index.read_bytes()).hexdigest(),
                    head=subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=ROOT, text=True).strip(),
                    dirty=bool(subprocess.check_output(['git', 'status', '--porcelain'], cwd=ROOT)),
                    reducedMotion=True, chapter='1988-01', seed=1, requestedViewport=SIZE,
                    visit='first navigation in a fresh context', light='default (Day)', workerFallback=None,
                    httpErrors=server.http_errors,
                    note='Menu is the enabled Chapter III button. Map is a frame with the inspector visible '
                         'and decisions closed. Next frame is the first animation callback after a visible '
                         'canvas draw submission. GPU presentation time and worker fallback are unknown.')
                browser.close()
        finally:
            server.shutdown()
    report = json.dumps(result, indent=2)
    (out / 'entry.json').write_text(report, encoding='utf-8')
    print(report)


if __name__ == '__main__':
    main()
