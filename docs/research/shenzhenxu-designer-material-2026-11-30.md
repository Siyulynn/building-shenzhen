# The designer's Shenzhenxu material, 2026-11-30: intake and findings

**Received.** 2026-11-30, by WeChat, from the urban designer who reviewed the atlas, as a reply to the fabric review
page. The material is a 40-slide deck, `20261130深圳墟资料汇总.pptx`, and a zip of 83 photographs, `深圳墟.zip`.
The designer's comment:

> 深圳墟密度有很大改进，但地图路网似乎不准也不细。把照片和地图做了一些关联，帮助你了解照片位置。关键位置在解放路西口（麦当劳店），以及与人民路交叉口两个地方能做到位一些最好。这些多角度图片Ai不知是否改善3d构造。

That is: the density is much better, but the street network looks inaccurate and too coarse. The designer has tied
the photos to the map. The two places to get right are the west end of 解放路 and its crossing with 人民路. They also
ask whether the multi-angle photos can improve the 3D model.

**Where it is.** `data/Shenzhenxu/designer_2026-11-30/` in the main checkout. Git ignores the folder and its contents
are `reference_only`. Its `README.md` lists the contents:
- the originals, with SHA-256;
- the extracted photos and deck media, and the slides rendered to PNG;
- `slides.json` (text and picture placement per slide);
- `catalogue.csv`, `deck-index.json` and `catalogue-report.md` (the photo register, duplicate matching and overlaps).

Source research is in [shenzhenxu-designer-sources-2026-11-30.md](shenzhenxu-designer-sources-2026-11-30.md).

## 1. What the material holds

| Part | Content |
|---|---|
| Deck slides 1–12 | History: 南头城, 大鹏城 and 深圳墟; the 1875 clan war over the wharf (the published account is Hase 1990, *RASHK* 30, not opened); the railway; the county seat moving in 1953. |
| Deck slides 13–14, 33–37 | **The old-town street maps**, described below. |
| Deck slides 16–32 | **Photo viewpoints**: photos of 1898, 1920, 1984 and 1990 with numbered markers and view arrows on the old-town map, along 人民北路 and toward 深南路 and 深圳戏院. |
| Deck slides 38–40 | The designer's own concept: 深南大道 as a historical-geography narrative space (「再遇深圳墟」). |
| Zip | 83 photos: 4 before 1979, 21 dated 1979–1984, 15 dated 1985–89, 35 from the 1990s or later, 8 undated. Photographers in the file names include 郑东升 (15), 周顺斌 (3) and 余海波 (2). The 李百军 credit on 14 1990 lane photos is not supported. |

The old-town street maps:
- **Slide 13** redraws 袁锦铭's April 1992 memory map 《深圳镇一九四九年（解放前）街道及附近地形简图》. It records:
  - the town at about 900 m east–west and about 700 m north–south;
  - streets mostly 2–5 m wide, with 谷行街 at 10–18 m;
  - only 新路, 新街 and 渔街 concrete, the rest stone slab.
- **Slide 14** overlays the July 1948 《寶安縣深圳墟圖》 (already in the map register). It marks the gates, three
  watchtowers and wells, and 黄伟文's reading of an old core and an 东门 extension.
- **Slide 36** draws the same reconstruction over modern satellite imagery, with 人民北路 and 解放路.

Seven of the zip's photos are byte-identical to images already in
`data/evidence/observations/shenzhenxu_manual_references.csv`, where they are recorded as "date unknown". The
designer's file names now date them to 1949, the 1970s and 1980. That is a lead to check, not a verified date.

## 2. Cautions

- **AI-generated images.** Deck media `image12`, `image13`, `image16` and `image17` carry the watermark 「豆包AI生成」
  (Doubao AI). Among them are the deck's "1898 approach", "1984 view from the south" and "1990 aerial". The
  南方+ picture on slide 28 and `深圳墟俯瞰.webp` also come from 南方+. Four photo files are marked AI-enhanced in
  their names (`ai清晰化`, `ai处理`, `高清还原`). **None of these is evidence**, even where it may derive from a
  real photograph.
- **McDonald's.** The designer's key place is 「解放路西口（麦当劳店）」. That McDonald's opened on 1990-10-08 in
  西华宫 光华楼. The photo named `1980's深圳墟解放路西入口` shows it, so it dates from 1990 or later. The scene the
  designer remembers is the 1990s one. Both atlas dates are earlier.
- **Dates come from file names.** The designer's dates are leads, and three file names disagree with their slide
  captions.

## 3. The two key places before February 1984

Only period photographs are used here. Widths are visual estimates.

**(A) The west end of 解放路 (解放路西口).**
- The approach from the west is a wide, tree-lined road with a broad junction and zebra crossings. Photos:
  1978–80, 1984, and an elevated view.
- On it, by 1984, stand modern 3–4 storey blocks: 博雅商场, and 新安酒家 (Sun On Restaurant) with a rooftop sign.
  深圳戏院, a 3-storey stripped-classical front with a flight of steps, stands nearby (photo, 1984).
- **The mouth of 解放路** is shown by the photo looking east at the 华城旅游商业城 groundbreaking, taken before 1990.
  - A 2-storey arcaded corner block stands at the mouth. The same block appears beside McDonald's in 1990.
  - Continuous 2-storey arcaded rows run along the north side.
  - A 4-storey 深圳书店/新华书店 block stands on the south side, with a watchtower behind it.
  - 解放路 itself is about 8–10 m wide.
- 1981 (the Spring Festival flower fair at 西门): 2-storey arcaded rows with tiled pitched roofs.

**(B) The 解放路 × 人民北路 crossing.**
- **1983, 周顺斌, published on CPANET (中国摄影家协会网), looking north.** It shows:
  - an open junction, wider than either street;
  - a 2-storey corner block on the north-west corner, with recessed shopfronts behind columns;
  - **two watchtowers** behind that block, on the west side of 人民北路;
  - a 3-storey curved-corner restaurant on the north-east corner (家乡野味餐馆);
  - 人民北路 continuing north as a narrow street.
- **1984, looking north up 人民北路** (publisher unknown): the same tower and restaurant, now signed 蛇餐馆, on a
  crowded street of about 7–9 m between 2–3 storey buildings.

**The 人民北路 conflict.** 《深圳市志》, quoted by 澎湃 2019, says 人民北路 was completed in 1981 as a widening
(扩建), 40 m wide. The 1983 and 1984 photographs show a narrow street at the market. This is now an open conflict
record. One possible reading is that the widening did not reach the market stretch before the 1990s; that is an
unverified hypothesis. Until the conflict is resolved, the January 1984 close-up should not rely on the 40 m lead.

## 4. What this changes for the atlas (proposed, not yet done)

1. **The street network is the main gap.** The atlas traces 解放路 and 人民北路 from KH-9 and lays a generated grain
   behind them. The designer's maps give the named network: 解放路 (cut c. 1950, present in 1979), 上大街 (a
   residential lane until the late 1970s and present at both atlas dates, lost only in 1996–99), 人民路, 一横街,
   二横街, 渔街, the 南塘 lanes, and the gates.
   - Slide 36 shows the network on modern imagery, so it can be georeferenced to our metre frame and traced.
   - The 1949 memory map has no scale. It gives names, order and topology, not positions.
   - Traced streets should keep `lead` or `interpreted` status, and the 2–5 m lane widths can be carried as the
     map's own figures.
2. **The crossing.** Model an open junction:
   - the north-west corner block;
   - the two watchtowers (a new kit, about 4–6 storeys of rendered brick);
   - the north-east curved-corner restaurant;
   - continuous frontage on 人民北路 in January 1984, replacing the "uncertain fragments" chosen on the 40 m lead,
     pending the conflict.
3. **The west mouth.** Model:
   - the 2-storey arcaded corner block at the mouth of 解放路;
   - the arcaded north-side rows;
   - the 4-storey bookshop block and the watchtower on the south side;
   - the wide, tree-lined approach with 博雅商场, 新安酒家 and 深圳戏院 by January 1984.

   McDonald's and 西华宫 belong to 1990 and are out of scope.
4. **Can the multi-angle photos improve the 3D model?** Yes, at these two places. Three or four dated period photos
   from different angles allow a camera-matched reconstruction, like the existing R01 frontage study: solve each
   camera against the traced streets, then fit block lines, storey heights, arcade bays and the towers to all views
   at once. The AI-generated images cannot be used for this; their geometry is invented.

## 5. Evidence records added

Eight sources:
- the deck and the zip (tier E);
- three key photographs (the 1983 frame tier D, the others tier E);
- three web sources: szbaike 6527 (廖虹雷), the 深圳市档案馆 McDonald's page, and 澎湃 2019.

Nine claims in `data/evidence/claims/atlas_shenzhenxu_fabric.yaml`:
- `sourced`: 解放路's cut c. 1950, 上大街 as a lane into the late 1970s, the arcaded main streets around 1979,
  McDonald's on 1990-10-08, and the 1981 40 m figure for 人民北路;
- `lead`: the three photo readings, and the AI-generated deck images.

One conflict: `conflict.atlas.shenzhenxu.renmin_north_width_1981_1984`, open. `evidence:validate` passes (709
claims, 244 sources).

## 5a. Second round of comments (2026-12-04)

Relayed by the author. The comments are about the whole atlas, not only 深圳墟:

> 路网不够细是最大的问题，深南路在模型里都是没通的，只到了蔡屋围一块，可以考虑拿后来更详细的地图做底稿然后做减法，减去那些新的部分。
>
> 特别的建筑，可以说地标，像是深圳戏院这些，包括90年代平整后的麦当劳，最好都建模出来，一眼就能认得。其他的摆着二层小骑楼看着就都差不多。
>
> 希望呈现1979年已经存在的深圳的重要性，而不是重复1979深圳只是个渔村的神话，深圳墟由于铁路和口岸的位置而得以兴起，代替了南头成为宝安治所，30年代时还开了很多赌场，那么铁路与口岸的位置，既存的设施与格局，这都是未来深圳特区建立的条件。

**1. The street network is the biggest gap. 深南路 does not go through, stopping around 蔡屋围.**
- *深圳墟:* addressed by Part 1b (the traced network) and the 2026-12-04 解放路 correction, in
  [the fabric plan](../design/shenzhenxu-fabric-and-3d-plan.md).
- *深南路:* an AI audit, still to be checked, found a hole of about 1,028 m in the January 1984 view, from 蔡屋围's
  east edge across the 布吉河 to the railway.
  - Part of that break is backed by evidence. The Caiwuwei grade separation was unbuilt
    (`phase1.map.1984.caiwuwei_grade_separation_unbuilt`), and the December 1983 east reach starts at the railway
    bridge (`phase1.shennan.east_reach_1983`).
  - About 845 m of the hole is untraced KH-9 ground, not evidence.
  - The audit also flags:
    - the east reach drawn 33 m wide against the 50 m in the claims;
    - a works strip west of 上步 longer than the documented 2.1 km 1980 section;
    - an east road drawn in 1979 and 1980 that cites no claim;
    - no "深南路" label on either drawn piece.
- *The designer's method,* tracing a later detailed map and subtracting what is newer, fits the evidence rules if
  every kept feature has a period witness: the 1980 KH-9 frame, or the 1977 1:5,000 street map for topology. A
  modern map can serve as a geometry template, not as evidence. This is proposed for Part 2.

**2. Landmarks should be modelled so they are recognisable at a glance,** such as 深圳戏院 and the McDonald's of the
1990s.
- Generic two-storey arcaded rows all look alike.
- McDonald's opened in 1990 (`atlas.shenzhenxu.first_mcdonalds_1990`), outside the atlas dates (1979,
  September 1980, January 1984). It is in scope only if a 1990s date is added.
- **Open design question, raised by the author:** how to place special buildings in the 100 m grid.
  - One cell can hold several landmarks.
  - A playable 3D view may need manual, sub-cell placement.
  - Today Stage B places dated sites by a radius search with an 18 m exclusion around every KH-9 road. That
    already fails at the 解放路 west mouth, where 博雅 no longer fits after the correction.

**3. Show the importance Shenzhen already had in 1979, not the fishing-village myth.**
- The designer's argument: 深圳墟 rose because of the railway and the border crossing. It replaced 南头 as the seat
  of 宝安县, and had many casinos in the 1930s. The railway, the crossing, and the existing facilities and layout
  were preconditions of the SEZ.
- An AI source search returned leads, none of them evidence yet:
  - a late-1979 provincial report of 深圳镇 at "3万余人";
  - county statistics of 24,887 people in 1977;
  - 240 shops in 1917 and about 3,000 residents and 230 shops in 1929;
  - the county seat moving in December 1953;
  - 罗湖口岸 opening on 1 July 1950;
  - the 三趟快车 from 1962;
  - 东深供水 from 1965;
  - three casino complexes in 1930–36.
- Two corrections to the argument came out of the same search:
  - there was no seaport, so the precondition is the **border crossing**, not a harbour;
  - 深圳墟 was already the county's leading market before 1911, so the railway created its border-entrepôt role,
    not the town.
- `pillars.md` describes 1979 as "fields, fishing villages and a small market town". The material supports a
  stronger opening, but changing the pitch is the author's decision.

## 6. Still to obtain

- The original, non-AI black-and-white prints behind the deck's AI images, especially the "1984 view from the
  south".
- 《深圳市志》 (城建卷), the 人民北路 entry.
- 廖虹雷's book text on 解放路 and 上大街.
- 黄伟文's 2020 chapter in 《向深圳学习》.
- The publication record of the 1983 周顺斌 frame on CPANET, to confirm its date.
