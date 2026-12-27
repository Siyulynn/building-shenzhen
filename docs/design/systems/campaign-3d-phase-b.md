# Campaign 3D · Phase B Visual Polish, Atmosphere & Night Plan

**Status:** Planned (post–Phase A merge of `dev/campaign-3d-streets` into `main`).  
**Parent spec:** [campaign-3d.md](campaign-3d.md) (Parts 6–10 roadmap), [campaign-architecture.md](campaign-architecture.md), [campaign-daylight.md](campaign-daylight.md), [campaign-water.md](campaign-water.md).  
**Hard rules:** Renderer-only (`apps/slice-ui/src/`). Zero simulation, save-format, RNG or drift changes. Preserve City / Planning parity, bilingual `{zh, en}` labels, cached shadow maps (`shadowMap.autoUpdate = false`), and Windows ANGLE/D3D11 shader compile budgets (no `fwidth()` or implicit-gradient `texture2D()` inside divergent branches).

---

## Goals

Phase A closes the cold-start 2D canvas bake gate, cleans up ground/road/crowd visual defects from the Part 3/5/7A/7B integration, and records a Windows hardware shader baseline.  
**Phase B** builds on that clean baseline to lift the stylized 3D Shenzhen city from "clean architectural maquette" to a warm, living, era-layered historical city-builder—without chasing photorealism or blowing draw-call budgets.

---

## Track B1 · Roof, Old-Town & Slab Variety (Low Risk, High Visual Payoff)

1. **Dongmen (`深圳墟`) pitched-roof legibility (`campaign-houses.ts`):**
   - Give individual Lingnan row-houses restrained per-house grey-tile & warm-terracotta tonal spread plus crisp pale ridge lines so `overview` and `wide-1988` read as dense tiled rooftops rather than a uniform matte grey mass.
   - Keep instanced draw-call counts unchanged (use existing per-instance color + subtle ridge highlight geometry/vertex color).
2. **Mid/high-rise flat-roof life (`campaign-model.ts`, `campaign-architecture.ts`):**
   - Break the "grey dominoes" repetition on Luohu and Yuanling 6–12 storey slabs with subtle roof-deck tonal variation, crisp parapet rims, and restrained era-appropriate rooftop boxes (stair heads, water tanks, elevator penthouses, cooling vents) keyed stably by site/plot identity.
3. **Unified construction-stage silhouettes (`campaign-model.ts`, `pilot/fabric-three.ts`):**
   - Unify the mismatched `frame` / `yard` construction looks (currently bare floating vertical walls in `shangbu-1987` vs. wireframe scaffold cages in `loading-lanes`) into one coherent red-earth grading → bamboo/steel scaffold & floor-slab progression, with slow-turning tower cranes reserved for active high-rise/landmark worksites (`Guomao` etc.).

---

## Track B2 · Subtropical Foliage & Street-Level Character

1. **Softer, warmer subtropical trees (`campaign-trees.ts`):**
   - Replace dark, chunky faceted icosahedra with slightly softer multi-lobe silhouettes and warmer subtropical greens (banyan, lychee, ornamental blossom, fuller avenue palms) while keeping far-band geometry simplification (`campaign-3d.md` §1) within the triangle budget.
2. **Avenue tree rhythm & street micro-props (`campaign-streets.ts`, `campaign-aprons.ts`):**
   - Increase palm/shade-tree density along paved avenues (`Shennan`, `Jianshe`, `Renmin`) where clear of entrances and intersections.
   - Place instanced avenue lamp posts and low-poly utility/street props using deterministic world-metre anchors so the exact same lamp coordinates later drive Night Mode pools (Cityblock rule: *"every warm patch on the street comes from a lamp you can see"*).
3. **Civic & landmark polish:**
   - Vary adjacent clinic/hospital roofs so identical red-cross stamps don't repeat side-by-side (`luohu-1988`, `shangbu-1987`).
   - Align the Shenzhen River railway truss bridge span cleanly across the full channel (`crossing`).

---

## Track B3 · Atmospheric Weather & Subtle Water Life

1. **Shared atmosphere uniforms (`WEATHER_UNIFORMS` in `campaign-daylight.ts` / `campaign-three.ts`):**
   - Promote the existing `DAYLIGHT_PRESETS` palette table into a small frozen uniform set (`uNight`, `uWetness`, `uRain`, `uCloudCover`, `uSunDir`, `uHorizon`) shared across ground, walls, roofs and water—allowing smooth transitions with **zero geometry rebuilds and zero shader recompiles**.
2. **Subtropical Shenzhen looks (4–5 presets, optional seasonal bias or player toggle):**
   - *Golden Afternoon* (shipped default), *Bright Coastal Morning*, *Humid Spring Mist / Overcast*, *Monsoon Downpour / Typhoon Squall*, and *Night* (Track B4).
3. **Cheap weather layers:**
   - **Drifting cloud shadows:** 1 low-frequency scrolling 2D noise term darkening direct sun 10–15% across ground & roofs when `uCloudCover > 0` (classic city-builder motion, ~0.1 ms).
   - **Camera-wrapped rain volume:** 1 `THREE.LineSegments` draw call (~1,500–2,200 slanted streaks wrapping modulo around camera focus, ~0.2 ms; Jerusalem `precipitation.js` pattern), paused under `prefers-reduced-motion`.
   - **Surface-aware wetness (`uWetness`):** Lower roughness and gently darken paved asphalt and tiled roofs when wet, while masking out soil/grass/red-earth (`leafy` / `earthy` check, FlyAroundBKK pattern) so farmland and earthworks stay matte instead of looking like wet plastic.
   - **Optional typhoon flash:** Non-accumulating double-stroke `HemisphereLight` pulse tied to typhoon beats.
4. **Subtle water life (optional post-7B upgrade):**
   - Keep Part 7B's static painted water as the fallback/reference; test a lightweight masked specular glint + dual-sine ripple on `water` / `pond` / `lake` so Shenzhen Bay and Lizhi Park catch sun/moon shimmer without adding a reflection camera.

---

## Track B4 · Zero-PointLight Night Mode

Built strictly with **zero dynamic WebGL `PointLight`s** so frame times stay flat and Windows ANGLE compiles stay fast:

1. **Readable "Blue Hour" ambient base (`campaign-daylight.ts`):**
   - Never crush the map to black: keep a deep cool steel-blue `HemisphereLight` (`#5b6d99` sky / `#3a342e` ground, ~0.9) and soft cool moonlight `DirectionalLight` (~0.35) so streets, terrain and Planning overlays stay 100% playable.
2. **Procedural hash-lit windows in `WallBatch` (`campaign-walls.ts`):**
   - `WallBatch` already separates `szWallRole`, `szTrimRole` and `szGlassRole`!
   - When `uNight > 0.01`, hash `(worldCellX, floorY, worldCellZ)` + building seed to glow ~40–55% of `szGlassRole` in warm tungsten/amber (`#ffa854`–`#ffdb9e` in 1980s; adding cooler fluorescent/commercial accents in 1990s+ retail corridors), modulated by `powerView()` area delivery share (illustrative cue only—dark windows never claim vacancy or disconnection).
3. **2D Top-Down Street-Lamp Lightmap `DataTexture` (Jerusalem `night-lights.js` + FlyAroundBKK `lightmap.js` pattern):**
   - Stamp active street lamps, avenue junctions and commercial frontages onto a single low-res 2D `DataTexture` (e.g. 256×256 or 512×512 RGBA half-float, RGB = warm/district colour, A = lamp height) covering the live board, rebuilt only when the board shifts or roads change.
   - Ground, road, tree and wall shaders perform **one bilinear lookup** at `worldPos.xz` when `uNight > 0.01`, fading smoothly with height `y`—producing warm sodium pools on avenues, upward bounce on lower walls, and under-canopy glow on roadside trees for **0 lights and 1 texture fetch**.
4. **Landmark uplighting & moving traffic lights:**
   - Add a 3-line exponential upward warm wash (`exp(-max(localY, 0) / height)`) on Tier 1 landmarks (`Guomao`, `Shenzhen Theatre`, `Municipal Compound`, `Guanghua`) and active night-shift construction sites (Atlas Regio `NOCTURNO` pattern).
   - Add tiny emissive headlight/taillight dots on moving vehicles in `campaign-crowd.ts` when `uNight > 0.2`.

---

## Track B5 · Camera & Asset Tooling Polish (Optional / Later)

1. **90° yaw steps & optional low inspection angle (`campaign-three.ts`):** Keep isometric orthographic as the default planning view; verify hidden faces, picking, `campaign-water.ts`'s `LEVEL` stroke direction, and exact return to planning focus before shipping.
2. **Parametric landmark kit helpers (`station-kit.ts` / `parts.ts`):** Add `.loft()` / tapered `.rod()` primitives only when a specific landmark needs them, plus `--at X,Y,PX_PER_M` scouting in `scripts/campaign-3d/run.py`.
3. **Adaptive quality governor:** One-way GPU/CPU step-down (inspired by Worldhood `quality-governor.js` and Jerusalem `render-quality.js`) so weak laptops keep smooth pans without oscillating.

---

## Delivery Order & Verification Gates

1. Ship **B1** (roof/Dongmen variety + unified construction) and verify in `overview`, `dongmen-arcades`, `luohu-1988`, `shangbu-1987`, `loading-lanes`, `wide-1988`.
2. Ship **B2** (trees, avenue rhythm, lamp posts, crossing bridge) and verify triangle/horizon budgets stay strictly under §1 limits.
3. Ship **B3** (weather uniforms + rain/cloud shadows/wetness) with `prefers-reduced-motion` and Planning-overlay contrast checks.
4. Ship **B4** (Night Mode) with Windows hardware ANGLE compile timing, `powerView()` blackout/lit checks, and City/Planning legibility checks.
