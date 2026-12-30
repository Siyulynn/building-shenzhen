# Camera drag review · before C3C geometry

The motion pass selectively adapts local `perf/3d-smooth-camera` (d7135a5). Its fork at fafac47 predates 89 commits on 3087585. A trial merge reports conflicts in campaign-three, campaign-ground and campaign-horizon. Preserve the current surface roles, Rain and Evening paths. All seven branch camera unit tests passed. They verify helpers, not responsiveness.

## Second follow-up · tools in hand and held drags

A change of planning ink used to discard the staged replacement and rebuild the city at once, so moving the mouse with **Draw by points** or a structure outline after a drag brought the old stall back. A drag held past the loaded board kept the coarse relief until release. Software rendering (SwiftShader), Chromium, 1280 × 720. Paints over 50 ms after release, in ms.

| Case | 0d5bae7 | Now |
| --- | ---: | ---: |
| Built game, January 1988, Draw by points, mouse moved after release, two drags | 1056, 787 | none |
| Structure outline set 300 ms after release, luohu-1988 | 786 | none |
| Same scene set again 300 ms after release, luohu-1988 | 842 | none |
| Second long drag held still | relief until release | filled in 0.8–0.9 s |

The picture after the hold matched the picture after release pixel for pixel. Quick drags one after another can still outrun the loaded board. Not measured on a graphics card.

## Follow-up · early buildings and overlapping work

On the same native 1280 × 720 Luohu route described below, compare the previous worker revision (047e47a) with the follow-up. Three out-and-back runs per version, with the first cold trip included. Both ran during the project check. Compare within this pair because machine load varies considerably between sessions.

| Metric in ms | 047e47a | Follow-up |
| --- | ---: | ---: |
| Release to end of detailed paint, median | 1122 | 845 |
| Range across six releases | 902–2127 | 796–1248 |
| Final JS paint, median | 42.5 | 23.5 |
| Longest JS paint across all releases | 186 | 92 |
| Range of per-drag p95 paint intervals | 17–25 | 7–25 |

Previously omitted buildings waited for the detailed swap. The first preview vertex entered the viewport 44–156 ms after the first moving paint, 227–311 ms before release. This projection check cannot detect occlusion. Separate motion captures show the newly occupied riverbank. The preview uses simplified shapes from the resident board only. A long jump can outrun it.

The worker starts with the view, reuses overlapping ground colour samples within one scene and sends layout and door references ahead of the terrain pixels. Model preparation and a separate full-size shadow pass can run while terrain paints. The private colour target for the shadow pass does not change display resolution. The replacement publishes together or is discarded on interruption. This costs a temporary second shadow map, a bounded preview mesh and a colour sample cache.

All six settled Day PNGs matched 047e47a byte for byte. Evening and Rain comparisons also matched. After warm-up, Three reported 31 geometries outward and 32 back, six textures and 18 programs. Reversing after shadow preparation restored the original image but had a 92 ms peak paint interval. The longest normal release paint also took 92 ms during horizon preparation. The 50 ms goal remains open. These timings measure JS work and elapsed time to submission, not display latency.

## Luohu on AMD Radeon, Chrome ANGLE D3D11

From the repository root run these checks with Python Playwright and desktop Chrome installed.

```
python scripts/campaign-3d/camera-drag.py
python scripts/campaign-3d/camera-drag.py --repeat
python scripts/campaign-3d/camera-drag.py --interrupt-shadow --zoom
python scripts/campaign-3d/camera-drag.py --interrupt
python scripts/campaign-3d/camera-drag.py --light evening --zoom
python scripts/campaign-3d/camera-drag.py --light rain
python scripts/campaign-3d/camera-drag.py --fallback
```

Fixed 1280 × 720, reduced motion, City, luohu-1988 at [387,381]. Right drag from (300,360) to (980,360), then back, 40 steps each. The current probe waits for publication. The original experiment (96519c7, --reuse) waited 3.5 seconds. The Vite transform times paint starts and synchronous paint duration. Each drag recorded 40 paints at width 1280. Values are milliseconds. Triples give median / p95 / maximum interval between paint starts. Last column gives longest single paint after each release. These are JS observations, not GPU timings or display FPS.

| Run | Out | Back | Release out / back |
| --- | --- | --- | --- |
| d7135a5 | 10 / 29 / 34 | 8 / 22 / 27 | 411 / 371 |
| 3087585 | 9 / 288 / 1394 | 7 / 206 / 1105 | 1369 / 973 |
| 3087585 reuse experiment | 10 / 45 / 70 | 8 / 31 / 39 | 1414 / 1248 |
| 3087585 repeat with packaged probe | 9 / 255 / 1631 | 7 / 209 / 1388 | 1125 / 1041 |
| Reuse repeat with packaged probe | 8 / 24 / 27 | 8 / 21 / 26 | 1396 / 1342 |

The experiment only renders the loaded scene after camera updates during a clean pan of the same scene. It skips coverage and detail checks. Each settled PNG in build/campaign-3d/camera-drag matched its baseline counterpart byte for byte. This says nothing about coverage during movement. The bypass is unsafe for unrestricted travel. The older branch has different content. Use the paired current-tree comparison to isolate reuse. Small samples, concurrent test load and a single adapter limit precision. The original comparison covered pointer drag only.

## Native-resolution correction pass

Interactive pans use the original terrain anchor and consume the latest pointer position once per frame. Pointer-up consumes the last position. The loaded board and its matching shadows stay visible, with a coarse relief mesh for travel beyond the resident scene. New buildings outside the old detail coverage can appear late. Street time pauses during the preview and the inset updates at most once per 90 ms. UI zoom and wheel bursts share the preview. Programmatic jumps and exact capture zooms stay synchronous.

After 130 ms of quiet, a single worker derives the destination and paints an OffscreenCanvas. The worker sends plot references, door layout, colour pixels and optional wet roles in the same message. A new drag discards the draft. An in-flight worker job can finish, but its obsolete result cannot replace the current view. The next target waits for that worker. Browsers without usable worker support run staged terrain layers locally.

The main thread builds model batches with a 7 ms target between yields, primes vacant horizon slots, prepares the texture and swaps the replacement into the scene. Individual steps and GPU submission can exceed that scheduling target. Disposing the previous group after the new render preserves shared shader programs. The normal drawing buffer policy stays in force throughout.

| Luohu pass | Out | Back | Longest release paint out / back | Detail ready out / back |
| --- | --- | --- | --- | --- |
| Motion only, f4c49d3 | 9 / 28 / 29 | 7 / 19 / 25 | 1236 / 1233 | 1382 / 1377 |
| Worker and staged model, concurrent tests | 8 / 28 / 34 | 7 / 18 / 19 | 194 / 63 | 4159 / 1720 |
| Worker and staged model, tests stopped | 7 / 30 / 34 | 7 / 11 / 17 | 210 / 90 | 4563 / 2187 |
| Staged fallback, concurrent tests | 8 / 24 / 32 | 7 / 23 / 25 | 344 / 285 | 1774 / 1361 |

**Remaining gap.** The worker keeps input available for most of the wait but increases time to full detail. The 50 ms release target is still open. In the standalone run the first worker reply was handled around 3951 ms after release and the final render took 184 ms. Investigate worker startup and board paint, then shadow submission and atlas uploads before expanding the geometry budget. JS paint duration also misses browser canvas raster between frames, especially on the fallback.

**Verification.** In the interruption trial, reversing after 270 ms returned to the original board with an identical screenshot and a 14 ms final paint. A complete worker round trip and the synchronous motion-only control have small colour differences. Of 921,600 pixels, 4,127 outward and 6,850 back changed by more than three 8-bit levels in any channel. The repeated worker runs agreed byte for byte. The stationary Luohu inspection stop separately passed picking, placement, GPU memory and exact return pixels and missed the first-frame timing budget. Rain, Evening, wheel and UI zoom were exercised during development. Physical touch and other graphics adapters remain untested.

## Original release stalls

On 3087585 a two-cell pan margin shrinks to zero on release. The independent 40 m detail guard can rebuild the model and shadows even inside the board margin. The old branch coalesces input, uses a coarse backdrop and defers work until motion stops. Its first outward heavy paint began 327 ms after release and took 411 ms, followed immediately by 318 ms more. Deferring synchronous terrain and model calls to separate frames still blocks the next input.

## Original implementation order

1. Consume the latest pan target once per animation frame. Keep the original anchor and pointer-up position, preserve click, drag tools and hover semantics. Reuse the complete scene within coverage, with a cheap coarse fallback beyond it. Throttle inset updates and suspend nonessential work. Test long drags and reversals for holes. Keep native resolution. The old branch's sticky resolution heuristic can mistake sparse input for GPU load.
2. Time terrain, model, shadow and horizon work separately. Split the dominant rebuilds into resumable chunks with an initial 4–8 ms budget per frame. Reuse overlapping ground strips together with their surface roles. Build a consistent replacement offscreen, invalidate obsolete work on camera, scene, weather or lighting changes, and swap matching layers together. Dispose abandoned resources. Budget horizon warming by elapsed time.
3. Replay a second drag during settlement and check wheel, keys, touch, picks, inset, construction, Rain and Evening. Aim for p95 under 33 ms during motion and no navigation task over 50 ms, including release. Verify settled pixels against the original and stable GPU memory on repeated sweeps. Keep the existing stationary inspection tour as a separate check.
