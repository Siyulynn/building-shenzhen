# P1 · First coastal zoom

[Navigation gates](../../docs/design/systems/campaign-navigation.md) · [Ground and rail controls](navigation-p1.md#cached-ground-and-railway)

## What stopped the first wide frame

The 1984 `water-shore` view opens with only seven draw calls. Frustum culling skips entire city batches. The first outward zoom draws the retained board through a wider camera, before its replacement is ready. Some of those batches now draw for the first time.

With current ground enabled and the rail pilot off, an instrumented first preview after the normal pause took 307.1 ms. Three slow draws belonged to `visible.model`. A colour and normal mesh waited 64.4 ms in `getProgramInfoLog`, the wall batch waited 171.8 ms, and an instanced surface batch waited 60.6 ms. Together they occupied 296.8 ms. The rail run showed the same three sources. A blocking query includes pending driver work. Turning off shader diagnostics would still leave a wait at first uniform access.

## What changed

After dressing the first city model for weather and lighting, [the renderer](../../apps/slice-ui/src/campaign-three.ts) issues two `renderer.compile` calls using the actual camera and world. They request links for the model subtree and the immediate coarse fallback before the first render checks shader results. This includes materials on culled meshes. The current-state ground map still prepares separately after the detailed view. Later board swaps keep their existing path. There is no extra draw, forced readback, shader polling loop or reduction in native resolution.

A trial that waited for the next animation callback produced 13.5 and 12.9 ms previews after the usual pause. Immediate zoom still took 500.5 ms. Separate 160 ms and 500 ms delay trials took 293.0 and 136.6 ms respectively. This dependence on waiting prompted the earlier start.

## Measured results

Windows Chrome 159.0.8154.113, AMD Radeon Graphics ANGLE D3D11, City Day, reduced motion, native 1440 × 900, DPR 1. Branch `perf/campaign-p0-p1` based on `849776f`. Fresh browser per row. Timings start at fixture view creation and measure JavaScript submission. They exclude chapter loading and GPU presentation. Timing runs excluded screenshots and per-draw attribution.

### Production implementation

| Run in collection order | Open ms | Zoom to preview ms | Open through preview ms | Open through detail ms | Longest zoom paint ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| Enabled A | 1843 | 47.6 | 1919 | 2836 | 90 |
| Control A | 1379 | 374.1 | 1772 | 2361 | 369 |
| Control B | 2341 | 496.6 | 2870 | 3766 | 490 |
| Enabled B | 2339 | 43.0 | 2422 | 3432 | 87 |
| Enabled C | 3667 | 40.9 | 3756 | 4732 | 86 |
| Control C | 2976 | 606.1 | 3620 | 4555 | 595 |

Median immediate preview latency fell from 496.6 to 43.0 ms. All three enabled previews were below 50 ms. Opening medians were 2341 and 2339 ms, and the median elapsed time through the first preview was 2870 versus 2422 ms. Opening variability was substantial. In A and C the enabled run took longer from opening through preview. This small sample supports a first-zoom fix, with no reliable startup speedup. The two explicitly timed compile calls together took a median 20.4 ms. Opening program counts rose from 9 to 13 and the first detailed wide submission recorded 17 versus 15. The longest paint during zoom still exceeded 50 ms in every immediate run.

After the ordinary four-second pause, a separate paired run measured 305.9 versus 13.1 ms from zoom to preview and 801.5 versus 628.8 ms to detail. Both had zero idle submissions. Opening took 1334 versus 1329 ms. Do not pool these paused controls with immediate input.

### Exploratory immediate zoom trials

The harness first injected the same two calls at the model attachment point. The initial sample was grouped by treatment. Reported elapsed time includes probe work between opening and input.

| Treatment | Open ms | Zoom to preview ms | Open through preview ms | Open through detail ms |
| --- | ---: | ---: | ---: | ---: |
| Control 1 | 3258 | 605.2 | 3933 | 5172 |
| Control 2 | 2381 | 538.5 | 2954 | 3927 |
| Control 3 | 2288 | 751.4 | 3086 | 4072 |
| Early 1 | 2186 | 34.0 | 2250 | 3142 |
| Early 2 | 2769 | 40.0 | 2840 | 3830 |
| Early 3 | 2289 | 34.2 | 2374 | 3322 |

The extra links occupied 10.9–23.2 ms in the early trial. Two candidate attempts failed to load because of a duplicate instrumentation anchor. A subsequent report-order error prevented two production reports from being written. Both probe errors were fixed and the affected runs repeated. An additional exploratory control stopped responding during page evaluation and its isolated browser was closed. It supplied no timing result.

### Handoff and remaining limits

- With the railway pilot enabled, the first wide and settled coastal PNGs both matched their disabled-warmup counterparts byte for byte. Three further warm close/wide returns held at 27 geometries, 7 textures and 19 programs. The idle control had zero submissions.
- A run masking the parallel compilation extension reached the preview in 17.0 ms after the usual pause. This exercises the fallback on the same physical driver. A single Luohu immediate comparison measured 29.8 ms before and 19.4 ms after.
- Keep P1 open for roads and skylines. Full settlement and sustained movement remain separate from the first visible response. The earlier Luohu Rain trace also identified a first-use wait on the cached ground material. This pass targets the opening model and immediate fallback. It does not resolve every shader variant or the overall P3 entry target.

## Reproduction

Use fresh output names. Omit `--cold-zoom` for the normal four-second pause. Use `--delay-ms` for shorter pauses and `--no-parallel` for the extension control.

```sh
python scripts/campaign-3d/navigation.py old --fixture water-shore --cold-zoom --zoom-only --no-shader-warmup
python scripts/campaign-3d/navigation.py new --fixture water-shore --cold-zoom --zoom-only
python scripts/campaign-3d/navigation.py trace --fixture water-shore --trace-shaders --no-shader-warmup
python scripts/campaign-3d/navigation.py returns --fixture water-shore --repeat-zoom --rail-preview
python scripts/campaign-3d/navigation.py coast --fixture water-shore --capture --rail-preview
python scripts/campaign-3d/navigation.py control --fixture water-shore --capture --rail-preview --no-shader-warmup
```

The probe checks that each preparation call occurs once during opening or zero times for the disabled control. `--trace-shaders` records slow draws in `navigation.json` through a temporary first-preview wrapper. Its timing includes the nested WebGL query. Avoid adding these durations together.
