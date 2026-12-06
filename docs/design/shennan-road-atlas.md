# 深南路 in the atlas: closing the false gap (spec)

**Status:** spec for atlas work, 2026-12-05. Atlas only: no `sim-core` state, save version or golden-run change.
**Why:** the designer's 2026-12-04 comment 「深南路在模型里都是没通的，只到了蔡屋围一块」 (see
[the material note](../research/shenzhenxu-designer-material-2026-11-30.md) §5a).
**Audit:** an AI audit (a lead, re-checked by the author before use) is at `build/research/shennan-atlas-audit.md`,
which is git-ignored. Its findings that this spec relies on are restated here.

## 1. What is wrong

In January 1984 the atlas draws 深南路 as two wide pieces with a 1,028 m hole between them, from x 37,494 (inside
蔡屋围) to x 38,520 (south-west of the old town).
- **The break at the railway is right.** Three records agree:
  - the May 1984 traffic map labels the crossings of the railway and the drainage channel 立体交叉（未建成）
    (`phase1.map.1984.caiwuwei_grade_separation_unbuilt`, used as a negative check: the edition postdates the
    cutoff);
  - the 2.52 km east reach ran 「广深铁路桥至沿河路」 and was finished in December 1983, with the crossing of the
    railway left to a later project (`phase1.shennan.east_reach_1983`);
  - a 1985 caption still describes the connection at the railway as interrupted
    (`atlas.photo.guomao_renmin.caption_1985`).
- **The rest of the hole is untraced data, not evidence.**
  - About 845 m west of the railway were never drawn, because the KH-9 cleared corridor ends inside 蔡屋围. Only
    the 10 m `town-west-approach` crosses that stretch, and it bends into the old town's west gate.
  - The east avenue starts about 181 m east of the railway, but its claim starts it at the railway bridge.
- **Neither piece is named 深南路.** The west piece is 东西向宽开挖带西段 and the east piece is 墟南及墟东亮色通道.
- **The city view disagrees with the core view.** At city scale, `market-south-road` is drawn only when Stage B adds
  a road profile, so the east piece vanishes in September 1980 and in January 1984 with `?stageb=0`.

## 2. Rules

1. **January 1984: the 蔡屋围–railway reach.** Add one alignment, `shennan-caiwuwei-rail`
   (深南路 · 蔡屋围至铁路段 / Shennan Road · Caiwuwei to the railway), drawn only in January 1984.
   - It runs from the east end of `shangbu-east-west-corridor` to the west edge of the railway reserve.
   - **Revised 2026-12-05, after the author's review in a browser.** The first version kept every water body open,
     on the reading that the 1984 map's "railway and drainage crossings" were all unbuilt. That overread the claim:
     its own note limits it to "a negative check against drawing a finished interchange". The map detail
     (`detail_3.jpg`) shows three things.
     - The label 立体交叉（未建成） sits at the railway crossing.
     - The road is drawn as a broken band west of the railway, which most likely means unfinished.
     - The road is drawn continuous over the drainage channels.
   - **So the whole reach is unfinished `works`.** It is a graded corridor with no carriageway, and it stops at both
     rail beds: the interpreted `rail-west-corridor` and the main line.
   - **Provisional crossings over water** (`spans` in the road profile). Over the lower 布吉河 and the retained
     `rail-central-pond`, a low deck joins the bank vertices.
     - Its form (bridge, culvert or causeway) is unknown, so it carries no clearance claim.
     - Its name in the data is 临时跨越（形式未明）/ "Provisional crossing (form unknown)".
   - The 1981 蔡屋围 photograph (`phase1.shennan.photo.caiwuwei.1981`) shows the road in use at 蔡屋围 itself, which is
     the west piece. It does not date this reach.
   - **Frame shift.** Use the measured KH-9 offset from the OSM frame, about (−14, +8) m in atlas metres after the
     −50 m OSM correction, measured at the old-town crossroads and the railway.
   - **Geometry.** There is no period centreline. Use the modern OSM centreline of 深南中路/深南东路 as a template,
     in the designer's subtractive sense: a later map traced, with everything newer removed.
     - Join it smoothly to the KH-9 pick's east end, and shift it into the KH-9 frame by the local offset measured
       at the railway and the old-town crossroads: (−14, +8) m, about 16 m (see "Frame shift" below).
     - The record carries `basis: interpreted`. Its note says that the template is modern and that the period
       evidence supports the existence of the reach and of the unbuilt crossings, not its line.
     - Claims: `phase1.shennan.photo.caiwuwei.1981`, `phase1.map.1984.caiwuwei_grade_separation_unbuilt`,
       `phase1.shennan.east_reach_1983`.
2. **January 1984: the east reach starts at the railway.** A short January-only alignment,
   `shennan-east-rail-approach` (深南东路 · 铁路边引道), runs on the same template from the east edge of the railway
   reserve to the first vertex of `market-south-road` at x 38,520, sharing that vertex.
   - It is a separate alignment, not an extension of `market-south-road`. Frontage lots are laid out by chainage from
     a road's first vertex. Extending the road shifted every lot along it and broke the Stage B housing frontage at
     湖贝 (four estate slabs fell to two).
   - Both January records cite `phase1.shennan.east_reach_1983` themselves, instead of inheriting it through the west
     piece.
3. **The railway gap stays.**
   - Between the two edges of the railway reserve there is no road surface and no bridge in January 1984.
   - The modelled main-line bed stands in for the reserve.
   - The gap at the main line is no wider than the bed plus 10 m on each side. The same limit applies at the
     `rail-west-corridor` gap. Water is crossed by the provisional decks in rule 1, not left open.
4. **Names.** In September 1980 and January 1984, the UI names the pieces as reaches of 深南路, bilingual, each with
   its claims:
   - the west piece: 深南路（上步—蔡屋围段）/ Shennan Road (Shangbu–Caiwuwei), in 1980 and 1984;
   - the new reach: as in rule 1;
   - the east piece in January 1984: 深南东路（铁路—沿河路段，1983 年 12 月完工）/ Shennan East Road (railway to
     Yanhe Road, completed December 1983).
   The observation names (东西向宽开挖带西段, 墟南及墟东亮色通道) stay in the evidence drawer as what KH-9 shows. The
   east piece in 1979 and September 1980 is not named 深南路: no claim dates it before December 1983.
5. **City scale.** LOD0 draws `market-south-road` at every date on which the core view draws it, whether or not
   Stage B is on.
6. **Unchanged, documented instead.**
   - *Width:* 33 m with a 23 m carriageway in January 1984. The 50 m in the claims is the 1982 design and the 1983
     road reserve, not a measured January carriageway; the notes say so.
   - *The west piece and the western strips:* every existing per-date profile stays.
     - The core west piece keeps its September 1980 corridor and its January 1984 arterial profile.
     - The 5.6 km municipal strip west of the core stays `works`.
     - Together they run beyond the documented 2.1 km 1980 section, by about 1 km in the core plus the municipal
       strip. That over-extent is flagged for the next base-map review, not changed here.
   - *1979:* the KH-9 east corridor, carried back as undated context, keeps its current treatment; this is flagged
     for the next base-map review.
6a. **New roads do not rotate old fabric.** Roads that exist only in a later date's data (`epochAdded`) cut
   through existing settlements but do not set their row grain, which comes from base-map roads only.
   - Found in the second Gemini review (2026-12-05). The January reaches had turned all of `rail-market-edge`
     from −7° to +15°, and its January plan fell from 512 buildings to 391. With the rule it is 472; the loss is now
     only in the road's own corridor.
   - The railway approach shows its own short name, so January no longer shows two identical 深南东路 labels.
7. **Content is data.** All of this lives in the atlas data files (`basin-gen.json`, `municipal-epochs.json`,
   `shennan-review.json` or `stage-b-input.json`, whichever already owns the January alignments). No code branches
   on a date.

## 3. Tests

- **Continuity.** In January 1984 the 深南路 pieces form one chain from the west edge of the core window to
  `m84.road.shennan-huangbeiling`.
  - It is tested along the interpreted centreline.
  - Its only gaps are the two rail beds (rules 1 and 3), each within its limit.
  - The 布吉河 and the pond are each crossed by exactly one provisional deck, whose ends meet the adjacent works
    pieces.
- **Not before its time.** In September 1980 the chain still ends inside 蔡屋围, and there is no
  `shennan-caiwuwei-rail`.
- **Names.** Every piece named 深南路 cites at least one claim, and the east piece is not named 深南路 before
  January 1984.
- **City scale.** LOD0 draws `market-south-road` in September 1980 and in January 1984, with and without Stage B.
- **Existing gates still hold.** These include the Shenzhenxu coverage gate (64.5%), the Stage B site checks and
  the draw-call budget.
