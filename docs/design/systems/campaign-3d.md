# The playable city in 3D

**Joint baseline.** [C1 neighbourhood ground](campaign-c1-neighbourhoods.md) and [C2 architecture across zoom](campaign-c2-architecture.md) extend Parts 3 and 5. [B3A weather](campaign-b3a-weather.md) uses the [same surface decisions](campaign-ground-surfaces.md). The [joint reference](../../../scripts/campaign-3d/joint-baseline.md) precedes [C3 industrial silhouettes](campaign-c3-silhouettes.md) and its [implementation plan](campaign-c3-silhouettes-plan.md). See the [delivery sequence](campaign-3d-phase-b.md#delivery-sequence). This plan covers the live campaign in `apps/slice-ui`. The standalone atlas and modern stress viewer keep their own presentation.

[City building](city-building.md) owns picking, tools, relief and the shared controller. Keep the simulation, save format, order queue and 2D rules unchanged. Keep existing evidence statuses intact. Scenery reads the same campaign state and never consumes simulation randomness.

## 1. Fixed views and performance

**Next on main.** After C3F, complete the [navigation performance spec](campaign-navigation.md) and [implementation plan](campaign-navigation-plan.md) through P4 before C4A. Start with P0 measurements and P1 continuity on `perf/campaign-p0-p1`. Keep native resolution. P5 spatial reuse requires separate evidence and approval.

**Camera motion.** Keep the existing drawing buffer scale during navigation. Pan around the grabbed terrain point, preview wheel and UI zoom, then settle after 130 ms of quiet. A drag that rests for 200 ms with the button down fills in the same way. Hovering with a tool or opening a panel redraws only the planning ink and keeps the replacement under way. A new month or a change of light still paints at once. WASD or the arrow keys pan at a steady 560 px a second and + and − match the zoom buttons. While a key is held, the worker prepares the board about 1.2 seconds ahead and swaps it in under the moving camera. The keys work only while nothing covers the map, never while typing, and stop for a mouse press. Keep picking tied to the displayed board. During motion, show simplified buildings where the current board omitted detail. Building coverage ends at the loaded board. The [ground cache](campaign-navigation.md#p1-ground-cache) carries current land colours and the river beyond it, with coarse relief for an immediate fallback. The worker sends layout and door assignments first so model and shadow preparation can overlap terrain painting. Keep the displayed shadow intact until the replacement terrain, wet roles and model are ready. Only the latest matching replacement can publish. Direct jumps and inspection zoom still request an exact frame. See the [drag and release measurements](../../../scripts/campaign-3d/camera-review.md) for remaining pauses and the staged fallback.

**Initial harness.** The [development runner](../../../scripts/campaign-3d/README.md) captures a named baseline and compares candidates through Playwright against local Vite. PNGs, differences and measurements go under ignored `build/campaign-3d/`. Never overwrite a baseline during comparison. Keep the runner, test hooks and profiling out of the production bundle.

1. Load the real slice, seed 1, with `newSession` or `sessionFromSave` and the bundled checkpoint. Build the scene through `sceneOf` and open `createLiveView`. Use the [R19 camera and timing protocol](city-building.md#matched-views-and-performance-gate). Set the focus and zoom before first paint at 1280 × 720 CSS and buffer pixels, DPR 1, reduced motion, no panels, selection or active tool. Start on `land_use`. From step 2 capture the same camera in both presentations.
2. Pin Chromium and SwiftShader for comparisons. Record revision, browser and renderer, fixture identity, input checksum, date, focus, scale, presentation, layer and motion setting. Wait for a completed paint with the static crowd pose. Fail visibly on a missing save, wrong date, blank canvas, WebGL fallback or console error in the renderer.
3. Reuse the four R19 camera positions. For the road, use the first quarter after the [direct action sequence](../../../apps/slice-ui/test/r18-campaign.test.ts). That run now ends before station completion. For the station use the January 1984 checkpoint at the same site (353,370) with the same attachment (354,370). Establish a fresh station baseline because the surrounding city differs. Add these visual checks. Focus uses cell coordinates and scale uses CSS pixels per metre.

| Campaign state | Focus | Scale | Inspect |
|---|---|---:|---|
| January 1979 opening | 385,375 | 3.5 | 东门 Dongmen arcades, theatre entrance and roof joins |
| January 1984 and January 1988 | 387,381 | 1.24 | 罗湖 Luohu forecourts, Guomao construction and completed tower |
| January 1984 and October 1987 | 355,378 | 2.1 | 上步 Shangbu workshops, road edges and landmark placement |
| January 1988 | 387,381 | 0.48 | Detailed board edge, railway, river and distant ground |

Read `shenzhen-1984-01-checkpoint.json`, `shenzhen-1987-10-checkpoint.json` and `shenzhen-1988-01-checkpoint.json` from `data/saves/` via `readLater` in `load.ts`. The menu shortcut table omits October 1987. After `setScene`, call `zoomBy(scale / 1.24)` then `jump(focus)` before the first frame. Verify camera centre and scale on a slope, since zoom anchors to the picked terrain.

Use the January 1992 checkpoint for Guanghua. Keep the date of each source save intact. Compare each fixture against its own baseline. Cross-date pairs illustrate growth and can expose existing placement changes.

**Acceptance.** Two captures of an unchanged build on the same host must agree. Calibrate any pixel tolerance from repeat captures and record it. Flag larger changes for side-by-side review at native size. Prove the comparison detects a deliberately missing ground layer. Repeat after panning away and returning, zooming across both detail thresholds and reloading. Check matching cell picks and stable geometry, including an upland slope and a water crossing. Resolve unexplained differences before promoting new baselines.

Time through a synchronous one-pixel readback, resetting renderer counters before drawing so the shadow pass is included. Measure first paint including shadows and the median of seven warm repaints with cached shadows. Report blocking draw time separately from frame rate. Keep R19's four fixture targets of ≤64 calls, 500,000 triangles and 3,500 ms on first paint and ≤32 calls and 250,000 triangles warm. Warm median limits are 350 ms for overview, 300 ms for village and 180 ms each for road and station. Require zero redraws at rest on the static path.

Record current misses before adding detail. [R21](city-building.md#hills) recorded 309,146 warm triangles at 0.5 px/m and 334 ms at 0.83 px/m. In the far band, test omitting subpixel `dark` opening instances in `campaign-houses.ts` and window quads in `campaign-model.ts`’s `silhouette()`. Check door contrast and market frontage. Separately test dropping fine trim from shadow casters on shadow refreshes. The openings already cast no shadows, and caster changes cannot recover warm triangles with cached shadows. Preserve planning feedback and rerun the same views after each step. Report additional stress views separately. Never silently loosen a limit or count a pre-existing miss as a pass.

Proposed check for the existing pre-slice A zoomed-out gate. Require ≤250,000 warm triangles at the opening overview focus at both 0.5 px/m and the 0.48 minimum. Track the dense January 1988 wide shot separately. Report draw counts, timing and visual quality together.

### Proposed runner extensions for landmark and shader work

- Keep named fixtures and `--only` for regression checks. For scouting a landmark, accept an optional `--at X,Y,PX_PER_M` on one selected fixture, using campaign cell coordinates and the existing orthographic zoom range. Record the resolved camera and save in the manifest. Reject mismatched comparisons. Promote repeatable views to named fixtures. Leave time and tilt controls until those features exist.
- Before introducing the wall shader, add a separate Windows hardware check alongside the [SwiftShader baseline](../../../scripts/campaign-3d/baseline.md). Launch with the browser's normal graphics settings. Record browser build, reported adapter and backend. If hardware or the intended backend cannot be confirmed, mark that coverage unavailable. Never compare hardware timings against the software baseline.
- On the same machine, compare the simple and shaded paths on first use in fresh browser sessions and on revisiting a dense view. Record time to first completed paint, program count, errors and context loss. Keep this end-to-end timing separate from an optional program build probe. Where [parallel compilation status](https://developer.mozilla.org/en-US/docs/Web/API/KHR_parallel_shader_compile) is available, time from submission until completion is observed by polling. This includes scheduling delay. Report unavailable data explicitly. Avoid forcing synchronous status queries in the live render loop.
- Investigate a reproducible first-use slowdown against the same backend before rollout. Fail the shader check on compile or link failure, context loss or missing output, even if fallback masks it. Separately force a failure and verify recovery to simple materials or the existing 2D fallback with the selection and draft intact.

## 2. City and planning views

**Player outcome.** Enter 3D to see the city as built. Start drawing a zone and its legal boundary becomes clear. Cancel and the same intersection returns, still selected. A player can keep the planning colours on while inspecting a district.

**Controls.** Add a keyboard-accessible pair beside the live view controls, **City** / **城市** and **Planning** / **规划**, with a visible active state and focus. Show only the chosen language, keep bilingual places, the illustrative caption and the current tool instructions. Give one contextual hint on first use, “Planning colours appear while you build.” / “建设时自动显示规划颜色。” Keep the six-step opening intact. In a forced view explain the reason beside the active control and disable only the choice that would hide required information.

**State.** In `apps/slice-ui/src/`, keep a session-local 3D preference in the UI, initially City. Derive the effective presentation in `main.ts` and pass it through the live adapter. Keep the chosen map layer independent. Resolve in this order, recomputing from active tasks so nested reviews unwind correctly.

| Situation | What the player sees |
|---|---|
| A lesson, draft, build tool, review or inspector focus requires a layer | Show the requested layer and its legend. Preserve the authoritative preview, legal extent, exclusions, grid where needed and any review marks. A road preview need not paint every zone. |
| Player explicitly opens an analysis layer | Show that layer alone with its legend. Returning restores the prior presentation. Choosing City closes optional overlays. Carry an explicit analysis across a camera switch. |
| Planning chosen | Show the selected planning layer, initially Plan. Preserve [Plan, On site and Infrastructure](zoning-and-redevelopment.md#6-shared-inspector-and-zoning-lessons) and the inspector's return behaviour. |
| City chosen | Hide the area wash, full-cell zoning colours, permanent tile outlines and their legend. Keep selection, queued actions, active works, waits, warnings and guidance. |

**Tool defaults** when no lesson or review requires a specific layer, using [the actual tools](../../../apps/slice-ui/src/tools.ts).

- `zone`, `service`, `shape`, `change` and `sell` require Plan (`land_use`) with zone boundaries.
- `road` and `erase` retain the chosen presentation. Show the relevant grid, water, exclusions and legal or blocked target without forcing a zone wash. Mark the affected order or cells before removal.
- `power`, `station` and `facility` retain the presentation with placement and connection cues. `bus` adds stops and routes. `select` imposes no layer.

A temporary switch never overwrites the preference. Completing or cancelling the last task restores it. Retain focus, quote, undo history and suspended gestures through 2D ↔ 3D. The 2D sheet keeps its own appearance. Preserve the existing fallback on WebGL failure.

**Implementation.** Remove the final zone rectangles and outlines from `campaign-ground.ts`. Keep the physical ground, paths and surface changes. Use `scene.ts` for state-derived colours and `campaign-model.ts` for one ground wash at a time, plus the separate legible marks above roofs. Preserve works-stage distinctions, public-place exceptions, ridge masking and the simulated water boundary while building. Refresh ink and legend on a toggle without rebaking terrain, rebuilding houses or invalidating shadows.

In `planningInk`, outline Plan perimeters once along edges where zone IDs differ, including adjacent zones of the same use and edges against unzoned land. Consult neighbours outside the board. Mask outlines like the wash behind ridges. Reserve internal cell lines for tools. Keep `scene.state` identical through a stationary `LiveView` toggle. Time both presentations separately with seven `setScene` calls each, including the ink rebuild on every call.

**Pass.** Test the precedence table and the same road, blocked zone and mid-split review in both languages at 1280 × 720, with pointer and keyboard, guidance on/off. Compare selected cell, queue, invalid reasons and price before and after cancelling, committing, changing camera and recovering from WebGL failure. Verify that stationary toggles replace only presentation resources. Capture a planned change of use where the old factory remains visibly in place.

## 2.5. Named places, hosts and the register

Steps 1 to 4 are built. [Spec, implementation sequence and acceptance tests](campaign-landmarks.md). Resolve named places once for the campaign, list them by tile and across the city, and locate them using the existing camera. Keep a tenant separate from the building it occupies. This is the read-only foundation for Parts 3 and 5. Dedicated shots stay deferred.

## 3. Connect buildings to streets

**First comparison.** Start with the Luohu commercial frontage and a Shangbu factory. At neighbourhood zoom the player should be able to trace the approach from street to door. Extend the same placement rules to the other families once these two read clearly.

| Existing site | Ground treatment | Close detail where space allows |
|---|---|---|
| Commercial block or landmark | Paved apron aligned to the entrance, path to a reachable frontage | Shade trees, steps and awnings |
| Factory | Shared working yard with an open loading approach | Gate, wall segments, stored materials |
| Housing compound | Connected walks and a common court | Bicycle shelter and planting |
| Village or market row | Narrow worn paths following existing lanes | Thresholds, small gardens and shaded arcade edges |
| Civic building | Approach following its actual orientation | Planted edges and entrance court |

**Implementation.** From `live-city.ts` plots, landmark footprints, entrances and `campaign-streets.ts` centrelines, derive one read-only layout for paint and props. Prefer recorded attachments, then a clear nearby frontage. If none exists, stop at the yard. A drawn path grants no access or service. Key variation by stable site or plot identity in world metres. Reserve footprint, gates, road clearance, rail, bridge approaches, water and works first. Clip hard surfaces to available land, join adjacent paths, omit obstructed props and sample terrain for every base. Use neighbours beyond the visible edge to keep shared boundaries stable.

Read a one-cell halo (`LIVE_RADIUS + 1`, clipped to the map) for immediate road and plot adjacency. Clip live output to the original 25 × 25 board. Preserve wider queries and the three-cell inset in `entrances.ts`, which owns village approaches and forecourts. Reserve those paths first and keep `doorsteps()` as their sole painter. Feed the shared layout to `yard()` and `alleys()` so they join reserved entrances and verges without duplicating aprons. Respect existing civic and spare-land treatments.

At 0.8 px/m each terrain texel spans 1.25 m. Bake wear and broad surfaces at least 2.5 m wide into the existing texture. Use batched geometry for narrow kerbs, steps, walls, gates and awnings, and tree instances for planting. Drop trim first at distance. Keep unformed land, reserves and empty serviced plots distinct. Use current works stages only.

**Pass.** Check rotated plots, an isolated factory, a slope, a riverbank, a shared court and a road under construction. Test clearance and stable positions after reloading, panning across a board edge and changing a neighbouring plot. Inspect matched images for entrances opening onto walls, floating props, repeating square lawns and field lines beneath paving. Compare both presentations against step 1.

**Landmark clearance.** Derive a shared list of numeric footprints and reserved approaches from the existing landmark placement and frontage layout. Account for rotation and every occupied cell. Use the same exclusions for ordinary infill, planting and props. For small standing landmarks use their actual envelope so nearby houses survive. Consume the Part 2.5 placement records. Keep whole-square clearing only for existing legacy replacements. Bind hosted frontage before generic shop detail, leaving the host shell and neighbouring bays intact. Keep figures out of solid walls without cutting their routes, erasing public paths or clearing traffic under a bridge deck. Test a watchtower, a rotated entrance, a multi-cell station and a bridge. No new simulation occupancy or worker infrastructure.

## 3.5. Internal circulation

**Straight industrial pilot built.** Follow the [internal roads spec](campaign-internal-roads.md) and [implementation plan](campaign-internal-roads-plan.md). The pilot paints straight continuations between serviced industrial yards in the same zone. C1 can test housing walks after a coverage audit. Commercial service connections remain deferred. Keep circulation as ground paint, independent of the road graph, access, capacity and saved state.

## 4. Continue scenery beyond the board

**Built, 2026-12-26.** What stands, and where it differs from the plan below:

- `campaign-horizon.ts` holds the ground. The board's own painter (`ground()` in `campaign-ground.ts`) paints it at 0.25 px/m in 800 m tiles, as they come into the picture. A treatment added to that painter reaches the distance with no further work. Roads and shadows are paint there, so they take no draw call. The railway already drew itself past the board.
- `campaign-distance.ts` holds the buildings and trees. `deriveLiveCity` gives the same plots for squares off the board, so a building keeps its place, height and stage when the board reaches it. Each is a box with the three faces the fixed camera sees. Building sites show two end walls. Trees are flat crowns.
- Two draw calls and at most 15,000 triangles, ground included. When a wide screen runs out, the nearest squares keep every building, farther ones get two blocks each, and trees come last. Their crowns and shadows are painted on the ground as well.
- Ground beside the board shares its 25 m points. Squares along the railway and over the sharpest ridges use the 25 m lattice too, and four level squares join into one. A skirt hangs from the board's edge.
- What is drawn depends on the city, the centre square and the picture's size to the next 100 m. A pan and a jump to the same place match exactly.
- While a build tool is out, a dashed line marks the board's edge. A press past it moves the camera, and the hint stands beside the pointer.
- The board stops at the map's own edge. Scenery now fills the strip beyond, which used to be empty.
- Planning colours still end at the board. No people or vehicles move past it, and park and compound trees draw as before.

**Player outcome.** At the widest zoom a river, rail line or developed street continues into the distance. Panning does not reveal a moving rectangular cut in the landscape.

**Implementation.** Keep the 25 × 25 live board, orthographic camera, pick limits, minimap footprint and 25 m terrain lattice. Extend `campaign-horizon.ts` with a coarse, non-interactive band inside its existing reach. Start with continuous water, road and rail traces. Then add grouped roof masses for existing development and simplified tree belts where the budget permits. Draw no queued development in the distance. Use the same campaign cover, world coordinates, river traces, transport joins and surface samples at both sides of the seam. Unknown land stays subdued.

Give each feature one owner at the join. Clip line segments to a shared endpoint, align mesh heights and retain the buried skirt. Thin minor details with stable world keys and blend colour into the existing haze. No distant crowds, shadow casters, activity marks or decorative picks. Keep the live boundary apparent during placement. Outside it, show “Centre the view here to build” / “将此处移至画面中心再建设” and queue nothing. Allow moving the camera there normally.

Reuse the existing far, middle and near bands in `campaign-lod.ts`. Preserve roof profiles, landmark position, orientation and construction stage across bands. Simplify only details that become too small to read. Retain batches within the pan margin, rebuild distant geometry on relevant state or board changes, and release replaced resources.

Match the horizon's inner edge to the board's 25 m vertices before transitioning to the 100 m grid. Test that coarse triangles never protrude over a convex ridge. Cull distant groups against the projected view plus the retained pan margin. Proposed horizon allowance, **within** the whole-scene limits, is at most three calls (terrain, routes, grouped roofs and vegetation) and 15,000 submitted triangles per view, including existing terrain. Measure at 0.48 and 0.5 px/m. Cut optional massing first if either budget fails.

**Pass.** Pan in four directions and back at minimum zoom, cross the board refill margin, then cross both detail thresholds (1.5 and 2.75 px/m) in each direction. Check a river crossing, ridge, railway, dense street, map corner and wide display. Reject visible gaps, duplicate roofs, disappearing routes within recorded coverage, changed picks or steadily growing resource counts. Compare identical final cameras after direct jump and pan.

## 5. Make districts recognisable

**Dongmen autonomous redevelopment is deferred.** [Autonomous commercial redevelopment](dongmen-redevelopment.md) is parked until after Parts 3 and 5 (for Chapter 4 / Part 6). Parts 3, 5, 7A and 7B remain strictly renderer-only and preserve the simulation, saves, RNG and drift rows unchanged.

The [architecture specification and rollout](campaign-architecture.md) own area, period, continuity and kit selection. Part 3 owns the location and usable extent of each approach, opening, canopy and yard. Its provisional materials and details are comparison samples. All new local styling belongs here. Part 4 landed on main in `2590b59`. Use its shared ground painter and distant building batches when integrating these changes.

Use the [Part 2.5 host and frontage rules](campaign-landmarks.md) when applying district kits. Compare each street with named details disabled and enabled. The ordinary fabric must convey district character independently.

**Prototype.** Compare one ordinary Luohu commercial block with one Shangbu workshop in daylight. Establish silhouette, ground floor, roofline and spacing first. Retain the existing named landmark kits. A player should recognise the two streets without zoning colour or a landmark in frame.

**Art direction to test.** Vary bay rhythm, materials, roof details and street edges within supported building types. Test Dongmen market rows with shaded arcades, Luohu podiums with differentiated shop bases, Shangbu long sheds with loading bays, rebuilt village housing with stair heads and tanks, and planned residential courts with repeated stair bays. These are visual hypotheses. For period or district-specific additions, record sources, claim IDs and uncertainties under the [evidence protocol](../../research/evidence-protocol.md). Supply bilingual content and a generic fallback. Select from the actual use, form, works stage and supported local data. A district never forces a tower, changes floor space or replaces surviving housing.

**Implementation.** Start with repeated window strips in `campaign-model.ts`. Emit wall faces once through a dedicated `WallBatch` alongside `Facades`. Supply local wall coordinates in metres, floor spacing, stable seed, material role and height above the building's own footing. Leave roofs, plinths and props in their existing batches and keep the shared `pilot/station-kit.ts` interface unchanged.

Borrow the `fwidth` filtering from `stress/modern-scene.ts`. Use `onBeforeCompile` on a shared `MeshStandardMaterial` to modify surface colour before lighting. Keep Three.js hemisphere lighting, cached shadows, fog and tone mapping in both paths. Fade subpixel mullions and plaster grain with screen-space derivatives. Use restrained base shading and soft contact at the footprint, checking the downhill plinth separately. Keep projecting roofs and balconies as geometry where they change the silhouette. Preserve existing power cues. Remove replaced window geometry only on the shader path. Leave old-town instancing in `campaign-houses.ts` alone until the comparison demonstrates a benefit.

Keep a simple material fallback and batch by shared material. No unique building textures, per-window lights or continuous redraw. Test shader failure, rotated walls, slopes, construction stages and zoom sweeps for shimmer, sliding textures, over-dark bases and visible detail changes. Compare GPU time where measurable as well as submitted triangles. A lower triangle count alone cannot justify a slower scene.

### Architectural continuity and shader checks

**Keep surviving buildings recognisable.** Give an unchanged site and building form the same palette, bay spacing and roof details across road resurfacing, rezoning alone, camera changes and save reloads. Use an existing stable identity, independent of the current date, zone paint, road class and visible array order. Compare the same surviving frontage before and after a road upgrade. Permit genuinely replaced structures to look different. Where only aggregate floor is known, keep a consistent illustrative style without claiming an exact construction date. [Construction](../../../packages/sim-core/src/systems/construction.ts) can merge cohorts and inherit an era. Neither that field nor the first frame a plot appears establishes a building's birth year.

**Wall material.** Compute derivatives on continuous local coordinates before repeating the pattern or taking branches that vary across fragments. Reuse those gradients for filtering. Keep implicit-gradient texture sampling out of divergent control flow, or supply appropriate explicit gradients where needed. Test the result while zooming past fine window bands. See the [GLSL ES derivative rules](https://docs.gl/el3/dFdx). Keep wall, glazing and trim roles separate from their colour so later lighting can distinguish them. No new night shader in this step.

## Parallel work and later features

Phase A integrated [7A daylight](campaign-daylight.md) and [7B water](campaign-water.md). B1, B2, B4A and the straight 3.5A pilot are built. The [Bike NYC review](campaign-3d-bike-nyc-review.md) led to the inspection tour and optional ambient comparisons. Leave extra ambient shading off.

The [Phase B and C roadmap](campaign-3d-phase-b.md#parallel-delivery) owns current ordering and the parallel split. The original numbers below identify subjects. C1, C2 and B3A are integrated. C3F retains village fabric until work starts. After P4, [C4](campaign-3d-phase-b.md#c4--commercial-identity-and-period-materials) follows with rooftop signs, facade materials and commercial lighting. B5A remains a separate feasibility audit. Chapter 4 owns the next decision on true redevelopment and ages.

6. **Construction and transformation.** Tie visible progress and pauses to recorded work. Keep queue marks and inspector explanations legible. For true building ages, first establish which surviving structure owns a completion date through aggregation, demolition and reload. Until then avoid inventing dates or saving renderer history.
7. **Atmosphere and water.** Compare seasonal light and haze at identical cameras. Keep simulated water boundaries and crossing rules fixed. Seasonal river levels require independent evidence and gameplay review if they affect land or access.
8. **Night.** B4A already shares lamp and pool anchors and uses a ground light texture with height fade. B4B considers commercial emphasis, landmark lighting and vehicle lights. Compare coloured district spill and a blurred haze sample only after measuring the simpler version. Test overlapping lamps of unequal heights, board recentering and low-end devices before choosing texture formats. Keep period colours evidence-based. Area supply can modulate the illustration. A dark window cannot establish vacancy, an idle firm or a disconnected household.
9. **Camera.** Add repeatable angles to the runner when rotation works. Explore a low inspection angle separately after checking hidden façades, terrain occlusion, picking and return to the same planning focus.
10. **Weather.** B3A uses the shared surface grid and explicit geometry roles. Let wet paving and tile catch restrained highlights, darken soil and vegetation with little sheen, and distinguish flooded paddies from dry banks. Test in both presentations so changing overlay colours never changes reflectivity.

**Asset choices.** Keep the existing kits. Add a profile loft or tapered rod only when a specific landmark needs it and existing shapes fall short. Check its silhouette, footprint and triangle budget at multiple zooms. Evaluate mesh cleanup for an individual cleared hero asset only if needed. Compare the original silhouette and shading before stripping attributes or quantising. No new general asset pipeline.

## Delivery and review

Keep small reviewable changes. For each step pair the visible change with its tests and record matched views, performance differences and any remaining failures. Keep the last passing implementation available for comparison.

1. Establish the capture command, fixtures and a measured baseline. If over budget, first cull subpixel openings and unnecessary shadow detail, then rerun the same shots before adding geometry.
2. Land presentation state and tests, then the ground and overlay changes together with controls, translations and guidance.
3. Land the shared frontage layout and clearance tests, then ground paint, then bounded props by site family.
4. Join terrain and routes before adding distant massing. Test camera movement and cost after each addition.
5. Compare the simple and shaded materials on the pilot blocks before extending supported families. Review district references and fallback behaviour with each extension.

### Original integration procedure for 5, 7A and 7B

1. One integrator joins Part 3 with Part 4 from main. Resolve board versus clearance halo, distant plots and shared ground first. Verify a single owner per object at the seam, board-only picking and the outside-build hint. Freeze the runner inputs, close views and wide return pans together. Capture two unchanged runs, record outstanding failures and tag the comparison revision in the report.
2. Split from that revision. Architecture owns building batches, market detailing and style data. Daylight owns light and fog calculations. Water owns river and surface paint. The integrator owns shared scene wiring, ground call sites, horizon, fixtures and runner switches. Agree those small hooks first. Each track can ship with the other two on baseline settings.
3. Use development-only switches for existing/candidate architecture, light and water. Compare each alone with the baseline, then all three together. If a combined shot fails, test the three pairs. Record settings in the manifest. Compare simple and shaded walls under the same light. Keep Planning, City, selected tools, reduced motion and fallback in the checks.
4. Hold the whole scene to §1 including cold and warm times. Keep the built horizon at two calls and ≤15,000 triangles. No separate allowances to add together. Recheck the combined revision after each merge. If it fails, revert the offending treatment to its fallback and keep the previous reference captures.

Run `npm run check` and `npm run build:play` for implementation changes. Expect identical simulation results, save data, RNG and drift rows. Investigate differences before accepting a baseline. The original 5/7A/7B pass excluded weather, camera rotation and new construction stages. The [current parallel plan](campaign-3d-phase-b.md#parallel-delivery) now governs the next milestone.

**Known issue to track.** Compare the Electronics Building at the same Shangbu focus across the 1984 and 1987 saves. The current [placement rule](../landmarks.md) can choose a different eligible cell as development changes. Record placement separately from rendering regressions. A persistent location needs its own ownership and save decision. Never pin it through camera history or a renderer cache.
