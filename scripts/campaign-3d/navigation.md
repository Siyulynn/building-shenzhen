# Campaign navigation measurements

[Performance targets](../../docs/design/systems/campaign-navigation.md) · [Implementation plan](../../docs/design/systems/campaign-navigation-plan.md)

The [coastal first-zoom investigation](coastal-shaders.md) traces first-use waits and compares linking before the opening draw with the original path.

**[P1 follow-up](navigation-p1.md)** isolated construction and drawing costs and compared the zoom boundary on four routes. The original timing order did not hold on repeat.

**Initial decision.** Keep the railway pilot off by default. The tracks remain visible farther into the first zoom frame. All three successful pilot runs exceeded the 33 ms steering p95 target. All three controls met it. The spread in opening times and a failed release warrant a closer comparison before shipping.

## Reproduction

From the repository root with dependencies installed, Python Playwright and Windows Chrome, use fresh run names. Keep the browser foreground and run each command separately. Results go to `build/campaign-3d/<name>/`.

```sh
npm run build:play
python scripts/campaign-3d/entry.py chapter
python scripts/campaign-3d/navigation.py control
python scripts/campaign-3d/navigation.py pilot --rail-preview
python scripts/campaign-3d/navigation.py still-control --capture
python scripts/campaign-3d/navigation.py still-pilot --capture --rail-preview
python scripts/campaign-3d/run.py return-check --hardware --tour --strict --only luohu-1988 crossing station
```

- `entry.json` measures the production build in a fresh browser context. The probe selects Chapter III, starts January 1988, closes the decisions panel, waits for the 2D map and presses V. The first visible canvas draw is a single draw to the default framebuffer. The following animation callback estimates when the browser could respond again. GPU presentation remains unknown.
- `navigation.json` uses a Vite fixture with the real renderer, Day, City and reduced motion. It opens Luohu 1988, waits three seconds, observes one idle second, zooms by 0.39 and holds right for 3.6 seconds via the view API. The clock starts at the API request. The steering endpoint varies because the camera caps movement on slow frames. Compare fixed zoom images separately.
- Submission gaps measure intervals between starts of main scene renders. Completion measures the end of the first detailed render call. Callback gaps, nested CPU stages, blocking WebGL calls and browser long tasks have separate clocks. Their durations can overlap. Capture mode adds synchronous readback and ends after zoom. Exclude it from timing.

## Initial hardware results

Windows Chrome 159.0.8154.113, AMD Radeon Graphics ANGLE D3D11, DPR 1. Branch based on `7f097e0`, measured with the P0/P1 changes in progress. The timed comparison changed only whether the rail preview was built. The final harness enables the same pilot with `--rail-preview`.

### Production entry smoke check

With the pilot off, the chapter menu became available after 702 ms. Start click to 2D map took 919 ms. V to the first canvas draw took 1,604 ms and V to the following animation callback took 2,573 ms. The 1.5 s entry target remains open. Actual viewport, canvas and drawing buffer all measured 1440 × 901 at reported DPR 1.0000000283. The only HTTP error was a missing favicon. This is a single observation.

### Luohu fixture at native 1440 × 900

Each row is a fresh browser run in collection order. Times in ms. Open is the fixture's first complete submission. Release includes the quiet timer.

| Run | Open | First zoom preview | Zoom complete | Max zoom paint | Max steer paint | Release | Longest browser task from zoom through release |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Pilot 1 | 2558 | 34 | 1304 | 255 | 92 | 807 | 255 |
| Control 1 | 2313 | 30 | 970 | 120 | 73 | 526 | 120 |
| Control 2 | 2296 | 24 | 1012 | 130 | 58 | 571 | 130 |
| Pilot retry | 3519 | 36 | 1617 | 164 | 113 | 1151 | 177 |
| Pilot 3 | 5047 | 40 | 1746 | 192 | 86 | 1241 | 253 |
| Control 3 | 3747 | 27 | 1183 | 143 | 79 | 695 | 143 |

One additional pilot run after Control 2 timed out after 30 s awaiting release. No cause was established. The harness now logs the last submission, tab visibility and recent paint and callback counts on timeout. The last three successful runs were collected in a later session. The medians for control and pilot were 2313 and 3519 ms to open, 1012 and 1617 ms to settle zoom, 571 and 1151 ms to settle release. Treat these as a regression signal. The pilot's independent cost is unresolved.

| Steering | Gaps | Median ms | p95 ms | Worst ms | >33 | >50 | >100 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Pilot 1 | 280 | 8.5 | 34.3 | 108.5 | 15 | 6 | 1 |
| Control 1 | 323 | 7.2 | 28.1 | 91.5 | 11 | 7 | 0 |
| Control 2 | 296 | 7.8 | 30.5 | 104.9 | 10 | 5 | 1 |
| Pilot retry | 285 | 8.5 | 39.1 | 94.2 | 20 | 9 | 0 |
| Pilot 3 | 261 | 9.4 | 37.3 | 122.6 | 19 | 6 | 1 |
| Control 3 | 279 | 8.8 | 30.6 | 95.0 | 11 | 5 | 0 |

All six idle seconds had zero city submissions despite 137–145 callbacks apiece. No worker fallback was observed. In Pilot 1, a single shader log query occupied 170 ms and the longest tile read took 27 ms. Check the draw following preparation before attributing the whole stall to tile reads.

## Railway coverage

The pilot adds only omitted spans, bridge coverage and phase-appropriate supports, owned by the detailed model. It shows them on both motion paths and hides them on complete draws. The separate Luohu capture added two calls and 1,292 triangles in the first wide frame. 4,355 pixels changed by more than three channel levels. The settled PNGs were byte-identical. The pilot inspection tour passed station, crossing and Luohu 1988 with matching picks, zero return differences, stable memory and no placement or budget issues.

**Follow-up at this checkpoint** — repeat alternating controls in one session. Separate preview construction from drawing cost, trace any repeat release timeout and check reversals before promotion. P0 still needs physical input, active crowds, warm returns, fallback and high-DPR coverage. P1 still needs the visible ground edge, main roads and skyline checked across movement and returns. Keep P2–P4 ahead of C4A and P5 conditional.
