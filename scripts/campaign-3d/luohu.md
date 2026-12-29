# C3C · Luohu commercial inventory

Run `node scripts/campaign-3d/luohu-inventory.mjs` from the repository root. This counts plots in the five scripted saves across zoned cells with a five-cell clearance halo. It does not count visible objects in one camera. Standing includes settled and extended plots. The control uses the same filters in Area 3.

| Save | Area 2 standing commercial | Single blocks | Eligible blocks / cells | Area 3 single blocks | Towers on podiums in either area |
| --- | ---: | ---: | ---: | ---: | ---: |
| Jan 1979 | 0 | 0 | 0 / 0 | 0 | 0 |
| Jan 1984 | 125 | 16 | 16 / 4 | 0 | 0 |
| Oct 1987 | 229 | 120 | 116 / 29 | 28 | 0 |
| Jan 1988 | 233 | 124 | 120 / 30 | 32 | 0 |
| Jan 1992 | 220 | 124 | 120 / 30 | 32 | 0 |

[Architecture](../../apps/slice-ui/src/campaign-architecture.ts) assigns the commercial_podium family to both forms. [Live city](../../apps/slice-ui/src/live-city.ts) supplies the physical form. A tower needs both a podium and a shaft. The remaining standing plots here are ordinary fabric. These results apply to the sampled saves only.

Exclude landmark, structure (including hosted), active or planned works and refit cells or plots as reported by the script. Four Area 2 blocks share hosted space in each of the last three saves. Every eligible Area 2 block has a door. In 1992 they range from 19.2 to 60.8 m and split into 50 maroon, 24 glass and 46 cream. All 32 control blocks are neutral and 30 have doors.

## Decision

Defer the shaft and podium trial until a save contains a real pair. Guomao is a separate landmark. The evidence for its atrium (`phase2.district.luohu.guomao_podium_atrium`) cannot establish a generic detail. Leave density, storeys, plot generation and the landmark kit alone.

## Single-block trial after the camera pass

The [live model](../../apps/slice-ui/src/campaign-model.ts) now uses a stepped edge on eligible Area 2 blocks at ordinary and close zoom. A muted full-width lip sits 0.35 m below the original roof top. The upper plate retains its colour and steps in 1 m on each side. These are visual choices. The first thin plate caused diagonal shadow stripes in Day. Extending it down to the wall top inside the lip removed those stripes. Both pieces retain the roof surface role. There is no change to storeys, doors, signs, rooftop equipment, light emission or placement.

Eligibility follows the inventory exclusions above, with the Luohu profile, commercial podium family, existing parapet and single-block form all required. A podium with a shaft is explicitly excluded. The [layout calculation](../../apps/slice-ui/src/live-city.ts) tests each cell's weighted floor share against the tower threshold of 4 before choosing its lots. A high single block alone is insufficient. Reopen the paired treatment when the inventory finds an eligible pair.

### Matched views

Chrome 159, AMD Radeon ANGLE D3D11, native 1280 × 720, seed 1. With the switch off and on, the 1984 camera at [392,378] and the 1992 camera at [392,382] show a narrow edge separating roof and facade at 2.1 and 3.5 px/m. The change is subtle at ordinary zoom. In Day, 33,720 pixels at the 1992 ordinary camera changed by more than three levels in any colour channel. Evening, Overcast and Rain also show the edge. The Area 3 control at [377,377] matched pixel for pixel in all four conditions.

| Day view | Original warm triangles | With lip | Extra on first paint including shadows |
| --- | ---: | ---: | ---: |
| 1984 ordinary | 130,088 | 130,280 | 384 |
| 1984 close | 137,466 | 137,658 | 384 |
| 1992 ordinary | 86,796 | 88,140 | 2,688 |
| 1992 close | 141,198 | 142,302 | 2,208 |
| Area 3 control | 108,914 | 108,962 | 96 |
| Wide 1988 | 215,877 | 215,877 | 0 |

The Area 3 camera retains some off-screen geometry. Each cap costs 12 triangles per pass. The control adds four boxes to the batch without changing visible pixels. No change to picks, ground role maps, draw calls, shader counts, resource counts or horizon triangles across 23 matched captures. The far view at 1.49 px/m stayed identical. The lip appeared at 1.50 and 1.51 and remained through 2.74, 2.75 and 2.76. Wide 1988 held at 14,997 horizon triangles.

### Rain tour

All three stops returned to identical pixels and picks after repeated eight-cell sweeps. Resource counts stayed stable and no placement issues were reported. In an isolated run Luohu frontage and the 1992 block camera took 730 and 881 ms for first paint and 11.7 and 10.5 ms warm, respectively. The wide 1988 first paint exceeded the 3,500 ms budget both enabled (3,710 ms) and disabled (3,855 ms). Both used 343,091 first-paint triangles. This remains a cold-start issue. The strict tour returns 1 for that miss.

### Reproduction

Use fresh output names. The comparison runner returns 1 for intended image differences as well as reporting errors. Inspect the manifest and diff files. Repeat the pair with `--daylight evening`, `--daylight overcast` or `--daylight rain` for the 1992 and control cameras.

```sh
python scripts/campaign-3d/run.py old-edge --hardware --presentation city --fresh-state --surfaces --no-luohu-caps --only blocks-1984 blocks-1984-close blocks-1992 blocks-1992-close blocks-control blocks-149 blocks-150 blocks-151 blocks-274 blocks-275 blocks-276 luohu-1988 luohu-frontage wide-1988
python scripts/campaign-3d/run.py inset-edge --hardware --presentation city --fresh-state --surfaces --compare old-edge --only blocks-1984 blocks-1984-close blocks-1992 blocks-1992-close blocks-control blocks-149 blocks-150 blocks-151 blocks-274 blocks-275 blocks-276 luohu-1988 luohu-frontage wide-1988
python scripts/campaign-3d/run.py edge-tour --tour --hardware --surfaces --daylight rain --strict --only blocks-1992 luohu-frontage wide-1988
```
