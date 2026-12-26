# Campaign 3D checks

See the [first baseline and geometry experiments](baseline.md) for measured costs and unresolved limits.

Run from the repository root with the project's npm dependencies installed. The runner uses local Chrome, Python 3.10+, Playwright and Pillow. The first baseline used Python Playwright 1.61.0 and Pillow 12.3.0. Use the same Chrome build and host for both captures. The manifest records the version and rejects a different renderer, input set or fixture on comparison.

```powershell
python -m pip install playwright==1.61.0 Pillow==12.3.0
python scripts/campaign-3d/run.py baseline --toggle-check
python scripts/campaign-3d/run.py candidate --compare baseline
python scripts/campaign-3d/ui_check.py
```

Use a new name for every run, including retries. Each creates a directory under `build/campaign-3d/`. By default `--presentation both` captures `city/` and `planning/` presentations side by side with seven `setScene` repaints each (use `--presentation city` or `--presentation planning` for a single presentation, and `--toggle-check` to verify stationary toggles rebuild only `ink` without rebaking terrain, models or shadows). `ui_check.py` exercises the actual 1984 chapter-start controls in English and Simplified Chinese at 1280 × 720 (first-use hint placement, forced-view clicks, Key layer keyboard focus, and WebGL failure recovery). The runner starts and stops its own loopback Vite server. It injects counters into the development renderer in memory. An outdated instrumentation point fails the run. The app build never imports these files.

The [fixtures](fixtures.js) exercise the live view without game panels at 1280 × 720, DPR 1, reduced motion and seed 1. Compare the PNGs at native resolution. A changed RGB pixel writes a difference PNG and returns exit code 1. A missing or incompatible input is an error. Review intended changes before capturing a new baseline. Keep the old run for comparison.

```powershell
python scripts/campaign-3d/run.py return-trip --visual-only --roundtrip --compare baseline --only hills crossing
python scripts/campaign-3d/run.py negative --visual-only --omit-ground --compare baseline --only overview
python scripts/campaign-3d/run.py budget --strict --only overview village road station headroom-050 headroom-048
```

The negative control must exit 1 **with** `overview-diff.png`. The return trip moves the camera five cells east and four north, sweeps minimum and maximum zoom and restores the original focus. It checks camera state and the picked centre cell, then makes a 1.4 km trip in each direction twice and fails if the renderer holds more after the second. Test actual mouse drags and tool interactions separately. The idle check observes 250 ms after the last scheduled repaint.

Each measured view uses a fresh canvas and renderer. `manifest.json` records first paint including shadows, seven same-state repaints including ink rebuilds, and their median blocking time through a synchronous pixel read. The minimap paints after timing. Run measurements without other heavy workloads. `--visual-only` skips warm frames and budget checks. Default captures report [budget misses](../../docs/design/systems/campaign-3d.md#1-fixed-views-and-performance) so an over-budget baseline can still be recorded. `--strict` also exits 1 on any applicable miss. Treat the January 1984 station as a new reference because the old direct-play route ends before the station opens.
