# The 1987 and 1992 plans

**Date:** 2026-12-26. **Data:** `data/reference/target_plans.json`, made by `pipeline/m3e_target_plans.py` from `pipeline/target_plans.yaml`. **Status:** a lead. The project owner reviewed two drafts and approved the third for the game; nobody has checked single blocks against a source of the time.

The plans show what stood where in December 1987 and January 1992, in whole blocks. They are this project's reading and not a published plan. The game draws them as a guide ([chapters](../design/systems/chapters.md) §11).

## What each part rests on

| Part | Source | How sure |
|---|---|---|
| Whether ground was built, under construction or untouched | Landsat photos of 8 December 1987 and 20 January 1992 (`phase2.map.ground.1987`, `phase2.map.west_coast.1987_1992`) | Good for a whole block, not for its edge. Judged by eye |
| What a block was used for | The mid-1990s land-use map (`phase2.map.land_use.mid_1990s`, [notes](master-plan-1996-maps.md)) | A lead. The map is later than both dates |
| Places a source names | The claims listed on the block | The place is known. Its edges are still ours |
| Roads | The photos, the 1984 plan and the mid-1990s road map (`phase2.map.roads.mid_1990s`), as straight runs on the build grid | Lines good to about two cells. Classes guessed |

| | December 1987 | January 1992 |
|---|---:|---:|
| Blocks drawn | 78 | 95 |
| Hectares, land kept empty included | 5,873 | 7,214 |
| of that, in places a source names | 2,540 | 2,654 |
| use read from the mid-1990s map | 3,279 | 4,506 |
| guessed | 54 | 54 |

## Known weak spots

- Huaqiang Road shows shops only at its south end in 1992. By the mid-1990s they ran up to Hongli Road, and when they spread is unknown.
- The shops along Shennan Road at Caiwuwei and the site of Renmin Park are guesses.
- The estates named in the 1987 checkpoint plan (Baishaling, Xiabumiao, Binhe, Nanyuan and others) have areas there with no source, so they are marked as read from the later map.
- The photo shows Chegongmiao still green in December 1987, although a review note puts the first works in December 1985. The 1987 plan leaves it out.
- The borders of Overseas Chinese Town, Shekou, Chiwan and Nanyou are not drawn, because no map of them has been found.

## Changing a block

Edit `pipeline/target_plans.yaml` and run `python pipeline/m3e_target_plans.py`. It needs no raw files. It stops on overlapping blocks, roads that aren't straight, or a block without a state.
