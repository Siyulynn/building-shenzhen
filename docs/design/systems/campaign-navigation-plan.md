# Campaign navigation · implementation plan

[Specification and targets](campaign-navigation.md) · [Roadmap](campaign-3d-phase-b.md#delivery-sequence) · [Camera history](../../../scripts/campaign-3d/camera-review.md)

Base for P0–P1 is main `7f097e0` including C3F, keyboard lookahead, deferred board swaps and the updated street life. Use `perf/campaign-p0-p1` for the first two phases. P2–P4 follow after review. Keep native resolution at every step. Do not begin C4A implementation before P4.

## Why this order

The exploratory Luohu 1988 check on Windows AMD D3D11, 1440 × 900, DPR 1, started from the renderer fixture. It bypassed the chapter menu and used one interactive zoom from 1.24 to about 0.484 px/m. Four runs in A/B/B/A order returned identical settled screenshots.

| Treatment | Longest zoom paint, ms | Longest tile read, ms | Longest shader query, ms |
| --- | ---: | ---: | ---: |
| Current | 122 | 23 | 72 |
| Skip explicit reads | 180 | — | 130 |
| Skip explicit reads | 406 | — | 343 |
| Current | 120 | 15 | 72 |

In the first control, 26 tile reads totalled 99 ms. The longest paint occurred in another frame. A 78 ms steering paint included 61 ms in the horizon update. Two repetitions per treatment cannot identify a universal cause. Keep the flush as a control. Measure both the blocking call and the next real draw. A quiet tab can receive callbacks without drawing the city.

## P0 · Establish the controls

1. **Application entry.** Build with `npm run build:play`. Serve the built game locally. Start January 1988 through the real chapter selection, wait for the map, switch with V, then record actual canvas activity and responsiveness. Identify what each marker proves. Record resource failures and distinguish first visit from warm reload. Avoid selecting an unrelated WebGL canvas.
2. **Isolated navigation.** Use a test-only Vite transform with checked anchors. Drive the real Luohu view, pause at rest, request interactive wide zoom, hold horizontal steering, then release. Emit individual event times, phase boundaries, native dimensions and the [P0 metrics](campaign-navigation.md#p0--what-each-measurement-means). Store each result under a fresh ignored `build/campaign-3d/<name>/` directory. A changed anchor or missing frame fails the run.
3. **Coverage extensions.** Use the existing `camera-drag.py` for pan, hold, interruption, hover, wheel and zoom controls. Add matching submission and input markers for physical keys, pointer release and reversal. Include the fallback without Worker, repeated warm returns, active street life, high DPR and an opposite-adapter run where supported. Keep the legacy inspection tour for detailed image and pick comparisons.
4. **Baseline decision.** Pair controls and candidates on the same machine. Use at least three independent runs per treatment before ranking speeds. Alternate ordering and report each cold result, median and range. Label shorter runs smoke checks. Never mix visual readback, CPU profiling and timing. Keep the 2D startup interval separate from first renderer work.

**Exit** when both entry and navigation can be repeated, stage sums and peaks are distinguished, route inputs are recorded and a slow frame can be traced to its containing stage. Record all open coverage separately.

## P1 · Fill visible gaps in order

1. **Rail pilot.** Start from `campaign-rail.ts` and the current detailed visibility test. Reuse the same rail phase, bed, elevation, span ends and river crossing. Build bounded omitted segments with their parent model. Toggle on the two interactive paint paths in `campaign-three.ts`, including the first preview and moving board swaps. Hide on every complete paint, even when the same model survives. Test that rail geometry cannot enter shadow preparation, picks or stationary draw counts. Check disposal on interrupted and replaced boards.
2. **Compare.** Run the same wide zoom with the rail preview suppressed in the harness and enabled. Save the first moving and first complete picture separately. Check that moving pixels actually differ on the intended route, the complete picture matches, and the old and new decks never stack. Include 1979, partially built and open viaducts, a crossing and a fast reversal. Test retained and shifted boards.
3. **Ground edge.** Inspect `NavigationBackdrop`, `boardCoversViewport`, the horizon cut and the live ground edge. Capture sloping and coastal controls. Distinguish absent coverage, height mismatch, colour seam and intentionally coarse distant ground. Correct the observed cause. Preserve water roles, surface replay and the current visual budget.
   - **Coastal first zoom.** The [hardware investigation](../../../scripts/campaign-3d/coastal-shaders.md) identified first-use shader waits in culled model batches. Link the first model and immediate fallback against the real scene before the opening render. Retain the cold and paused zoom controls, including total time from opening to first preview and to detail. Check again when adding new motion batches.
4. **Principal routes and landmarks.** Compare long outward drags, major road crossings and registered landmark proxies. Use the actual network and visible footprint. Exclude speculative works. Define one owner for each segment at a cut. Prefer existing distant batches to a second world model.
5. **Return test.** Repeat with Day, Evening and Rain, active planning tools, held keys, quick reversals, scene replacement and reduced motion. Confirm exact stationary picks and calibrated pixel equality, stable warm resources, no stale worker results, and no additional sustained idle draws.

**Exit** after the route set has continuous ground and infrastructure through motion and exact returns. The rail pilot alone does not close P1.

## P2 · Stage the horizon

1. Add phase timers to `Horizon.prime`, `bakeSteps`, `fill`, `shape`, distant mass assembly, atlas publication and the following render. Classify cold, free, colliding and wet-replay slots.
2. Bound long individual operations, yielding between batches, not only between generators. Publish the new cut and matching distant masses together. Preserve the displayed atlas when a reversal invalidates a pending slot.
3. Compare a small worker-produced tile batch with the staged local path. Carry a board identity and requested tile coordinates through the worker response. Check destination, state, roles and cancellation before publication. Close abandoned bitmaps and avoid duplicating buffers. Keep a synchronous fallback for exact captures.
4. Measure the next draw, uploads, retained memory and time to useful detail. Reject a change that merely transfers the stall. Shadow caster filtering can be tested independently if the profile warrants it.

**Exit** with paired wide-zoom and interrupted-pan data, verified coverage, wet replay and resource lifetime. Report all remaining tasks over 50 ms.

## P3 · First entry

1. Attribute the largest application-entry gaps with P0. Prioritize actual waiting over speculative preloading.
2. Try initial layout and terrain through `TerrainBaker` while the planning view remains usable. Keep a local first-paint path for unsupported workers and exact capture. Exercise failure before layout and between layout and pixels.
3. Compare targeted `compileAsync` for measured first-use materials under the real lighting and shadow setup. Include the first wide view. Test support with and without parallel compile. Measure total entry, first useful view and first zoom together. Do not move entry stalls into the menu.
4. Cancel on return to Plan, changing chapter, disposal and context loss. Confirm no stale camera or wet-role publication. Record cold and warm paired builds.

## P4 · Continuous movement

1. Separate key-held preparation, visible swaps, shadows, worker response, street path generation and release. Instrument long iterations inside `cityModelSteps` and `neighborhoodLifeSteps`.
2. If river queries dominate, compare an exact nearest-bank index against brute force. Include intersections, bends, variable widths, off-map points and samples near every clearance threshold. Retain the original if the gain is negligible.
3. Split long path batches and reuse stable inputs only with explicit dependencies. Preserve deterministic route ordering, C3F lane clipping, gate and doorway clearances. Benchmark allocation and worker transfer before extending caching.
4. If profiling identifies crowd uploads or scene transforms as a bottleneck, run the [bounded renderer studies](campaign-3d-phase-b.md#parallel-performance-and-deferred-studies) separately. Compare changes in bytes, CPU time, draw calls and the next frame. Keep the optional sign, construction and split-shadow work out of P4.
5. Recheck long key holds, diagonal reversals, zoom during steering, hover and Plan tools. Compare fresh versus repeated runs and native buffer sizes. Publish a residual-cost report against the P0 targets.

**Decision after P4.** Resume C4A. Only propose P5 separately if unchanged overlap still dominates missed targets. Include a small bounded reuse comparison, invalidation design and memory ceiling before considering a different board architecture.

## Verification and handoff

Run focused tests, `npm run check` and `npm run build:play`. Keep the benchmark outside production. Compare the same saves and selected camera positions. Include backend, frame counts, threshold misses, visual differences and incomplete checks in the report. Do not replace city goldens to accept a performance change.
