"""Real chapter-start browser checks for 3D City/Planning controls in en & zh at 1280x720."""
import re
import subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
HAN = re.compile(r'[\u4e00-\u9fff]')


def assert_single_lang(text: str, lang: str, context: str):
    cleaned = re.sub(r'Produced using Copernicus[^.]*\..*', '', text)
    if lang == 'en' and HAN.search(cleaned):
        raise AssertionError(f'[{lang}] Unexpected Han characters in {context}: {cleaned!r}')
    if lang == 'zh' and not HAN.search(cleaned):
        raise AssertionError(f'[{lang}] Missing Chinese characters in {context}: {cleaned!r}')


def run_lang(pw, url: str, lang: str):
    browser = pw.chromium.launch(channel='chrome', args=[
        '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport={'width': 1280, 'height': 720},
                            device_scale_factor=1, reduced_motion='reduce')
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda msg: errors.append((msg.text, msg.location))
            if msg.type == 'error' and 'favicon.ico' not in (msg.location or {}).get('url', '') else None)

    page.goto(f'{url}/?lang={lang}&seed=1')
    page.wait_for_selector('#mainmenu', state='visible')

    # 1. Open 1984 chapter at 1280x720 and enter 3D with the starting selection intact.
    chapters = page.locator('#mainmenu [data-act="menuChapter"]')
    assert chapters.count() >= 2, 'Expected 1984 chapter in main menu'
    chapters.nth(1).click()
    page.wait_for_timeout(200)
    page.click('#mainmenu [data-act="menuStart"]')
    page.wait_for_selector('#mainmenu', state='hidden', timeout=15000)
    page.wait_for_timeout(200)
    if page.locator('#gamemenu').is_visible():
        page.click('#gamemenu [data-act="gameMenuClose"]')
        page.wait_for_timeout(150)
    if page.locator('#briefing [data-act="toMap"]').first.is_visible():
        page.locator('#briefing [data-act="toMap"]').first.click()
    page.wait_for_selector('#inspector', state='visible', timeout=10000)

    # Enter 3D with the 1984 starting selection still open.
    page.keyboard.press('v')
    page.wait_for_selector('#overlay [data-act="cityView"][data-view="city"]', state='visible', timeout=20000)
    page.wait_for_timeout(350)

    city_btn = page.locator('#overlay [data-act="cityView"][data-view="city"]')
    plan_btn = page.locator('#overlay [data-act="cityView"][data-view="planning"]')
    hint = page.locator('#overlay .city-hint')
    dismiss = page.locator('#overlay [data-act="dismissCityHint"]')

    assert city_btn.get_attribute('aria-pressed') == 'true', f'[{lang}] Initial 3D must be City'
    assert page.locator('#inspector').is_visible(), f'[{lang}] 1984 starting selection inspector must stay open'
    # First-use hint must be deferred while the inspector occupies the top-right slot (never obscured!).
    assert hint.count() == 0, f'[{lang}] Hint must be deferred while inspector is open'

    # Verify inspector shows mixed-use / service status cleanly in the chosen language.
    inspector_text = page.locator('#inspector').inner_text()
    assert len(inspector_text.strip()) > 0
    if lang == 'en':
        assert 'On site' in inspector_text and 'Plan' in inspector_text
    else:
        assert '现状' in inspector_text and '规划' in inspector_text

    # Close the inspector -> hint appears unobstructed and its dismiss button receives pointer hit + keyboard focus.
    page.click('#inspector [data-act="unselect"]')
    page.wait_for_timeout(200)
    assert hint.is_visible(), f'[{lang}] First-use hint must appear once inspector closes'
    expected_hint = 'Planning colours appear while you build.' if lang == 'en' else '建设时自动显示规划颜色。'
    assert expected_hint in hint.inner_text(), f'[{lang}] Unexpected hint text: {hint.inner_text()!r}'
    assert_single_lang(hint.inner_text(), lang, 'city-hint')
    assert_single_lang(page.locator('#overlay .viewbar').inner_text(), lang, 'viewbar')

    # Verify the dismiss button is topmost at its own centre (not obscured by any other panel) and focusable.
    hit_ok = page.evaluate("""() => {
      const btn = document.querySelector('#overlay [data-act="dismissCityHint"]');
      if (!btn) return false;
      const r = btn.getBoundingClientRect();
      const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      btn.focus();
      return (top === btn || btn.contains(top)) && document.activeElement === btn;
    }""")
    assert hit_ok, f'[{lang}] Dismiss button must receive pointer hit and keyboard focus'
    dismiss.click()
    page.wait_for_timeout(150)
    assert hint.count() == 0, f'[{lang}] Dismiss button must hide first-use hint'

    # 2. Forced Planning click must never overwrite saved City preference; also verify starting from voluntary Planning.
    assert city_btn.get_attribute('aria-pressed') == 'true'
    page.click('#rail [data-act="tool"][data-tool="zone"]')
    page.wait_for_timeout(150)
    assert plan_btn.get_attribute('aria-pressed') == 'true'
    assert city_btn.is_disabled()
    assert not plan_btn.is_disabled()
    assert page.locator('#overlay .view-reason').is_visible()
    # Click the active Planning button while forced!
    plan_btn.click()
    page.wait_for_timeout(150)
    # Return to Inspect -> City preference must still be restored!
    page.click('#rail [data-act="tool"][data-tool="select"]')
    page.wait_for_timeout(150)
    assert city_btn.get_attribute('aria-pressed') == 'true', f'[{lang}] Forced Planning click overwrote City preference'
    assert not city_btn.is_disabled()

    # Now start from voluntary Planning -> zone -> click active Planning -> return to Inspect -> stays Planning!
    plan_btn.click()
    page.wait_for_timeout(150)
    assert plan_btn.get_attribute('aria-pressed') == 'true'
    page.click('#rail [data-act="tool"][data-tool="zone"]')
    page.wait_for_timeout(150)
    plan_btn.click()
    page.wait_for_timeout(150)
    page.click('#rail [data-act="tool"][data-tool="select"]')
    page.wait_for_timeout(150)
    assert plan_btn.get_attribute('aria-pressed') == 'true', f'[{lang}] Voluntary Planning preference must persist'
    # Return cleanly to City before step 3.
    city_btn.click()
    page.wait_for_timeout(150)
    assert city_btn.get_attribute('aria-pressed') == 'true'

    # 3. Open Key, choose Utilities with keyboard, assert focus stays on control and Key stays open.
    page.click('#overlay details.atlas-key > summary')
    page.wait_for_timeout(150)
    assert page.locator('#overlay details.atlas-key[open]').count() == 1
    layer_sel = page.locator('#overlay select[data-ui="layer"]')
    layer_sel.focus()
    assert page.evaluate("() => document.activeElement?.dataset?.ui === 'layer'")
    # Select 'utilities' while keeping keyboard focus on the select element.
    layer_sel.select_option('utilities')
    page.wait_for_timeout(200)
    assert page.locator('#overlay details.atlas-key[open]').count() == 1, f'[{lang}] Key closed after layer switch'
    assert page.evaluate("() => document.activeElement?.dataset?.ui === 'layer'"), f'[{lang}] Keyboard focus lost on layer switch'
    assert plan_btn.get_attribute('aria-pressed') == 'true', f'[{lang}] Explicit Utilities layer must show in Planning'
    assert not city_btn.is_disabled(), f'[{lang}] Explicit analysis layer must not disable City'
    assert page.locator('#overlay .city-plan-key').count() == 1
    assert_single_lang(page.locator('#overlay .city-plan-key').inner_text(), lang, 'utilities-legend')

    # Switch back to 'land_use' (prior City preference) via keyboard -> focus & Key stay intact, City restores!
    layer_sel.select_option('land_use')
    page.wait_for_timeout(200)
    assert page.locator('#overlay details.atlas-key[open]').count() == 1, f'[{lang}] Key closed returning from Utilities'
    assert page.evaluate("() => document.activeElement?.dataset?.ui === 'layer'"), f'[{lang}] Focus lost returning from Utilities'
    assert city_btn.get_attribute('aria-pressed') == 'true', f'[{lang}] Returning from Utilities must restore City'
    assert page.locator('#overlay .city-plan-key').count() == 0

    # Check selection, camera, mid-split 2D<->3D, and WebGL failure recovery.
    page.click('#overlay details.atlas-key > summary')  # close Key
    box = page.locator('#city').bounding_box()
    assert box is not None
    found_change = False
    for dx, dy in [(0, 0), (60, 0), (-60, 0), (0, 60), (0, -60), (110, 40)]:
        page.mouse.click(box['x'] + box['width'] * 0.5 + dx, box['y'] + box['height'] * 0.5 + dy)
        page.wait_for_timeout(200)
        btn = page.locator('#inspector [data-act="changeOpen"]')
        if btn.count() > 0 and not btn.is_disabled():
            found_change = True
            break
    assert found_change, f'[{lang}] Could not pick an editable zone on 1984 3D canvas'
    # With inspector open, switch 3D -> 2D -> 3D and verify selection & locate focus match.
    locate_before = page.locator('#overlay [data-act="jump"]').inner_text()
    insp_before = page.locator('#inspector').inner_text()
    page.keyboard.press('v')
    page.wait_for_timeout(250)
    assert page.locator('#inspector').inner_text() == insp_before
    page.keyboard.press('v')
    page.wait_for_selector('#overlay [data-act="cityView"][data-view="city"]', state='visible', timeout=20000)
    page.wait_for_timeout(250)
    assert page.locator('#inspector').inner_text() == insp_before
    assert page.locator('#overlay [data-act="jump"]').inner_text() == locate_before

    # WebGL failure recovery preserves selected cell.
    page.evaluate("() => document.getElementById('city')?.dispatchEvent(new Event('webglcontextlost'))")
    page.wait_for_timeout(300)
    assert page.locator('#overlay .atlas-status.err').is_visible()
    assert page.locator('#inspector').inner_text() == insp_before

    browser.close()
    if errors:
        raise RuntimeError(f'[{lang}] Console/page errors: {errors}')
    print(f'[{lang}] PASS: chapter-start UI controls, hint, forced click, Key focus and recovery verified.')


def main():
    code = (
        "import { createServer } from 'vite';"
        "const s = await createServer({ root: 'apps/slice-ui', logLevel: 'error', "
        "server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false } });"
        "await s.listen();"
        "console.log('http://127.0.0.1:' + s.httpServer.address().port);"
    )
    server = subprocess.Popen(['node', '--input-type=module', '-e', code], cwd=ROOT,
                              stdout=subprocess.PIPE, text=True)
    try:
        address = server.stdout.readline().strip()
        if not address.startswith('http://127.0.0.1:'):
            raise RuntimeError('Vite startup failed: ' + address)
        with sync_playwright() as pw:
            for lang in ('en', 'zh'):
                run_lang(pw, address, lang)
    finally:
        server.terminate()
        server.wait()


if __name__ == '__main__':
    main()
