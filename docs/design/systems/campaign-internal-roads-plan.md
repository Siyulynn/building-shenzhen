# Part 3.5 · Internal circulation implementation plan

**Step 0 complete. 3.5A built for straight industrial loading lanes only.** Follow the [circulation contract](campaign-internal-roads.md) and [Phase B dependencies](campaign-3d-phase-b.md). Keep the industrial scope fixed. See [C1](campaign-c1-neighbourhoods-plan.md) for the residential audit. Keep one reviewable commit per step. No edits to sim-core, saves, road routing, fiscal rules or historical claims.

## 0. Inventory and control views

**Original inventory recommendation, before 3.5A.** The straight link in Shangbu would join a real pair of yards to a visible street in three successive checkpoints. Citywide, only 2 of 258 serviced same-zone pairs in October 1987 and 3 of 499 in January 1992 gain a direct outlet through their neighbour. Try it only if it can reuse the frontage bake within the existing cost limits. These results do not justify a general network, bends, or looser clearances.

| Seed 1 | Industrial cells | Shared yards | Existing drives | Adjacent pairs | Same zone, serviced | Both anchors, no works | Straight, clear | Of those, one outlet |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Jan 1979 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Jan 1984 | 48 | 17 | 0 | 61 | 61 | 12 | 2 | 0 |
| Oct 1987 | 177 | 49 | 4 | 273 | 258 | 39 | 12 | 2 |
| Jan 1988 | 176 | 50 | 4 | 263 | 249 | 44 | 11 | 1 |
| Jan 1992 | 438 | 155 | 10 | 651 | 499 | 98 | 25 | 3 |

The [inventory](../../../scripts/campaign-3d/internal-roads.mjs) scans all zone runs plus five cells of surrounding context. A cell needs a standing industrial plot. Yards and drives count accepted Part 3 shared loading lanes and their actual street approaches before eligibility filters. Each orthogonal boundary appears once. Same-zone pairs exclude protected and reserved land. Active works include a yard or frame anywhere in the cell, unfinished service or roads, and floor under construction. Figures describe illustrative geometry, not simulation access. Each row is a snapshot and can count the same pair again.

| First rejection | Jan 1984 | Oct 1987 | Jan 1988 | Jan 1992 |
|---|---:|---:|---:|---:|
| Other zone or protected | 0 | 15 | 14 | 152 |
| Active works | 27 | 131 | 116 | 151 |
| No shared lane at one or both ends | 22 | 88 | 89 | 250 |
| Both already have public drives | 0 | 2 | 2 | 4 |
| Side by side, lanes run north–south | 6 | 13 | 18 | 45 |
| Opposite sides of their lots | 4 | 12 | 13 | 24 |

No extra pair failed service, length, swept clearance or grade. The renderer already starts with developable cells. The probe checks a 5 m strip against the existing clearance predicate, street shoulders, reserved paving and gates. It samples surface height at the edges and centre every 5 m and at both endpoints. Counts precede optional prop placement, any final competition and seam tests. Ten of the twelve October joins connect enclosed yards directly to each other. The outlet column counts direct pairs. Even if every candidate were built and access could continue through several yards, only 3 additional yards in October 1987, 1 in January 1988 and 4 in January 1992 would reach a drive, including direct joins. The inventory reports this optimistic bound as `newYardsWithOutlet`.

**Control views.** In `loading-pair` the western loading lane ends short of its neighbour. The missing 31 m runs at x = 35053.5 m, z = 37845.1–37876.1 m from (351,378) to (351,379), which already has a drive. This survives January 1988 and January 1992. Keep `loading-alone` (253,374) unchanged because its shared lane has no neighbouring lane. In January 1992 `factory-alone` (382,348) has no standing industrial neighbour. Use `loading-lanes` and `shangbu-1987` for context.

Run from the repository root, using a fresh capture name each time.

```powershell
node scripts/campaign-3d/internal-roads.mjs
python -X utf8 scripts/campaign-3d/run.py circulation-step0 --visual-only --only loading-lanes shangbu-1987 loading-pair loading-alone factory-alone
```

All five [cameras](../../../scripts/campaign-3d/fixtures.js) rendered in City and Planning on the post-A.1 correction worktree based on `5bae12d` with the concurrent lighting and refit edits. Chrome 159.0.8154.113, ANGLE Vulkan SwiftShader, golden-afternoon, 1280 × 720, DPR 1, seed 1, reduced motion. Both local manifests under `build/campaign-3d/circulation-step0/` record input hashes and dirty paths. SHA-256 of the compact, key-sorted JSON `config.inputs` is `1f8b5ea335f9554241b91f89138f14b415252d1bee2e67ef328fdabde77c42aa`. New fixtures change the runner hash. Recapture on the clean pilot base before paired cost and pixel comparisons. These are visual controls only.

## 3.5A · Industrial pilot

**Pilot implementation.** [Part 3 paving](../../../apps/slice-ui/src/campaign-aprons.ts) exposes each accepted shed spine and preserves its optional driveway. [The resolver](../../../apps/slice-ui/src/campaign-internal-roads.ts) checks a single north–south continuation per boundary. It never fills empty cells or grants road access. Both enclosed yards and yards with a single outlet qualify. A pair with two street drives does not. Local layout work is reused where it covers both mouths and surrounding exclusions. A cut queries a bounded area for entrances, neighbouring walls and reservations, with no props or additional visible buildings. The state and slice cache stores both accepted and rejected boundary decisions. Each receiving canvas clips the complete strip. This uses the normal ground fill and reserves the strip before optional details, trees and street lamps. The independent full-window audit checks the bounded results at all five checkpoints.

The steps below describe the broader design. One possible link per lane end makes arbitration unnecessary for this pilot. The [C1 plan](campaign-c1-neighbourhoods-plan.md) now governs the housing experiment. Other paths still require a separate decision.

### A1. Expose the ends of existing lanes

Use [live-city.ts](../../../apps/slice-ui/src/live-city.ts) to associate renderer plots with zone ownership from the existing zone iteration. Use a renderer-only side map if an unambiguous cell index is insufficient. Reject ambiguous shared ownership. Reuse [campaign-aprons.ts](../../../apps/slice-ui/src/campaign-aprons.ts) for the actual completed rows, loading pads, shared spine, successful drive and gate. Return anchor metadata alongside polygons. Emit only usable ends of accepted paving. Keep existing door object identities.

Split layout work into required clearances and local paving, accepted links, then optional details. Preserve Part 3 output with the link set empty. Keep village entrance queries in [entrances.ts](../../../apps/slice-ui/src/entrances.ts). Pass their exclusions to the candidate tests, including for off-board neighbours.

### A2. Connect one boundary at a time

Add a pure renderer module `campaign-internal-roads.ts` with the [specified types](campaign-internal-roads.md#renderer-contract). Accept indexed anchors, service and zone membership, clearance predicates and a height sampler. Return links sorted by canonical ID. Expose rejection counts to tests and development probes only.

1. Group anchors by cell, kind and outward edge. Generate orthogonal neighbour pairs once using integer coordinates with explicit grid bounds. Sort anchor IDs before comparing candidates.
2. Consider only straight industrial continuations in A. Test the swept rectangle with the existing rotated footprint, street, entrance and bank exclusions. Check the corridor at endpoints and along the route. Where existing clearance excludes every polygon on the source lot, exempt only the explicit joining mouth. Preserve all shell and annex tests.
3. Rank independently per boundary and resolve conflicts against the other incident winners in a single pass. Keep only reciprocal winners. No zone-wide shortest path, random draws or retry chain. Exclude duplicates of existing drives.
4. Build a bounded neighbour query covering both incident cells, their competing neighbours and all clearance dependencies. Test against a full-window reference. With one-hop competition and one-cell local clearance, begin with three cells of context beyond the requested cell. Expand only the read query where a longer existing entrance depends on it. Emit only the requested footprint.

### A3. Share one result between board and horizon

- Extend the cached frontage layout with the accepted links. Reuse indexed results for the immutable state and slice. Include all topology-affecting inputs in cache ownership. Never index by camera alone. Release prior state caches when no longer referenced.
- [campaign-horizon.ts](../../../apps/slice-ui/src/campaign-horizon.ts) currently requests only tiles missing from its cache. Collect the required context before splitting by tile, including neighbours already cached. Do not count context cells as emitted masses. Compute a boundary's full shape once, clip by the receiving canvas and test reversed tile arrival order.
- [campaign-ground.ts](../../../apps/slice-ui/src/campaign-ground.ts) should include links in the same ground bake as existing drives. Batch equal finishes with consistently wound polygons. Do not paint a second overlay over a door pad. At the horizon scale use the same endpoints with simpler paint. Keep the public shoulder and existing verge cut as the only street tie-in.
- Feed the same strip polygons into the existing reservation lists for yard details, tree scatter, poles and future lamps. Keep public walking lanes and [street life](street-life.md) untouched. Provide a development-only comparison switch in the runner if needed.

### A4. Acceptance and rollback

Review matched images, link counts and timings together. Record the first pilot's measured coverage and cost in the renderer baseline. If it fails, disable the link pass and retain Part 3's local yards, approaches and controls. A disabled or empty pass must match the original. No migrations or cleanup of player state.

## 3.5B · Extensions after the pilot

Only the housing investigation proceeds through the [C1 plan](campaign-c1-neighbourhoods-plan.md). The coverage and clearance checks precede any new walks. Keep commercial links and speculative tracks deferred.

1. **Housing.** Start in `shared-courts` (355,373). Expose actual court mouths. Permit one bend with both legs and the elbow fully cleared. Try each bend deterministically. Preserve planting pockets, shared court, gates and shelters. Compare with a plain row in the same zone.
2. **Commerce.** Audit `luohu-frontage` and `luohu-1988` for genuine service-side openings. A commercial front door is insufficient. Keep `guanghua-1992` and Dongmen as exclusion controls. If service-side openings cannot be identified, record the coverage gap and defer that family.
3. **Later only.** Consider short graded tracks across empty serviced plots after observing the serviced-to-built transition. Assess traffic and access mechanics in their owning systems if ever requested. Keep the renderer-only fallback.

## Verification matrix

| Check | Required result |
|---|---|
| Two aligned sheds, one completed outlet | One continuous 5 m connection to the existing drive, with no extra public gate or doubled strip |
| Offset, parallel or already served ends | No unsupported diagonal, duplicate, invented exit or public shortcut |
| Adjacent same-use zones, row wrap, reserve, partial service, active works | Zero links across the forbidden boundary |
| Rotated annex, gatepost, protected land, hosted sign, station, track, bridge, river and slope | Reject the swept corridor if either edge or a bend is blocked |
| Three competing compounds, shuffled inputs, added distant plot | Same ordered links wherever local inputs are unchanged |
| 1979, January 1984, October 1987, January 1988 and January 1992, reload and rezoning | Follow built form and current ownership. Preserve all stock, queue state, capacity, access and migration behaviour |
| Board seam and 8×8 horizon tile seam | Direct, pan-away-and-back, zoom and reverse tile load agree on endpoints and final pixels at the same camera |
| City, Planning and active tools | Identical picks, unchanged queues and inspector, no terrain rebuild on stationary toggle, zero static idle redraw |
| Cost | Same path-related geometry, calls and texture counts. No ongoing animation work. Record median paired bake cost and all existing misses |

Use pure tests for the planner, generated geometry for clearances, and real checkpoints for coverage. Run focused frontage, settlement, horizon and street-life suites, then `npm run check` and `npm run build:play`. Compare at least three alternating enabled/disabled cold runs per performance fixture with seven warm frames each. Include overview, village, road, station, both opening wide zooms and wide 1988. Time the whole derivation plus terrain and horizon intervals so moving work between phases cannot hide a regression. Also record terrain plus horizon for the 5% target. Keep SwiftShader, forced CPU canvas and hardware tables separate.
