# GTA Shenzhen Review, Map Granularity & 3D Interactive Tools Feasibility

**Date:** 2026-11-27  
**Status:** Design & technical review (informs post–Phase 1 integration; makes no Phase 1 code changes)  
**Related specs:** `PLAN.md` (§0, §3.1, §6.5), `docs/design/3d-modelling-protocol.md`, `docs/design/systems/buildings-and-construction.md`, `docs/design/systems/phase1-slice.md`, `docs/research/evidence-protocol.md`  
**Follow-up plan:** [`shenzhenxu-fabric-and-3d-plan.md`](shenzhenxu-fabric-and-3d-plan.md)

### Review notes (2026-11-27)

This report was written by an agent. Its measurements are a lead (protocol tier E) until someone reruns them. Read it with these corrections:

1. **Both artefacts were reviewed.** The designer looked at the 3D atlas and at the flat 100 m design-map plates (`docs/spikes/scene-review/zoning/`). The plates show the 100 m grain directly, and the 1984 zones in `core-basin-proposals.json` are authored as 100 m boxes. Finer zone edges therefore need new design inputs, not only a renderer change.
2. **The Shenzhenxu comments are not covered here.** The designer also said that Shenzhenxu is not dense enough, that old pitched-roof houses mostly face south, that Shenzhen fabric is row houses (排屋) with a few small courtyards rather than 四合院, and that main streets carry 2–3 storey 骑楼. The code causes are in `apps/snapshot-3d/src/procgen/fabric.ts`: `lingnanBlock` rings each 64 m plot with outward-facing terraces around an open yard, and it sets `arcade: true` on every frontage bay. The plan doc covers this.
3. **Model B is not in the spec.** The 25 m `SubCellRuns` layer below is a proposal. `buildings-and-construction.md` §2.1 defines parcels as polygons over a vector road network. The spec has to choose before any `sim-core` work (AGENTS.md hard rule 6).
4. **Road-density targets come from modern data.** The 5–10 km/km² figure describes 2026 OSM. Historical lane topology comes from the 1977 1:5,000 street sheet and the September 1980 KH-9 mosaic. Generated lanes are tagged `inferred`.
5. **The atlas is already in main.** Commits `c9b53d7`, `5253877` and `82be2da` brought in the app, its map generator in `pipeline/` and its evidence. "Stage A" below is atlas work on main, and it still builds no 3D into the Phase 1 game.

---

## Executive Summary

An external urban designer reviewed our 3D Shenzhen model (`apps/snapshot-3d/`) and noted that while it looks promising, **100 × 100 m lacks granularity and the road map is too simplistic**, pointing to the vibe-coded `https://gtashenzhen.com/` project as a point of comparison. This report:

1. **Reviews `gtashenzhen.com` and `github.com/linranff/GTA_SZ`** — uncovering that these are actually **two distinct vibe-coded Shenzhen projects** with very different architectures (Three.js runtime JSON extrusion vs. Babylon.js offline Shapely/Blender GLBs).
2. **Audits our own codebase** (`apps/snapshot-3d/`, `packages/sim-core/`, `apps/slice-ui/`) to pinpoint where `100 × 100 m` is actually structural versus where visual coarseness comes from road and parcel topology.
3. **Evaluates whether a more granular map is desirable** for a 1979–2009 historical city-builder constrained by historical evidence (`evidence-protocol.md`).
4. **Assesses the feasibility and implementability of using gameplay tools directly on the zoomed-in 3D map** alongside a high-level 2D planning view—specifically addressing why a 100 × 100 m brush feels enormous in 3D and how to solve it without breaking headless determinism or blowing up municipal-scale performance.

### Headline Conclusions

- **Our 3D renderer is already 30×–100× leaner in draw calls** than either GTA Shenzhen project (7–53 draw calls with Web Worker tile streaming vs. ~1,834 draw calls / ~11.5 M triangles / ~1.84 GB JS heap on `gtashenzhen.com`, and ~504–1,150 draw calls / 121 MiB load on `linranff/GTA_SZ`).
- **The urban designer's critique is valid, but the cause is road & parcel topology, not "100 m buildings."** `apps/snapshot-3d/` is already a 20 m-lattice vector model over a 100 m DEM. It reads as coarse because the core has only **0.78 km/km² of flat overlapping road strips** with zero junction polygons, zero kerbs/footways/markings, inconsistent LOD widths (130 m → 33 m → 9 m), **48–100 m procedural parcel pitches**, and a **100 m land-cover texel sheet**.
- **Do not shrink the whole-municipality dense simulation grid below 100 m.** Shrinking `931 × 686` globally to 25 m explodes 16× to 10.2 M cells and fabricates historical precision beyond our ~24.7 m RMS KH-9 imagery control.
- **Do upgrade the road network to a vector node/edge graph and add sub-grid parcel/block granularity.** This directly fulfills `PLAN.md` §3.1 (*"Beneath the grid: streets, parcels and buildings"*) and `buildings-and-construction.md` §2.
- **Interactive tools on the zoomed-in 3D map are very feasible—with one architectural prerequisite:** keep 100 m cells for macro municipal accounting and 2D district painting, while introducing a **vector `RoadNetwork` + road-bounded block / sparse 25 m sub-cell zoning layer** so zoomed-in 3D strokes snap cleanly to real streets and human-scale plots instead of stamping 1-hectare squares.

---

## Part I. Technical Review of Both "GTA Shenzhen" Projects

Verification of the live site (`https://gtashenzhen.com/`) and the GitHub repository (`https://github.com/linranff/GTA_SZ`) showed that they are **two independent projects**, not the deployed build and source repo of the same app:

- **`gtashenzhen.com`** (*v0.5.0 · "真实 OSM 路网与楼块 · 路线 D 第 5 轮"*): built in ~3 days in Nov 2026 by Kin (`@KinGao476942`) using Claude Fable 5.2 + Tripo via Grok Bot / Claude Code. Its original source is unpublished (a third-party reverse-engineered reconstruction exists at `github.com/bear20252026/gtashenzhen`).
- **`github.com/linranff/GTA_SZ`** (*"深城纪"*): built through Sep 2026 (39 commits) in Babylon.js with offline Python (`libosmium`, `shapely`) + Blender asset baking and Cloudflare R2 delivery.

Reviewing both gives us two complementary reference architectures—one runtime-extruded (Three.js) and one offline-baked (Babylon.js).

### 1.1 `gtashenzhen.com` (v0.5.0 / Route D Round 5) — Live Teardown

Inspected via the production bundle (`/assets/index-BQNgYKyh.js`, 971 KB raw / 225 KB Brotli), `/city.json` (30.1 MB raw / 10.5 MB Brotli), all referenced GLB/PNG assets, and headless Chromium WebGL2 counters (`window.__futian`).

| Spec | Measured Value |
|---|---|
| Engine & pipeline | Three.js **r187** (WebGL2), single Vite bundle, no Web Workers, no post-processing |
| Extent & projection | 62.20 × 35.62 km (**2,215.8 km²**), local equirectangular at 1:1 real metres around Futian (`22.5431°N, 114.0579°E`) |
| Data payload | One monolithic `/city.json` (**30.1 MB** raw / 10.5 MB Brotli); **37.3 MB** initial transfer; 55.6 MB GLB/PNG + 20.8 MB fallback astronaut |
| Feature counts | **83,182 buildings**, **62,088 roads** (15,698 km, 21 classes), 15,093 areas, 1,851 waterways, 2,072 rails (2D map only), 12 m RLE sea raster |
| Height fidelity | **77.3% synthetic defaults** (64,254), 20.3% OSM `levels` (16,874), only **2.5% explicit `height`** (2,054). All 29,287 urban-village buildings are fabricated 18–30 m |
| Terrain | **Flat `y = 0` everywhere** except **five analytic Gaussian bumps** for Lianhuashan (peak 106 m, 760 m radius). No DEM |
| Chunking & LOD | Buildings merged per **400 m cell** (8,835 far meshes); within 2.1–3.4 km swapped for streamed parametric detail chunks (podiums, setbacks, crowns, roof clutter). Ground uses 1,024 m canvas tiles (1 m/px, max 70) painted on main thread (70–124 ms hitches) |
| Road geometry | **4 unculled global merged meshes** (`ped`, `minor`, `major`, `bridge`), 2-vertex ribbons resampled ≤15 m, miter clamped 2.5×, `depthWrite=false` + `polygonOffset`. **No junction geometry, no curbs, no auto-sidewalks, no tunnels.** 80,458 crosswalks in 1 global mesh |
| Road shader | All markings drawn procedurally in fragment shader: curb lines, double yellow center, 9 m dashed lanes, wheel tracks, 32 m night lamp pools, wet neon streaks |
| Facade shader | One custom `ShaderMaterial` with 6 facade families and screen-space `fwidth` detail fade (no facade texture atlas). Urban-village shader draws window cages, laundry, AC boxes, pipes, roller shutters, shop signs |
| Bridges & traffic | 4,433 bridge-flagged ways (961 km) lifted as visual ramps (6.5 m × layer, pillars every 28 m)—**no collision; player car stays at `y = 0`**. 784k logical car spots → 9,434 kinematic routes → up to ~6,040 instanced cars (48 hi + 260 LOD1 GLBs) |
| Measured runtime cost | **~1,233 main-pass + ~601 shadow = ~1,834 draw calls/frame**; **~11.5 M triangles/frame** (47% unculled global roads + crosswalks); **610 MB geometry + ~0.5 GB textures → ~1.84 GB JS heap**; **~26 s cold load** with two ~8 s main-thread freezes |
| Landmarks | 6 AI-generated (Tripo) GLBs (~400k+ tris each, inconsistent meshes, backface holes, dark at night) + 5 procedural hero towers + Ping An (599 m) + 35–50 curated searchable POIs |

### 1.2 `github.com/linranff/GTA_SZ` ("深城纪") — Source & Pipeline Audit

Cloned and audited across all 39 commits (`scripts/`, `src/`, `docs/`).

| Spec | Measured Value |
|---|---|
| Engine & scale | **Babylon.js**, **0.60× compressed scale** (22.6 × 8.68 real km → 13.58 × 5.21 game km), local equirectangular |
| Offline pipeline | Geofabrik `guangdong-latest.osm.pbf` (172 MB) → `libosmium` → Python/Shapely (`prepare_driving_city.py`, `prepare_city_streets.py`) → Blender (`build_city_facades.py`, `build_city_detail_assets.py`) → `meshopt` quantization + Brotli on R2 |
| Feature counts | **16,076 buildings** (59.7% random typology heights, 33.9% `levels`, 3.2% `height`), **12,202 roads** (7 classes), 40,927 canopy trees, 76,864 rooftop props, 21,110 e-bikes, 395 signal junctions (1,128 arms), 20,189 lamp positions |
| Road geometry | **Shapely boolean union** of road buffers (`asphalt`, z = 0.10), continuous sidewalks (`walk_buffer − asphalt`, z = 0.06), unioned/clipped lane stripes (`roadline`, z = 0.122); building footprints clipped `road_buffer + 2.0` back. **All grades flattened** (no overpasses/tunnels except separate coastal bridges) |
| Terrain | Flat city datum + **Copernicus GLO-30 (30 m)** DSM for Lianhua Hill & northern mountain ring |
| Delivery & streaming | Monolithic `buildings.glb` (47.5 MB, 3.31 M tris, 882 meshes) + `roads.glb` (16.0 MB, 2.02 M tris, 765 meshes) + **150 streamed `facade-tiles/*.glb`** (30.6 MiB total; 640-unit ≈ 1.07 km tiles; prefetch 1,050 / show 700 / dispose 1,500). First load on Cloudflare R2: **121 MiB, 182 requests, 31 s, ~53 fps** |
| Facade shader | `TEXCOORD_1 = (family, seed)` across 8 architectural families × 12 themes; screen-space derivative reveals (no normal maps), suite-level night lighting, far-field reflectance fallback |
| Measured runtime cost | **504–1,150 draw calls**, ~2,100 meshes, **54–55 fps** on desktop after locking `maxSimultaneousLights` (cut shader compiles from 650 → 198 and >80 ms frames from 31 → 3) |
| Verification culture | Unusually disciplined for a vibe-coded repo: SHA-256 asset manifests, Playwright frame-time benchmarks, explicit evidence-gated fix loop (though manifests drifted over time and end-to-end asset rebuild was never verified) |

### 1.3 Side-by-Side Comparison with Our Project

| Dimension | `gtashenzhen.com` (v0.5.0) | `linranff/GTA_SZ` (深城纪) | Our Project (`snapshot-3d` + `sim-core`) |
|---|---|---|---|
| **Spatial authority** | 2026 OSM vectors (1:1 m) | 2026 OSM vectors (0.60×) | Sim: 100 m grid (`931×686`); 3D: KH-9 vectors + 20 m lattice (unconnected) |
| **Road density (core)** | ~7.1 km/km² (62k ways) | ~5+ km/km² (12.2k ways) | **0.78 km/km²** (15 traced alignments in 22.4 km²) |
| **Road cross-section** | Shader markings; no curbs/auto-sidewalks | Boolean-unioned asphalt + real sidewalks + clipped markings | Flat 2-vert strips; no markings/footways; 22 m embankment skirts |
| **Junctions** | Overlapping ribbons + crosswalk quads | Boolean-unioned ribbons + 395 signal props | Overlapping strips; zero junction surfaces or kerb cuts in core |
| **Terrain** | Synthetic Gaussian hill only | Copernicus 30 m hills + flat city datum | Real Copernicus 100 m DEM + 30 m core patch (smoothed ±60 m) |
| **Draw calls / frame** | ~1,834 (1,233 main + 601 shadow) | ~504–1,150 | **7 (LOD0), 14–53 (core/LOD1 with shadows)** |
| **Memory & load** | ~1.84 GB heap, ~26 s (two 8 s freezes) | 121 MiB transfer, 31 s | Lightweight SoA + Web Worker tile streaming |
| **Historical rigor** | None (2026 OSM, 77% guessed heights) | None (2026 OSM, 60% guessed heights) | Strict `evidence-protocol.md` + dated observations + status tags |

### 1.4 Technique Transfer: What to Adopt vs. Reject

**Adopt (high value, low risk):**
1. **Per-building seeded `fwidth` procedural facade shaders** (`gtashenzhen.com` & `GTA_SZ`): huge close-up richness for 1980s–2000s era kits (especially urban villages, walk-ups, shopfronts, hanging laundry, AC cages) with zero facade-texture bloat and automatic anti-aliased distance fade.
2. **Fragment-shader road markings & surface weathering** (`gtashenzhen.com`): zero extra geometry for lane lines, edge lines, wheel tracks, macadam/unpaved variation, and night lamp pools.
3. **Street-buffer clearance + continuous sidewalk/verge generation** (`GTA_SZ`): clipping generated parcels back from road widths guarantees buildings never collide with roads and creates legible street sections.
4. **Far massing vs. near detail chunk swap** (`gtashenzhen.com` 400 m / `GTA_SZ` 640-unit): keep cheap merged/instanced massing at distance and stream fine detail (balconies, shopfronts, roof clutter, props) only near the camera.
5. **Decoupled logical vs. rendered scale**: track citywide vehicle/bicycle/pedestrian/tree density logically, render only local instanced subsets around the camera.
6. **Shader-compile & p99 frame-time budgets** (`GTA_SZ`): keep uniform/light counts fixed so runtime shader recompiles never stall camera pans.

**Reject (traps):**
- **Monolithic city JSON/GLBs and unculled global road meshes** (half of `gtashenzhen.com`'s 11.5 M triangles come from unculled roads). Always keep our worker-streamed spatial tile architecture.
- **Analytic/flattened terrain** — Shenzhen's hills, valleys, rivers, and reclamation edges are core gameplay and historical geography. Keep Copernicus DEM and add local cut/fill breaklines.
- **Un-LOD'd AI-generated 400k-tri hero GLBs** — keep our disciplined Blender GLB budgets (`3d-modelling-protocol.md` §4.3).
- **2026 OSM data as historical geometry** — OSM cannot represent 1979–1984 Shenzhen (different coastline, absent expressways, modern towers, zero temporal model).

---

## Part II. Audit of Our Current Granularity & Road Architecture

### 2.1 Resolution Inventory: Our 3D Model Is Not Actually a 100 m Grid

A key finding from auditing `apps/snapshot-3d/`, `packages/sim-core/`, and `apps/slice-ui/` is that the three packages currently live in **separate spatial worlds**:

- **`apps/snapshot-3d/`** does not import `@sz/sim-core` at all. Inside the 6.8 × 3.3 km core window it already uses a **20 m terrain lattice** (`basin-gen.json: "lattice_m": 20`, 56,606 vertices from a 30 m Copernicus patch), **KH-9 vector traces** (`core-basin-gis.json`: 114 cover polygons, 22 alignments, 10 crossings), **8–25 m densified road/river ribbons**, and **3.45–6.5 m shopfront bays** in the 120 × 59 m Shenzhenxu LOD2 prototype (`shenzhenxu-lod2.json`).
- **Where 100 m actually sits in 3D:** the outer municipal DEM (`src/grid.ts:8-16` rejects `cell_m !== 100`), the municipal colour texture (`municipalTexture()` writes **1 RGBA texel per 100 m cell**), the cover query bucket (`100 m`), and the January 1984 design map (`core-basin-design-grid.json`, `cell_m: 100`).
- **Where 100 m is structural in `sim-core` & `slice-ui`:**
  - `GameState.grid` (`931 × 686 × 100 m`, 8,439 playable cells in areas 1–7).
  - `CELL_M2 = 10_000` (`growth.ts:21`, `investors.ts:30`, `views.ts:750`), `CELLS_PER_KM = 10` (`readiness.ts:20`).
  - **Roads are cell lists, not edges:** `GameState.roads: number[]` (`state.ts:222`), `pathCells()` rejects diagonals (`mapPlan.ts:165-177`), `roadWaypoints()` bends "across then down" (`tools.ts:124-130`), and `needsBridge()` tests cell land-cover class (`landcover.ts:89-92`).
  - **Frontage is 4-neighbour cell BFS** (`zoneFrontage()` in `network.ts:37-56`, `max_frontage_depth: 6` = 600 m).
  - **Structures are 1-cell footprints** (`PlacedStructure.cell`, `works.ts:33-41`) attached to a 4-neighbour road cell (`attachFor` in `tools.ts:133-139`).
  - **Blocks are coarse placeholders:** `BlockStock` currently has **1 block per playable area (7 blocks for 84 km²)**; `Parcel[]` and tracked `Building[]` from `buildings-and-construction.md` §2 are not yet implemented.
  - **2D map (`apps/slice-ui/src/map.ts`)** renders 1 px per 100 m cell, draws roads 44–59 m wide at default zoom, and draws at most 6 symbolic roofs + 1 lane per hectare at core zoom.

### 2.2 Five Concrete Reasons an Urban Designer Reads Our 3D Model as Coarse

1. **Sparse, junctionless road ribbons:** 15 alignments (17.4 km = **0.78 km/km²**) drawn as flat 2-vertex strips. No kerb/footway/verge/marking cross-section; zero junction polygons (`openKerbAtJunctions()` only fires on `arterial`, and the core has none); embankment skirts flare up to **22 m wide** (`mesh.ts:149-154`); and **LOD widths contradict each other** (Shennan is 48 m at LOD0 → 33 m/23 m at LOD1 → 30 m/9 m in core; municipal LOD0 roads are 130 m wide).
2. **Coarse parcel pitches:** Procedural parcel pitch is **64 m in the core and 80–100 m municipally** (`basin-gen.json:20`, `tile-source.ts:278-287`), scattering 20–54 m slabs/towers rather than street-hugging 10–30 m plots.
3. **100 m ground texels & smoothed terrain:** 1 ha colour texels create "confetti" zoning edges; twice-smoothed ±60 m terrain wipes out river banks, retaining walls, and road cuts/fills.
4. **Disconnected 2D & 3D road networks:** The 2D game's orthogonal 100 m roads and the 3D atlas's KH-9 road traces share no dataset.
5. **Micro-scale detail is islanded:** Shenzhenxu's 3.45–6.5 m bays cover 0.007 km² inside a 22.44 km² core.

### 2.3 The Historical Evidence Ceiling

Unlike 2026 OSM, our 1979–1984 sources have firm geometric error floors:

| Source | Measured Positional Error | Protocol Consequence |
|---|---|---|
| KH-9 Sep 1980 mosaic vs. Landsat | **24.7 m RMS** across core window (21.1–26.1 m) | Major alignments & envelopes are `sourced`; individual 3–8 m lanes are `inferred`/`lead` |
| 1977 1:5,000 street sheet | **60.3 m** reserved-check RMS (failed gate) | `reference_only` for street names & topology, not metric placement |
| 1987 gazetteer composite | **46.0 m** RMS (failed gate) | `reference_only` |
| May 1984 preview traces (Stage B) | **104.4 m** residual / **212.2 m** leave-one-out RMS | Illustrative street skeleton only |

Under `docs/research/evidence-protocol.md`, fine local streets and plots that are procedurally synthesized to create believable urban fabric **must be explicitly flagged as `inferred` / illustrative**, never presented as surveyed historical fact.

---

## Part III. Is a More Granular Map Desirable for Our Project?

The answer splits cleanly in two: **keep the 100 m accounting grid; drastically increase road and urban-fabric granularity beneath it.**

### 3.1 Why NOT shrink the global dense simulation grid to 50 m or 25 m?

- **Cell explosion:** `931 × 686` (638,666 cells at 100 m) becomes **2.55 M cells at 50 m** and **10.2 M cells at 25 m**. Dense land-cover/buildable/area rasters, BFS traversals, save files, and golden-run calibration all suffer for zero economic gain—remember that **pops, jobs, housing demand, and fiscal ledgers already run at named-area level (~60–120 areas)** (`PLAN.md` §0, §3.1).
- **False historical precision:** A dense 25 m historical start grid across 2,000 km² implies precision our ~25 m RMS KH-9 and 60 m Landsat data cannot support.
- **Wrong game scale for macro governance:** Over 120 quarterly turns (1979–2009), a player governing a 2,000 km² SEZ should not be forced to paint individual 25 m squares to lay out Shangbu Industrial Park or Futian CBD.

### 3.2 Why YES to a much more granular vector road network & sub-grid urban fabric?

- **It is what urban designers (and players zooming into 3D) actually read.** Even in `gtashenzhen.com`—where 77% of building heights are guessed—irregular street-bounded blocks, 5–24 m road hierarchies, lane markings, and street-aligned frontages immediately read as a real city.
- **It is already our own target architecture.** `PLAN.md` §3.1 and `docs/design/systems/buildings-and-construction.md` §2.1 already define:
  - Layer 1 (source of truth): **Vector `RoadNetwork`** (nodes + edges with width, kind, build year, surface).
  - Layer 2 (source of truth): **Parcels** (tracked blocks) + **BlockStocks** (untracked blocks) + **Tracked Buildings**.
  - Layer 3 (derived summary): **100 m Cells** — explicitly labeled *"No [not source of truth]. They are summaries, recomputed each month."*
- **It reconciles history with visual believability.** Observed/traced arterials stay `sourced` with claim IDs; secondary streets, factory-compound access grids, and village alleys are deterministically generated inside settled/zoned blocks and tagged `inferred`, lifting urban street density from `0.78 km/km²` to a realistic `5–10 km/km²` without fabricating historical claims.

---

## Part IV. Feasibility & Implementability of Interactive Tools on the Zoomed-In 3D Map

### 4.1 The Core Shift: Dual-Scale Planning (2D Macro + 3D Local)

The original Phase 1 plan treated 2D as the gameplay map and 3D as display-only. Expanding to **interactive tools on the zoomed-in 3D map** while keeping the **2D map for high-level district planning** is **technically very feasible** and fits our architecture cleanly—provided we respect two invariants (`PLAN.md` §6.2):

1. **The renderer never owns or mutates simulation state.** Just as `apps/slice-ui/src/map.ts` translates 2D pointer events into pure `Gesture` objects passed to `tools.ts` → `previewWorks` → `PlayerAction[]`, a 3D interaction controller (`map3d.ts`) translates 3D terrain/object raycasts into **integer-quantized `PlayerAction`s** validated by the **exact same `previewWorks` pipeline**.
2. **Same city, scale-appropriate brushes:**
   - **2D / High-altitude Map Mode (ortho > 2.5 km):** Macro planning tools—lay out arterial corridors, paint whole zones/districts (e.g. 100 m macro brush or marquee/polygon, matching Chinese 总规/控规 planning maps), inspect area-level overlays (fiscal, power, freight, land cover, historical overlay).
   - **3D Zoomed-in City Mode (tilted 150 m – 2.5 km):** Tactile local tools—snap roads to existing intersections and terrain grades, fill individual street-bounded blocks or fine sub-cells, orient and snap facilities/substations to roadsides, and inspect individual blocks, worksites, or tracked buildings.

### 4.2 Solving the "100 × 100 m Brush Looks Enormous in 3D" Problem

At 3D neighbourhood zoom, a `100 × 100 m` (1 ha) square is roughly 1.4 football pitches—larger than an entire Dongmen market block and jagged against diagonal roads. There are three ways to handle zoning granularity beneath the 100 m municipal grid:

| Model | How it works | Pros | Cons | Verdict |
|---|---|---|---|---|
| **A. Global 25 m / 50 m dense grid** | Replace `931×686` with `3724×2744` (25 m) everywhere | Simple uniform math | 16× memory/save/BFS blowup; false precision on rural 1979 map; breaks macro 2D feel | **Reject** |
| **B. 100 m Macro Grid + Vector `RoadNetwork` + Sparse Sub-Cells (25 m) with Road-Bounded Block Snap** | Keep 100 m rasters for land-cover, buildable, areas, and macro overview. Store zoned/serviced footprints sparsely at **25 × 25 m** (`625 m²`, 4×4 per ha—about 1 workshop or 2–3 shopfront plots) *only* where zoned/active. In 3D, clicking inside a road-enclosed block auto-fills its unblocked 25 m sub-cells (clipping road corridors), or paints 25 m strips along a street; in 2D, dragging paints 100 m blocks or rectangles that expand to the same sub-cells | **Zero** 10.2 M-cell dense array; integer deterministic math; exact `m²` capacity (`subcells × 625 × FAR`); trivial parent-cell rollup (`x >> 2, y >> 2`); natural block-fill UX in 3D + fast district painting in 2D | Needs road-corridor mask against 25 m sub-cells; save format v10 adds sparse sub-cell runs | **Recommended** |
| **C. Arbitrary vector zone polygons (`Parcel` boolean clipping) everywhere** | Every zone/servicing stroke is a 2D polygon clipped by Shapely/Martinez boolean ops inside `sim-core` | Exact diagonal parcel edges | Floating-point polygon boolean ops in browser TS are brittle for cross-platform determinism (`step` invariant), slow on live drag previews, and hard to debug | **Defer to tracked redevelopment blocks only** |

**Why Model B is the sweet spot:**
- Visually in 3D, the renderer still clips procedural building footprints cleanly against the **exact vector road buffers** (borrowing `GTA_SZ`'s `road_buffer + setback` rule) so diagonal roads never get stair-stepped buildings!
- Meanwhile, `sim-core` stays **100% integer-deterministic** using sparse 25 m run-length spans (`SubCellRuns`, identical in structure to today's `CellRuns`!), while `2D` macro painting stamps 4×4 (= 100 m) or arbitrary rectangles seamlessly onto the exact same state.
- Every economic formula (`zoneRoomM2`, `coverFactors`, compensation, crew units) scales cleanly by `SUBCELL_M2 = 625` (1/16th of a hectare) and rolls up identically to the 100 m cell and area summaries.

### 4.3 Tool-by-Tool Implementability Analysis

Every current tool in `apps/slice-ui/src/tools.ts` (`TOOLS = ['select', 'road', 'zone', 'service', 'erase', 'power', 'station', 'facility']`) maps cleanly to dual 2D/3D interaction:

| Tool | Current `sim-core` Action | 2D High-Level UX | Zoomed-In 3D UX | Required `sim-core` Change | Difficulty & Risk |
|---|---|---|---|---|---|
| **`select`** | Read-only inspect | Click cell / zone / area | Raycast terrain, road edge, zone block, worksite, or tracked building | None (read-only query helpers for edge/block lookup) | **Low** |
| **`road`** | `build_road { path: [x,y][], class }` (orthogonal 100 m cells) | Draw arterial / collector corridors with straight or 1-bend snapping | Raycast terrain → snap to existing road nodes/edges (auto-split T-junctions), show live 3D ribbon + junction preview + bridge highlights + slope warning + `previewWorks` cost tooltip | **Core change:** Replace cell list with integer-metre vector `RoadNetwork` (`nodes: {id, x_m, z_m}[]`, `edges: {id, a, b, pts_m[], class, width_m, builtTurn, bridge_m}[]`). Cost/crew/bridge computed from metre length; rasterize to 25 m/100 m road mask for frontage & building exclusion | **High** (foundational, unlocks everything else) |
| **`zone`** | `create_zone { use, runs, intensity }` (100 m `CellRuns`) | Paint macro districts (100 m brush / rectangle / precedent template) | **Block-fill mode** (click enclosed road block to zone it) + **25 m roadside strip / brush mode** (drag along street frontage); 3D translucent ground tint + edge outline | Store `runs` at sparse **25 m sub-cell** resolution (`SUBCELL_M2 = 625`), clipped against vector road buffer & unbuildable land; parent 100 m cell summary recomputed automatically | **Medium** |
| **`service`** | `commit_works { zone, cells? }` | Click zone (all) or drag macro subset | Click a street-bounded block or paint 25 m sub-cells inside a zone; live red-earth grading preview + crew/month HUD | Same action shape, `cells` uses sparse 25 m `SubCellRuns`; crew units scale linearly by `m²` (`units_per_ha / 16`) | **Low–Medium** |
| **`power` / `station` / `facility`** | `place_structure { kind, cell: [x,y], attach }` (100 m footprint) | Click to drop icon snapped to nearest road | Raycast + **auto-snap and rotate** true-scale ghost mesh (e.g. 25×35 m substation, 60×80 m school, 150×200 m power plant) onto nearest vector road edge; refuse if colliding with road/water/building | Replace `cell` with quantized `{ pos_m: [x_m, z_m], yaw_deg, footprint_m: [w, d], attachEdgeId }`, validated against road edge proximity and occupancy mask | **Medium** |
| **`erase`** | Dequeue / `cancel_works` / `remove_zone` | Click cell | Raycast exact queued ghost, unstarted road edge, unstarted block works, or structure | Extend `cancel_works` to accept `edgeId` or 25 m `SubCellRuns` | **Low** |

### 4.4 Real-Time 3D Interaction Mechanics & Performance

A subtle engineering hurdle in 3D editing is keeping **60 fps responsiveness** when our terrain/city uses Web Worker tiles (`basin.worker.ts`):

1. **Three-tier live render layering (never rebuild a tile during pointer drag):**
   - **Layer 1 — Static Baked Tiles (Worker):** Existing 3.2 km LOD1 chunks—or better, **800 m / 1.6 km dirty-able chunks in the active core** so re-baking after an edit takes <15–25 ms off-thread.
   - **Layer 2 — Dynamic Queued & Under-Construction Overlay (Main thread, instanced/lightweight):** Newly queued roads, grading pads (red earth), construction scaffolds, and freshly placed structures render immediately on click/commit without waiting for a worker tile rebuild. On `End turn`, completed works bake cleanly into the worker tile.
   - **Layer 3 — Active Drag Ghost (Main thread, <0.5 ms):** One transient mesh group showing the snapped road ribbon + junction patch, highlighted block/25 m sub-cells, or oriented structure silhouette, coloured by `previewWorks` status (green = valid, amber = bridge/compensation, red = refused with reason).
2. **Throttled `previewWorks` validation:** `apps/slice-ui/src/tools.ts:50-63` already caches base queue state in a `WeakMap` and clones `GameState` to validate gestures. In 3D, run `previewWorks` only when the **quantized snap target changes** (e.g., cursor moves to a new 5 m road snap point or new 25 m sub-cell)—never every animation frame.
3. **Camera & raycasting ergonomics:**
   - Raycast against the **exact analytical terrain height function** (`ground(x, z)` on the 20 m / 100 m heightfield) rather than raw scene triangle meshes—instant O(1) ray-marching with zero BVH memory cost and zero occlusion bugs from roofs/trees.
   - Lock brush interaction to a clear zoom range (e.g., camera span ≤ 4 km for local 3D tools; above 4 km automatically switch smoothly into flat 2D/LOD0 macro planning mode with 100 m district brushes—or let the player toggle 2D/3D explicitly).
   - Provide **elevation & grade feedback** on the 3D road ghost (e.g., tint steep cuts/embankments >8% grade or water bridge crossings) so the 3D terrain actually informs player road layout rather than being cosmetic.

### 4.5 Determinism, Saves, Golden Runs & Historical Honesty

- **Integer-metre quantization:** All 3D tool gestures quantize coordinates to integer metres (e.g. `5 m` snap grid for free road points, exact existing node IDs for junctions, `5°` or road-tangent angles for structures) *before* creating a `PlayerAction`. Two machines with different GPUs/aspect ratios produce bit-identical `GameState`.
- **Save format (v10):** Store `RoadNetwork` as compact integer arrays (node coords, edge indices, class, built turn) + `SubCellRuns` as `u32le` sparse runs + content hashes (`roads_sha256`, `landcover_sha256`), matching `save.ts`'s existing pattern.
- **Historical vs. Player-Built Roads:**
  - Start networks (1979, 1984) compile from a single vector `content/map/roads.json` shared by `sim-core`, `slice-ui`, and `snapshot-3d`—each edge carrying `claim_ids` and `provenance` (`sourced` vs. `inferred`).
  - Once the player lays a road or zones a block in 3D, those edges/blocks carry `provenance: 'player'`. The historical overlay stays intact as a separate evidence layer (`PLAN.md` §0).
- **Backward compatibility for Phase 1 golden runs:** While Phase 1 remains on `main` (2D-only), none of the R1–R12 golden runs need to be disturbed. When Stage B migrates `sim-core` to vector roads, the historical plan (`designPlan.ts`) simply consumes the same vector arterial traces and recalibrates once against the 20 yearbook bands.

---

## Part V. Recommended Phased Roadmap

To avoid bloating Phase 1 (`AGENTS.md` rule: *no 3D in Phase 1*) while giving our urban designer a huge leap in visual & road fidelity right away in `apps/snapshot-3d/` and preparing cleanly for interactive 3D tools:

### Stage A — Visual & Road Granularity in `apps/snapshot-3d/` (Render-only, zero `sim-core` changes)
1. **A/B Street–style junction polygonization & road cross-sections** in `apps/snapshot-3d/src/procgen/network.ts` and `mesh.ts`: replace flat overlapping strips with trimmed junction polygons, kerbs, footways, verges, and consistent physical widths across LODs (eliminating 130 m → 33 m → 9 m drift).
2. **Fragment-shader road markings & weathering** (adapted from `gtashenzhen.com` to 1980s Chinese paved/macadam/unpaved road classes): zero extra triangles, crisp at street level.
3. **Procedural secondary street & alley synthesis** inside settled/zoned envelopes (explicitly marked `inferred / illustrative` in the evidence drawer), raising core street density from `0.78 km/km²` to realistic `5–10 km/km²`.
4. **Street-bounded 15–35 m parcel subdivision** replacing 64–100 m uniform pitches in `fabric.ts`, clipping footprints back from road widths (`GTA_SZ` pattern), and replacing 100 m ground texel confetti at LOD1 with vector-shaded cover/parcel surfaces.
5. **`fwidth` per-building seeded facade shader** integrated into `StyleKit` (`3d-modelling-protocol.md` §4.2) for Era 0/1/2 buildings (village walk-ups, shopfronts, factories, danwei slabs) while staying strictly within **≤120 draw calls** at LOD1.

### Stage B — Unified Vector `RoadNetwork` in `sim-core` (Post–Phase 1 integration)
1. Implement the `RoadNetwork` node/edge schema already specified in `docs/design/systems/buildings-and-construction.md` §2.1 in integer metres.
2. Replace `GameState.roads: number[]` and orthogonal `pathCells()` with vector polyline roads (`build_road`), metre-based cost/crew/bridge calculation, and automatic road-mask rasterization so `zoneFrontage` and `slice-ui` stay fast and consistent.
3. Make one shared `content/map/roads.json` the single source of truth for `sim-core`, `slice-ui` (2D), and `packages/render` (3D).

### Stage C — Interactive Zoomed-In 3D Tools & Sub-Grid Zoning
1. Add sparse **25 m `SubCellRuns`** beneath the 100 m summary grid (with road-bounded block-fill selection in 3D and macro 100 m / marquee painting in 2D).
2. Upgrade `place_structure` to quantized metre coordinates + road-edge snap & orientation (`footprint_m`, `yaw_deg`, `attachEdgeId`).
3. Build the 3D gesture adapter (`map3d.ts`) using analytical terrain raycasting, live drag ghosts, throttled `previewWorks` validation, and an edit-dirty overlay layer + 800 m–1.6 km worker tile rebake in the active core.

---

## Appendix: Sources & Verification Artifacts

- **Live teardown of `https://gtashenzhen.com/`** (v0.5.0): production bundle `/assets/index-BQNgYKyh.js`, `/city.json`, asset headers, and headless Chromium WebGL2 profiling (`window.__futian`), inspected 2026-11-27.
- **Public background & mirror:** Author posts (`@KinGao476942`, Nov 2026), third-party reverse-engineered reconstruction (`github.com/bear20252026/gtashenzhen`), Zhihu analysis (`zhuanlan.zhihu.com/p/2109067104255320132`).
- **Source audit of `https://github.com/linranff/GTA_SZ`** ("深城纪"): cloned to temp directory (39 commits through `73603f3` + R2/canopy/rooftop commits); audited `scripts/prepare_driving_city.py`, `scripts/prepare_city_streets.py`, `scripts/build_city_facades.py`, `src/city-world.ts`, `src/city-facade-stream.ts`, `src/city-facade-diversity.ts`, `docs/benchmark/current-game-audit.md`, `cloudflare/README.md`.
- **Internal codebase audit:** `apps/snapshot-3d/src/` (`grid.ts`, `terrain.ts`, `procgen/gis.ts`, `procgen/ground.ts`, `procgen/network.ts`, `procgen/mesh.ts`, `procgen/fabric.ts`, `procgen/tiles.ts`, `procgen/municipal-lod0.ts`), `packages/sim-core/src/` (`state.ts`, `mapPlan.ts`, `network.ts`, `growth.ts`, `zones.ts`, `works.ts`, `landcover.ts`, `save.ts`), `apps/slice-ui/src/` (`tools.ts`, `map.ts`).
