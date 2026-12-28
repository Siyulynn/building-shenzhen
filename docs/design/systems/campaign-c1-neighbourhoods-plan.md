# C1 · Implementation plan for neighbourhood ground

[Specification](campaign-c1-neighbourhoods.md) · [Shared surface contract](campaign-ground-surfaces.md) · [3.5A baseline](../../../scripts/campaign-3d/baseline.md#35a--straight-industrial-loading-lanes)

**Status.** Steps 0 to 2 are built for courts and yards. Steps 3 and 4 were checked and stopped at their own conditions ([results](campaign-c1-neighbourhoods.md#built)). The original plan started from the common renderer baseline containing the inspection tour and disabled ambient experiments (`ab902b0` or its integrated successor). The first slice is a housing court and an industrial yard. Each step below should be independently reviewable.

## 0. Measure the opportunity before changing colour

1. Record the revision and [runner configuration](../../../scripts/campaign-3d/README.md). Pin both presentations, ambient off, current Day and Evening, seed 1, 1280 × 720 and reduced motion. Use fresh output names. Store baseline images and manifests outside source control.
2. Extend the development inventory alongside [internal-roads.mjs](../../../scripts/campaign-3d/internal-roads.mjs). At the five existing checkpoints count eligible completed groups, accepted shared areas, rejected and isolated cases, visible frontage pads, settlement lane pieces and works footprints. Report affected area in square metres without double-counting overlaps. Identify one completed housing row with no court and one partial or obstructed compound. Add a named fixture for any missing control using the recorded save and actual coordinates.
3. At the same focus compare close and ordinary scales. Pair `shared-courts` (355,373) with a proposed 2.1 px/m companion and verify that the chosen court belongs to the intended location before labelling it. Compare `loading-pair` and `shangbu-1987`. Mark the relevant doors, compound boundaries, existing link mouths and protected exclusions in test-only output. Do not infer a new access path from blank terrain.

```powershell
python scripts/campaign-3d/run.py c1-dry-before --fresh-state --only shared-courts loading-pair loading-alone factory-alone loading-lanes shangbu-1987 luohu-frontage luohu-1988 wide-1988 village dongmen-arcades guanghua-1992 change-of-use road crossing
python scripts/campaign-3d/run.py c1-before-tour --tour --hardware --strict
```

**Exit.** A table and paired baseline captures identify a defect and a control for each proposed finish. Preserve the existing 3.5A link counts and direct outlet counts as separate measures. Do not expand a family based only on synthetic geometry.

## 1. Establish the parallel boundary

- Land the minimum [shared surface contract](campaign-ground-surfaces.md) and its dry reference tests first. Work on the inventory and pure layout tests can start earlier. Coordinate one owner for the shared ground and horizon entry points, captures and runner flags. Keep [C2](campaign-c2-architecture.md) off in C1 comparisons.
- In `campaign-aprons.ts`, retain accepted pieces at `sharedPaving`, `doorstep` and `forecourt` creation. Preserve `Layout.paving`, `doors`, `links` and the test server's loading-link hooks. Add the grouping from the spec and stable IDs. Compare existing and new layout outputs on every pinned case. Do not change successful gate, stack, bench, shelter or shade-tree placement.
- Give C1 its own ground treatment module. Resolve the groups once in `campaign-ground.ts` and reuse them at the yard and paving stages with the same clip, scale and optional `SurfaceWriter`. Keep role definitions and GPU handling out of that module. The shared painter owns ordering and the existing paving edge union. Add a development-only bypass for C1, independent of `--skip-loading-links`, and separately isolate any residential links. Record enabled treatments in the manifest.
- Hand [B3A](campaign-b3a-weather.md) a tiny deterministic fixture containing touching walk and court polygons, a 5 m loading join, an earth margin and an untouched planted gap, with expected world-space roles. Include an edge through an 8-cell horizon tile and a protected water boundary. The weather worker can use it before any finish is visually accepted.

**Exit.** Disabled C1 and a no-op writer reproduce baseline pixels, picks and geometry. Each accepted concrete ring calls `writer?.polygon(SurfaceRole.Paving, ring)` at fill time. Do the same for compacted ground with `SurfaceRole.Earth`. Check narrow walks against the shared 4 m texel centres, including a path that covers no centres. Never widen the path to force coverage. Without a writer, the same layout and drawings work. The B3A branch can consume the fixture independently.

## 2. Prove one court and one factory group

1. Implement the dry treatment in the C1 module through the shared hook in `campaign-ground.ts`. Suppress conflicting generic `yards()` traces locally. Reuse the existing `paving()` pieces for fills, with edge strokes under the joined fill. Keep unaccepted lots on the current path. Start with shared pads and walks, then compare an optional cleared earth margin as a separate change.
2. Test rotated plots, annexes, partial completion, preserved pockets, an isolated yard, a blocked gate, drainage and unformed land. Assert stable group IDs, identical decisions under array permutation, no pavement across a rejected gap and unchanged loading links. Verify that exact joined polygons and material roles reach both consumers.
3. Coordinate with the integrator in `campaign-horizon.ts` to reuse bounded decisions before splitting by tile, following `prepareLoadingTiles` where needed. Compare a full-window reference with a clipped board, newly arrived tiles in different orders and a reused sheet slot. Include a group whose owner lies just beyond the visible boundary. On missing neighbours use the old finish until a complete local decision can be made. Do not use an incomplete result as a cached acceptance.

**Exit.** In a blind before/after review, the common court and working yard are easier to trace at ordinary scale without a road overlay. Their accepted approaches still terminate correctly up close. Verify unchanged isolated controls for this slice. If a margin adds no legibility or causes a seam, remove it and keep the joined finish.

## 3. Extend only successful treatments

| Batch | Positive view | Control and stop condition |
|---|---|---|
| Commercial paving | `luohu-frontage`, then `luohu-1988` | Verify reserved Guanghua forecourt and hosted signs in `guanghua-1992`. Stop if continuity requires a new service opening. |
| Settlement earth | `village` and a later verified rebuilt example | Compare traced `dongmen-arcades` and its 1992 counterpart. Keep the existing lanes, village gate and arcade mouths. Skip if the underlying path is ambiguous. |
| Active works | A measured yard and frame from step 0, then the same site after completion | `road`, `change-of-use` and a vacant serviced cell. Check active, paused and finished stock separately where those states exist. Stop if a planned zone alone drives paint. |

Use one small change per family. Include the corresponding expected role samples in the shared fixture suite. Record any family deferred for lack of a positive site.

## 4. Residential links only if the audit supports them

Run a read-only [3.5B audit](campaign-internal-roads-plan.md#35b--extensions-after-the-pilot) across the same five checkpoints. Count accepted courts, outward mouths, adjacent compatible pairs, straight passes, extra one-bend passes and first rejection reasons. Verify at least one real visible pair and a blocked control before implementing. If no extra bend is both visible and useful, omit bend support. If no viable pair exists, stop this step and retain steps 1–3.

Use a separate walk resolver and the 3.5 anchor and conflict rules. Keep existing industrial resolutions fixed. Use the same verified local reservations regardless of props being culled at distance. Test both elbow orders, a blocked inside corner, tangents, same-zone ownership, service completion, slope, occupied neighbouring cells, competing ends and a conflicting reservation appearing outside the tile. Compare bounded decisions with a full-window reference, including changed adjacent service or demolition, zone splits and an unrelated distant edit. A failed clearance leaves precisely the accepted local walk. Publish the extra walk's own timing and a picture with and without it.

## 5. Integration and release checks

- Run `npx vitest run campaign-aprons campaign-frontage campaign-internal-roads campaign-loading-pilot campaign-horizon town-ground ground-1987` plus the new C1 and shared surface tests. Run `npm run check` and `npm run build:play`. Expect unchanged scripted outcomes. Investigate any drift.
- Capture the step 0 set again. Use the runner's `--compare` only for matched controls expected to be pixel-identical. For intentional changes inspect both views and diff bounds against the accepted world polygons. Verify save/reload, active draft, overlays, language switch, terrain picks and stable camera returns. Run the [strict tour](../../../scripts/campaign-3d/README.md#inspection-tour-and-ambient-shade), a separate `--roundtrip` and `--toggle-check` on representative cases.
- Compare dry old/new, C1 with C2, and C1 with weather using the same cameras. Wet concrete must follow the actual apron, compacted earth must stay matte and unaltered planted gaps must retain their role. Check no wrap seams, classification by overlay colour or new inferred roads. Weather experiments must not block dry C1 acceptance.
- Time fresh-state pairs in alternating order on an idle host. Use at least three pairs and reverse the starting order for noisy or wide cases. Record terrain plus horizon medians, first frame, seven warm frames, calls, triangles, texture counts and explicit classification cost. Keep SwiftShader and D3D11 results separate. Include the existing overview cold miss. See [C1 acceptance](campaign-c1-neighbourhoods.md#acceptance).
- Record accepted and skipped families, fixture counts and checks in the renderer baseline. If the effect is invisible, slower than its budget or misleading, revert just that treatment and its matching role writes. Leave the common writer and other tracks usable.
