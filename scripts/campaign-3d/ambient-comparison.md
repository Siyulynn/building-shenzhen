# Ambient shade comparison

The game starts with `ambientMode = 'none'`. Use the [capture commands](README.md#inspection-tour-and-ambient-shade) to compare the opt-in treatments. The old vector canvas rectangles have been removed.

## Dense street optimization

The wall index now covers the emitted wall samples plus their full 28 m ray reach. Selective mode also includes the snapped 400 m ground field. A generous footprint bound rejects remote buildings before computing roof heights, terrain corners or spatial bins. The full board remains available to the reference patch. Ray directions, openness, shading intensity and ground falloff are unchanged.

Chrome 159 on AMD Radeon D3D11, 1280 x 720, City. The paired experiment switched only the index bounds, reversing the order between repetitions. Each column below is the median of four builds per treatment and scene, two Day and two Evening. Times cover the ambient CPU bake in milliseconds. The earlier single-build figures below have a different warm-up and are kept separately.

| Location | Blockers, full to bounded | Walls, full to bounded | Selective, full to bounded |
| --- | ---: | ---: | ---: |
| Dongmen 1979 | 9,103 to 2,324 | 13.15 to 9.35 | 16.40 to 11.35 |
| Dongmen 1992 | 8,481 to 2,001 | 14.85 to 9.50 | 17.20 to 10.35 |

All 40 RGB captures matched the pre-optimization plates exactly. This includes 32 matched Dongmen trials plus both optimized modes in four daylight controls (courts, village, Luohu frontage and park lake). The median paired saving was 5.1 ms. First paints take hundreds of milliseconds and vary substantially, so this is a local improvement. Stationary repaints already skipped the bake.

On the 1992 Day plate, adding ground shade to directional walls changed 1.98% of pixels by more than three levels in any RGB channel and 0.71% by more than ten. The corresponding Evening figures are 1.81% and 0.55%. The incremental ground effect is small at this camera. Keep it opt-in. Revisit it for a closer inspection camera before spending more time on it.

## Earlier daylight measurements

Chrome 159.0.8154.113, ANGLE AMD Radeon Graphics D3D11, 1280 x 720, DPR 1, reduced motion, City, fresh state per capture. These are renderer CPU bake intervals in milliseconds. A bake occurs when the model or ground field needs building. All seven stationary repaints per capture reported zero bake time. Each mode had the same program count as its control. Vector added no texture. Both ground variants added one in the sampled views.

| View | Directional walls | Selective total | Of which ground | Patch total |
| --- | ---: | ---: | ---: | ---: |
| Dongmen 1992 | 17.8 | 19.5 | 4.8 | 53.3 |
| Dongmen 1979 | 17.2 | 17.6 | 3.5 | 60.1 |
| Shared courts | 7.5 | 14.4 | 8.4 | 59.2 |
| Village | 4.8 | 10.1 | 4.9 | 73.4 |
| Luohu frontage | 6.3 | 7.7 | 1.8 | 70.4 |
| Park lake | 4.4 | 4.1 | 1.1 | 33.1 |

Dongmen 1992 uses the median of three independent builds per column. The others are single samples. The wall-only Dongmen runs ranged from 12.7 to 30.0 ms. These results do not establish a reliable sub-15 ms build in dense streets. Separate builds vary, so subtracting the single vector sample from the selective sample does not measure ground work. The ground column comes from a nested timer. The first build includes JavaScript warm-up. The patch uses one field for both walls and terrain.

At Dongmen 1992 the median of the three seven-frame warm medians was 6.7 ms off, 6.6 ms vector, 7.5 ms selective and 6.9 ms patch. These short samples include submission and readback and cannot isolate GPU cost. Do not infer a steady frame-rate ranking from small differences.

## Reading the images

- **Dongmen** retains separate lighting on the market-facing walls and alley ends. Relative to the directional treatment alone, selective ground changed 18,232 pixels in the 1992 Day view and 16,704 in Evening. The same comparison at the park lake changed zero pixels in either light. Counts use an absolute difference above three levels in any RGB channel.
- **Shared courts** have 7,445 changed Day pixels with wall shading alone against off, including detailed building shells previously omitted. Selective adds a further 1,996 pixels compared with walls alone. Patch gives broader soft shading across open yards. It also shades walls differently, so comparing patch with selective does not isolate ground cost or ground appearance.
- **Village** shows the trade-off. The selective pass leaves exposed sides and open ground bright, with much less contact shade than patch. There is no canvas footprint stroke in any treatment. Several buildings can still shade a narrow diagonal gap. The 1.5625 m raster can miss sub-texel openings and the 12 m cutoff is illustrative.

Keep selective as the next candidate for close streets. Wall-only is the cheaper fallback for texture-constrained hardware. The reference patch remains useful for inspecting open courts. All variants need further dense-view timing before changing the default.
