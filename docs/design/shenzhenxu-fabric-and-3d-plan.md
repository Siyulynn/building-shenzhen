# Shenzhenxu fabric, map grain and the 3D integration plan

**Date:** 2026-11-27
**Status:** plan. Atlas work only until Phase 1 exits. It changes no `sim-core` state, save version or golden run.
**Inputs:** the designer's review of the 3D atlas and the 100 m design-map plates, the [GTA Shenzhen and map-granularity review](gtashenzhen-and-map-granularity-review.md) (read its review notes first), the [3D modelling protocol](3d-modelling-protocol.md), [`buildings-and-construction.md`](systems/buildings-and-construction.md) §2 and the [evidence protocol](../research/evidence-protocol.md).
**Phase boundary:** `AGENTS.md` says Phase 1 builds no 3D into the game. The atlas (`apps/snapshot-3d/`) is a parallel review tool. This plan keeps it that way: Parts 1–3 touch only the atlas, the design-map plates and the evidence store. Part 4 starts after Phase 1 exits.

---

## 1. The designer's comments

The designer reviewed both the 3D atlas and the flat 100 m design-map plates (`docs/spikes/scene-review/zoning/`).

> 底图的路网太简单了，功能区颗粒100m太粗了一些。深圳墟的建筑密度还不够，相对周边的社区，应该是非常高密度的。另外不知道建筑朝向是否能引导控制，相对来说过去坡顶的老房子都是南北向最多，而且深圳南方不是四合院，而是以排屋为主、小合院为辅。深圳墟的密度可以参考这张图的表达，则除了白色的街巷，其余深色区域都应该排满老房子，而且沿主街老房子一般是2-3层，底层后退留下一排柱子，这种房子叫骑楼。

| # | Comment | Where it shows | Cause in the current build |
|---|---|---|---|
| D1 | The base road network is too simple | Atlas and plates | The atlas core has 15 traced alignments, drawn as overlapping strips with no junction surfaces and no lanes inside settled areas. The plates draw roads as 100 m cell runs. |
| D2 | 100 m function zones are too coarse | Plates, and the atlas's January ground | The 1984 zones in `core-basin-proposals.json` are authored as 100 m boxes. `january-ground.ts` paints them from the resolved 100 m grid. |
| D3 | Shenzhenxu should be much denser than its surroundings | Atlas | Shenzhenxu uses the same plot generator as other settlements: 64 m plots with 4 m gaps (`basin-gen.json`). The LOD2 close-up covers only 120 × 59 m at the crossroads. |
| D4 | Old pitched-roof houses mostly face south; Shenzhen fabric is row houses (排屋) with a few small courtyards (小合院), not 四合院 | Atlas | `lingnanBlock` in `procgen/fabric.ts` rings each plot with terraces that face outward on all four sides around an open yard. That is a courtyard block, and no rule makes houses face south. |
| D5 | Except for the white streets and lanes, every dark area should be packed with old houses | Atlas | The yard inside each `lingnanBlock` plot is mostly empty: only a few back rooms are placed in it. |
| D6 | Main-street houses are 2–3 storeys with a recessed, colonnaded ground floor (骑楼) | Atlas | `lingnanBlock` sets `arcade: true` on every frontage bay, whatever street it faces. In the LOD2 close-up, the 1979 and January 1984 rows (`continuityRows` in `shenzhenxu-lod2.json`) are all `plain`, with no arcades. |

### The reference plate

The designer's density reference is the 城区详图 plate of the 1997 《深圳市地图集》, compiled by 深圳市规划国土局. It is already registered as [`phase1_shenzhenxu_1997_atlas_map`](../../data/evidence/sources/phase1_shenzhenxu_1997_atlas_map.yaml): tier D, `reuse: reference_only`, with a local copy outside Git.

- **Use it for** density, grain and building type: how completely old fabric fills a block, typical lane spacing, and the contrast between Dongmen/南塘/北门 and the newer slabs around them.
- **Do not use it for** 1979 or January 1984 footprints, building positions or street widths. It shows the city 13–18 years later. The [map register](../research/shenzhenxu-map-register.md) already says it must never be back-projected.
- **Keep it out of** the published atlas and the game, like every `reference_only` image.

## 2. Evidence for the design rules

The designer's statements are professional design feedback. Under the protocol they are leads (tier E): they guide modelling, and they need sources before any rule is presented as historical. Two existing encyclopedia sentences in `docs/research/szbaike/candidates.json` already support them:

| Lead | Source | What it supports |
|---|---|---|
| szbaike 1537, 《罗湖东门旧城改造规划》, from 《深圳百科全书》 | "清末民初至1979年前，形成以人民北路与解放路十字大街为骨架、人民北路为主干、组织多条横街的街道格局和以两层为主、设骑楼、带有南洋风格的历史建筑。" | The pre-1979 skeleton (the 人民北路 × 解放路 crossroads, 人民北路 as the trunk, several cross streets) and buildings that are mostly two storeys with arcades |
| szbaike 6534, 《深圳传统建筑：宝安（本地）型》, from 《深圳风物志：传统建筑卷》 | "…都以三间一排的直排屋为组合单元，往往又扩展为四间、五间…" | The three-bay row (三间一排) as the basic unit, extended into longer rows |
| `atlas.shenzhenxu.r01.frontage_reference` (already a `lead`) | R01 annotated photo | Arcade rhythm, setbacks and relative roof heights at the crossroads |
| `phase1_shenzhenxu_1977_shenzhen_street_map` (`reference_only`, not yet georeferenced) | 1977 1:5,000 street sheet | Street and lane topology, once it passes the georeferencing gate |

**Still unsourced:** the south-facing rule and the share of small courtyards. Look for a period or scholarly source on Lingnan market-town and comb-plan (梳式) layout before the rule is described as historical. Until then the atlas labels it a design rule.

## 3. Plan

### Part 1: Shenzhenxu pilot (atlas only, first)

The goal is one area the designer can judge before the pattern spreads.

1. **Baseline.** Measure footprint coverage inside the Shenzhenxu mask and in two neighbouring settlements at today's settings. Record the numbers in this doc. They are the "before" for the acceptance tests.

   **Baseline (2026-11-27, commit 160a9b0).** September 1980 plan, `parcel_m: 64`, `lane_m: 4`:

   | Settlement id | Envelope ha | Built ha | Coverage | Buildings | Mean footprint m² |
   |---|---|---|---|---|---|
   | `shenzhenxu-fabric` | 22.903 | 8.614 | 37.6% | 1054 | 81.7 |
   | `town-north-fabric` | 32.779 | 14.404 | 43.9% | 1723 | 83.6 |
   | `hubei-candidate-fabric` | 8.827 | 3.724 | 42.2% | 412 | 90.4 |

   Envelope is the cover polygon and built is the union of the rotated footprints clipped to it, sampled on a deterministic 0.5 m raster (`apps/snapshot-3d/test/coverage.ts`); the figures move by under 0.05 points at 0.25 m or 1 m spacing and agree within 0.1 point on the synthetic test grid. They count every generated building, not the subset a detail mask clears: the `shenzhenxu` mask covers 96% of the envelope, so subtracting it would leave 0.9 ha. The neighbours are the nearest settlement envelopes the mask leaves whole and that share the same parcel grid — `town-north-fabric` for the market-town mix and `hubei-candidate-fabric` for the village mix (`rail-market-edge` is nearer but 72% inside the mask). Their mean is 43.1%, so Part 1's target is built coverage ≥ 64.6% (1.5 ×).

2. **Evidence intake.** Add the two szbaike sentences above as claims (tier D source records, with locators and quotes, `extracted_by: ai:...`). Record the designer's comments as a tier-E design note in this doc, not as claims.

   **Done (2026-11-27).** Both pages were opened and quoted, so the claims are `sourced`, like the other szbaike
   article claims: `atlas.shenzhenxu.street_skeleton_pre_1979` and `atlas.shenzhenxu.arcaded_shophouses_pre_1979`
   (source `szbaike_2022_dongmen_old_town_plan`), and `atlas.shenzhenxu.three_bay_row_unit` (source
   `szbaike_2023_bao_an_traditional_house`), in `data/evidence/claims/atlas_shenzhenxu_fabric.yaml`. None gives a
   width, an arcade extent or an orientation.
3. **Street classes.** Tag the Shenzhenxu streets as `main` (人民北路, 解放路 and the cross streets the 1537 lead names, as their positions allow), `street` or `lane`. The class drives frontage type, not per-bay chance.
4. **Row-house layout.** Add a new layout beside `lingnanBlock`:
   - Interior rows of row houses run east–west and face south (within about ±15°), with narrow north–south lanes between them (about 1.2–2.5 m).
   - Rows are built from three-bay units extended to 4–10 bays, with about 4 m bays and 1–2 storey pitched roofs.
   - A minority of plots (start at about 15%, tunable) become small courtyards (小合院).
   - Rows are clipped back from street edges. Everything that is not street or lane is built.
5. **骑楼 frontage.** On `main` streets, a continuous band of narrow, deep shophouses: 2–3 storeys, the ground floor recessed behind a colonnade about 3–4 m deep, with the arcade continuous across bays. `street` frontages get plain 1–2 storey shophouses. Interior lanes get no arcades.

   **Revised after the source search (2026-11-27,** [open questions note](../research/shenzhenxu-fabric-open-questions.md)**).**
   - Courtyards: the 宝安 local row house has its own small light well (二水归堂), so every row bay carries one 小天井
     and freestanding 小合院 drop to about 10% of plots, as a 广府-type minority.
   - Arcade depth: 2.5–3.5 m by default, 4 m only within 30 m of the 人民北路 × 解放路 crossroads. Measured Guangdong
     arcades are 2–2.4 m and the 1912 Guangzhou rule is about 2.5 m, so this stays a design choice, not a period norm.
   - Main-street storeys: 2–3, with 2 dominant. Row pitch about 12–15 m (rows 10–12 m deep).
   - The south-facing rule applies to interior rows and villages only; frontages face their street.
   - A main street can carry continuous arcades or fragments (see §4 on 人民北路).
6. **LOD2 close-up.** Rebuild the crossroads `continuityRows` for 1979 and January 1984 with arcaded rows on the main streets, and extend the close-up beyond 120 × 59 m along 人民北路.
7. **Status labels.** The evidence drawer lists generated rows, lanes and courtyards as `inferred` and the orientation rule as a design rule. Streets traced from KH-9 keep their existing status.
8. **Tests** (in `apps/snapshot-3d/test/`):
   - Coverage inside Shenzhenxu reaches a target set from the baseline. As a working figure, built cover is at least 1.5× the neighbouring settlements.
   - At least 85% of interior rows are within ±15° of south.
   - Arcades appear only on `main` frontages, and every `main` frontage bay is 2–3 storeys.
   - No building overlaps a street or lane polygon.
   - The draw-call budget in protocol §3 still holds. LOD2 is at most 150.
9. **Review.** Publish the atlas build and send the designer matched views: an aerial view, the crossroads at street level, and a side-by-side with the 1997 plate's density, shown only in the private review build.

### Part 1b: The traced street network (after the designer's 2026-11-30 material)

The designer's verdict on Part 1 was 「地图路网似乎不准也不细」: the density is right, but the street network is
inaccurate and too coarse. Inside the old town the atlas has only the two KH-9 streets and generated east–west rows.
The intake is in [the material note](../research/shenzhenxu-designer-material-2026-11-30.md).

**The georeference** (reference work, outside Git, in `data/Shenzhenxu/designer_2026-11-30/vector/`):
- **Satellite base.** Slide 36's satellite base is fitted to OSM centrelines by a similarity transform.
  - It uses the designer's own bands for 人民南路, 深南东路 and 解放路. The residual is 1.2–1.7 m RMS, and a
    leave-one-road-out test moves the result by at most 2.4 m.
  - The 人民北路 arrow is schematic, so it serves only as a check.
- **The 1948 map** (`phase1_shenzhenxu_1948_newsletter_map`) is tied to the satellite base exactly. The tie runs
  through the 40 block shapes the designer placed on both slides 14 and 36.
- **Independent checks.** Published sources place the gates at modern junctions:
  - 西门 at 新园路 × 解放路 lands 1.9 m from the designer's gate;
  - the new 东门 lands 24.5 m from it, and the old 东门 31.9 m.
  - Our KH-9 crossroads is 17 m from the old 东门 and its watchtowers.
- **The network.** The network is traced from the 1948 map. The gaps between the designer's blocks corroborate it.
  - It has 81 segments and 3.7 km of streets in 1948.
  - The 1980 model is the 1948 network with 解放路 cut along the designer's band and 人民北路 on its KH-9 trace.
  - Our KH-9 解放路 is a median 8 m from the band. It is about 20 m from the chain 西和街–谷行街–东新街, so the cut
    was a new line through the blocks, not a widening of the old streets.

**Counts.** The 1980 model has 108 segments. The data file keeps 78 traced streets: it drops the 30 segments that
belong to 解放路 (the band) and 人民北路 (the KH-9 trace), which stay road ribbons. The 1948 network has 81 segments.

**Rules.**
1. **Data, not code.** `apps/snapshot-3d/shenzhenxu-streets.json` holds the traced streets, gates, watchtowers
   and open spaces in atlas world metres (x = E − 164450, z = 2533850 − N).
   - Every record carries `status: "lead"` and claim IDs.
   - Names are bilingual `{zh, en}` or absent.
   - 解放路 and 人民北路 are not in this file; they stay the KH-9 road ribbons with their existing status.
   - Schema, per street: `{id, name?, cls: "street" | "lane", half, points, source: "map" | "gap" | "both", claims}`.
   - Per gate or watchtower: `{id, kind, name?, x, z, claims}`. Per open space: `{id, name?, ring, claims}`.
2. **Widths come from the class, not the geometry.** Clearances measured against the designer's hand-drawn blocks
   are not carriageway widths: half of all segments have a median under 1.5 m.
   - The 1949 memory map gives 2–5 m for most streets (designer slide 13, from 袁锦铭's April 1992 map).
   - Named streets, and streets the 1948 map draws as wide double lines, are `street`, 4 m wide (`half: 2`).
   - Other passages are `lane`, 2.5 m wide (`half: 1.25`), and alleys are 1.6 m (`half: 0.8`).
   - 上大街's two conflicting lengths stay a conflict. Neither sets a width beyond its narrowest 2–3 m.
3. **No arcades on traced streets.** The 1979 arcade claim (`atlas.shenzhenxu.main_streets_1979_arcaded`) covers
   the main streets. The old streets, such as 上大街, were residential lanes into the late 1970s.
   - Traced streets are never `main`, so they get plain 1–2 storey frontage.
   - `main` stays 解放路 and 人民北路.
4. **One network for every atlas date (1979, September 1980, January 1984).** No source dates a change to the old
   lanes between 1979 and 1984.
5. **Clipping.** The data file keeps the full traced geometry.
   - At load time, `basinXuLayout` drops the parts of traced streets that fall inside the KH-9 road ribbons
     (half width + setback).
   - It passes the rest as `added` streets.
   - Outside the `shenzhenxu-fabric` envelope, streets do nothing.
6. **The layout.** Traced streets reserve their corridor. `street` segments get frontage. Interior rows take their
   grain from the `main` streets only, so the south-facing rule is unchanged.
   - **Setback.** The 1949 widths are wall to wall, so buildings stand at the traced corridor's edge. Traced streets
     use their own setback, `traced_setback_m` (0.3 m), not the 2.5 m `street_setback_m` of the KH-9 roads.
     - The first integration inherited the 2.5 m setback. That turned a 2.5 m lane into a 7.5 m strip with no
       buildings, and cut September 1980 coverage from 70.98% to 58.31%.
   - **Lane frontage.** If coverage is still under target after the setback fix, the old blocks between traced
     streets fill with shallow row houses that face their nearest traced street or lane.
     - Rows are 8–12 m deep, 1–2 storeys, with role `row`. They have no arcade.
     - Rows on north–south lanes are not interior rows, so the south-facing share is measured on the generated
       grid only.
   - Traced streets render as paved ground, like `xuLanes`, with ids `<area>/xu/traced/<street id>/<segment>`.
7. **Gates and watchtowers** are records in this pass. Markers in the evidence drawer list them. The watchtower
   kit and the camera-matched close-ups come next (§1 of the material note).
8. **The evidence drawer** lists traced streets as `lead`, citing the 1948 map and the designer's deck, and it
   keeps generated rows as `inferred`.

**Tests.**
- No building overlaps a traced street corridor.
- Every traced street has claims, a class from rule 2 and points inside the atlas window.
- Shenzhenxu coverage stays at least 64.5% in September 1980.
  - 1.5× the neighbours (64.6%) stays the design aim.
  - The gate was lowered by 0.1 point on 2026-12-04, by the author's decision, after 解放路 was corrected west of
    the crossroads (below). The corrected road runs along the envelope's south-west edge, and its corridor costs
    about 0.3 points (64.82% → 64.51%). No layout parameter was tuned to make up the difference.
  - On 2026-12-05 the row-grain merge (below), a performance fix, moved coverage to 64.67%, back above the 1.5×
    aim. The gate stays at 64.5%.

**Correction, 2026-12-04: 解放路 west of the crossroads.**
- **The problem.** West of the crossroads, the KH-9 candidate `town-cross-east-west` followed a block break
  north-west toward 老北门. The KH-9 image shows no road there. It does show a smooth road band from about x 38520
  to the crossroads, on the line of the designer's 解放路 and of the published gate placements.
- **The re-pick.** That stretch is re-picked on the visible band in `basemap/basin-picks.json`.
  - Between x 38500 and 38600 the trace now runs a median 1.3 m from the designer's band, against 23 m before.
  - West of x 38510 the road runs under trees toward 西门. That stretch, and its junction with `town-west-approach`,
    are interpreted.
  - `town-west-link` now meets the trace at a shared vertex.
- **How the change was applied.** `core-basin-gis.json` was patched for these two alignments with the exporter's
  pixel transform (E = 198800 + 2·col, N = 2497400 − 2·row). The external exporter was not re-run: its current
  output differs from the checked-in copy in unrelated layers.
- **Row grain.** The re-pick raised the distinct main-street bearings from 5 to 8, and each distinct bearing costs a
  full scan of the settlement: the basin plan went from 4.6 s to about 7 s.
  - Bearings within `grainMerge` (3°) now share one grid, at their length-weighted mean. That leaves 6 grids and a
    plan time of about 5.1 s.
  - Rows still face their nearest main street to within 3°, and the south-facing rule (±15°) is unchanged.
- **Independent check.** Gemini Web traced the road blind on the same KH-9 crop, and its centreline lies within
  2–5 m of the re-pick. Following its reading, the curve into the crossroads was softened. Gemini could not see the
  stretch under the trees west of x 38500; it stays interpreted, toward 西门.
- **Effects on January 1984 (Stage B).**
  - **A second 解放路 removed.** The 1984 traffic map's schematic `m84.road.jiefang-bend` drew a second 解放路
    about 20 m south of the real one. Its west stub is trimmed in `stage-b-input.json`, so it now starts where it
    leaves the 解放路 corridor.
  - **深圳戏院** now sits north of the road, as the map has it.
  - **博雅 is left unplaced**, by the author's decision. It belongs south of 解放路, opposite the theatre
    (`phase1.map.1984.dongmen_frontage`), but the strip between 解放路 and the road south of it cannot take a site
    yard under the flat 18 m road exclusion. It returns when special buildings get sub-cell placement.
- The south-facing share stays at least 85%.
- Determinism holds, and the draw-call budget still holds.

**Not in this pass.**
- The west strip beyond our envelope, from 西门 to 公园河, 教堂 and 关帝庙. It needs a KH-9 check before the
  envelope moves.
- The north-east growth over the 1948 fields: it keeps the generated rows.
- Any change to 人民北路's width (the conflict stays open).

### Part 2: Roads and other villages (atlas only)

1. Build junction polygons where alignments meet, with kerb and footway cross-sections.
2. Give each road class one physical width across LOD0, LOD1 and the core, ending today's drift (protocol §3).
3. Generate lanes inside settled envelopes and tag them `inferred`. Take lane topology from the 1977 sheet and KH-9, not from modern OSM, and measure density against the 1997 plate only as a later upper bound.
4. Apply the orientation rule and row-house layout to Yumin, Caiwuwei, Hubei and the other villages, each with its own evidence check. Yumin's 1980s villas are a different type and keep their own layout.
5. Adopt the low-risk techniques from the review: per-building seeded facade shaders and road markings in the fragment shader.

### Part 3: Zone grain on the plates (design inputs, no game change)

1. Re-author the 1979 and 1984 design zones in `core-basin-proposals.json` as road-bounded polygons, keeping the 100 m boxes as the game's resolved grid.
2. Have `pipeline/` draw the plates and the atlas's January ground from the polygons. Have `m3d_historical_zones.py` keep producing the 100 m grid for `designPlan.ts` so the R12 calibration does not move.
3. Show both on the plates: the polygon edges as the design intent, and the 100 m cells as what the game simulates.

### Part 4: Integration (after Phase 1 exits, spec first)

1. **Spec decision.** Choose between `buildings-and-construction.md` §2.1 (polygon parcels over a vector road network) and the review's 25 m sub-cell layer. Write the result into the spec before any code (hard rule 6).
2. **Vector roads in `sim-core`.** Store a `RoadNetwork` (nodes and edges in integer metres), with the 100 m road mask derived from it. Both start networks come from one shared road file that carries claim IDs and provenance. Recalibrate the golden runs once and explain every number that moves.
3. **`packages/render`.** Move the atlas's terrain streaming, LOD0 batching, ground and fabric generators and the style kit out of the atlas app. The renderer reads `BlockStock`, roads, structures and land cover. Building type, construction stage and orientation rule drive the geometry, never a calendar year (hard rule 3). Add a test: the same save always gives the same scene.
4. **Remaining gates from the earlier review:** the timed Yumin authoring pass (Spike B), automated protocol §7 checks and draw-call budgets, and moving dates and prose out of `apps/snapshot-3d/src/main.ts` into content that cites claims.
5. **3D tools.** Only after 1–3: the gesture adapter, snapping to roads, and block fill, as the review's Part IV describes.

## 4. Open questions

- What target density and lane spacing should Shenzhenxu reach for January 1984? The 1997 plate is an upper bound, and a 1980s source is needed.
- Was 人民北路 the arcaded trunk for its full length at the cutoff, or only near the crossroads? The 1537 claim gives the pattern, not the extent. A further lead (澎湃 2019, quoting 《深圳市志》) says 人民北路 was completed in 1981, 40 m wide, against an old main street under 10 m. It is not established whether the 1981 road widened the old trunk or took a new alignment. Until it is, the September 1980 scene keeps the arcades on both main streets, and the January 1984 close-up keeps continuous arcades on 解放路 and only fragments on 人民北路, labelled as uncertain. This is an open question, not a conflict: the two statements do not contradict each other.
- Is there a period source for the south-facing rule in the 深圳墟 core specifically? Market-town shophouses face the street, so the rule may hold only for interior rows and villages.
