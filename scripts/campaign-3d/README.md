# Campaign 3D checks

See the [P0 entry and navigation measurements and P1 railway pilot](navigation.md) for native-resolution controls, capture commands and open performance issues.

The [joint C1/C2/B3A reference](joint-baseline.md) records dry and wet results before [C3](../../docs/design/systems/campaign-c3-silhouettes-plan.md). Run `node scripts/campaign-3d/shangbu-inventory.mjs` from the repository root to count industrial candidates separately for camera windows and zoned Area 7.

See the [camera drag measurements and reproduction steps](camera-review.md) for motion and release stalls. Run `node scripts/campaign-3d/luohu-inventory.mjs` for the [C3C commercial inventory](luohu.md). Run `node scripts/campaign-3d/corner-inventory.mjs` for the [C3D street-corner inventory and five control cameras](corners.md).

Run `node scripts/campaign-3d/settlement-inventory.mjs` for the [C3E village inventory and Yumin terrace comparison](settlements.md). Use `--no-yumin-terraces` to restore the original brown roofs for comparison. Run `node scripts/campaign-3d/settlement-clearance.mjs` for the [village clearance review](village-clearance.md).

Use `python scripts/campaign-3d/camera-drag.py --repeat` for three round trips and `--interrupt-shadow --zoom` for reversal and zoom checks. Collect moving screenshots separately with `--capture` because it delays release. Reserve `--profile` for diagnosing worker terrain layers because it forces canvas readback.

For the [C3B court inventory and two visual trials](yuanling-courts.md), run `node scripts/campaign-3d/court-inventory.mjs`. Vertical stair bays are on by default. Use `--no-court-bays` for the original and add `--court-trial` only for the separate rooftop experiment.

For the [Shangbu pilot and matched capture commands](shangbu-pilot.md), use `--hall-crowns original` or `--hall-crowns pale`. Omit the flag for the muted production roof.

Use `--lazy-rain` from a dry preset without an injected consumer. It implies toggle checks. The PNG shows final Rain. The first and warm frame samples measure the dry start. Read `toggle.cycle` for the first Rain, dry return and repeat Rain. Each entry records the preset, frame ms, elapsed ms from the switch through readback, memory, programs and role uploads. Add `--roundtrip` to exercise previously dry horizon slots. Compare against a direct `--daylight rain` capture on the same backend.


See the [first baseline and geometry experiments](baseline.md) for measured costs and unresolved limits.

## Inspection tour and ambient shade

See the [measured comparison and visual findings](ambient-comparison.md). Use a fresh output name for each run. The tour defaults to City and SwiftShader. On Windows, add `--hardware` to require Chrome on ANGLE D3D11. Keep the machine idle when recording timings.

```powershell
python scripts/campaign-3d/run.py tour-control --tour --strict
python scripts/campaign-3d/run.py tour-selective --tour --hardware --ambient selective --strict
python scripts/campaign-3d/run.py tour-evening --tour --hardware --ambient vector --daylight evening --only dongmen-arcades-1992 guanghua-1992
```

The [20 stops](inspect.js) cover five checkpoints. They include Yumin at ordinary and close zoom, Hubei before and after zoning, two illustrative Hubei service stages, the industrial loading pair, a visible horizon at wide zoom and a hosted sign. The [Luohu block comparison](luohu.md) adds an ordinary 1992 view with commercial roof edges. Each stop checks its pick, seven cached repaints, four 8-cell jumps and a return, repeated twice. Every return must match the original RGB buffer and pick. Geometry and texture counts must match at corresponding hops on every pass. A shader may first compile partway through a sweep. If program counts differ, a third sweep must reproduce the second, including program counts. These are resource counts, not GPU byte measurements.

The test server samples emitted wall transforms, plot seats and supporting boxes on the second return. The inspector checks terrain, doorways and hosted kit bounds. It excludes intentionally elevated bridges and non-building features. This is a structural check of known placements, not a screen-space collision detector.

Read `tour.json` for individual frames, counts, issues and limits. A structural failure fails the run. The common first-frame envelope is 500,000 triangles, 64 calls and 3,500 ms. Sweep hops use the same geometry limits. Warm frames allow 250,000 triangles and 32 calls. All frames allow 15,000 horizon triangles. Only named timing fixtures have a warm time limit. Missing limits are recorded as null. Add `--strict` to fail on budget misses.

The production default remains `none`. The opt-in `vector` treatment shades directional wall bases only. `selective` adds a 400 m ground field between distinct nearby shells, fading the effect between 6 and 12 m of separation. `patch` is the reference eight-direction horizon field on walls and ground. All apply to indirect diffuse light. The experiment changes no save or simulation data.

```powershell
foreach ($mode in 'none','vector','selective','patch') {
  foreach ($light in 'golden-afternoon','evening') {
    python scripts/campaign-3d/run.py "shade-$mode-$light" --hardware --presentation city --ambient $mode --daylight $light --fresh-state --only dongmen-arcades dongmen-arcades-1992 shared-courts village luohu-frontage water-park-lake
  }
}
```

In a frame sample, `ambientBakeMs` covers CPU work for the index, queries, attribute packing and any ground field. `ambientGroundMs` is the field portion including cache checks and texture preparation. For the reference patch this field also supplies wall shade. Both timers reset per paint. Ordinary geometry generation, shader compilation and GPU execution are outside this timer. Use the full repaint time for end-to-end comparisons. Use `--toggle-check` separately for repeated Day and Evening pixel checks.

## Street and architecture checks

For the Part 3 street pass, capture the five views below in both presentations. Compare the last two to earlier district shots. The three new close views need their own baseline.

```powershell
python scripts/campaign-3d/run.py frontage-review --visual-only --toggle-check --only loading-lanes shared-courts luohu-frontage luohu-1988 shangbu-1987
```

Check that loading lanes reach the shutters, gateposts leave the drive open, trees avoid residential walks and the Guomao approach stops at the verge. The wide views should retain the same paving as the detailed models. Hosted shops use the host's own ground treatment. Timing and visual checks are separate.

For Dongmen, compare the opening arcade row with the later corner at Guanghua Building. Check both presentations and compare a return from a pan to the direct view. Also inspect the bicycle racks, stored materials, station forecourt and bridge approaches.

```powershell
python scripts/campaign-3d/run.py market-review --visual-only --toggle-check --only dongmen-1979 dongmen-arcades guanghua-1992 shared-courts loading-lanes station crossing
```

The two close views use seed 1 at 5 px/m. In the first, secondary street shops can have canvas shades, while main-street arcades keep a masonry edge. In the second, the reserved shop forecourt must remain free of generic counters and posts. The colours, counter arrangement and movable yard details are illustrative. See the [visual evidence and open gaps](../../docs/research/1984-1992-3d-evidence-and-narrative-notes.md). The new fixture list changes the harness input hash, so retain older captures and use a new comparison pair for automated checks.

For the architecture pilot use the same camera at (386,375) through five dates. Compare Guanghua separately at (386,374). The second command suppresses the restaurant sign kit in the development renderer. The host, reserved frontage and all other buildings stay in place. Expect a deliberate image difference confined to the signs and their shadows.

```powershell
python scripts/campaign-3d/run.py shop-rows --visual-only --toggle-check --only dongmen-arcades dongmen-arcades-1984 dongmen-arcades-1987 dongmen-arcades-1988 dongmen-arcades-1992 guanghua-1992
python scripts/campaign-3d/run.py host-only --visual-only --hide-shop-signs --compare shop-rows --only guanghua-1992
```

For water, the seven `water-` views use the January 1984 save: the river's bend beside fishponds, the shore, inland ponds, an exposed tidal flat, the reservoir, the lake in Lizhi Park and the coast at the widest zoom.

```powershell
python scripts/campaign-3d/run.py water-review --visual-only --toggle-check --only crossing wide-1988 water-confluence water-shore water-ponds water-flat water-reservoir water-park-lake water-wide
```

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

To compare two light treatments from `campaign-daylight.ts`, name each with `--daylight`. Without the flag the run uses the shipped light. The manifest records the values used. A comparison between treatments is expected to report changed images.

```powershell
python scripts/campaign-3d/run.py light-before --visual-only --daylight reference
python scripts/campaign-3d/run.py light-now --visual-only --compare light-before
```

### Diagnosing first paint

Each sample reports elapsed milliseconds between reached boundaries in `phases`. A cached pass can skip boundaries. In particular, `submit` measures time inside Three.js including synchronous waits for earlier canvas work. `readback` waits for outstanding work after submission.

Run the following twice with distinct output names. Add `--cpu-canvas` on the second run to isolate Chrome's 2D canvas backend while keeping WebGL on SwiftShader.

```sh
python scripts/campaign-3d/run.py canvas-default --presentation city --only overview village luohu-1988
python scripts/campaign-3d/run.py canvas-software --cpu-canvas --presentation city --only overview village luohu-1988
```

The forced backend changes antialiasing. Its configuration is recorded separately, so pixel comparisons across backends are rejected. Keep the default run for acceptance. See [cold-start investigation](baseline.md#cold-start-investigation).

### Industrial loading lanes

Run `node scripts/campaign-3d/internal-roads.mjs` to compare the independent full-window count with the live layout. Use `--fresh-state` for a new state identity per fixture, even when several views use the same save. Use `--skip-loading-links` in the capture runner to leave each original yard intact. Compare `loading-pair` against `loading-alone` and `factory-alone`. The runner exits 1 on any changed screenshot with `--compare`. Inspect the expected single strip in `loading-pair` and require both controls to stay identical. The probe's `phases.joins` measures CPU time inside terrain and horizon. Do not add it again when calculating total cost.

### Courts and yards

`node scripts/campaign-3d/neighbourhoods.mjs` counts the shared ground the live layout accepts at the five checkpoints, and any court with an opening outwards. `--skip-neighbourhoods` leaves the C1 ground out of a capture and keeps everything else. Compare `courts-ordinary` and `yards-ordinary` (2.1 px/m) with `shared-courts` and `loading-pair` (4.2 px/m). `guanghua-1992` and `village` must not change.

### Windows hardware shader check

Run the following on Windows with Chrome. It uses separate headed sessions for WallBatch and simple walls, requires the same ANGLE D3D11 adapter in both and rejects known software backends. Keep this comparison separate from SwiftShader.

```powershell
python -X utf8 scripts/campaign-3d/hw_check.py
```

After timing, each session loads Luohu 1988 twice, starting once in Day and once in Evening. The same pixel check runs in SwiftShader with `--toggle-check`. Each light must produce a different picture and reproduce its own full WebGL buffer exactly on return. Keep reduced motion on and the camera fixed. This catches a lost lamp texture even when the program and texture counts stay constant.

The shared probe checks a 1280 × 720 buffer, fixture focus, zoom, centre pick, one new sample per repaint, no unexpected warm rebuild, no idle redraw and no context loss. The checker reports the first paint and median of seven warm repaints. It rejects console and page errors, blank centre images, zero calls, triangles or programs, changing warm program counts, a missing WallBatch across the shaded set or a WallBatch program in simple mode. `programs` is the count from `renderer.info.programs`. `wallProgram` identifies the material cache key. The parallel compilation extension is reported as a capability. This is a rendering smoke test, not an individual shader compile timer or a forced failure-recovery test.

## Surface diagnostics

Run these from the repository root with fresh output names. Omit `--hardware` for SwiftShader.

```sh
python scripts/campaign-3d/run.py dry-parent --hardware --presentation city --fresh-state --only loading-pair crossing wide-1988
python scripts/campaign-3d/run.py roles-parent --hardware --presentation city --fresh-state --only loading-pair crossing wide-1988 --surfaces --compare dry-parent
python scripts/campaign-3d/run.py roles-tour --hardware --tour --strict --surfaces
```

The optional probe records board texel counts, Kit instance counts, resident horizon slot counts and their texels under `surfaces` per fixture. A capture also writes a palette PNG ending in `-roles.png`. Pixel indices are the [surface IDs](../../docs/design/systems/campaign-ground-surfaces.md), increasing z downwards at 4 m per pixel. Dark is unknown, blue water, cream paving, brown earth, green vegetation and turquoise flooded fields. Live roads and roofs appear in instance counts only. These maps exclude the rendered image comparison. The tour checks warm writes, slot addresses and the returned board bytes. With `--surfaces`, both paths also replay every resident slot and the board without colour and reject any differing texel or missing slot. `replayCheckMs` includes the comparisons and layout work. Counts, replay and exports run outside timed frames. No role texture is uploaded.

## Weather checks

`--daylight overcast` changes the light only. `--daylight rain` also gives the view its wet surfaces, still, because the runner asks for reduced motion. Add `--weather` to a dry light to prove that the idle consumer changes nothing.

```sh
python scripts/campaign-3d/run.py dry-with-weather --weather --visual-only --presentation city --fresh-state --compare dry-parent --only loading-pair crossing wide-1988
python scripts/campaign-3d/run.py rain-switches --daylight rain --visual-only --toggle-check --presentation city --only luohu-1988 loading-pair
python scripts/campaign-3d/run.py rain-roles --daylight rain --wet-view roles --visual-only --presentation city --only luohu-1988 crossing
python scripts/campaign-3d/run.py rain-motion --motion 30 --only luohu-1988
```

With `--weather` or Rain, `--toggle-check` adds every change of light in both directions, twice, and fails on a changed pixel or on any growth after the first pass. `--wet-view roles` paints each tagged surface in the palette of the role maps above, so a swapped axis or a missing tag shows at once. `--wet-view response` shows darkening in red, sheen in green and smoothing in blue. `uploads` in the manifest counts the role bytes the renderer took.

`--motion` is the only run without reduced motion. It splits the given seconds over a still and a panning camera, each with the streaks (City) and without them (Planning), then checks that a hidden and a disposed view stop drawing. `falling` and `without` time frames with and without streaks. Under SwiftShader the slow-computer stop ends the streaks after about 20 frames, so judge motion with `--hardware`.
