# AGENTS.md

A historical city-builder: Shenzhen, 1979–2009. Master plan: `PLAN.md`. Pillars: `docs/design/pillars.md`. System specs: `docs/design/systems/*.md`. Research rules: `docs/research/evidence-protocol.md`.

**Next: Phase 2, two slices to January 1992** (`PLAN.md` §10; order agreed 2026-12-24): [population](docs/design/systems/population-and-needs.md) (built so far, and where it differs: [needs-and-mood](docs/design/systems/needs-and-mood.md) §15), then [traffic](docs/design/systems/traffic-and-logistics.md), then the playable neighbourhood test, on to the end of December 1987, then January 1992 ([what the game needs first](docs/design/checkpoints-review.md)).

**Zoning rework** (approved 2026-12-25, before more calibration): [zoning-and-redevelopment](docs/design/systems/zoning-and-redevelopment.md); its first section has the agreed order and what is built.

**Filling wetland and sea:** [land-reclamation](docs/design/systems/land-reclamation.md).

**The railway, its viaduct, stations and trains:** [railway](docs/design/systems/railway.md).

**Land the player can't plan (Overseas Chinese Town):** [semi-independent-zones](docs/design/systems/semi-independent-zones.md).

**State jobs, city officials and police:** [public-servants](docs/design/systems/public-servants.md).

**Bureaus that build schools, clinics and stations:** [bureaus](docs/design/systems/bureaus.md).

**Named places, the city register and the 3D plan:** [campaign-landmarks](docs/design/systems/campaign-landmarks.md), [campaign-3d](docs/design/systems/campaign-3d.md).

**Title screen, looks and settings:** [main-menu-and-themes](docs/design/systems/main-menu-and-themes.md).

**The 2025 city and its limits:** [city-2025](docs/design/systems/city-2025.md).

**Current phase: 1.5 (city building), wrapping up.** The user approved proceeding with [R14 gaps](docs/design/r14-exit-assessment.md) open. Follow the [city-building spec](docs/design/systems/city-building.md): R15 shared coordinates and selection first, then the road-to-power vector pilot and UX; R16 persistence, R17 live view, R18 tools. Canvas planning and reversible Three.js building share one headless sim, controller, queue and inspector. R22 (failed reviews cost money and can end the run; village upgrades and early loan repayment) is in `phase1-slice.md` §5.6 and §5.8.

**Phase 1 baseline.** Spec: `docs/design/systems/phase1-slice.md`; map-first loop in §1.1 and build order in §12 (R1–R8 done: spatial foundations, municipal works, organic growth, jobs and migration, the R4.5 bridge, the R5 map UI, R6 calibration, the R7 clarity pass and R8's land cover, power, freight, intensity and save version 6; M6b is recorded in §5.10 and `docs/design/m6-tuning-log.md`). R9 (guided prologue: news, tool gates, the reframed cards, timed modifiers, crew waves, works pace) is done; its calibration is in §5.10 and the tuning log's R9 section. R9.1 matched the yearly path and R9.2 added the electricity series and the tempo fit (save version 8); both are in §5.10 and the R9.1/R9.2 log sections. R10 (composition and the revenue base: construction and population reporting, save version 9, local collectives, workshop-sized firms, trading companies, customs and forex, the import quota) is done; it is in §5.13 and the tuning log's R10 section. R11 (the buildup the verdict judges: the regime construction credit line, the wage path, worksite sheds, and the verdict's bank share and debt ÷ revenue) is done; it is in §5.14 and the tuning log's R11 section. R11.1 (the playtest revision: playable-first camera, map key and shadow, the guided opening and readiness target, reference-only historical plans, panel and wording fixes) is on branch `playtest/r11-ui-onboarding`; see `docs/design/ui-onboarding-revision.md`. R11.2 A–G (decision-queue hygiene, offer-card readability, works/road feedback, readiness deltas and the SEZ prologue result, map legibility, per-order crews, the 1984 reference plan and strategic-card clarity) is on the same branch; the plan and status are in `docs/design/r11.2-playtest-improvements.md`. R12 (the core-basin design maps: the 1979 opening, the 1984 reference plan, the main menu and saves, and the historical run on the 1984 design map) is on branch `r12/core-basin-states`; see `docs/design/r12-core-basin.md`. R12.1 calibrates that run: a dated construction programme on the design map's cells (multi-front servicing, the core weighted, power and freight first, the construction line from the SEZ, service cost ¥18k a cell). The historical run passes all 20 bands; 129 of 157 formable built cells are formed, and the remaining gap is the 1983 spending/revenue ceiling (see the same doc and the tuning log's R12.1 section). R13 B2/B4 replaced the flat works crew cap with per-cell crews and made the annual review's `projects_completed` count a live project's paid share; see `docs/design/r13-crews-and-review.md`. R13 C1 (ongoing Old Liang guidance and the live guidance switch) and C2 (conditional historical-flavour events, Lizhi Park `荔枝公园` and the 1983 corps conversion) are on the same branch; see `docs/design/r13-c2-events-and-park.md`. Phase 1 built **no 3D, no archival tooling and no building serializer**. If a task drifts toward infrastructure that the playable slice doesn't need yet, stop and say so.

The 3D atlas (`apps/snapshot-3d/`) is a separate viewer, not part of the Phase 1 game; its 深圳墟, 深南路 and landmark work is in `docs/design/shenzhenxu-fabric-and-3d-plan.md`, `shennan-road-atlas.md` and `special-buildings-policy.md`.

## Commands
- `npm run check`: typecheck, tests, evidence validation and the drift report. Run it before you finish any change.
- `npm test`: Vitest.
- `npm run evidence:validate`: checks the schemas and cross-references in `data/evidence/`.
- `npm run drift`: the last part of `check`. It shows the scripted run beside the record's figures and blocks nothing; say in the pull request which rows a game change moved ([drift-report](docs/design/systems/drift-report.md)).
- `npm run evidence:comparison`: rebuilds the figures behind the game's History panel after a claim changes ([run-comparison](docs/design/systems/run-comparison.md)).
- `npm run evidence:status`: counts claims by status, and lists the open leads and conflicts.
- `npm run evidence:compile`: the **draft** compile (the default in Phases 0–2). It writes `build/evidence/`, tagging every claim below its use's minimum status `[UNVERIFIED]`.
- `npm run evidence:compile:strict`: fails whenever a use is below its minimum status. This is required from Phase 3, for Historical mode, calibration and release.

## Hard rules (PLAN §6.2)
1. **The sim is headless and deterministic.** `step(state, actions, rng)`. All randomness goes through the seeded RNG, there is no wall-clock time, and the same seed and inputs give the same output.
2. **The renderer only reads sim state.**
3. **Content is data.** No code may branch on a calendar year for balance reasons. Dates live only in content that cites claims.
4. **Package boundaries:** `sim-core` never imports from `render` or `apps`.
5. **Invariants are tests:** population and money are conserved, and no stock goes negative.
6. **Each spec owns its schemas.** Interfaces come from `docs/design/systems/*.md`. Don't invent fields that contradict a spec; update the spec first.

## History and content rules
- **AI output is a lead, never a fact.** Don't invent dates, figures or quotations.
- **Every historical statement in content cites claim IDs** from `data/evidence/claims/`.
- **AI may set a claim to `lead` or `sourced`** (with a locator, a quote and `extracted_by: ai:...`). **Only a person sets `verified`, `rejected` or `superseded`.**
- **Never average conflicting figures.** Open a conflict record instead (protocol §6).
- **Content and data keep both English and Simplified Chinese** (`{zh, en}`). The UI shows one chosen language; place labels (areas, sites, routes, historical zones) stay bilingual in both. Rules: `phase1-slice.md` §11.1.
- **Sensitive themes** follow PLAN §11. Leaders and their scandals are fictional composites.

## Working habits
- One system per session, in small commits. Golden-run numbers that move must be explained.
- A coupled change: plan it with the `architect` subagent, run one step per `worker`, and read the diff yourself. A worker's report is a claim, not evidence.
- Keep this file short. Explanations belong in `docs/`.
