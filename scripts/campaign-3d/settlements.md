# C3E · 渔民村 Yumin and 湖贝 Hubei

**Muted terraces enabled.** Yumin has a repeatable group of 20 two-storey terrace houses from January 1984 through January 1992. These models use the lighter trim tone on their terraces at every distance. Hubei has no named rental shell in these checkpoints. Defer its rental detailing. Simulation, ownership and saves are unchanged.

## What the inventory counts

The [inventory](settlement-inventory.mjs) reads the five seed-1 saves through the same [fixtures](fixtures.js) as City view. It groups by actual ID and resolves each shell at its own cell. The site centres come from the game, [380,388] in Area 2 and [393,374] in Area 1. They are approximate anchors. Buildings in the camera include other settlements, generic land-cover houses and player zones. Those are outside the named counts.

A named plot starts in [live-city](../../apps/slice-ui/src/live-city.ts) with the prefix `site:site.yumin:` or `site:site.hubei:`. Each site can use a 3 × 3 neighbourhood. Roads, existing works, land and area eligibility, other occupied cells, river clearance, the traced settlement outlines and landmarks further restrict the result. The separate `hubei-candidate-fabric:` group uses [old-town](../../apps/slice-ui/src/old-town.ts). Its location within the outline is illustrative under [R21](../../docs/design/systems/city-building.md#r21--the-opening-view).

### Yumin

| Save | Standing / frames | One / two / three storeys | Gable / lean-to / terrace | Rebuilt | Façade refit | Muted |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Jan 1979 | 78 / 4 | 46 / 17 / 15 | 55 / 10 / 13 | 0 | 0 | 1 |
| Jan 1984 | 82 / 0 | 23 / 27 / 32 | 25 / 8 / 49 | 44 | 27 | 20 |
| Oct 1987 | 82 / 0 | 23 / 27 / 32 | 25 / 8 / 49 | 44 | 27 | 20 |
| Jan 1988 | 82 / 0 | 23 / 27 / 32 | 25 / 8 / 49 | 44 | 27 | 20 |
| Jan 1992 | 82 / 0 | 23 / 27 / 32 | 25 / 8 / 49 | 44 | 27 | 20 |

All 82 plot IDs survive across five cells. In 1984, the 44 rebuilt houses include 20 two-storey and 24 three-storey models. The other 38 standing houses have existing annexes. A terrace alone does not establish a rebuild. The observer records the rebuild branch before that distinction disappears from the live plot. All standing named houses use the Yumin low-house profile, including the three-storey examples. The profile is a finish, not a floor limit.

### Hubei

| Save | Named before trace removal | Named standing | Named rebuilt / refit | Traced neighbours | Traced rebuilt / refit | Named rental profile |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Jan 1979 | 132 | 33 | 0 / 0 | 268 | 0 / 0 | 0 |
| Jan 1984 | 132 | 33 | 14 / 11 | 268 | 84 / 90 | 0 |
| Oct 1987 | 43 | 21 | 8 / 7 | 32 | 8 / 6 | 0 |
| Jan 1988 | 43 | 21 | 8 / 7 | 32 | 8 / 6 | 0 |
| Jan 1992 | 43 | 21 | 8 / 7 | 32 | 8 / 6 | 0 |

The decline between January 1984 and October 1987 spans **eight cells in commercial zone 14**. Six serviced cells account for the loss of 12 named plots and 209 traced neighbours. They display four commercial plots each by October 1987. In [394,373] and [394,372], zoning also removes 22 and five traced neighbours respectively. Both cells still have no serviced land or recorded floor in January 1992. The first retains four named Hubei plots and the second has 13 generic Area 1 houses. R21 deliberately suppresses traced houses on zoning alone. Do not infer a demolition date or 248 displaced households from this change in scenery. See the [paired clearance review](village-clearance.md) for the effect of keeping ordinary traces until physical work starts.

### Why the two render paths diverge

[Village floor](../../apps/slice-ui/src/views.ts) divides completed village floor area by village footprint for the entire area. The ratio rises from 1.533 in Area 2 and 1.621 in Area 1 to 3.000 in both by January 1984, then remains there. The checkpoints use medium enforcement. The [slice settings](../../params/slice.yaml) cap medium enforcement at three floors. Floor growth and physical changes remain distinct. House-specific thresholds select refits and rebuilds using the existing ratio.

- Named plots use the rental form only from 12 m, four storeys. No named Hubei model reaches that threshold here. None receives the [Hubei rental profile](../../apps/slice-ui/src/campaign-architecture.ts).
- Rebuilt traced houses use the rental family as soon as they have a flat roof, even at two or three storeys. They retain the neutral variant. Their [existing kit](../../apps/slice-ui/src/campaign-houses.ts) already supplies stair heads and occasional tanks. Preserve this distinction and the old market boundary.
- The evidence for [Hubei village and market](../../data/evidence/claims/phase2_1984_1992_3d_and_narrative.yaml) does not locate the individual roofs. Reopen the named rental trial when an actual compatible shell appears. Leave the thresholds and prefixes alone.

## Yumin terrace finish

Use only the existing Yumin profile, settled stage, 6 m height and terrace roof. Exclude refits and cells with landmarks, structures including hosted signs, planned or active works. Keep the original shape, roof furniture, lane openings, porches, shadows and footprint. The resolver substitutes the existing trim tone `#aba08b` for brown `#79685a` on those roof surfaces in detailed shells, ordinary blocks, distant masses and motion previews. No date check, saved flag, new material or production toggle.

The rule also selects **one existing terrace in 1979**. Using the physical form consistently is an art choice. It is not a way to identify individual villas. The [February 1984 account](../../data/evidence/claims/phase1_atlas_open_questions.yaml) reports 35 villas (`phase1.housing.yumin.villas.1984_02`) and describes gardens, ponds, lane paving and planting (`phase1.housing.yumin.site_layout.1984_02`). Roof finish and exact parcel placement are unverified. Keep the later count discrepancy open. Avoid later handshake-building imagery and invented rows or courtyards.

- The same 20 IDs occur across four cells from 1984 onward. Twelve front walls face the camera. The existing roof helper allocates two stair heads and five tanks across the 20. Adding detail to stair heads alone would reach only two houses.
- At 1280 × 720 and 2.1 px/m all 20 roof centres project into frame. At 4.2 px/m 16 project into frame. The near detail budget admits 20 in 1984 and 16 in 1992 including the pan margin. Projected centres do not test occlusion or the inset map.
- Example controls include `site:site.yumin:1:-1:3:-1:8` with stair and tank and `site:site.yumin:1:0:0:-1:3` with neither. Compare both against the unmodified neighbouring three-storey terraces.

### Verification and reproduction

Two inventory runs produced identical JSON. Day captures used Chrome 159 on AMD Radeon ANGLE D3D11, 1280 × 720, DPR 1, reduced motion. All ten Yumin pairs kept the same first-paint triangles, calls, programs, memory counts and picks. January 1984 changed 5,314 pixels at ordinary zoom and 12,875 at close zoom by more than three levels in any colour channel. The ordinary 1984 and close 1992 Hubei controls were pixel-identical. The 1984 Evening, Rain and Overcast comparisons also held ground role images, centre picks, triangle counts, calls, programs and resource counts constant on first paint and seven cached repaints. The Hubei control matched in all three. Repeat the pair below with fresh names and `--daylight evening`, `--daylight rain` or `--daylight overcast`.

The lighter terrace helps distinguish the flat roofs at close zoom. The effect is small at ordinary zoom. All ten promoted Day captures and both Hubei controls matched the approved study byte for byte. The brown control and muted finish kept identical role maps, counts and picks on first paint and seven repaints at 1.24, 1.49, 1.50, 1.51, 2.10, 2.74, 2.75, 2.76 and 4.20 px/m plus the ordinary Hubei control. The Rain tour returned identical pixels, picks and stable resources at all three village stops. The first 1984 Yumin cold paint missed budget at 3,803 ms during the project check. A separate hardware run passed strict budgets at all three stops with a 1862 ms first paint at Yumin.

Three native-resolution round trips with the camera drag probe focused on `yumin-1984` held resource counts on the warm cycles. The settled Chrome screenshots varied slightly, with no channel changes above three levels. These are separate from the exact buffer comparisons on the tour.

**Side gardens deferred.** A local study placed a small existing tree in the side setback of qualifying houses with adequate room, outside the front drying line. The trees were barely visible behind the walls. They added 3,440 first-paint triangles and changed 396 ordinary and 843 close pixels above three levels in 1984. The 1992 results were 397 and 842. Keep the current open setbacks. A future planting study should first identify shared lane edges with enough space for a visible canopy.

Run from the worktree root with fresh capture names. The comparison runner exits 1 for intended visual differences. Check the manifest and control images. Replace the year with 1979, 1987, 1988 or 1992 to inspect the other saves. The 1987 fixtures use October.

```sh
node scripts/campaign-3d/settlement-inventory.mjs
python scripts/campaign-3d/run.py village-base --hardware --presentation city --fresh-state --surfaces --only yumin-1984 yumin-1984-close hubei-1984 --no-yumin-terraces
python scripts/campaign-3d/run.py village-study --hardware --presentation city --fresh-state --surfaces --only yumin-1984 yumin-1984-close hubei-1984 --compare village-base
python scripts/campaign-3d/run.py village-rain --tour --hardware --surfaces --daylight rain --strict --only yumin-1984 yumin-1992-close hubei-1984
```
