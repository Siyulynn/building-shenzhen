# Execution Plan: Shenzhenxu Fabric, Roads & Plate Grain (Parts 1–3)

**Date:** 2026-11-27  
**Status (2026-12-05):** Parts 1 and 3 are done, and so is Part 1b (the traced street network, added after the
designer's 2026-11-30 material). Part 2 has not started. The branch `research/gtashenzhen-review` merges with these
done. The 深圳墟 landmarks (深圳戏院 and the 炮楼 first) follow on a new branch, per `special-buildings-policy.md`.
**First item after the merge, from the author's browser review (2026-12-05):** the January old-town road layering.
Inside 深圳墟, four sources are drawn in four styles: the traced 1948 network, the KH-9 main streets, three KH-9
row-orientation picks, and the 1984 traffic-map traces (`m84.road.jiefang-bend`, `market-lane`, `renmin-south`,
104 m RMS). The last are misplaced duplicates that clear buildings. Decided: clip them wherever the traced network
exists. Still open: styling by class rather than by source, and whether the row-orientation picks render as roads.  
**Source spec:** [`docs/design/shenzhenxu-fabric-and-3d-plan.md`](shenzhenxu-fabric-and-3d-plan.md)  
**Supporting docs:** [`gtashenzhen-and-map-granularity-review.md`](gtashenzhen-and-map-granularity-review.md), [`3d-modelling-protocol.md`](3d-modelling-protocol.md), [`docs/research/evidence-protocol.md`](../research/evidence-protocol.md)

---

## 1. Phase Boundary & Execution Pacing

- **Hard phase boundary (`AGENTS.md`):** Parts 1–3 touch **only** the 3D atlas (`apps/snapshot-3d/`), the design-map pipeline & plates (`pipeline/`, `docs/spikes/scene-review/zoning/`), and the evidence store (`data/evidence/`). They change **no** `sim-core` state, save version, or R12 golden-run numbers.
- **Agreed pacing:**
  1. **Step 0:** Worktree environment preflight.
  2. **Part 1 (Shenzhenxu pilot):** Complete Waves 1–3, verify all automated acceptance tests, and generate the matched designer review views (aerial, street-level crossroads, and private-only side-by-side vs. the 1997 plate density).
  3. **Part 3 (Zone grain on the plates) in parallel with the Part 1 designer review gate:** Because Part 3 operates on `core-basin-proposals.json`, `pipeline/make-zoning-maps.py`, and `january-ground.ts` without depending on Shenzhenxu building-layout sign-off, it executes while Part 1 awaits designer feedback.
  4. **Part 2 (Roads, other villages & shaders):** Starts after Part 1 designer review confirms the Shenzhenxu density, orientation, and 骑楼 pattern.

---

## 2. Agent Roster & Model Policy

All working subagents are orchestrated from this session. **No `gemini-4-neon` subagents are spawned.**

| Model ID | Role & Selection Rule | Assigned Tasks |
|---|---|---|
| `opencode-go/deepseek-v4.1-flash` | Low-effort, repetitive tasks, baseline telemetry, source searching, evidence YAML intake, status wiring, invariance checks | **P1.1** baseline coverage, **P1.2a** szbaike claims intake, **P1.2b** §4 open-question source search, **P1.7** evidence-drawer labels, **P3.3** R12 invariance check, **P2.4a** per-village evidence sweep |
| `openai/gpt-6.2-sol` | Primary 3D modelling, Three.js meshing/LOD2, procedural fabric/lanes/shaders, Python & TypeScript pipeline coding, automated tests | **P1.3 / P1.4b / P1.5** street-class wiring & 骑楼 meshing, **P1.6** LOD2 crossroads rebuild & extension, **P1.8 / P1.9** Part 1 tests & atlas build, **P3.1 / P3.2** polygon authoring & plate/ground pipeline, **P2.1b / P2.2 / P2.3 / P2.4b / P2.5** roads, villages & shaders |
| `openai/gpt-6.2-astra` | Difficult algorithmic/geometric tasks with **explicit parameters, strict I/O contracts, and limited scope** | **P1.4a** dense south-facing row-house + 骑楼 clipping kernel; **P2.1a** A/B Street junction polygonization & cross-section kernel *(optional P2.5 GLSL review only if moiré/shadow regressions occur)* |

---

## 3. Step 0 — Worktree Environment Preflight

A pre-check on branch `research/gtashenzhen-review` showed that the fresh worktree currently lacks:
- `node_modules/` (required for `npm run check`, `npm run test:atlas`, `npm run build:atlas`, `npm run evidence:validate`)
- `pipeline/.venv/` (required for `npm run design:maps` / `pipeline/make-zoning-maps.py`)
- `apps/snapshot-3d/public/grid/` (untracked prepared inputs required by `make-zoning-maps.py` and the atlas build)

**Before launching build/test tasks:**
1. Install JS dependencies (`npm ci` or `npm install`) so `tsc`, `vitest`, `vite`, and `tsx` work cleanly inside the worktree.
2. Confirm availability of `pipeline/.venv` (or locate the shared Python venv with `shapely` + `pyyaml`) and prepared `public/grid/` inputs (`npm run prepareData -w @sz/snapshot-3d` or copying/linking from the main checkout's `build/3d-snapshots/jan84-stage-b/public/grid/`).

**Done (2026-11-27).** `npm ci` from the lockfile; `apps/snapshot-3d/public/grid/` copied from the main checkout
(the reference-only `public/photo-review/` was not copied); `pipeline/.venv` is a junction to the main checkout's
venv (shapely 2.2.0). Baseline results on `7296a74`:
- `npm run check`: 43 files, 1,209 tests pass; `evidence:validate` ok (697 claims, 234 sources).
- `npm run test:atlas`: 97 of 98 pass. `stage-b.test.ts` › *draws the same safe site yards…* exceeds the 30 s
  timeout under full-suite load and passes alone (24 s). This flake predates the work.
- `npm run design:maps`: regenerates `core-basin-design-grid.json` and both plates with **zero diff**. Part 3 keeps
  this as its invariance check.

---

## 4. Part 1 — Shenzhenxu Pilot (Atlas Only)

### Wave 1: Baseline & Evidence (Parallel — `opencode-go/deepseek-v4.1-flash`)

| Task | Model | Files | Exact Scope & Acceptance |
|---|---|---|---|
| **P1.1 Baseline coverage** | `opencode-go/deepseek-v4.1-flash` | `apps/snapshot-3d/basin-gen.json`, `apps/snapshot-3d/src/procgen/fabric.ts`, `docs/design/shenzhenxu-fabric-and-3d-plan.md` | Compute deterministic built-footprint coverage ratio (built m² ÷ envelope m²) inside `shenzhenxu-fabric` and two neighbouring settlements (e.g., `town-north-fabric`, `hubei-candidate-fabric`) at current `parcel_m: 64` settings. Record exact "before" table in `shenzhenxu-fabric-and-3d-plan.md` §3 Part 1.1. |
| **P1.2a Evidence intake** | `opencode-go/deepseek-v4.1-flash` | `docs/research/szbaike/candidates.json`, `data/evidence/sources/`, `data/evidence/claims/` | Extract exact quotes and locators for `szbaike 1537` (*《罗湖东门旧城改造规划》*) and `szbaike 6534` (*《深圳传统建筑：宝安（本地）型》*). Author tier-D source YAMLs and `lead` claim YAMLs (`extracted_by: ai:...`). Never set `verified`. Pass `npm run evidence:validate`. |
| **P1.2b Open-question source search** | `opencode-go/deepseek-v4.1-flash` | Web/local research → `docs/design/shenzhenxu-fabric-and-3d-plan.md` §2 & §4 | Search period/scholarly sources for: (1) Lingnan comb-plan (*梳式*) & south-facing rule in Shenzhenxu vs. street-facing shophouses, (2) share of *小合院*, (3) 1980s Shenzhenxu density & lane spacing (to avoid back-projecting the 1997 plate), (4) extent of 人民北路 arcades by Jan 1984. Log sourced leads or confirm which rules stay labelled as design rules. |

### Wave 2: Shenzhenxu Dense Fabric, 骑楼 & LOD2

#### P1.4a — Pure Geometric Subdivision & Clipping Kernel (`openai/gpt-6.2-astra`)
- **Strict scope:** Single pure TypeScript module (e.g., `apps/snapshot-3d/src/procgen/shenzhenxu-layout.ts`, **no Three.js imports**, deterministic seeded RNG).
- **Explicit inputs:**
  - Settlement polygon (`Poly`), corridor query (`Corridors` / tagged street segments with class `'main' | 'street' | 'lane'` and half-widths), terrain height sampler (`height(x, z)`), and tunable config:
    - `bayWidthM`: ~4.0 m (3-bay base unit *三间一排* extended to 4–10 bays)
    - `interiorRowDepthM`: 8–10 m; `interiorLaneM`: 1.2–2.5 m (N–S lanes between E–W rows)
    - `southToleranceDeg`: ±15° (interior rows oriented east–west, facing south)
    - `courtyardShare`: 0.15 (tunable minority of plots as *小合院*)
    - `mainArcadeDepthM`: 3.0–4.0 m recessed colonnade; `mainFloors`: 2–3; `streetFloors`: 1–2; `interiorFloors`: 1–2
    - `streetSetbackM`: explicit clip margin from street edges
- **Guaranteed output invariants:**
  1. Continuous 2–3 storey band of narrow, deep shophouses with `arcade: true` along `main` frontages only (zero arcades on `street` or interior `lane`).
  2. Plain 1–2 storey shophouses along `street` frontages.
  3. Dense interior E–W row houses (≥85% within ±15° of south) + ~15% small courtyards filling every non-street, non-lane interior area.
  4. Zero building footprints overlapping any street or lane polygon (tested at corners + 3 m perimeter probes).
  5. Built coverage inside Shenzhenxu reaches ≥1.5× the neighbouring settlements' baseline.

#### Parallel & Follow-on Wave 2 Tasks

| Task | Model | Files | Exact Scope & Acceptance |
|---|---|---|---|
| **P1.3 / P1.4b / P1.5 Street classes, fabric wiring & 骑楼 meshing** | `openai/gpt-6.2-sol` | `apps/snapshot-3d/basin-gen.json`, `src/procgen/network.ts`, `src/procgen/fabric.ts`, `src/procgen/plan.ts`, `src/procgen/mesh.ts` | Tag Shenzhenxu streets as `main` (人民北路, 解放路, and cross streets named by lead 1537 where positioned), `street`, or `lane`. Wire P1.4a's layout kernel beside `lingnanBlock` so street class drives frontage type instead of per-bay RNG. Update `mesh.ts` so `arcade: true` bays on `main` streets form a continuous 3–4 m recessed ground-floor colonnade across adjacent bays without breaking instanced draw-call budgets. |
| **P1.6 LOD2 crossroads rebuild & 人民北路 extension** | `openai/gpt-6.2-sol` | `apps/snapshot-3d/shenzhenxu-lod2.json`, `apps/snapshot-3d/src/shenzhenxu.ts` | Rebuild `continuityRows` for both `opening` (1979) and `visit` (Jan 1984) with continuous arcaded 2–3 storey main-street rows (replacing current `plain` rows), and extend the LOD2 close-up footprint beyond `120 × 59 m` along 人民北路. Keep draw calls ≤150. |
| **P1.7 Evidence drawer status labels** | `opencode-go/deepseek-v4.1-flash` | `apps/snapshot-3d/src/` (evidence drawer & bilingual strings) | Label generated rows, lanes, and courtyards as `inferred`, and the south-facing orientation rule as a design rule (`{zh, en}`). Preserve existing status tags on KH-9 traced streets. |

**Waves 1–2 status (2026-11-28).**
- Wave 1: baseline and evidence are done (`bd42fca`, `6071e2b`), and the source search is in `e8d635a`. It revised the
  kernel parameters: one 天井 per row bay, 小合院 about 10%, arcades 2.5–3.5 m (4 m within 30 m of the crossroads),
  and 人民北路 shown as fragments in January 1984.
- P1.4a: the kernel is `ba10369`.
- Integration (P1.3/1.4b/1.5): GPT-6.2 Sol.
- LOD2 rebuild (P1.6): GPT-6.2 Sol. The close-up now covers 199 m of 人民北路. 1979 has 14 rows and 108 arcaded bays;
  January 1984 has 7 rows, with 3 uncertain 人民北路 rows. It still uses 6 draw calls.
- Result: Shenzhenxu built coverage is **70.98%** (baseline 37.6%), 1.65 × its neighbours. Every interior row is within
  ±15° of south. Other settlements are byte-identical. The core scene is unchanged at 21 draw calls (22 with outlines).
- Performance: on the prepared grid the kernel first took planning from 1.7 s to 24.0 s. Its tests used a trivial
  `env`. The fix was done by hand after the ChatGPT limit stopped Astra:
  - exact slab-bucketed point-in-polygon;
  - the cheap tests ordered first;
  - no per-position closures;
  - a circle pre-reject in the rectangle test.

  Output is byte-identical (Shenzhenxu hash `9faaf8b4fa585270`). Planning now takes **3.45 s**. A test caps
  `env.blocked` calls at 45 per placed building; the measured figure is 30.8.
- Checks: `npm run check` passes (1,209 tests). `test:atlas` passes 116 of 117; the miss is the known Stage B timeout
  under load, which passes alone in 27 s.

- P1.7 (`03bb24e`): the evidence drawer lists the generated fabric as `inferred`. It cites the three claims and gives
  the orientation, light-well, courtyard and arcade-depth values as a design rule, not a historical claim. The text
  is data, in `basin-gen.json` → `settlement.shenzhenxu.drawer`. `crossroads()` moved to `procgen/xu-frame.ts`
  (`f572920`), so the basin plan no longer imports three.js.

**Review captures (P1.9, 2026-11-28).** Captured in headless Chrome at 1600 × 1000 into `build/review/` (not in Git):
the September 1980 aerial, both bookends' crossroads in street and aerial views, and the January 1984 aerial. Every
view had all 7 tiles loaded and drew 39–63 calls.
- An earlier stall in the OpenChamber panel was an artefact: browsers pause `requestAnimationFrame` in background
  tabs.
- Two defects showed up in the captures and are fixed in `ebc4893`:
  - January 1984 dropped whole terraces after layout wherever a dated road or site crossed them. Coverage was
    49.7%; it is now 60.8%. 1979 and September stay at 70.98%, and the September records are unchanged.
  - The close-up cleared a 120 × 180 m rectangle. It now hides only the procedural buildings that overlap its bays.
- `test:atlas`: 132 of 132 pass. Still to do: the private side-by-side with the 1997 plate, which needs the local
  copy of the plate.

**Part 3 status (2026-11-28, `eef2e08`, `e1946ef`, `4636ac7`).**
- `pipeline/snap-zoning-polygons.py` gives every zone and context area a design-intent polygon. Edges within 60 m
  snap to the drawn roads, rail, channels and land-cover edges; zones never overlap each other or cover a corridor
  or water. No polygon was edited by hand.
- The helper fails if any of these falls outside its zone: six atlas anchors, 1,131 dry resolved-cell and site
  centres, and six inferred field pins.
- The plates draw the polygons filled and the 100 m game cells as outlines. The atlas's January ground paints from
  the polygons.
- The first snap shrank Luohu works so far that the Guomao model sat on settlement ground; Stage B's anchor test
  caught it.
- Invariance: `slice_historical_zones.json`, the resolved cells, the design grid and `designPlan.ts` all hash
  identically, and the R12 design-plan and golden-run tests pass.

### Wave 3: Acceptance Tests & Designer Review Gate

| Task | Model | Files | Exact Scope & Acceptance |
|---|---|---|---|
| **P1.8 Automated acceptance tests** | `openai/gpt-6.2-sol` | `apps/snapshot-3d/test/shenzhenxu.test.ts` (and/or `procgen.test.ts`) | Assert all 5 plan gates: (1) Shenzhenxu built cover ≥1.5× neighbouring settlements vs. P1.1 baseline, (2) ≥85% interior rows within ±15° of south, (3) arcades appear *only* on `main` frontages and every `main` frontage bay is 2–3 storeys, (4) zero building/street or building/lane overlaps, (5) protocol §3 draw-call budgets hold (LOD1 ≤120, LOD2 ≤150). |
| **P1.9 Review build & visual pack** | `openai/gpt-6.2-sol` + Orchestrator | `apps/snapshot-3d/` | Run `npm run test:atlas`, `npm run build:atlas`, and `npm run evidence:validate`. Capture matched aerial view, crossroads street view, and private-only side-by-side comparison against the 1997 plate density (strictly excluded from any published build). **Pause Part 2 for designer review.** |

---

## 5. Part 3 — Zone Grain on the Plates (Runs in Parallel with Part 1 Review Gate)

Part 3 updates design-map plates and the atlas's January ground while leaving `sim-core` and R12 golden runs byte-for-byte unchanged.

| Task | Model | Files | Exact Scope & Acceptance |
|---|---|---|---|
| **P3.1 Road-bounded zone polygons** | `openai/gpt-6.2-sol` | `docs/spikes/scene-review/zoning/core-basin-proposals.json` | Add road-bounded `polygons` (in grid or UTM coordinates consistent with `core-basin-gis.json`) for every 1979 and Jan 1984 zone and context area, while keeping every existing 100 m `boxes` field intact as the game's resolved grid. |
| **P3.2 Plates & January ground pipeline** | `openai/gpt-6.2-sol` | `pipeline/make-zoning-maps.py`, `apps/snapshot-3d/src/procgen/january-ground.ts`, `docs/spikes/scene-review/zoning/*.svg` | Update `make-zoning-maps.py` so both SVG plates display **both** polygon outlines (design intent) and 100 m resolved cells (what the game simulates), with updated bilingual legend entries. Update `january-ground.ts` so the atlas's January ground paints cleanly from the polygon geometry rather than 100 m cell squares. |
| **P3.3 R12 calibration invariance check** | `opencode-go/deepseek-v4.1-flash` | `pipeline/m3d_historical_zones.py`, `data/starts/slice_historical_zones.json`, `packages/sim-core/` | Verify `npm run design:maps`, `m3d_historical_zones.py`, `npm run check`, and all five golden runs produce **zero diff** on `designPlan.ts` and R12 calibration bands. |

---

## 6. Part 2 — Roads, Other Villages & Shaders (After Part 1 Designer Sign-Off)

### Wave 4: Road Junctions, Unified Widths & Interior Lanes

#### P2.1a — Junction Polygonization & Cross-Section Kernel (`openai/gpt-6.2-astra`)
- **Strict scope:** Single pure computational-geometry module (`apps/snapshot-3d/src/procgen/junctions.ts`, no Three.js).
- **Explicit inputs:** Road polylines, unified physical cross-section profiles per road class (`carriageway_w`, `kerb_w`, `kerb_h`, `footway_w`, `verge_w`), terrain height sampler, and bridge/level-crossing markers.
- **Guaranteed output invariants:**
  1. Detect all polyline intersections/endpoints within snap tolerance; trim approaching ribbons cleanly back to junction mouth lines.
  2. Emit water-tight A/B Street–style junction polygons (handling T, X, Y, and acute-angle joins) with continuous kerb returns and footway edges—eliminating overlapping strips and z-fighting.
  3. Preserve bridge deck spans and level-crossing overrides without tearing terrain skirts.
  4. Deterministic output across runs; unit-tested on synthetic T/X/acute/bridge cases and the real `core-basin-gis.json` network.

#### Parallel & Follow-on Wave 4–5 Tasks

| Task | Model | Files | Exact Scope & Acceptance |
|---|---|---|---|
| **P2.1b & P2.2 Road meshing & unified LOD widths** | `openai/gpt-6.2-sol` | `apps/snapshot-3d/src/procgen/network.ts`, `mesh.ts`, `municipal-lod0.ts`, `tile-source.ts`, `basin-gen.json` | Wire `junctions.ts` into `network.ts` / `mesh.ts` with kerb and footway strips. Define one canonical physical width table per road class shared by LOD0, LOD1, and core (ending 130 m → 33 m → 9 m drift, subject to protocol §3 readability). |
| **P2.3 Inferred interior lanes** | `openai/gpt-6.2-sol` | `apps/snapshot-3d/src/procgen/network.ts`, `fabric.ts`, `plan.ts` | Generate interior lane networks inside settled envelopes guided by 1977 street-sheet topology (`reference_only`) and KH-9—never modern OSM. Tag all generated lanes `inferred`; check density against the 1997 plate strictly as a later upper bound. |
| **P2.4a Per-village evidence audit** | `opencode-go/deepseek-v4.1-flash` | `data/evidence/`, `docs/research/` | Audit period evidence & settlement typologies for Yumin, Caiwuwei, Hubei, Xiangxi, Huangbeiling, Tianbei, and Shuibei. Confirm Yumin's 1980s villas remain a distinct archetype/layout. |
| **P2.4b Village fabric rollout** | `openai/gpt-6.2-sol` | `apps/snapshot-3d/basin-gen.json`, `src/procgen/fabric.ts`, `test/` | Apply the south-facing row-house & small-courtyard layout to eligible villages per the P2.4a matrix, preserving Yumin's 1980s villa layout. Add per-village layout tests. |
| **P2.5 Seeded `fwidth` facade & road-marking shaders** | `openai/gpt-6.2-sol` *(+ optional tight `openai/gpt-6.2-astra` GLSL review if needed)* | `apps/snapshot-3d/src/procgen/mesh.ts`, `textures.ts`, `StyleKit` materials | Add per-building seeded `fwidth`-filtered procedural facade detail (era walk-ups, shopfronts, pitched-roof villages, factory bays) and fragment-shader road markings/weathering (no extra geometry). Verify zero moiré, fixed `maxSimultaneousLights`, and LOD1 ≤120 / LOD2 ≤150 draw calls. |

---

## 7. Open Questions Tracked by Wave 1

From [`shenzhenxu-fabric-and-3d-plan.md`](shenzhenxu-fabric-and-3d-plan.md) §4 (to be resolved or bounded during **P1.2b** before finalizing P1.4a constants):
1. **Jan 1984 target density & lane spacing for Shenzhenxu** (1997 plate is a later upper bound only; seek a 1980s source or bound).
2. **人民北路 arcaded extent by Jan 1984** (full length vs. crossroads core; `szbaike 1537` gives the pattern, not the length).
3. **Period source for the south-facing rule in Shenzhenxu specifically** (confirm whether it applies only to interior rows and villages while market-town shophouses face the street).

---

## 8. Verification Gates (Every Wave)

Before merging or advancing to the next wave:
- `npm run evidence:validate` (when any file under `data/evidence/` changes)
- `npm run test:atlas` and `npm run build:atlas` (for all `apps/snapshot-3d/` changes)
- `npm run design:maps` + `npm run check` (for Part 3, verifying zero diff in R12 golden runs)
- Confirm zero `reference_only` imagery (including the 1997 plate) enters any tracked or published atlas bundle.
