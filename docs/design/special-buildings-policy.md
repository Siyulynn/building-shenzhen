# Special buildings (landmarks): placement, admission and cost policy

**Status:** design proposal, 2026-12-05. It informs the integration after Phase 1 and the atlas now. It changes no
spec yet. Spec owner: `docs/design/systems/buildings-and-construction.md` (tracked buildings, §2.1a), which already
makes a landmark a tracked building.

**Why.** The urban designer asked for recognisable landmarks: 「特别的建筑…最好都建模出来，一眼就能认得。其他的摆着
二层小骑楼看着就都差不多」 (the material note, §5a). The author asked for one coherent policy that fits the 25 m
sub-cell zoning proposed in [the granularity review](gtashenzhen-and-map-granularity-review.md) §4.2 (Model B). It
should also account for the costs and risks of adding many special buildings, beyond the cost of modelling them.

**Decided.** Implementation starts with special buildings in 深圳墟 in the atlas, once this branch is merged. The
game follows gradually, after Phase 1.

## Campaign amendment · Part 2.5

The register and the rules for shops inside buildings are built; the first is the 1990 McDonald's in 光华楼. The [campaign spec and delivery plan](systems/campaign-landmarks.md) govern the live view. The atlas keeps its own placement pipeline. Sections 1–3 below still govern evidence, measured footprints and later project offers. Apply the following distinctions before choosing a model.

**What is significant?** A named establishment can be historically significant inside an ordinary building. Give the establishment its own identity and evidence. Admit a documented name without promising a bespoke model. Evidence for a tenant does not establish the host's complete architecture, exact entrance, or continued operation. A generated host remains inferred. Preserve the signage and photo rules in §4.

**What does it occupy?** Distinguish a standalone building, a complex with shared approaches, an embedded building on a small plot, a hosted establishment, a street feature and a named area. These describe physical relationships, independent of modelling tier or the rules for when a place appears. Only solid geometry displaces ordinary fabric. An approach excludes obstructions but permits compatible paving and movement. An area label reserves nothing. A tenant shares its host's land and floor. It may occupy several storeys and part of a frontage. Several places can share a hectare or a building.

**What does the player see?** Show active named places in the tile inspector and a citywide register. Distinguish campaign scenery from documented history. Never infer an economic tenant, additional floor, protection or a player achievement from a depiction. A missing host suppresses its tenant. Never move a named establishment into a convenient neighbouring building.

Existing whole-square replacements remain explicit compatibility cases pending individual footprint review. No new hosted or embedded place may use that shortcut. The metre-based accounting below is for future tracked buildings. Part 2.5 adds no simulation reservations.

## 1. Three tiers

| Tier | What it is | Model | Evidence to admit it |
|---|---|---|---|
| **Landmark** | A building a visitor of the period would name and recognise: 深圳戏院, 罗湖 station, a watchtower at the crossroads | Bespoke, from photos, with its own LOD chain | Existence dated by a claim at the atlas date; **two or more photos from different viewpoints**, or one dated photo plus a plan or map position |
| **Named building** | A building with a documented name and use but little form evidence: 新安酒家, 博雅 | A style-kit building with set storeys, roof, arcade and signage | Existence dated by a claim; a map label or text gives its position |
| **Fabric** | Everything else | Generated from the block's stock and seed | None. Tagged `inferred` |

A building can move up a tier when new evidence comes in. It never moves up a tier for looks alone.

## 2. Placement: metres, not cells

- **Record.** A special building is a tracked building record. Its footprint is a polygon in integer metres, with a
  yaw and the street edge it fronts. It carries storeys or height, a date range of existence taken from claims, a
  tier, a model reference, its claims and a status.
  - The point-and-radius search Stage B uses today is retired for special buildings. That search applies a flat
    18 m clearance from every KH-9 road, which is why 博雅 cannot be placed on its frontage after the 解放路
    correction.
- **Several per cell.** A special building does not occupy a 100 m cell; it occupies metres, so one cell can hold
  several landmarks and its fabric.
- **Fit with Model B (25 m sub-cells).**
  - The footprint is rasterised onto the 25 m sub-cell layer as **reserved m²**: each sub-cell it touches loses the
    exact area covered.
  - A sub-cell is not reserved whole. One 625 m² sub-cell can hold half a theatre and two shophouse plots.
  - The 100 m cell and the area summaries add up the reserved m², so floor space is conserved (hard rule 5;
    `buildings-and-construction.md` §11, "Summaries match").
  - In `sim-core` the record is integer metres, and its rasterised reservation is an integer m² per sub-cell. That
    keeps `step()` deterministic, with no polygon booleans in the sim (Model C stays rejected).
- **Fabric yields to landmarks.** The fabric generator treats a special-building footprint plus a margin as a
  reserve, the way the 深圳墟 crossroads close-up already clears its patch. Frontage rows then run up to the
  landmark instead of across it.
- **Author placement.** Special buildings are placed by hand, by authors, on the KH-9 frame or a georeferenced plan,
  with a small authoring overlay in the atlas. They are not found by search. Players do not place historical
  landmarks.

## 3. Landmarks after the start date are offers, not placements

Pillar 3 says that history is the tide, not the script. A landmark finished after the player's start date, such as
国贸大厦 (1985), is an outcome of decisions the player now makes. So it is:
- placed only in the atlas's historical bookends, which show what happened;
- in the game, an investor offer or a project card tied to zoning and roads the player controls, which can be
  turned down, delayed or sited elsewhere.

Pre-1979 landmarks are part of the start state.

**Interim rule, 2026-12-24 (chosen by the author).** Until offers and project cards for them exist, the game's
3D view draws a few post-1979 landmarks as scenery, and only on land the player has already built up. The rule and its
limits are in [`landmarks.md`](landmarks.md).

## 4. Costs and risks beyond modelling

**Evidence and honesty**
1. **Evidence workload.** Each landmark needs dated existence, a position and form, all from sources. Only a person
   can set `verified`, so the review queue grows with every landmark.
2. **False authority.** A detailed model reads as surveyed, but positions carry about 25 m of KH-9 error, and up to
   100 m on the 1984 map previews. Close-ups need visible uncertainty markers, or a rule that a landmark's metre
   position is never finer than its source.
3. **Selection bias.** Photographers favoured showpieces and new towers. A landmark list built from surviving photos
   tilts the city toward the official narrative, which the designer criticised, and away from the old market,
   villages, factories and border trade. The admission rule needs a balance check across areas and kinds of
   building, not only across photo counts.
4. **AI contamination.** Many circulating "old Shenzhen" images are AI-generated or AI-restored, among them Doubao
   images in the designer's deck. A model built from one invents its geometry. Every source photo needs its
   provenance checked before modelling.

**Rights and sensitivity**

5. **Trademarks and signage.** Brands such as McDonald's, or shop signs and logos copied from photos, raise
   trademark and likeness risk. Default to generic or period-plausible signage. Reproduce a real sign only when the
   sign is itself the evidence, and only with the author's sign-off.
   - **Private companies get parody names** (author, 2026-12-26). From the chapters with private enterprise on, a
     real private brand appears to players under an altered name and mark, in both languages, on signs, in news and
     in lists. The first is 瓦当劳 WcDonalds.
   - The evidence register, source titles and design documents keep the real name, and the content cites the real claims.
   - Proposed, not yet decided: state bodies, state firms and place names keep their real names (招商局, 华侨城, 赛格).
6. **Photo rights.** Most source photos have `reuse: unknown`. Modelling geometry from them is fine. Shipping the
   photos, or textures cut from them, is not.
7. **Sensitive places.** PLAN §11 applies. The 1930s casinos, police or detention sites, border controls and
   buildings tied to named people or scandals need the fictional-composite and sensitivity rules, not plain
   modelling.

**Game design**

8. **Fixed obstacles.** Pre-placed footprints constrain the player's roads and zoning. If the player cannot
   demolish them, the game frustrates; if demolition is free, history is erased. Proposal: demolishing a dated
   landmark costs permission and legitimacy, and the cost is shown before the player confirms.
9. **Divergence.** Once the player's network departs from history, a landmark's historical frontage can face a road
   that no longer exists. A landmark's record keeps its own access edge, and the road rules must keep it reachable
   or show it as stranded.
10. **Balance pressure.** If landmarks carry effects (prestige, tourism, jobs), they become must-keep or must-build
   optimisation targets. Keep their effects small and local. The value of a landmark is recognition, not stats.
11. **Calibration churn.** Every landmark in the start state reserves floor area. Adding many shifts capacity and
    moves golden-run numbers, and each move has to be explained. Batch landmark additions, and recalibrate once
    per batch.

**Technical**

12. **Draw calls and memory.** Each bespoke mesh is a separate draw unless it is atlased or merged. The budget is at
    most 120 draw calls at LOD1 and 150 at LOD2 (`3d-modelling-protocol.md`), with a texture and download budget
    on top. This argues for a style-kit variant first and a bespoke mesh only for the top tier.
13. **Variants over time.** Between 1979 and 2009 a landmark gets new storeys, new facades, signage changes and
    demolition. Each change is another dated variant to evidence, model and test. Every landmark multiplies the
    content across the decades.
14. **Uneven fidelity.** A richly modelled 深圳墟 beside bare districts makes reviewers judge the whole city by its
    best block. That is good for the pilot, but bad if it lasts. Cap the density per area until the fabric
    elsewhere catches up.
15. **Style mismatch.** Bespoke meshes next to procedural fabric can look pasted in. Landmarks should share the
    style kit's materials, scale and lighting.
16. **Save and schema growth.** Tracked records, dated variants and footprint reservations grow the save and the
    content. The tracked tier is capped at about 2×10⁴ records (`buildings-and-construction.md` §10). Landmarks
    are a small share of that, but their variants are not.

## 5. Recommended rules

1. **Admission: existence and form are evidenced separately.**
   - **Existence at the date shown** needs a claim at `sourced` or better, from any source: a gazetteer date, a
     dated map label, or a photo.
   - **Form** may come from a photo up to a few years later, if no claim records an alteration in between. The
     record carries a `form_from` note naming the photo and its date.
     - For example, 深圳戏院 has existed since 1960 (`site.shenzhen_theatre.exists_1979`). A published 1970s corner
       view shows the porch and pilasters; the year-only 1984 entrance view helps identify the frontage.
     - Strict photo windows would leave almost nothing (§6).
   - AI-generated or AI-enhanced images never count.
2. **Budget.** For the 深圳墟 pilot, at most about 10 landmarks plus the named buildings, all inside the atlas
   draw-call budget. Review the cap after the designer has seen them.
3. **Balance.** Every batch includes non-showpiece buildings, such as market halls, a watchtower and a factory
   gate, beside the new towers.
4. **Kit first.** Every special building starts as a style-kit variant. It becomes bespoke only when two or more
   viewpoints support it, and only for the landmark tier.
5. **Uncertainty is visible.** The evidence drawer shows a landmark's tier, its sources and its position error.
6. **No year branches.** Dates of existence and change come from content that cites claims (hard rule 3).

## 6a. Atlas implementation (spec, 2026-12-05)

The atlas already places authored models through the epoch register (`apps/snapshot-3d/municipal-epochs.json`).
A feature's date state can carry a `model`:
- `at`, a UTM point;
- a `clear` rectangle that the generated fabric and Stage B yield to;
- `parts`: kits from `src/parts.ts`, each with an offset and a yaw;
- `coarse` dimensions for the overview.

电子大厦, the government block and 国贸 use it. Landmarks use the same record, with these rules.

1. **One feature per building.** The id is `landmark.<name>`, bilingual, with claims.
   - It has one state per atlas date on which the building is shown: `opening`, `baseline`, `visit`. Each state
     carries the `model` and the claims for that date.
   - A date without a state means the building is not shown on that date. No code branches on a year.
2. **A `landmark` block on the feature,** new:
   - `tier`: `landmark` or `named` (§1);
   - `form_from`: the photos or readings the form comes from, with their claims and dates (§5.1);
   - `position_basis`: `map`, `photo`, `kh9` or `reconstruction`;
   - `position_error_m`.

   The evidence drawer shows all four.
3. **The footprint is the kit's own dimensions** in metres, placed exactly at `at` with its yaw. There is no
   search.
   - `clear` is the footprint plus a margin.
   - The 25 m sub-cell reservation (§2) is the game's future integration. The atlas changes no `sim-core` state.
4. **The kit lives in `src/parts.ts`.** It is built kit-first (§5.4) from the style kit's materials and colours.
   - It draws in the core tiles, in the overview (with `coarse` or an `overviewKit`) and in the 深圳墟 crossroads
     close-up, where landmarks inside the patch must show.
   - Signage is generic unless the author signs off (§4.5).
5. **No double drawing.** When a landmark has a Stage B site (for example `b1984.shenzhen_theatre`), that site
   becomes `reference`, so the building is drawn once.
6. **First batch.**
   - **深圳戏院:** tier `landmark`, shown on all three dates.
     - Existence 1960 onward (`site.shenzhen_theatre.exists_1979`).
      - The corner view credited to 何煌友 shows the porch and upper façade (`atlas.shenzhenxu.theatre_1970s_he_huangyou_photo`).
        The 1984 entrance view and traffic map place it on the north side of 解放路, opposite 博雅 and 新安酒家
        (`phase1.photo.1984.shenzhen_theatre_boya`, `phase1.map.1984.dongmen_frontage`).
   - **The watchtowers (炮楼):** tier `named` (§6). They use a reusable watchtower kit and are flagged `lead`.
     - The 1948 map draws no tower symbol; the 炮楼 labels on the designer's slide are added text. The 1949 memory
        redraw (袁锦铭, 1992; unscaled) labels two by the junction and one to the south-west
        (`atlas.shenzhenxu.watchtowers_1949_memory_redraw`, `lead`).
     - The designer's reconstruction places three.
     - The 1983 and 1984 photos show two behind the north-west corner of the 人民北路 × 解放路 crossroads.

## 6. Photo evidence for 1979–1984

This inventory was compiled by an AI pass over the claim register on 2026-12-05 and spot-checked: ten claim IDs
were confirmed to exist. The full table, with caveats per row, is `build/research/landmark-photo-inventory.md`
(git-ignored), and it should be re-run whenever claims change. Only photos the claim text says show the building
count. Map labels and text are listed separately. AI images are excluded.

**The headline: the photo record is deep for 1984 as a year, but thin inside the atlas windows.**

| Window | Buildings or structures with a photo | Who |
|---|---|---|
| 1979 to September 1980 | 1 | 罗湖桥, the rail bridge (1980-07-17, Demery album, tier A) |
| 1981–82 | 9 | 国际商业大厦, 文锦渡口岸, 市委/市政府大楼, 渔民村 (aerial), 罗湖 pedestrian bridge (1981-01-15), 友谊商场, 海丰苑, 湖心酒店 (identity uncertain), 罗湖大厦 (which block is uncertain) |
| 1983 to 24 January 1984 | 3 | 电子大厦 (1983 caption, `sourced`); the 人民北路 curved-corner restaurant (家乡野味餐馆, later 蛇餐馆) and the two watchtowers (1983, `lead`, dated only by the designer's file names) |
| 1984 as a year, not proven before 24 January | 23 | among them 深圳戏院, 博雅 and 新安酒家 (one entrance view), 国贸 (February–September 1984, no January frame), Guoshang, 海丰苑, 文锦渡, 市委/市政府 (film frame of a 6-storey slab), 罗湖桥 (high view), and the Shekou buildings (all after the cutoff) |
| Undated | 1 | the 深圳书店/新华书店 block at 解放路's west mouth (mid-1980s by file name; before October 1990) |

**Documented without a photo** (map labels or build dates only), which makes them named-building candidates:
- the Shanghai Hotel (1983), 深圳火车站 and the Customs Building at 罗湖;
- the county committee compound at 蔡屋围;
- in 东门, on the 1982 map: 深圳中学, 人民医院, the post office and the 工人文化宫;
- the old Shenzhen Museum (1984).

**The strongest landmark candidates,** by number and quality of dated photos:
1. 国贸大厦 (but not yet built at the January cutoff);
2. 国际商业大厦;
3. 罗湖桥;
4. 电子大厦;
5. 深圳戏院;
6. the 人民北路 corner restaurant with the two watchtowers;
7. 海丰苑;
8. 文锦渡口岸;
9. 市委/市政府大楼;
10. the Shenzhen Bay Hotel amusement park.

**Proposed first batch for 深圳墟, applying §1 and §5.**

| Tier | Buildings | Evidence and status |
|---|---|---|
| Landmark | 深圳戏院 | Existence 1960 on (`sourced`); the 1970s corner photograph informs the façade, and the 1984 map and entrance view place it on 解放路 (§6a). The hall and roof dimensions remain interpretive. |
| Named building now, landmark once the evidence clears | The 人民北路 corner restaurant and the two watchtowers | 1983 and 1984 frames from one viewpoint, dated only by file names (`lead`). Under §1 this is one viewpoint and no `sourced` date, so they start as kit models (a reusable watchtower kit) flagged `lead`. They are promoted when a second viewpoint or a sourced date is found |
| Named building | 新安酒家, 博雅 (1984 map, south of 解放路), and the 1982-map civic buildings in 东门 | Kit models |
| Named building, gated | The 解放路 west-mouth bookshop block | Only once a claim dates it before the cutoff |
| Not a building | The seven gates and three watchtowers from the designer's reconstruction | Recorded positions (`shenzhenxu-streets.json`), not photo evidence. Each tower is a landmark only where a photo shows it |

**Gaps to close**, which are claims to add from photos we already cite in research notes:
- the 27 September 1983 深圳戏院 opening interior;
- the 1980 gazetteer plate of 罗湖桥;
- Demery's 1980 photos of the station area;
- the designer's 1978–80 and 1984 views of 解放路's west mouth.
