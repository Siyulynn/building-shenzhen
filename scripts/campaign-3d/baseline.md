# Initial campaign baseline · 2026-12-26

Game revision `3a950a2`, Chrome 159.0.8154.113, ANGLE SwiftShader, 1280 × 720, DPR 1. See the [runner instructions](README.md) for the capture procedure. Times are blocking milliseconds on this host. They include a GPU readback. Do not convert them to hardware frame rates.

Two independent launches matched exactly across all 14 PNGs. The opening overview, hillside and crossing also matched after jumping away, crossing both zoom thresholds and returning. All three retained the original centre pick. Hiding the terrain in the overview produced the expected difference image and nonzero exit status. The idle check found no extra renders.

| View | First calls / triangles | First ms | Warm calls / triangles | Warm median ms |
|---|---:|---:|---:|---:|
| Opening overview | 19 / 493,672 | 4,827 | 11 / 270,562 | 466 |
| Village | 16 / 195,044 | 3,444 | 9 / 112,322 | 238 |
| Road works | 13 / 65,004 | 2,526 | 9 / 47,844 | 179 |
| Station, January 1984 | 29 / 96,878 | 2,424 | 17 / 79,828 | 198 |
| Opening at 0.50 px/m | 19 / 640,200 | 4,149 | 11 / 344,356 | 548 |
| Opening at 0.48 px/m | 19 / 641,424 | 4,139 | 11 / 344,968 | 522 |
| Dongmen 1979 | 27 / 241,344 | 3,303 | 15 / 138,576 | 274 |
| Luohu 1984 | 33 / 372,506 | 4,063 | 21 / 224,528 | 399 |
| Luohu 1988 | 31 / 387,616 | 5,201 | 20 / 233,558 | 469 |
| Shangbu 1984 | 18 / 135,526 | 2,890 | 13 / 99,014 | 200 |
| Shangbu 1987 | 21 / 169,766 | 3,762 | 15 / 119,180 | 281 |
| Wide 1988 | 32 / 761,392 | 5,276 | 21 / 425,514 | 670 |
| Hills | 6 / 232,852 | 1,592 | 4 / 131,226 | 220 |
| Crossing | 16 / 111,144 | 3,732 | 9 / 70,372 | 148 |

The overview missed first-paint time, warm time and warm triangles. The station missed warm time, with a different surrounding city from the original R19 run. Both opening wide views missed the 250,000 warm triangle target. The later saves are diagnostic. The full performance gate remains open.

## Temporary geometry experiments

At 0.48 px/m, skipping the old-town opening instances and all window quads in `silhouette()` reduced warm triangles from 344,968 to 267,272. The corresponding overview fell to 212,358. This tests the maximum saving from removing both groups, including doors large enough to matter. No shadow setting changed.

Keeping the trunks and replacing the two far crown shapes with one octahedron reduced each ordinary tree from 34 to 14 triangles. Across 933 trees that saved another 18,660. Together the trials reached 248,612 at minimum zoom, 248,360 at 0.50 and 202,598 at overview. The tests ran alongside other checks, so use these comparisons for geometry only.

Neither change ships. With just 1,388 triangles left at minimum zoom, first test simplified distant box faces and retain readable doorways. The largest box batch alone submitted 131,244 triangles. Recheck silhouettes, shadows and timings before spending the savings on distant scenery.

## Scenery beyond the board · 2026-12-26

Step 4 against `main` at `0aaf650`, on one Linux host with Chromium and SwiftShader, City presentation. The host differs from the one above, so compare only within this table. No view missed a limit. Scenery itself is held to 15,000 triangles and two calls.

| View | Warm triangles before / after | Warm calls | Warm ms | First ms |
|---|---:|---:|---:|---:|
| Opening overview | 135,390 / 130,796 | 17 / 18 | 256 / 264 | 1,848 / 2,354 |
| Opening at 0.50 px/m | 164,870 / 170,270 | 18 / 19 | 325 / 342 | 1,764 / 2,408 |
| Opening at 0.48 px/m | 165,222 / 170,614 | 18 / 19 | 306 / 341 | 1,586 / 2,451 |
| Wide 1988 | 208,652 / 214,049 | 29 / 30 | 351 / 423 | 1,784 / 2,220 |
| Hills | 71,446 / 69,067 | 4 / 5 | 190 / 191 | 840 / 1,232 |
| Village | 100,768 / 100,768 | 11 / 11 | 168 / 189 | 1,038 / 1,055 |

The return trip matched the direct view exactly at 0.48 px/m in 1979 and 1988, and a second trip left no more geometries or textures than the first.

## Shared starting point for Parts 5, 7A and 7B

Use **`75fbb66`** on `dev/campaign-3d`, including main through `aca4fd3`. The 25 fixtures include one fixed Dongmen camera at (386,375) and 5 px/m in 1979, 1984, 1987, 1988 and 1992. Guanghua is a separate camera one cell north. Keep the fixtures unchanged when comparing a treatment. See the [shared review protocol](../../docs/design/systems/campaign-3d.md#shared-baseline-for-5-7a-and-7b).

Capture locally before making changes. Keep both captures on the same machine and in the same worktree. The runner stores images under ignored `build/campaign-3d/`. In a different worktree make a fresh reference there. The timed command reports missed targets even when a capture completes.

```powershell
python -X utf8 scripts/campaign-3d/run.py shared-75fbb66 --toggle-check
python -X utf8 scripts/campaign-3d/run.py shared-repeat --visual-only --compare shared-75fbb66
python -X utf8 scripts/campaign-3d/run.py shared-pan --visual-only --roundtrip --compare shared-75fbb66 --only headroom-048 wide-1988 crossing dongmen-arcades
```

Windows, Chrome 159.0.8154.113, SwiftShader, 1280 × 720, DPR 1, seed 1. Both presentations completed all 25 camera, pick, idle and stationary toggle checks. The table gives City / Planning values in that order. Warm times are medians of seven repaints with the shadow cache intact. The baseline is a comparison point with an **open cold-start failure**. The opening overview exceeded 3,500 ms in both modes. All other runner gates passed on the timed capture. The widest views have no cold time gate. Measure those too when changing ground paint. Timing on this host cannot establish the change from the Linux run above.

| View | First ms | Warm ms | Warm calls | Warm triangles |
|---|---:|---:|---:|---:|
| Overview | 9,853 / 8,948 | 341 / 328 | 18 / 18 | 130,796 / 130,796 |
| Village | 2,718 / 2,588 | 191 / 190 | 11 / 11 | 100,768 / 100,768 |
| Road | 1,833 / 1,817 | 131 / 115 | 9 / 9 | 35,772 / 35,772 |
| Station | 2,310 / 2,242 | 124 / 144 | 19 / 20 | 57,642 / 58,834 |
| Opening at 0.48 px/m | 12,010 / 12,301 | 425 / 436 | 19 / 19 | 170,614 / 170,614 |
| Wide 1988 | 12,774 / 14,155 | 461 / 565 | 30 / 31 | 213,895 / 223,919 |
| Dongmen arcades | 3,528 / 2,975 | 225 / 236 | 18 / 18 | 99,128 / 99,128 |
| Guanghua 1992 | 3,787 / 4,098 | 230 / 259 | 25 / 25 | 132,714 / 132,714 |

**Repeatability.** A second browser launch matched all 50 images exactly. Both presentations also matched the direct captures after the four return trips above. The centre pick stayed fixed and the second trip retained the same geometry and texture counts as the first. Keep the input files byte-identical, including line endings, when moving between worktrees.

**Parallel work.** Keep 7A in the daylight helper and light/fog setup. Keep 7B in surface and river paint shared by the board and horizon. Keep 5 in house batches and frontage treatments. Coordinate any edits to the shared runner, scene, ground or horizon with the integrator. No new draw calls are available for daylight or water. Opening at 0.5 px/m already reaches the 15,000 horizon triangle limit.

## Water and banks · 2026-12-27

Part 7B against `2b2cbcd`, one Linux host with Chromium and SwiftShader, City, golden-afternoon light. Draw calls, triangles and centre picks are the same in all 14 timed views, and no view missed a limit. Times before / after in milliseconds.

| View | First | Warm |
|---|---:|---:|
| Opening overview | 1,967 / 2,046 | 252 / 266 |
| Opening at 0.48 px/m | 2,095 / 1,898 | 312 / 291 |
| Wide 1988 | 2,350 / 2,269 | 366 / 369 |
| Crossing | 890 / 853 | 138 / 124 |
| Reservoir | 805 / 788 | 128 / 115 |
| Wide, river and coast | 1,448 / 1,344 | 188 / 173 |

The water paints into the existing ground, so these differences are noise. The return trip matched the direct view exactly in both presentations for seven water and wide views.

## Cold-start investigation

Renderer `a16651b`, before daylight and water. Windows Chrome 159.0.8154.113, ANGLE SwiftShader, City, 1280 × 720, DPR 1, seed 1. Times below measure a paint through a synchronous pixel readback. They exclude loading the page and checkpoint. These software results cannot predict a hardware GPU stall.

### What blocked first paint

- Before the correction, the overview took 11.13 s. City objects and street life took 119 ms. Submission took 8.43 s and the final readback took 1.53 s. Omitting the live terrain mesh still left 8.13 s because the horizon also uses painted terrain.
- On the corrected overview, Chrome CPU profiling pointed to Three.js program first use. Two program log queries waited 6.11 s and 2.34 s. A test with explicit precompilation still waited 5.14 s and 2.03 s. The two screenshots matched exactly. Blocking calls can absorb earlier queued work.
- Forcing a synchronous pixel read after each graphics command moved the two long waits to the 2200 px horizon canvas upload (5.47 s) and the 2000 px live ground canvas upload (2.22 s). Reading both canvases into raw RGBA first shifted the time into horizon and terrain preparation (6.34 s and 2.72 s), leaving 299 ms in submission. Total time was still 11.14 s. The overview image matched the original.
- A separate forced read after each ground layer attributed about 3.60 s to fields and 2.11 s to yards across the board and surrounding tiles. These synchronizations perturb timings. Use them for attribution only. All forced reads above were temporary experiments.
- Forcing CPU 2D rasterization while retaining SwiftShader reduced the overview to 3.27 s cold and 378 ms warm in an exploratory run. The backend changed pixels. The [paired runner](README.md#diagnosing-first-paint) keeps the default comparator intact.

Prioritize reducing repeated canvas path work in fields and yards, especially in low-resolution horizon tiles. Verify the same locations, return trips, picks and texture counts before changing the bake. Keep the wall shader, diagnostic checks and geometry budgets intact while isolating this cost.

### Paired capture after the correction

With the test suite stopped, both runs passed stationary presentation toggles and agreed on centre picks and triangle counts. Warm times are medians of seven repaints. Each cold value is one measurement in milliseconds.

| City view | Default cold | Default warm | CPU canvas cold | CPU canvas warm |
|---|---:|---:|---:|---:|
| Overview | 10,019 | 361 | 2,573 | 341 |
| Village | 3,022 | 243 | 1,235 | 203 |
| Luohu 1988 | 10,047 | 340 | 2,341 | 298 |

**Open gate.** The default overview missed 3,500 ms cold and 350 ms warm. Village passed. Luohu is diagnostic. The CPU canvas option is confined to the test harness and changes the rendering backend. Do not substitute its timings or images for default acceptance.

## Phase A integration, canvas batching & Windows hardware shader check · 2026-12-27

Integrated `main` (Part 7A `golden-afternoon` daylight + Part 7B water & banks) into `dev/campaign-3d-streets` (`49eb4b8` + Phase A fixes), batched `paddies()`, `yards()`, `verges()`, `outside()`, `setAside()`, `leftovers()` and horizon shadows/crowns, switched `DEFAULT_CROWD_STYLE` to `diorama`, and added junction walker fade plus road dead-end caps and asphalt-to-macadam transitions.

### SwiftShader timed capture (Windows Chrome 159.0.8154.113, City, 1280 × 720, DPR 1)

| View | Before cold ms | Phase A cold ms | Warm median ms | Warm calls / tris | Budget status |
|---|---:|---:|---:|---:|---|
| Overview | 11,590 | 4,707 | **308** | 19 / 130,782 | Warm PASS; cold still >3,500 ms on SwiftShader |
| Village | 3,022 | **1,998** | **162** | 11 / 102,166 | PASS |
| Road | 1,833 | **1,487** | **104** | 10 / 35,886 | PASS |
| Station | 2,310 | **1,672** | **112** | 20 / 57,110 | PASS |
| Luohu 1988 | 9,420 | 4,219 | 248 | 27 / 122,918 | Diagnostic |
| Wide 1988 | 13,813 | 5,315 | 399 | 30 / 205,371 | Diagnostic |
| Crossing | 2,938 | 1,740 | 117 | 14 / 58,506 | Diagnostic |

### Windows hardware shader check (`scripts/campaign-3d/hw_check.py`)

Normal Chrome 159.0.8154.113 on `ANGLE (AMD, AMD Radeon(TM) Graphics (0x00001636) Direct3D11 vs_5_0 ps_5_0, D3D11)`, `KHR_parallel_shader_compile: true`, 1280 × 720, DPR 1, City, zero console/page errors, zero context loss. Do not compare hardware timings against SwiftShader.

| View | `WallBatch` cold / warm | `--simple-walls` cold / warm |
|---|---:|---:|
| Overview | 1,949 ms / 10 ms | 1,872 ms / 10 ms |
| Luohu 1988 | 1,121 ms / 10 ms | 1,158 ms / 11 ms |
| Wide 1988 | 1,438 ms / 16 ms | 1,479 ms / 16 ms |

## A.1 · Road ends, walkers and Luohu crossing

Windows Chrome 159.0.8154.113, ANGLE SwiftShader, 1280 × 720, DPR 1, seed 1, static scene. Captures after the geometry commits `4f5414e` and `892dd05` use the updated runner. The road fixture was recaptured for the construction approach fix `0c7863b`. Each pair gives one first paint and the median of seven warm repaints in milliseconds. Both presentations passed stationary toggles, centre picks and idle checks.

| Fixture | City cold / warm | Planning cold / warm |
|---|---:|---:|
| Overview | 5,351 / 323 | 4,346 / 314 |
| Village | 2,106 / 170 | 2,081 / 165 |
| Road | 2,003 / 108 | 1,475 / 105 |
| Station | 1,700 / 122 | 1,669 / 132 |
| Loading lanes | 2,052 / 201 | 2,133 / 221 |
| Crossing | 1,793 / 119 | 1,835 / 111 |

The overview missed 3,500 ms cold in both presentations. Both overview warm medians passed 350 ms. Village, road and station passed their runner limits. Loading lanes and crossing are diagnostic. Preserve this open miss when measuring Part 3.5. The road benchmark exercises the active works approach. The isolated pad and completed one-arm cases also have raycast tests in `campaign-road-caps.test.ts`.

### A.1 hardware comparison

Renderer `0c7863b`, Windows Chrome 159.0.8154.113, ANGLE AMD Radeon Graphics (0x00001636) D3D11, 1280 × 720, City, parallel compilation extension available. A fresh headed browser per wall mode and a new live view per fixture. First paint and seven-repaint median in milliseconds, followed by the Three.js program count. No errors, context loss, blank output or unexpected warm rebuilds.

| View | WallBatch cold / warm / programs | Simple cold / warm / programs |
|---|---:|---:|
| Overview | 2,207 / 10 / 11 | 1,917 / 9 / 10 |
| Luohu 1988 | 1,261 / 12 / 11 | 1,131 / 10 / 10 |
| Wide 1988 | 1,403 / 15 / 12 | 1,329 / 15 / 11 |

The wall program appeared in all three shaded views and none of the simple views. The elapsed difference includes the whole paint and browser variation. Do not read it as an isolated compile time or substitute these values for the SwiftShader gate.

## B1 · Facelift, rooftops and building sites

Linux host, Chromium with SwiftShader, City, 1280 × 720, seed 1, stationary toggles checked. Before is the branch joined with `main`, before these three changes. Warm times are medians of seven repaints. Every limit that applies passed.

| View | Warm triangles before / after | Warm ms before / after |
|---|---:|---:|
| Overview | 130,754 / 130,842 | 292 / 291 |
| Village | 102,166 / 101,904 | 209 / 214 |
| Road | 36,096 / 36,096 | 144 / 148 |
| Station | 56,184 / 57,632 | 154 / 162 |
| Opening at 0.48 px/m | 171,860 / 172,138 | 332 / 362 |
| Luohu 1988 | 126,266 / 126,870 | 280 / 300 |
| Wide 1988 | 211,059 / 219,381 | 382 / 411 |

Real graphics hardware was not checked for this step.

## B2 · Trees, street lamps and clinic roofs

Linux host, Chromium with SwiftShader, City, 1280 × 720, seed 1. Before is `main` at `cdd1233`. Warm times are medians of seven repaints. Every limit that applies passed. Stationary toggles were checked on overview, village, road and Luohu 1988.

| View | Warm triangles before / after | Warm ms before / after |
|---|---:|---:|
| Overview | 130,842 / 130,842 | 305 / 309 |
| Village | 101,904 / 105,304 | 221 / 222 |
| Road | 36,096 / 40,216 | 154 / 154 |
| Station | 57,632 / 59,836 | 164 / 159 |
| Opening at 0.48 px/m | 172,138 / 172,138 | 356 / 356 |
| Luohu 1988 | 126,870 / 126,834 | 309 / 307 |
| Shangbu 1987 | 88,120 / 91,504 | 225 / 228 |
| Loading lanes | 113,674 / 115,658 | 272 / 264 |
| Luohu frontage | 133,608 / 136,140 | 292 / 278 |
| Wide 1988 | 219,381 / 218,805 | 408 / 404 |

Real graphics hardware was not checked for this step. Planning was not timed.

## B4A · The evening view

Linux host, Chromium with SwiftShader, City, 1280 × 720, seed 1. Before is `main` at `beff9b8`. Warm times are medians of seven repaints, two runs each for Day and Evening. Triangles and draw calls don't change.

| View | Before, ms | Day, ms | Evening, ms | Limit |
|---|---:|---:|---:|---:|
| Overview | 292 | 281, 272 | 301, 302 | 350 |
| Road | 140 | 146, 145 | 154, 150 | 180 |
| Station | 157 | 171, 156 | 170, 182 | 180 |
| Luohu 1988 | 285 | 294, 292 | 305, 311 | none |

Evening passed its limits except one station run, 2 ms over. The first switch to Evening compiles its shaders and took 0.5 to 1.4 s here in software drawing. `--toggle-check` now also switches the light both ways, and fails if that rebuilds ground, buildings or shadows, or leaves a texture behind. Real graphics hardware was not checked for this step.

## 3.5A · Straight industrial loading lanes

Based on `e66803c`. Windows Chrome 159.0.8154.113, SwiftShader, 1280 × 720, DPR 1, seed 1, reduced motion, City. The [inventory](internal-roads.mjs) matched the full-window reference in 1979, 1984, October 1987, 1988 and 1992, with 0, 2, 12, 11 and 25 joins respectively. The 31 m link to the drive at (351,379) changed only the rectangle from (494,191) up to (582,263) in both City and Planning. `loading-alone`, `factory-alone`, `loading-lanes` and `shangbu-1987` matched the Step 0 pixels in both modes. The City capture after two camera trips matched a direct load.

The first implementation queried a second neighbourhood for all yards. Loading-pair terrain plus horizon took 444 ms versus 363 ms without joins. The pilot reuses the local layout for covered mouths and batches arriving horizon tiles. Use `--fresh-state` to avoid reusing a state cache between cameras and `--skip-loading-links` for the controls. The probe ran three alternating pairs per fixture, disabled first, seven warm repaints per new view. Wide 1988 includes three more pairs starting enabled, to balance first-view cost. The figures are medians in ms, **off → on**. Opening controls without industrial candidates ran during tuning, before the final horizon optimization. Only the wide view needed the final batch change.

| View | Terrain + horizon | Including city derivation | First paint | Warm |
|---|---:|---:|---:|---:|
| Loading pair | 374 → 350 | 421 → 400 | 2383 → 2288 | 291 → 288 |
| Wide 1988 | 916 → 923 | 1001 → 1008 | 5769 → 5884 | 454 → 457 |
| Station | 317 → 301 | 358 → 313 | 1674 → 1649 | 116 → 115 |
| Opening overview | 672 → 737 | 777 → 855 | 4921 → 5316 | 341 → 333 |
| Opening village | 282 → 284 | 342 → 340 | 2319 → 2228 | 194 → 175 |
| Road | 300 → 267 | 329 → 297 | 1605 → 1511 | 112 → 118 |
| Opening 0.50 | 806 → 709 | 923 → 798 | 5518 → 5283 | 398 → 397 |
| Opening 0.48 | 741 → 762 | 831 → 841 | 5827 → 5917 | 419 → 415 |

All paired picks, triangle counts, draw calls, geometry and texture counts matched, including warm repaints. The link pass itself took a median 6.3 ms at the industrial pair, 1.3 ms at the station and 39 ms at wide 1988. It runs within the existing bake. Whole-bake timings fluctuate more than the work being timed. Wide 1988 rose 7.2% in the initial three pairs and 0.8% over all six. The opening overview has no joins, yet varied by 9.7%, outside the 5% target, and still misses the existing 3.5 s cold limit. Do not infer a speedup from the lower enabled medians or a hardware result from this table.
