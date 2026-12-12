# Road display by class in the atlas (spec)

**Status:** spec for atlas work, 2026-12-06. It changes the render only: no road geometry, layout, `sim-core` or
golden-run change.
**Why:** the author's review in a browser (2026-12-05) found the old-town roads chaotic. After the spring-1984 map
traces were clipped out of 深圳墟, 解放路 and 人民北路 no longer stand out from the lanes. See
[the execution plan](shenzhenxu-parts1-3-execution-plan.md), "First item after the merge".

## 1. What is wrong

- **The class colours are nearly equal.** `main` is #b49d7f, `street` #b9a68c and `lane` #b3a587
  (`src/procgen/mesh.ts`, `RIBBON`).
- **Class follows the source, not the role.** The KH-9 picks for 解放路 (`town-cross-east-west`) and 人民北路
  (`town-cross-north-south`) are classed `street` at 7 m, the same class as the three row-orientation picks
  (`town-north-frontage`, `town-south-frontage`, `town-west-link`).
- **The traced 1948 streets and lanes, and the generated row lanes, are drawn in one paving colour,** whatever their
  class.

## 2. Rules

1. **Display tiers.** Every road surface in the core resolves to one tier: `arterial`, `main`, `street`, `lane` or
   `works`. Rail and water keep their styles.
   - **Contrast ramp:** the more important the road, the darker and more saturated its surface. That gives
     `arterial` < `main` < `street` < `lane` in luminance, with `lane` closest to the ground colour.
   - **Width stays geometric.** Tiers set colour, edge treatment and draw order, never geometry.
   - The tier is a map style, not a claim about paving.
2. **The tier comes from the road's role, set in data, not from its source.**
   - A road profile may carry an optional `display` tier. If it has none, the tier defaults from `class`.
   - **`main`:** 解放路 and 人民北路, the arcaded main streets (`atlas.shenzhenxu.main_streets_1979_arcaded`), and the
     KH-9 roads already classed `main` (for example `town-west-approach`).
   - **`street`:**
     - the traced 1948 streets of class `street` (named, about 4 m);
     - `town-south-frontage` and `town-west-link`, which follow a road band visible in the KH-9 image;
     - the KH-9 `minor` roads.
   - **`lane`:**
     - the traced 1948 lanes and alleys;
     - the generated row lanes, including back lanes, cross lanes and comb teeth;
     - `town-north-frontage`, a row-orientation pick that is not observed as a road.
   - **`arterial` and `works`:** as now.
3. **Main streets read at every zoom.** A `main` surface gets a slightly darker edge line on each side, cheap
   geometry or a shader term, so 解放路 and 人民北路 hold their line through the dense fabric in the aerial views.
   Lanes get no edge line.
4. **Draw order.** Where surfaces meet, the higher tier draws on top. There is no z-fighting at junctions.
5. **City scale (LOD0)** uses the same tier colours for the roads it draws.
6. **The map key** lists the tiers with their colours, bilingual: 干道 / arterial, 主街 / main street, 街 / street,
   巷 / lane, 施工 / works.
7. **Content is data.** The palette lives in one table, and the role assignments live in `basin-gen.json` (and in
   the traced-street register's classes). No code branches on a road id or a date.

## 3. Tests

- Every core road and every traced or generated lane resolves to exactly one tier.
- `town-cross-east-west` and `town-cross-north-south` resolve to `main`, and `town-north-frontage` to `lane`.
- The palette's luminance strictly increases from `arterial` through `main` and `street` to `lane`.
- **Render only:** the basin plan's building and lane hashes, the 深圳墟 coverage (64.5% gate) and the Stage B site
  checks are unchanged.
- The draw-call budget still holds: at most 120 at LOD1 and 150 at LOD2.
