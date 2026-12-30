# C3A · Shangbu production halls

[Plan](../../docs/design/systems/campaign-c3-silhouettes-plan.md) · [Specification](../../docs/design/systems/campaign-c3-silhouettes.md) · [Joint reference](joint-baseline.md)

## Decision

The **muted continuous sheet** is the production treatment for qualifying Shangbu rows. It gives a visible lip and dark recess at 2.1 px/m, while the existing independent sheds keep their narrow ridges. The pale sheet draws attention to the repeating rows. At 4.2 the wider, shorter cap is easier to distinguish from the existing thin sheet, but the halls still repeat. Another roof decoration has less promise than a separately tested loading entrance. No shop treatment, split ridge, loading trim or multi-storey block is included.

In the first trial the far model still had the original dark ridge at 1.49. At 1.50 the whole row changed together. Relative to the unchanged **same-camera** 1.50 control, summed absolute RGB differences were 33% smaller with muted zinc than with pale. This measures contrast against the control, not the size of the moving-camera jump. The accepted far version uses one solid box matching the cap colour, footprint and top. It merges the recessed band into the sheet. The dark-to-light flip is gone. Below 1.50 the small shadow line under the lip disappears. Other distance changes such as tree density remain.

Only `hall-149` and `shangbu-far` changed in the 18-view Day comparison against the first muted trial. Their warm triangle counts remained 75,007 and 93,246. No change to the horizon. The three Rain images also matched the accepted muted trial exactly.

## Loading entrance trial

Discard the extra trim. In a separate temporary Vite comparison, only admitted halls with an approved yard and door got a sand-coloured lintel within the existing shutter. The top 0.42 m of the middle panel and 0.24 m of the detailed panel changed. No door moved. Ground role images matched. In the ordinary yards 54 candidates added 108 warm triangles for **374 changed pixels** out of 921,600. The district view changed 110 pixels. At 2.75 only 21 pixels changed. At the close loading pair 49 candidates added 298 warm triangles with **zero visible pixel change**. The canopy obscures the proposed cue from the playing camera. The production entrance stays unchanged.

The existing detailed fabric still has paired side windows below some gables. The C2 middle wall shader has solid ends. That pre-existing change in windows remains visible around the detail quota. Neither cap is a source of light.

## Comparison

Chrome 159 on Windows AMD Radeon D3D11, City, 1280 × 720 DPR 1, seed 1, fixed looks and reduced motion. Ground role images were byte-identical in all 18 Day pairs for each treatment. All eight common Day controls matched the decoded RGB hashes in the joint reference. New fixtures changed the fixture file hash, so the comparisons below use freshly captured controls. Timing runs overlapped other project checks. Use geometry and resource counts for this comparison.

| Day camera | Admitted / detailed | Added triangles, first / warm | Changed pixels, pale / muted |
|---|---:|---:|---:|
| Shangbu October 1987 | 50 / 0 | 1200 / 600 | 12,176 / 12,175 |
| Ordinary yards | 54 / 0 | 1296 / 648 | 27,863 / 27,860 |
| Loading pair | 49 / 20 | 696 / 348 | 29,165 / 30,354 |
| Yard at 2.75 | 54 / 27 | 648 / 324 | 26,503 / 26,828 |

The same 54 halls qualify at 2.74, 2.75 and 2.76. One middle box becomes two, while two detailed boxes move to the shared batch. The first frame also draws their shadows. Counts include camera margins. The Shangbu district camera admitted 33 in January 1984, 50 in October 1987, 50 in January 1988 and 52 in January 1992. Of 187 October monitor roofs, 137 did not meet the long planned-row filter. No remaining host was blocked in this camera. The inventory emits exact IDs including `zone:1:349474:sheds:0`. Ground clearance and allocation stay upstream of this visual choice.

Both initial Day variants left the lone loading lane, Luohu 1988, wide 1988, shared courts, far Shangbu and 1.49 yard control pixel-identical. The ordinary courts camera does contain industrial sheds around the housing and changed as expected.

Calls, shader counts, geometry and texture counts, horizon triangles and picks matched the controls across all paired hardware views. Evening, Rain and Overcast each covered the district, ordinary yards and loading pair. Planning covered the last two. The muted dry-to-Rain round trips returned the direct Rain pixels in both yard views. The strict Rain tour passed 13/13 with the pale sheet and 3/3 targeted stops with the muted sheet before the far correction. The final muted production run passed all 13 strict Rain stops with zero return-pixel changes and no inspection or budget failures. The original switch reproduced all five retested pre-pilot controls exactly.

SwiftShader was sampled separately with the pale sheet. Only the ordinary yards changed. The opening overview exceeded the cold limit on both sides. The overview warm medians were 334 / 326 ms, ordinary yards 167 / 161 and wide 1988 448 / 450. The latter two cameras have no enforced time threshold in the runner.

## Reproduce

Run these from the repository root with [the capture dependencies](README.md). The runner records the selected sheet in `hallCrowns`. Omit the option for production. Use `--hall-crowns original` to disable the pilot. Explicit `--hall-crowns pale` uses the old close-up sheet colour (#acb3a7). The muted trial uses #818883. The common emitter seats both on a non-emissive #434d4e recess. Both comparison options also apply to the far live shell.

```sh
node scripts/campaign-3d/shangbu-inventory.mjs
python scripts/campaign-3d/run.py halls-control --hall-crowns original --hardware --presentation city --fresh-state --surfaces --only yards-ordinary shangbu-1987 loading-pair shangbu-1984 shangbu-1988 shangbu-1992 loading-alone luohu-1988 wide-1988 shared-courts courts-ordinary shangbu-far hall-149 hall-150 hall-151 hall-274 hall-275 hall-276
python scripts/campaign-3d/run.py halls-muted --hardware --presentation city --fresh-state --surfaces --hall-crowns muted --compare halls-control --only yards-ordinary shangbu-1987 loading-pair shangbu-1984 shangbu-1988 shangbu-1992 loading-alone luohu-1988 wide-1988 shared-courts courts-ordinary shangbu-far hall-149 hall-150 hall-151 hall-274 hall-275 hall-276
python scripts/campaign-3d/run.py halls-pale --hardware --presentation city --fresh-state --surfaces --hall-crowns pale --compare halls-control --only shangbu-1987 yards-ordinary loading-pair hall-150 hall-275
python scripts/campaign-3d/run.py halls-tour --hardware --tour --strict --surfaces --daylight rain --hall-crowns muted
```

The comparison command returns 1 on any changed image. Inspect each manifest's differences and misses separately. For other looks repeat both sides with the same fixed `--daylight`, new run names and the same fixture list. Compare `--lazy-rain --roundtrip` to direct Rain using the same sheet.
