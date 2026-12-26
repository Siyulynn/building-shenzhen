# 1984 Checkpoint & Modern Core-Basin Stress Test: Gap Analysis and Proposed Fixes

> 2026-12-26: the modern files and `stress:modern` named here are gone. [city-2025](systems/city-2025.md) replaces them.

**Date:** 2026-12-23  
**Status:** Design & engineering report (informs Phase 1.5 R15–R18 continuation and Phase 2+ architecture; makes no Phase 1 `sim-core` rule changes)  
**Scope:** Core Basin (Areas 1–5, 7: Shenzhenxu/Dongmen, Luohu, Caiwuwei, Shangbu/Huaqiangbei, Sungang, Bagualing, Huangbeiling; `10.3 × 9.1 km`, cells `330..432, 309..399`)  
**Related specs & logs:**
- [Phase 1.5 city-building spec](systems/city-building.md) (R15–R18 vector pilot, 25 m sub-cell reservations, live 3D view)
- [R12 core-basin & 1984 plan](r12-core-basin.md)
- [R14 Phase 1 exit assessment](r14-exit-assessment.md)
- [GTA Shenzhen & map granularity review](gtashenzhen-and-map-granularity-review.md)
- [Special buildings (landmarks) policy](special-buildings-policy.md)
- [Shenzhenxu fabric & 3D plan](shenzhenxu-fabric-and-3d-plan.md)

---

## Executive Summary

Building a playable **January 1984 checkpoint save** (`data/saves/shenzhen-1984-01-checkpoint.json`) and a **Modern Core-Basin Dual Stress Test** (real OpenStreetMap vector 3D vs. the same footprint rasterized into our current 100 m engine) exposed the exact boundary between what our Phase 1 100 m architecture handles well and where it breaks once Shenzhen urbanizes beyond 1984.

**Key findings:**
1. **The 1984 checkpoint is playable, historically structured, and passes all 20 calibration bands**, but still visibly differs from actual January 1984 Shenzhen in four ways: orthogonal 100 m streets erasing local corridor curves, Shenzhenxu/old-town grain blending abruptly into 100 m boxes, generic illustrative massing where iconic 1984 towers and earthworks stood, and unfinished road/park/landmark nuance (e.g., Lizhi Park's lake, Municipal Compound courtyards, and Guomao's active slipform rise).
2. **Rasterizing modern Core-Basin Shenzhen into our current 100 m engine exposes six structural engine limits** that 1984 alone did not force:
   - **70.8% of actual building floor area (`37.37M` of `52.75M m²`) is lost** when quantized to the 100 m grid, chiefly because 100 m exclusive road tiles overwrite **759 building hectares** and turn downtown Caiwuwei into road spaghetti around 1×1 grass islands.
   - **53.7% (`722.7 km`) of modern Core-Basin roads are non-orthogonal** (>10° off N/S/E/W), turning major avenues into zig-zag staircases.
   - **529 bridges (`86.9 km`), 164 tunnels (`47.2 km`), and `235.5 km` of metro/transit** cannot be expressed on a flat single-layer grid (**489** cells contain both rail/transit and an arterial road; **88** have bridges over buildings).
   - **1,249 buildings sit on >3 m corner-to-corner DEM slope drops (`649` >6 m, max `87.0 m`)**; our engine's **2.4× low-hill exaggeration** works for open 1979 farmland but breaks hillside urban fabric and viaducts along Yinhu, Bijia Hill, and Huangbeiling.
   - **656 towers exceed 100 m (64 >200 m, tallest 442 m KK100)**, exposing both `live-city.ts`'s ~10–12 storey illustrative massing ceiling and `campaign-three.ts`'s fixed orthographic camera framing.
3. **WebGL performance is not the bottleneck:** Half A of the Dual Stress Test renders all **8,312 modern buildings**, **7,689 road/rail/metro segments**, bridges, tunnels, parks, water, and Copernicus GLO-30 terrain in **10–11 draw calls (`370,867` triangles) at 55–72 FPS** using batched static buffers and a single `fwidth` procedural facade shader. The bottleneck is the **100 m single-layer grid data model**, not GPU headroom.
4. **The R15 vector-road + 25 m sub-cell foundation in `city-building.md` already points in the right direction**, but needs specific extensions (non-orthogonal/curved road ribbons, explicit `layer` grade separation, decoupled road rights-of-way, adaptive terrain terracing, podium-plus-tower massing, and optional camera orbit) to carry the game cleanly from 1984 through 2009.

---

## Part I · Quantitative Baseline: 1979 → 1984 Checkpoint → Modern Core Basin

All numbers below come directly from tracked repository saves and the Core-Basin OSM extraction audit (`build/modern-core/audit.json`, `apps/slice-ui/public/modern/core-basin-modern.json`, `apps/slice-ui/public/modern/shenzhen-modern-100m-stress.json`, and `data/saves/shenzhen-1984-01-checkpoint.json`).

| Metric | 1984-01 Checkpoint (`sz-save` v9) | Modern Core Basin Rasterized (`100 m` Engine) | Modern Core Basin Vector (OSM Real) | Delta / Stress Signal |
|---|---:|---:|---:|---|
| Extent covered | Core Basin + SEZ slice | Core Basin (`4,062` playable cells) | `10.3 × 9.1 km` (`93.73 km²`) | Same `@sz/spatial` world coordinates |
| New road cells / segments | `113` new cells (+start network) | `1,582` new road cells | `7,689` segments (`1,345.2 km`, `14.35 km/km²`) | **14×** 1984 road cells; **18.4×** 1980 atlas road density (`0.78 km/km²`) |
| Non-orthogonal roads (>10° off axis) | 0% (orthogonal cells only) | 0% (staircased onto 100 m grid) | **53.7%** (`722.7 km`) | Over half of real urban geometry cannot align to N/S/E/W |
| Grade-separated bridges / tunnels | 0 / 0 | 0 / 0 | **529 bridges (`86.9 km`) / 164 tunnels (`47.2 km`)** | Multi-level interchanges (e.g. Nigang) collapse flat |
| Rail & metro corridors | 1 surface railway strip | 1 surface railway strip | `88.4 km` rail + `235.5 km` metro/transit | **489** cells share rail/transit + arterial road |
| Zoned / formed urban cells | `354` zoned (`129/157` built design cells formed) | `946` zoned (`635` formed urban + `311` park) | `8,312` buildings (`7.63 km²` footprint) | **759 building hectares overwritten** by 100 m roads |
| Completed floor area | `1.03M m²` | `15.38M m²` | **`52.75M m²`** | **70.8% (`37.37M m²`) lost** in 100 m rasterization |
| Tall buildings / max height | Illustrative low/mid-rise (~4–12F) | Illustrative low/mid-rise (~4–12F) | `1,014` >50 m, `656` >100 m, `64` >200 m, **max `442 m`** | Current massing & ortho camera saturate below 60 m |
| Terrain slope drop (`>3m` / `>6m`) | Masked by flat cell pads | Masked by flat cell pads | **`1,249` >3 m / `649` >6 m** (max `87.0 m`) | Severe on hillsides under `2.4×` engine relief |
| Live 3D renderer cost (Half A) | — | `campaign-three.ts` | **10–11 draw calls, `370,867` tris, 55–72 FPS** | Batched vector + `fwidth` shader easily stays interactive |

---

## Part II · 1984-01 Checkpoint vs. Actual January 1984 Shenzhen

The January 1984 checkpoint (`npm run save:checkpoints`) reproduces the calibrated `historical_prologue` run (`13` zones, `113` new road cells, `8` structures, protected 24-cell Lizhi Park and 20-cell Municipal Compound, passing all 20 bands). Visually and structurally, however, five concrete gaps remain between the playable 1984 3D save and historical January 1984 Shenzhen:

### 1984-G1 · Old Market Town (Shenzhenxu / Dongmen) Grain & Transition
- **Observed gap:** In both the 2D planning map and `campaign-three.ts`, the transition from historic Shenzhenxu (东门/深圳墟) out into adjacent farmland, Luohu, and Caiwuwei reads as sharp 100 m grid blocks. Inside Shenzhenxu, generic low-rise placeholders miss the dense south-facing Lingnan row-house fabric (`排屋`) and 2–3 storey arcade streets (`骑楼`) along Jiefang Road / Dongmen, already flagged in [`shenzhenxu-fabric-and-3d-plan.md`](shenzhenxu-fabric-and-3d-plan.md).
- **Root cause:** `live-city.ts` derives illustrative plot clusters purely per 100 m cell with uniform setbacks, without a dedicated historic-core fabric template or gradual edge feathering against inherited village/town fringe cells.
- **Proposed fix:**
  1. Port a lightweight version of the atlas's **Shenzhenxu row-house + 骑楼 frontage generator** into `live-city.ts` for cells carrying the inherited `town_core` / Shenzhenxu land cover, oriented to the actual Jiefang/Renmin frontage edges.
  2. Add **edge-transition rules** for `town_fringe` and `village` cells adjacent to cleared zones (mixed low-rise sheds, perimeter walls, and narrower lanes rather than hard 100 m box cutoffs).

### 1984-G2 · Orthogonal 100 m Alignment of Key 1979–1984 Corridors
- **Observed gap:** Shennan Road, Jianshe Road, Renmin Road, Wenjin Road, and the temporary old-town west approach are quantized to 100 m right-angle corridors. Because each road consumes a full 100 m cell, R12 had to shift Renmin Road one cell east (`x = 388`) and move Shennan Road one row north of its design row (`y = 380`) just to prevent road tiles from erasing the Luohu commercial strip (`r12-core-basin.md`).
- **Root cause:** Roads are exclusive occupants of 100×100 m cells, forcing 100 m minimum spacing between parallel corridors and clipping adjacent commercial frontage.
- **Proposed fix:** Carry the **R15 vector road graph** (`city-building.md`) into the main campaign so Shennan, Jianshe, Renmin, Jiefang, and Wenjin sit on integer-metre centrelines with real physical widths (12–40 m) rather than consuming 100 m tiles. Keep the 1979 narrow Wenjin approach upgradable via a guided early task.

### 1984-G3 · Recognizable 1984 Landmarks, Protected Grounds & Active Construction
- **Observed gap:** The 1984 checkpoint marks Lizhi Park (`24` protected park cells) and the Municipal Compound (`20` protected civic cells), and builds Luohu commercial high-intensity zones + Shangbu electronics factories. In 3D (`campaign-three.ts`), however, Lizhi Park renders as green park cells without its signature lake/water body, the Municipal Compound lacks a recognizable institutional courtyard layout, and iconic January 1984 skyline anchors (e.g., Luohu Station & bridge, International Commercial Building, Shangbu Electronic Building, and Guomao under active construction) appear as generic zone blocks.
- **Root cause:** `live-city.ts` has no tracked-landmark placement layer (`special-buildings-policy.md` §2) and no distinct visual state for **active high-rise slipform/tower construction** vs. completed low-rise buildings or graded earthworks (`三通一平` / `五通一平`).
- **Proposed fix:**
  1. Introduce **Tier 1 / Tier 2 tracked special buildings** in `live-city.ts` (starting with pre-1979 anchors like Luohu Station & Shenzhen Theatre, plus event/project-unlocked 1980–1984 buildings per `special-buildings-policy.md` §3).
  2. Render **protected park and civic zones** with dedicated sub-cell layouts (water pond + paths for Lizhi Park; symmetrical low-rise institutional blocks + front square + perimeter trees for the Municipal Compound).
  3. Add **graded earthworks / active tower-crane construction stages** for partially serviced zones (`Shangbu works`, `Huangbeiling works`, `Luohu works / Guomao`, `Bagualing`) so January 1984 visually reads as a booming construction basin rather than static finished boxes.

### 1984-G4 · Footprint Completeness vs. 1983 Fiscal Ceiling
- **Observed gap:** The calibrated 1984 checkpoint forms **129 of 157** formable built design-map cells (`r12-core-basin.md`), leaving ~18% of planned built cells unformed and pushing `1983q4 spending ÷ revenue` to `1.19` against the `1.20` ceiling even with service cost lowered to ¥18k/cell. The power station arrives late (Bagualing / Shangbu reserve competition).
- **Root cause:** Tight coupling between servicing cost per 100 m cell and the 1983 spending ceiling; plus 100 m cell quantization forces whole-hectare servicing even when only a 30–50 m street frontage is being opened.
- **Proposed fix:** Under the R15/Model B **25 m sub-cell servicing model**, allow **frontage-first phased servicing** (servicing 4–8 sub-cells along an avenue first instead of committing a full 100×100 m hectare up front). This matches historical strip-first development along Shennan/Jianshe roads and eases the 1981–1983 cash-flow spike naturally without distorting macro fiscal rules.

### 1984-G5 · View Handoff & Context Between 2D Plan and 3D City
- **Observed gap:** Before this session's fix in `main.ts`, switching 2D → 3D after selecting a new cell kept the 3D camera on its old target. In addition, the fixed isometric orthographic camera in `campaign-three.ts` works well for low-rise 1979–1982 blocks, but obscures street-level sightlines along dense Luohu and Shenzhenxu corridors.
- **Proposed fix:** Keep the newly fixed `city.jump(focus)` synchronization and add a **camera tilt/yaw toggle** (matching Half A's `Campaign Ortho` ↔ `Free Perspective` switch) for 3D inspection and landmark viewing.

---

## Part III · Modern Core-Basin Dual Stress Test: Six Engine Limits Exposed

Inspecting the exact same Caiwuwei / KK100 coordinate (`Cell 379, 377`), Nigang Interchange (`371, 354`), and Yinhu / Bijia Hill (`359, 344`) across **Half A (Vector 3D)** and **Half B (100 m Engine Comparison Save)** exposed six clear breaking points:

### M1 · 100 m Exclusive Road Tiles Destroy Urban Land ("Road Spaghetti")
- **Measured evidence:** Across the `4,062` playable Core-Basin cells, **759 cells** contain both an arterial road (`motorway..tertiary`) and real buildings, and **151 cells** contain a 3-way collision (arterial + buildings + park/water). Rasterizing modern arterials onto the 100 m grid creates **`1,582` road cells** against only **`635` surviving built urban cells** — erasing **759 building hectares** and **70.8% (`37.37M` of `52.75M m²`)** of total building floor area.
- **Visual failure (Half B, Caiwuwei `379, 377`):** Modern downtown Caiwuwei collapses into wall-to-wall orthogonal asphalt strips with tiny 1×1 green grass islands trapped in between.
- **Proposed fix:** **Decouple road rights-of-way from 100 m zoning cells.** Store roads as vector node/edge centrelines with real physical widths (e.g., 12 m lane, 24 m street, 40–60 m avenue/expressway), deducting exact integer `m²` of road right-of-way from touched **25 m sub-cells** (`city-building.md` / `special-buildings-policy.md` §2) so buildings still occupy the remaining frontage of the same hectare.

### M2 · 53.7% Non-Orthogonal & Curved Road Geometry
- **Measured evidence:** Of **`1,345.2 km`** of modern Core-Basin roads (`14.35 km/km²`), **`722.7 km` (53.7%)** run >10° off cardinal axes — including Shennan Blvd's gentle curves, Hongling Rd, Binhe/Beihuan curves, Sungang/Nigang sweeps, and mountain-edge roads.
- **Visual failure (Half B):** Diagonal and curved corridors turn into right-angle zig-zag staircases, breaking frontage alignment and wasting adjacent corner tiles.
- **Proposed fix:** Extend the R15 `PilotGraph` (currently straight integer-metre segments with 30° minimum join angle and orthogonal-only station attachment) to support:
  - **Arbitrary-angle polylines & sampled quadratic/cubic Bezier arcs** (quantized to integer metres at proposal commit, keeping `sim-core` deterministic).
  - **Continuous polygon-offset road ribbons + miter/fillet junction geometry** (avoiding both 100 m staircases and `gtashenzhen.com`'s overlapping z-fighting strips).
  - **Tangent-aligned parcel/building orientation** (`atan2(dz, dx)` of the fronting road edge, removing R15's 90°-only station anchor restriction).

### M3 · Grade Separation, Interchanges & Subsurface Rail/Metro
- **Measured evidence:** The Core Basin contains **529 bridge segments (`86.9 km`)**, **164 tunnel segments (`47.2 km`)**, **`88.4 km` of surface/elevated rail**, and **`235.5 km` of metro/transit**. **`489` cells** have both rail/transit and an arterial road; **`88` cells** have elevated bridges directly over buildings. At Nigang Interchange (`371, 354`), multiple curved viaduct levels cross over an arterial corridor and rail lines inside a handful of 100 m squares.
- **Visual failure (Half B):** A single-layer 2D grid forces rail and roads onto separate 100 m strips and flattens every viaduct/tunnel into impossible at-grade crossings.
- **Proposed fix:**
  - Add an integer **`layer` (`-2..+3`)** and **vertical profile (`zOffsetM`)** to vector network edges and nodes (default `0` at grade; `+1..+3` for viaducts/flyovers with automatic pier spacing; `-1..-2` for tunnels/metro).
  - Restrict surface land-take deductions (`25 m` sub-cell reservation) for bridges to **pier footprints + abutment ramps**, and to **station boxes + portals** for underground tunnels/metro — allowing roads, parks, and buildings to coexist cleanly beneath viaducts and above metro lines.
  - Keep connectivity strictly explicit via shared node IDs (already enforced by R15): crossing edges on different `layer` values never intersect or conflict.

### M4 · Spare Terrain, Hillside Slopes & 2.4× Relief Exaggeration
- **Measured evidence:** Even on true 1× Copernicus GLO-30 DEM, **`1,249` modern Core-Basin buildings** span >3 m corner-to-corner elevation drop and **`649`** exceed 6 m (max `87.0 m` on steep hillside/overpass parcels). Under our current campaign relief (`campaign-relief.ts`, which stretches low hills by **2.4×** for visual readability), entire hillside neighbourhoods at Yinhu, Bijia Hill (`359, 344`), and Huangbeiling light up solid red (`>6 m` drop).
- **Visual & gameplay failure:** Exaggerating low hills 2.4× works when the hills are green 1979 backdrop around a flat valley, but produces absurd deep plinth skirts, floating road edges, and unusable slopes once post-1984 development climbs onto terraced foothills and passes.
- **Proposed fix:**
  1. **True `1.0×` terrain scale for urban/buildable elevations** (reserve gentle visual shading / contour lines / ambient occlusion to make 1979 valley hills readable without distorting vertical metres by 2.4×).
  2. **Terraced cut-and-fill grading (`三通一平` / hillside pads):** when a sub-cell or parcel is formed on sloping ground (>3% grade), stamp a local flat terrace pad with a retaining wall / cut slope into the terrain mesh and charge a **slope grading cost multiplier** in `sim-core` (connecting terrain physics directly to municipal engineering cost, as happened historically when Shenzhen flattened 罗湖山 and terraced foothills!).
  3. **Bridge/tunnel auto-prompt on steep road grades:** when a vector road exceeds max road grade (e.g., 8–10%), propose an elevated viaduct or cut/tunnel automatically.

### M5 · Vertical Scale, Skyscraper Typologies & Fixed Camera Framing
- **Measured evidence:** Modern Core Basin holds **`1,014` buildings >50 m**, **`656` >100 m**, **`64` >200 m**, peaking at **`442 m` (KK100)** and **`384 m` (Diwang)**.
- **Visual failure (Half B):** `live-city.ts` caps high-intensity commercial plots at illustrative ~10–12 storey blocks, and `campaign-three.ts`'s fixed isometric orthographic camera (`[1060, 1560, 2140]`) flattens verticality and lets 300–442 m towers heavily occlude streets behind them with no way to rotate around them.
- **Proposed fix:**
  1. **FAR- and era-driven vertical massing:** upgrade procedural building archetypes from 1979–1984 low/mid-rise kits to include **post-1984 tower-on-podium**, **curtain-wall office towers**, **high-rise residential slabs (`住宅小区`)**, **urban-village handshake clusters (`握手楼`)**, and **industrial parks**, scaling storey height cleanly from actual cohort `m²` / plot footprint (`FAR`).
  2. **Adopt Half A's `fwidth` procedural facade shader** (screen-space derivative mullion fading, zero per-building textures, podium base bands, per-building seed variation) across all procedural eras so 1980s tiled concrete, 1990s glass-and-granite, and 2000s curtain-wall towers stay crisp at close zoom and alias-free at overview zoom.
  3. **Upgrade `campaign-three.ts` camera controls:** keep fixed orthographic isometric as the default planning view, and add **yaw rotation (45°/90° snap or free right-drag orbit) + optional perspective tilt** so players can inspect dense high-rise canyons and landmarks without occlusion.

### M6 · Rendering Architecture: Proof That Full Modern Scale Is Cheap When Batched
- **Measured evidence (Half A in Chromium):** All **8,312 buildings** + **7,689 road/rail/metro segments** + **529 bridges with piers** + **164 tunnels** + **309 water polygons** + **896 parks** + **Copernicus DEM** rendered in **10–11 draw calls (`370,867` triangles) at 55–72 FPS** — compared against `gtashenzhen.com`'s ~1,834 draw calls / 11.5M triangles / 1.84 GB heap (`gtashenzhen-and-map-granularity-review.md`).
- **Architectural takeaway:** We do **not** need heavy offline Blender/GLB baking for general city fabric, nor per-building Three.js meshes. Instead, **400–800 m spatial chunks** of merged `BufferGeometry` + **one shared procedural facade `ShaderMaterial`** + **Web Worker chunk rebuilds** on turn commit will comfortably render the entire 1979–2009 city at 60 FPS with minimal memory, reserving bespoke GLB/procedural hero models strictly for curated **Tier 1 Landmarks** (`special-buildings-policy.md`).

---

## Part IV · Prioritized Fix Roadmap (Phased to Protect Phase 1)

Every fix below preserves `AGENTS.md` hard rules (headless deterministic `sim-core`, zero renderer imports in `sim-core`, integer-metre vector authority / integer `m²` conservation, bilingual `{zh, en}` UI, and strict evidence provenance).

| Priority | Phase / Milestone | Fix | Addresses | Scope & Risk |
|---|---|---|---|---|
| **P0** | **Phase 1.5 (R15–R18)** | Promote the R15 vector road graph + 25 m sub-cell reservations from the controlled pilot into the campaign; decouple road rights-of-way from 100 m cells | **1984-G2, 1984-G4, M1** | Medium–High; requires updating `city-building.md` spec + v10 save schema for campaign vector overlay while keeping 100 m macro accounting intact |
| **P1** | **Phase 1.5 (R17–R18)** | Extend vector roads to diagonal polylines & smooth curves + road-tangent building alignment; replace overlapping road strips with ribbon + junction fillet geometry | **1984-G2, M2** | Medium; pure geometry + deterministic integer-metre proposal quantization in `sim-core` |
| **P1** | **Phase 1.5 (R17 polish)** | Port Shenzhenxu Lingnan row-house/骑楼 fabric, Lizhi Park water/paths, Municipal Compound courtyard, active earthworks/crane states, and Tier 1/2 1984 landmarks into `live-city.ts` | **1984-G1, 1984-G3** | Low–Medium; renderer & content data only, zero `sim-core` balance risk |
| **P2** | **Phase 2 (1985–1995)** | Migrate `campaign-three.ts` to chunked merged `BufferGeometry` + `fwidth` procedural facade shader + FAR/era podium-tower archetypes + camera yaw/perspective toggle | **1984-G5, M5, M6** | Medium; proven by Half A (`10` draw calls, `55–72 FPS`) |
| **P2** | **Phase 2 (1985–1995)** | Move campaign terrain toward `1.0×` true relief for urbanized slopes + terraced cut-and-fill pads + slope grading cost multiplier in `sim-core` | **M4** | Medium; fixes Yinhu/Bijia/Huangbeiling hillside urbanism and connects terrain physics to construction economics |
| **P3** | **Phase 2–3 (1995–2009)** | Add explicit `layer` (`-2..+3`) elevation profiles to vector road/rail/metro edges (viaduct piers, bridge/tunnel portals, non-intersecting stacked crossings, subsurface metro layer) | **M3** | High; cleanly extends R15 node-ID graph without needing 3D polygon booleans in `sim-core` |

---

## Part V · Reproducibility & Verification Commands

All measurements and visual comparisons in this report can be reproduced directly from the repository:

```powershell
# 1. Regenerate the 1984-01 playable checkpoint save
npm run save:checkpoints

# 2. Re-extract modern Core-Basin OSM vector data + 100 m comparison save + audit.json
npm run stress:modern

# 3. Verify typecheck, all unit/golden/language/stress tests, and evidence store
npm run check

# 4. Launch the interactive UI (Main Menu -> 1984-01 checkpoint OR Modern Core Basin Dual Stress Test)
npm run slice:ui
```

- **1984 checkpoint save:** `data/saves/shenzhen-1984-01-checkpoint.json`
- **Modern vector dataset:** `apps/slice-ui/public/modern/core-basin-modern.json`
- **Modern 100 m comparison save:** `apps/slice-ui/public/modern/shenzhen-modern-100m-stress.json`
- **Automated stress audit:** `build/modern-core/audit.json` (git-ignored local build output)
- **Verification tests:** `apps/slice-ui/test/modern-stress.test.ts`, `apps/slice-ui/test/saves.test.ts`
