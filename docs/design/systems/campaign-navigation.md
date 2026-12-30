# Campaign 3D · navigation performance

**Approved order** is P0 measurement, P1 continuity, P2 horizon, P3 first entry and P4 sustained motion, then C4A rooftop signs. P5 is conditional. The first branch covers P0 and P1. See the [implementation plan](campaign-navigation-plan.md), [roadmap](campaign-3d-phase-b.md#delivery-sequence) and [existing camera measurements](../../../scripts/campaign-3d/camera-review.md).

## Player experience and boundaries

The first 3D view should open without freezing the chapter. During a drag, held key or zoom, the player should be able to follow the railway, major roads, crossings and skyline across the edge of the last detailed view. A reversal must respond immediately, even during preparation. On release, the detailed image must converge to the same city as an exact jump to that position.

- Preserve **native resolution** throughout movement, settling and idle. Use the normal drawing-buffer size for the device and viewport. No adaptive DPR, low-resolution navigation target or permanent quality downgrade. Keep current light defaults, weather, crowd style, camera limits and shadow quality.
- The renderer reads the current simulation. No new dates, state fields, save migration, changes to generation or balance. Use the existing campaign terrain, geometry, eligibility, rail works and landmark data. Preserve C3F village occupancy and lane roles including untouched reservations.
- Preserve the [camera controls](campaign-3d.md), tool gestures, hover, Plan ink, queue, inspector, keyboard focus, inset, exact captures and reduced-motion behaviour. Preview objects never become pick targets or change the displayed board's valid cells. The planning view remains available if WebGL fails.
- Profile in development tooling only. Never install diagnostic WebGL wrappers, sampler loops or benchmark controls in a shipped build. Keep the static view idle when animation is disabled. No automated quality reductions based on browser callback frequency.

## P0 · What each measurement means

The unit of comparison is the same build, save, adapter, viewport, scale, input route and presentation, changing one treatment at a time. Record branch revision and dirty state, browser and adapter, viewport, DPR, drawing buffer, motion preference, light, route, run order and fallback state. Preserve raw samples with the summary. Mark unavailable fields explicitly.

| Clock | Start and end | Interpretation |
| --- | --- | --- |
| Application entry | Page navigation, enabled chapter choice, chapter click, playable 2D view, V request, first submitted 3D image, next responsive frame | Separate menu, chapter and renderer waits. Record any readiness proxy. |
| Animation callback | Consecutive animation frame timestamps | Browser scheduling only. A static view can have callbacks with zero city draws. |
| Main picture | Start and return of each world render and the interval between successive submissions | Exclude shadow-only and prewarm submissions. Count previews and detailed pictures separately. JavaScript return does not guarantee GPU presentation. |
| Input response | First effective input to first changed view submission | Record the actual steering, wheel, drag or button route. Exclude empty callbacks and unchanged views. |
| Settlement | Last effective input or release to first complete matching detailed submission | Include quiet time. Record time to first useful preview and any wait after release separately. An interrupted request is cancelled, never a successful settlement. |
| Stage cost | Elapsed duration around each tagged call or generator step | Report count, maximum and total separately. Nested calls overlap. Shader query time may include driver synchronization. |
| Retention | Matching camera positions after warm round trips | Count geometries, programs, textures and worker backlog. Counts are distinct from bytes. Measure heap separately where supported. |

Primary route is the 1988 Luohu checkpoint at 1440 × 900, DPR 1, Windows Chrome ANGLE D3D11. Keep the 1280 × 720 drag and inspection controls. Record the actual GPU. Report SwiftShader, integrated and discrete results separately. Test high DPR at the application's existing scale. Time without screenshots, profiling, background builds or concurrent tests. Inspect captures on a separate pass.

### Acceptance criteria

These are targets for the programme. P0 must report misses honestly. It does not need to pass the later performance gates.

| Measure | Target |
| --- | --- |
| Moving submission intervals while input changes | p95 ≤ 33 ms, prefer ≤ 16.7 ms. Report sample count, median, p95, maximum and counts over 33, 50 and 100 ms. |
| Input response | Within two observed display periods on a foreground active tab. |
| Navigation and release | No individual navigation task over 50 ms. Report the worst paint, stage, long task and submission gap separately. |
| Ordinary move to detailed view | Prefer ≤ 500 ms after release, including quiet time. Report wide zoom and long jumps separately. |
| First interactive renderer | Prefer ≤ 1.5 s from the 3D request. Report chapter startup separately. |
| Image and controls | No blank terrain, broken main routes, missing open bridge spans or duplicate decks in motion. No unexplained settled pixel differences. Identical picks, held-order semantics and surface roles. |
| Resource stability | No sustained growth on repeated warm out-and-back runs. No stale publication, WebGL errors or lost context. |

Calibrate visual noise with repeated unchanged captures. Compare cold starts separately from warm repetitions. A faster median cannot excuse a new worst-case freeze, reduced detail or a missed input. Use the ordinary route and the most demanding supported control before declaring a phase complete.

## P1 · Continuous navigation

The existing coarse backdrop, resident building preview and exact board have different coverage. Test each separately. A visible low-detail boundary and a hole exposing the background have different remedies.

1. **Railway pilot.** Use existing rail sampling, phases, alignment, deck height, bridge cutoffs and visibility tests. Show simplified route segments only where the current detailed model omitted them. Preserve at-grade sections, construction stages, river crossings and transitions. Never complete an unopened viaduct. Keep temporary pieces independent of the building preview's readiness. No additional stationary draws, shadow casters or picks.
2. **Ground and arterial continuity.** Inspect oblique terrain, coasts and river crossings across the live-board edge. Reuse the current backdrop where sufficient. Correct exposed gaps and discontinuous principal routes with bounded, world-anchored geometry, including major road bridges. Suppress speculative links, planned roads and routes that do not yet exist.
3. **Skyline and handoff.** Carry recognizable major masses where the resident preview ends. Use registered footprints and heights. Preserve landmark exclusions and suppress hosted signs on absent hosts. Avoid duplicate silhouettes at the live/horizon cut. Exact rendering owns the settled view.

Every temporary object has a lifetime and a single owner. Motion can end without a model rebuild. Hide previews on that path too. Dispose abandoned buffers once, retain shared resources, and test direction changes, held drags, lighting changes and new months while work is pending.

### P1 ground cache

After a detailed frame, prepare one 14.4 km square for the current simulation state and rounded camera centre. The map uses one current colour sample per cell, relief colours on unrecorded land, a representative field colour below translucent tones and the traced river. It has 20 m texels on the existing 400 m relief mesh. This is a temporary colour layer only. Surface roles, weather replay, water picks, simulation, saves and the native drawing buffer remain unchanged.

- Slice preparation across stationary animation callbacks. Stop on input, deactivation, state replacement or disposal. Prepare the texture and lighting program before publication. Do not request another scene draw just to publish it.
- While moving, reuse the prepared map while both height extremes of the projected view fit. After moving more than 20 cells, refresh at the next detailed stop. Use the original coarse relief on a miss or failed upload. The detailed board and its horizon own the final frame.
- Compare Day, Evening and Rain, a cold zoom, hill and coast controls, long steering and repeated warm returns with the railway pilot. See the [P1 measurements](../../../scripts/campaign-3d/navigation-p1.md). The rail switch remains independent.

## P2 · Bound horizon work

Measure terrain lookup, tile painting, forced readbacks, publication, upload, shape generation and distant mass assembly individually. Bound work **within** the largest generator steps. Preserve the current 8 × 8-cell atlas addressing, matching dry and wet tiles and the old cut until the new view can publish. Fill free slots first. A colliding slot must not overwrite pixels still used by the displayed view.

Compare a worker tile pilot with staged local painting. Separate the cost of transfer, conversion, texture upload and the first subsequent draw. Keep the local fallback. Retain explicit synchronization until a measured replacement improves the worst stalls. Preserve lazy wet roles, camera returns and deterministic tile seams.

## P3 · First entry

Measure the production chapter path independently from the isolated renderer. Split bundle and save loading, 2D preparation, worker startup, layout, canvas work, model construction, first-use shader waits, shadows and first submission. Prioritize the dominant measured interval. Overlap initial board preparation and compilation of required program variants when safe. Use actual world lighting, fog, shadow and material settings. Avoid compiling every weather or district permutation. Preserve devices without parallel compilation, worker support or WebGL. A cancelled view must not publish after the user returns to Plan.

## P4 · Sustained motion

Measure key-held lookahead, reversals and repeated releases. Maintain responsive steering during board preparation. Budget individual model, shadow, neighbourhood-path and worker-message operations. If river clearance remains hot, index static segments conservatively and preserve the exact distance to the nearest bank, including widths, negative distances and off-cell segments. A single distance per hectare cannot resolve a narrow lane. Reuse paths only with valid land, obstruction, entrance, network and construction dependencies. Observe allocation and retention before pooling or dropping CPU data.

## P5 · Conditional spatial reuse

Open a separate design review only if P0–P4 still miss the targets and paired profiles identify repeated rebuilding of unchanged overlap as a dominant residual cost. First measure reusable terrain strips or static distant batches. Require a bounded memory model, invalidation rules, boundary ownership and proof of matching shadows, lighting, picking and deterministic returns before proposing general building chunks. P5 is outside this branch and is not a prerequisite for C4A.
