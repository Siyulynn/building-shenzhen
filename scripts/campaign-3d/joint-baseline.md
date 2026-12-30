# Joint renderer baseline before C3

Use `d214f57` on `dev/campaign-c2-architecture` as the control for [C3A](../../docs/design/systems/campaign-c3-silhouettes-plan.md). It includes C1 neighbourhoods, C2 walls including solid gables, and B3A weather with the first-Rain correction. Day is the default. Auto remains opt-in. Use fixed looks for comparison. Ambient shading stays off.

[Machine-readable reference](joint-baseline.json) records the inputs, cameras, SHA-256 of decoded row-major RGB bytes and frame statistics. Pairs in JSON are first frame and first warm sample. Warm timing is the median. Regenerate the PNGs at the control revision for image diffs. Compare like browser, adapter, input hashes, viewport and light. Timing includes readback and is diagnostic, not a frame rate.

## Hardware

Chrome 159.0.8154.113, Windows ANGLE AMD Radeon D3D11, 1280 × 720 at DPR 1, seed 1, reduced motion, City, land use. Times in ms. The four fixed presets show first / median warm frame with fresh state. The last column measures elapsed first / repeated Rain from Day in a separate run.

| View | Day first triangles / calls | Day | Overcast | Evening | Rain | Switch |
|---|---:|---:|---:|---:|---:|---:|
| overview | 222180 / 31 | 2708 / 10 | 2474 / 13 | 3731 / 15 | 3962 / 13 | 702 / 14 |
| village | 190482 / 21 | 694 / 7 | 716 / 9 | 746 / 8 | 1187 / 7 | 77 / 7 |
| road | 58708 / 15 | 972 / 14 | 863 / 13 | 729 / 12 | 738 / 10 | 101 / 7 |
| station | 74518 / 32 | 1363 / 8 | 772 / 6 | 798 / 8 | 797 / 8 | 74 / 7 |
| dongmen-arcades-1992 | 178844 / 44 | 1549 / 9 | 1050 / 10 | 1214 / 14 | 1077 / 8 | 116 / 9 |
| luohu-1988 | 189464 / 42 | 1861 / 14 | 1256 / 13 | 1496 / 16 | 2036 / 23 | 236 / 11 |
| shangbu-1984 | 129576 / 23 | 1228 / 8 | 606 / 8 | 708 / 10 | 1042 / 14 | 71 / 8 |
| shangbu-1987 | 137200 / 22 | 1242 / 7 | 748 / 7 | 726 / 8 | 1123 / 13 | 86 / 12 |
| loading-pair | 227702 / 28 | 680 / 8 | 875 / 7 | 679 / 9 | 1142 / 15 | 77 / 9 |
| shared-courts | 287340 / 31 | 689 / 7 | 706 / 7 | 906 / 7 | 1144 / 11 | 78 / 8 |
| courts-ordinary | 122522 / 28 | 710 / 7 | 663 / 7 | 682 / 7 | 1216 / 12 | 78 / 10 |
| yards-ordinary | 127048 / 23 | 659 / 6 | 673 / 8 | 691 / 7 | 1095 / 12 | 80 / 8 |
| wide-1988 | 343091 / 45 | 1863 / 18 | 1911 / 19 | 1747 / 19 | 3107 / 26 | 406 / 11 |

The original overview exceeded 3500 ms for Evening and Rain. Two alternating overview-only retries matched the original images and passed. Evening took 3267 and 2336 ms, Rain 2926 and 2510 ms. Treat cold-start variability as unresolved. All four hardware presets passed the enforced warm limits.

The runner enforces first and warm time limits for overview, village, road and station. A blank miss list elsewhere does not certify those times. Keep the [common budgets](../../docs/design/systems/campaign-3d.md#1-fixed-views-and-performance) for C3. The strict Rain tour is a separate run with its own checks.

## Switching and inspection

- All 13 Day → Rain → Day → Rain captures matched direct Rain exactly. The dry start had no weather consumer. First Rain reuses the visible model and shadows. It still prepares role data and shaders. Retaining one role byte per Kit instance trades a small dry buffer for avoiding a model rebuild.
- After a dry camera round trip from Evening the final Rain images also matched direct Rain. First / repeated switch times were 82 / 11 ms at shared courts, 486 / 32 at Dongmen 1992 and 928 / 25 at wide 1988. Keep the first-use hitch open. Do not infer a guaranteed switch time from a warm frame.
- City and Planning with an attached weather consumer passed the presentation and light return checks at Shangbu 1987, shared courts and wide 1988. The strict Rain inspection tour with surface reporting passed all 13 stops with no failures or budget misses.

## SwiftShader

The software overview missed both 3500 ms cold and 350 ms warm in Day and Rain. Do not use software timings to estimate hardware stalls. Both software switch captures matched direct Rain exactly.

| View | Day first / warm ms | Rain first / warm ms | Switch first / repeat ms |
|---|---:|---:|---:|
| overview | 8612 / 464 | 6826 / 442 | unmeasured |
| shangbu-1987 | 4590 / 270 | 2822 / 244 | 649 / 220 |
| wide-1988 | 9726 / 679 | 9860 / 609 | 1286 / 546 |

## Reproduction

Run from the root with the [runner dependencies](README.md). Use fresh output names and update the matching comparison names on repeat. A strict run exits nonzero on a budget miss. Preserve its manifest and continue the other independent runs.

```sh
python scripts/campaign-3d/run.py joint-day --hardware --presentation city --fresh-state --strict --only overview shangbu-1984 shangbu-1987 yards-ordinary courts-ordinary loading-pair shared-courts luohu-1988 wide-1988 dongmen-arcades-1992 village station road
python scripts/campaign-3d/run.py joint-rain --hardware --presentation city --fresh-state --strict --only overview shangbu-1984 shangbu-1987 yards-ordinary courts-ordinary loading-pair shared-courts luohu-1988 wide-1988 dongmen-arcades-1992 village station road --daylight rain
python scripts/campaign-3d/run.py joint-lazy --hardware --presentation city --fresh-state --strict --only overview shangbu-1984 shangbu-1987 yards-ordinary courts-ordinary loading-pair shared-courts luohu-1988 wide-1988 dongmen-arcades-1992 village station road --lazy-rain --compare joint-rain
python scripts/campaign-3d/run.py joint-evening --hardware --presentation city --fresh-state --strict --only overview shangbu-1984 shangbu-1987 yards-ordinary courts-ordinary loading-pair shared-courts luohu-1988 wide-1988 dongmen-arcades-1992 village station road --daylight evening
python scripts/campaign-3d/run.py joint-overcast --hardware --presentation city --fresh-state --strict --only overview shangbu-1984 shangbu-1987 yards-ordinary courts-ordinary loading-pair shared-courts luohu-1988 wide-1988 dongmen-arcades-1992 village station road --daylight overcast
python scripts/campaign-3d/run.py joint-pan --hardware --presentation city --lazy-rain --daylight evening --roundtrip --only wide-1988 shared-courts dongmen-arcades-1992 --compare joint-rain
python scripts/campaign-3d/run.py joint-tour --hardware --tour --strict --surfaces --daylight rain
python scripts/campaign-3d/run.py joint-switch --hardware --presentation both --toggle-check --weather --only shangbu-1987 shared-courts wide-1988
python scripts/campaign-3d/run.py joint-soft --presentation city --only overview shangbu-1987 wide-1988
python scripts/campaign-3d/run.py joint-soft-rain --presentation city --daylight rain --only overview shangbu-1987 wide-1988
python scripts/campaign-3d/run.py joint-soft-lazy --presentation city --lazy-rain --compare joint-soft-rain --only shangbu-1987 wide-1988
```

For each overview retry use the same hardware flags and preset, restrict `--only overview` and compare with the original preset run. Keep retries separate from the original results.
