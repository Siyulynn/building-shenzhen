# Part 3.5 · Internal circulation implementation plan

**Plan only.** **Optional, after night (user, 2026-12-27).** Follow the [circulation contract](campaign-internal-roads.md) and [Phase B dependencies](campaign-3d-phase-b.md). Deliver the smallest useful industrial connection before extending coverage. Keep one reviewable commit per step. No edits to sim-core, saves, road routing, fiscal rules or historical claims.

## 0. Inventory and control views

- Start from A.1. Capture City and Planning before adding paths. Pin renderer, revision, browser, lighting, presentation, DPR, seed and input hashes. Use the same [runner](../../../scripts/campaign-3d/README.md) and separate output names for later comparisons.
- Use `loading-lanes` (October 1987, 353,379 at 4.2 px/m) and `shangbu-1987` (355,378 at 2.1) as the first inspection views. Scan all eligible industrial neighbours in the checkpoint. Count existing drives, adjacent serviced pairs, clear straight joins, already connected pairs and rejection reasons. Include an isolated factory as a control.
- Label a synthetic example if no real camera contains a safe pair. If no real pair gains a connection across the checkpoints, stop before expanding the renderer. Report whether the cause is absent service, missing anchors, offset bays or clearance. Keep clearances intact. A synthetic success alone cannot justify rollout.

## 3.5A · Industrial pilot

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
