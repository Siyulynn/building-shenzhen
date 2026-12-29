# Camera drag review · before C3C geometry

Prioritise camera work. Port the motion path selectively from local `perf/3d-smooth-camera` (d7135a5). Its fork at fafac47 predates 89 commits on 3087585. A trial merge reports conflicts in campaign-three, campaign-ground and campaign-horizon. Preserve the current surface roles, Rain and Evening paths. All seven branch camera unit tests passed. They verify helpers, not responsiveness.

## Luohu on AMD Radeon, Chrome ANGLE D3D11

From the repository root run both commands with Python Playwright and desktop Chrome installed.

```
python scripts/campaign-3d/camera-drag.py
python scripts/campaign-3d/camera-drag.py --reuse
```

Fixed 1280 × 720, reduced motion, City, luohu-1988 at [387,381]. Right drag from (300,360) to (980,360), then back, 40 steps each with 3.5 seconds after each release. The Vite transform times paint starts and synchronous paint duration. Each drag recorded 40 paints at width 1280. Values are milliseconds. Triples give median / p95 / maximum interval between paint starts. Last column gives longest single paint after each release. These are JS observations, not GPU timings or display FPS.

| Run | Out | Back | Release out / back |
| --- | --- | --- | --- |
| d7135a5 | 10 / 29 / 34 | 8 / 22 / 27 | 411 / 371 |
| 3087585 | 9 / 288 / 1394 | 7 / 206 / 1105 | 1369 / 973 |
| 3087585 reuse experiment | 10 / 45 / 70 | 8 / 31 / 39 | 1414 / 1248 |
| 3087585 repeat with packaged probe | 9 / 255 / 1631 | 7 / 209 / 1388 | 1125 / 1041 |
| Reuse repeat with packaged probe | 8 / 24 / 27 | 8 / 21 / 26 | 1396 / 1342 |

The experiment only renders the loaded scene after camera updates during a clean pan of the same scene. It skips coverage and detail checks. Each settled PNG in build/campaign-3d/camera-drag matched its baseline counterpart byte for byte. This says nothing about coverage during movement. The bypass is unsafe for unrestricted travel. The older branch has different content. Use the paired current-tree comparison to isolate reuse. Small samples, concurrent test load and a single adapter limit precision. Wheel, keyboard and touch remain unmeasured.

## Why release still stalls

On 3087585 a two-cell pan margin shrinks to zero on release. The independent 40 m detail guard can rebuild the model and shadows even inside the board margin. The old branch coalesces input, uses a coarse backdrop and defers work until motion stops. Its first outward heavy paint began 327 ms after release and took 411 ms, followed immediately by 318 ms more. Deferring synchronous terrain and model calls to separate frames still blocks the next input.

## Implementation order

1. Consume the latest pan target once per animation frame. Keep the original anchor and pointer-up position, preserve click, drag tools and hover semantics. Reuse the complete scene within coverage, with a cheap coarse fallback beyond it. Throttle inset updates and suspend nonessential work. Test long drags and reversals for holes. Keep native resolution. The old branch's sticky resolution heuristic can mistake sparse input for GPU load.
2. Time terrain, model, shadow and horizon work separately. Split the dominant rebuilds into resumable chunks with an initial 4–8 ms budget per frame. Reuse overlapping ground strips together with their surface roles. Build a consistent replacement offscreen, invalidate obsolete work on camera, scene, weather or lighting changes, and swap matching layers together. Dispose abandoned resources. Budget horizon warming by elapsed time.
3. Replay a second drag during settlement and check wheel, keys, touch, picks, inset, construction, Rain and Evening. Aim for p95 under 33 ms during motion and no navigation task over 50 ms, including release. Verify settled pixels against the original and stable GPU memory on repeated sweeps. Keep the existing stationary inspection tour as a separate check.
