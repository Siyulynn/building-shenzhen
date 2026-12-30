# P1 · Railway costs and zoom boundary

[Navigation controls](navigation.md) · [Acceptance criteria](../../docs/design/systems/campaign-navigation.md#acceptance-criteria)

**[Cached ground and railway results](#cached-ground-and-railway)** follow the initial diagnostic below.

**Initial decision.** Keep the railway pilot opt-in. The earlier steering slowdown did not reproduce reliably. The repeatable extra cost is under 1 ms per warm railway model at the two measured scales. The change leaves longer frame stalls unexplained. Test a cached ground preview next, ahead of roads and skylines. No application defaults changed.

## Railway

Same Luohu 1988 route, Chrome 159.0.8154.113, AMD Radeon Graphics ANGLE D3D11 on Windows, Day, reduced motion, native 1440 × 900, DPR 1. Based on `ef1e580` with probe changes. Each row used a fresh browser. A skips preview construction, B builds and hides it on both interactive paths, C builds and displays it. The three blocks rotate the treatments through first, second and third position.

| Order | Mode | Open ms | First preview ms | Zoom complete ms | Steering submissions | Steering p95 ms | Max steering paint ms | Release ms |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | A | 3253 | 23.9 | 1102 | 234 | 36.4 | 85 | 155 |
| 2 | B | 2303 | 25.0 | 948 | 306 | 26.8 | 55 | 515 |
| 3 | C | 2312 | 27.7 | 921 | 268 | 31.1 | 63 | 544 |
| 4 | B | 2229 | 30.5 | 929 | 307 | 30.8 | 62 | 567 |
| 5 | C | 2346 | 26.5 | 933 | 299 | 30.9 | 65 | 508 |
| 6 | A | 2389 | 24.3 | 1074 | 184 | 50.4 | 96 | 826 |
| 7 | C | 2491 | 25.0 | 1002 | 233 | 40.0 | 62 | 642 |
| 8 | A | 2282 | 24.9 | 1053 | 207 | 47.3 | 96 | 872 |
| 9 | B | 2454 | 32.3 | 1267 | 238 | 42.1 | 53 | 142 |

All nine runs completed with zero idle submissions and no worker fallback. The previous release timeout remains unexplained. Median steering p95 was 47.3 / 30.8 / 31.1 ms for A / B / C. The earlier ordering reversed. Every treatment still had paints over 50 ms. A time-held route can stop at a different point in the board preparation cycle. Runs 1 and 9 needed no railway model build after release. Avoid ranking treatments by these release times.

### Separating construction from drawing

Two independent fixed-camera runs each used 24 pairs per measure after two warm-up pairs. Each pair reverses the preceding order. Values are medians of within-pair differences, enabled minus disabled for builds and shown minus hidden for draws. Builds used the same scene, track heights, station and visibility cut with private wall lists. Draws repeated the same complete scene at the first wide preview camera, changing only the railway group's visibility.

| Cost in ms | Run 1 | Run 2 |
| --- | ---: | ---: |
| Build at opening scale, 1.24 px/m | +0.8 | +0.8 |
| Build at wide scale, 0.4836 px/m | +0.6 | +0.6 |
| CPU render submission | −0.1 | 0.0 |
| GPU render time | +0.009 | +0.059 |

The GPU supported `EXT_disjoint_timer_query_webgl2`. Neither run reported disjoint timing. Individual paired GPU differences spanned −4.33 to +2.90 ms. A separate draw-only pilot gave +0.028 ms. Treat these small median differences as near the measurement noise. The warm experiment excludes first upload, cold compilation, later disposal, worker scheduling and browser presentation. The live route times the whole railway model separately as `railModel` within each phase.

First preview draws and triangles went from 31 / 168,783 to 33 / 170,075. Hidden construction produced the same preview PNG as A. All three settled PNGs matched byte for byte at 31 draws and 235,275 triangles. Keep the existing reversal, scene replacement, lighting and resource checks before enabling the pilot.

## Ground boundary

The first zoom frame retains the previous board and horizon cut. The stair-step follows where that cut ends and the motion-only `NavigationBackdrop` becomes visible. A magenta redraw of that mesh identified the affected area. The original backdrop already covers those pixels, but samples opening cover on 400 m spacing with fixed shading and lacks the detailed ground's river trace. Relief approximation can also shift the apparent bank on steep slopes.

The capture-only study kept the same mesh positions, depth behaviour and camera. It sampled current ground tones on the 100 m world grid, approximated transparent field colours, used the existing unrecorded relief colours, and painted the existing river trace into a 20 m per texel map. It used the scene's standard lighting and coarse normals. These changes were tested together. The study does not isolate their individual contributions.

| Camera | Backdrop share | Current error | Study error |
| --- | ---: | ---: | ---: |
| Luohu 1988 | 33.04% | 17.90 | 10.45 |
| Hills 1979 | 36.00% | 18.07 | 9.10 |
| Shore 1984 | 32.36% | 12.52 | 6.35 |
| River crossing 1984 | 34.13% | 16.18 | 8.20 |

Error is mean absolute sRGB channel difference from the settled image, 0–255, inside the solid magenta mask. It includes later buildings and roads. Use it for overall visual continuity. Shoreline alignment needs separate inspection. No pixel unchanged by the mask redraw changed by more than three levels in the study. The river continues east in Luohu and the hard green transition is weaker. Banks remain soft and the detailed terrain still ends abruptly in some places.

**Do not put this bake on the input path.** It creates a 720² colour texture and a new material for the diagnostic. Test preparing a reusable, state-keyed map outside movement with bounded coverage, one owner and a fallback to the current backdrop. Measure upload, shader compilation, frame stalls and disposal. Check wet surfaces, evening, reclamation, reversals and handoff. Keep the detailed ground, water roles, picks and native drawing buffer intact.

## Reproduce

Use fresh names for each invocation and the [usual hardware prerequisites](README.md). Run A/B/C, B/C/A, C/A/B sequentially. Separate stills and paired studies from route timing.

```sh
python scripts/campaign-3d/navigation.py a1
python scripts/campaign-3d/navigation.py b1 --rail-build-only
python scripts/campaign-3d/navigation.py c1 --rail-preview
python scripts/campaign-3d/navigation.py hidden-still --rail-build-only --capture
python scripts/campaign-3d/navigation.py paired --rail-draw-study
python scripts/campaign-3d/navigation.py city --ground-study
python scripts/campaign-3d/navigation.py hills-study --ground-study --fixture hills
python scripts/campaign-3d/navigation.py shore-study --ground-study --fixture water-shore
python scripts/campaign-3d/navigation.py crossing-study --ground-study --fixture crossing
```

The paired study writes raw `buildPairs`, `drawPairs` and `medianPairedDeltaMs` in `navigation.json`. Unavailable GPU timings are null. The ground study writes `zoom-preview.png`, `zoom-mask.png`, `zoom-study.png`, `zoom-settled.png` and the `backdrop` comparison. Both studies intentionally add work and skip steering. Ignore their overall phase timings.

## Cached ground and railway

The ground cache is enabled on `perf/campaign-p0-p1` with the railway still opt-in. This pass follows `0ba706d` on the same Windows AMD D3D11 adapter, Chrome 159.0.8154.113, City, reduced motion and 1440 × 900 native drawing buffer. The preview improves visible continuity. The 33 ms steering and 500 ms release targets remain open.

### Behaviour and limits

The [ground painter](../../apps/slice-ui/src/campaign-navigation-ground.ts) prepares one 720 × 720 colour map after the detailed view has drawn. Main-thread animation callbacks yield between small batches, with a 2 ms scheduling budget. Individual operations including texture upload and shader preparation can exceed it. No new worker, save data, pixel-ratio changes or extra static draws. The coarse relief remains ready on a miss. In the immediate zoom check the first preview arrived in 29 ms using that fallback. The staged map was built after release.

The original 20-cell replacement rule dropped the prepared map after 130 of 198 exposed frames in the exploratory steering run. During motion the corrected version projects all four corners at both height extremes of the cached geometry. It keeps the map until the view escapes the bounds. A detailed stop beyond 20 cells schedules a new map. The three corrected runs used cached ground on all 698 exposed frames. Interrupted work is discarded. A different state cannot use the old map.

### Paired Luohu 1988 route

The railway is enabled throughout this table. The only treatment difference is the ground cache. Each row is a fresh browser with no screenshots. Build time is the sum of callbacks ahead of the first zoom. It excludes the later refresh after steering.

| Run | Cache | Initial build / longest slice ms | First wide frame ms | Wide complete ms | Steering draws | Steering p95 ms | Gaps >50 ms | Release ms |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | On | 42.8 / 6.1 | 16.8 | 1015 | 204 | 40.1 | 5 | 544 |
| 2 | Off | — | 25.0 | 984 | 248 | 35.6 | 7 | 557 |
| 3 | Off | — | 18.4 | 976 | 240 | 36.0 | 6 | 591 |
| 4 | On | 32.3 / 3.9 | 10.9 | 976 | 263 | 36.8 | 7 | 515 |
| 5 | On | 28.8 / 4.1 | 10.4 | 1270 | 225 | 38.7 | 7 | 528 |
| 6 | Off | — | 25.6 | 927 | 247 | 33.3 | 5 | 606 |

Median first preview improved from 25.0 to 10.9 ms and median release from 591 to 528 ms. Median steering p95 rose from 35.6 to 38.7 ms and median wide completion from 976 to 1015 ms. The sample is small and time-held steering ends at different points. No cache slice ran in an input phase. All six idle controls recorded zero submissions. The cache used one extra colour texture. First wide settled counts were 7 textures and 15 programs with the cache, 6 and 16 without. Across three further warm close/wide cycles, the wide returns held at 52 geometries, 7 textures and 17 programs after both scales warmed.

### Image and hardware checks

- The cached ground alone matched the Luohu study PNG byte for byte. With the rail preview, settled PNGs matched the original for Luohu Day, Evening and Rain, the 1979 hills, 1984 shore and 1984 crossing. The station, crossing and Luohu hardware inspection tour passed both pick checks, zero return differences, stable memory and all placement and budget checks.
- Evening no longer exposes bright daytime opening fields beyond the retained board once the map is prepared. Edges remain soft. Rain uses the scene lighting on the temporary surface. Exact wet-role replay belongs to the detailed terrain. Neither roads nor buildings have been extended here.
- The first coastal zoom still stalls. Separate single timing checks took 317 / 340 ms without rail and 468 / 475 ms with rail (coarse / cached ground). Between 294 and 439 ms elapsed inside WebGL program log queries. Rain in Luohu measured 34 / 63 ms with rail. These calls can include pending GPU work. The [coastal shader follow-up](coastal-shaders.md) traced this to previously culled batches and tested early linking before further motion work. Keep the railway experimental until this is understood.

### Reproduction

```sh
python scripts/campaign-3d/navigation.py rail-control --rail-preview --no-ground-cache
python scripts/campaign-3d/navigation.py combined --rail-preview
python scripts/campaign-3d/navigation.py immediate --rail-preview --cold-zoom --capture
python scripts/campaign-3d/navigation.py repeated --rail-preview --repeat-zoom
python scripts/campaign-3d/navigation.py dusk --rail-preview --capture --light evening
python scripts/campaign-3d/navigation.py wet --rail-preview --capture --light rain
python scripts/campaign-3d/navigation.py coast --rail-preview --fixture water-shore
```

Use `--no-ground-cache` for the old relief, omit `--rail-preview` for the default railway, and run captures separately. The original `--ground-study` forces the old control. Reports include `groundSlices` and per-frame `backdropVisible` and `cachedGround`. The runner rejects unintended fallback on a warm first zoom, a prepared first frame during the immediate control, a backdrop on a complete draw, preparation during measured motion or changed resource counts on repeated returns.
