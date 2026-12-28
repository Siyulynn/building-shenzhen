# Campaign 3D · Phase B roadmap

**Status, 2026-12-27.** Phase A brought Parts 7A and 7B into the streets branch, A.1 corrected geometry and measurement, and B1, B2 and B4A are built. What is left below is optional. The user chose this order on 2026-12-27: buildings, then trees and lamps, then night. The [Part 3.5 pilot](campaign-internal-roads-plan.md) now paints straight industrial joins. All further paths and rain wait. Merging into main is a separate release decision.

The [whole-scene budget](campaign-3d.md#1-fixed-views-and-performance) still applies. On the Windows laptop the default SwiftShader overview takes 4 to 5 s cold, over its 3,500 ms limit, and passes warm. SwiftShader draws without a graphics card, so it stands for no player's machine. **Proposed, not yet agreed:** judge each step by the [hardware check](../../../scripts/campaign-3d/README.md#windows-hardware-shader-check) (about 2 s to first paint and 10 ms warm on that laptop's own graphics), and use SwiftShader only to catch a step that makes the scene slower than the step before it. Until that is agreed, the software limit stands and its miss is recorded on each comparison. Compare each backend only with itself.

## Delivery sequence

| Order | Deliverable | What must be true before moving on |
|---|---|---|
| A.1 (built) | Continuous road ends, junction walkers, railway crossing, benchmark checks | Inspect actual geometry and verify hardware and software separately. |
| B1 (built) | Old-town and village facelift, roof definition, varied rooftops, works stages | Keep restrained colours, existing silhouettes and clearances. No date branching, no sim changes. |
| B2 (built) | Trees, street lamps and civic detail | Share lamp coordinates with B4A. |
| B4A (built) | Blue hour, windows, street light pools and the view setting | Preserve legibility and lighting continuity across detail levels. |
| 3.5A (pilot) | Paint straight 5 m joins between aligned loading lanes | No bends, housing, shop access or road mechanics. Review the [measured coverage](campaign-internal-roads-plan.md) before expanding. |
| Later, optional: B3A | Surface classification, overcast and rain | Verify idle behaviour, material masks and Planning contrast. |
| Later, optional: B3B / B4B | Weather motion, water glints, landmark lighting and headlights | Benchmark each effect independently before combining. |
| B5 | Camera and tooling studies | Separate approval and profiling for each feature. |

All work reads the existing campaign. Preserve simulation, saves, RNG, drift, picking, active drafts and inspector behaviour. Keep cached shadows and the static path's idle behaviour. Localize new controls in English and Simplified Chinese, leave place names bilingual, and keep existing user settings usable. Retain a development switch for comparing each new treatment with the last accepted baseline.

## A.1 and the industrial pilot after B4A

At a round end the carriageway and shoulder reach the diameter. Road markings stop short. At a junction the rendered slab and directional arm widths determine which pedestrian poses and shadows are hidden. Maintain free passage on the open side of a T. The Luohu railway kit owns the crossing rails, with its central truss and side approaches aligned to the train path. Preserve the separate footbridge. Test both sides of the viaduct opening.

Follow the [3.5 spec](campaign-internal-roads.md) and [implementation steps](campaign-internal-roads-plan.md). Use existing ground textures, a bounded world-space decision and Part 3 reservations. A painted lane confers no municipal access. Check `loading-lanes`, `shared-courts`, `luohu-frontage`, Dongmen and the edges of the live board. Do not make B1 depend on finding a commercial back door where none exists.

## B1 · Buildings and construction

- **Dongmen dynamic refurbishment pilot (renderer-only, prior to [dongmen-redevelopment](dongmen-redevelopment.md)).** Prevent later hosted landmarks such as Guanghua Building (1990–92) from sitting amid wholly untouched 1979 rows without inventing floor area, storeys, demolition or calendar-date rules:
  - Use the share of 475,000 m² reached by completed physical shop floor in **playable Area 1** only, capped at 1. Attribute each record by cell with `playableAreaOf`. Count only `shop` with `!building && m2 > 0`. This is a neighbourhood proxy for trade around the surviving rows. The [sampled market anchors](dongmen-redevelopment.md#measured-starting-point) had no recorded shop floor. Shops elsewhere cannot trigger or reverse a refit. Clearing local shops can reverse one because the renderer keeps no history. Never read dates, planned uses, offices or village ratios.
  - The cap is a drawing choice. Bundled checkpoints on `5bae12d` have 0, 146,836, 156,968 and 449,691 m² locally in January 1984, October 1987, January 1988 and January 1992. This keeps the final checkpoint near its earlier 95% signal. All 158,811 m² in January 1984 are in Area 2, so Dongmen stays unchanged then as at opening.
  - Assign deterministic, monotonic cosmetic states (`original → facade → parapet`) per traced shell ID by frontage priority (`arcade > streetShop > interior`):
    - `facade`: fresh pale render on the upper wall (an artistic choice, no source dates one of these fronts), crisper glazing and painted enamel fascia on the existing pitched shell.
    - `parapet`: adds a street-facing flat tiled parapet fascia ("穿衣戴帽") strictly inside the existing pitched ridge height and behind the original eave overhang, keeping the grey-tile pitched roof behind it. A parapet that faces away from the camera takes the roof's colour. Keep the exact footprint and storey count, and all Part 3 `marketFronts` awning clearances untouched.
  - Keep `dongmenStyle(h)` pure, preserve `OldHouse` object identity across board refills, and keep distant massing consistent via `resolveHouseArchitecture`. Provide a `?refit=off` development switch to compare against unrefurbished shells.
- **Autonomous village refurbishment and rebuilt detail.** Drive an intermediate `facade` refurbishment band on non-market village houses (both traced settlements and generic settlement plots) monotonically from `scene.villages` (`ratio > OPENING_FLOORS`) ahead of the `rebuiltFloors` lift threshold, so villages move smoothly from weathered 1979 walls → refreshed pitched houses → flat-roofed concrete rentals. On rebuilt traced village houses (`flat: true`, near/mid bands), add compact rooftop water tanks and ground-floor roll-down shutters inside the existing instanced batches (zero extra draw calls).
- **Dongmen roof finish.** Improve pitched-roof definition with subtle ridge highlights, small value changes and readable eaves in the existing instances. Start from the resolved wall and roof colours in [campaign-architecture](campaign-architecture.md). Retain grey tile as the dominant roof surface. Keep stronger accents on shop cloth and signs. Preserve traced geometry and shop clearances.
- **Built, 2026-12-27.** `campaign-rooftops.ts` picks each flat roof's stair heads, lift room, tanks and ventilators from the building's own id and family, and leaves about one roof in six empty. The middle of a roof stays clear in a block that holds a clinic or police station. A building site shows graded ground, then a ground slab, then its poured floors on columns, with a bamboo scaffold up close. Distant sites draw as one concrete block. All of it is illustrative.
- **Slabs.** Use stable family-specific choices for parapets, stair heads, tanks, lift rooms and vents. Include an empty option. Use footprint checks and omit details below a useful screen size. Keep the roof distinct from façade trim. Do not infer a construction year from a cohort or change heights to suggest later redevelopment.
- **Works.** Give `yard` and `frame` consistent grading, slab and scaffold silhouettes in `campaign-model.ts` and `pilot/fabric-three.ts`. Use only existing recorded stages. Verify paused sites and active tool markings. Leave rotating cranes and precise work history for Part 6.
- Compare `overview`, `dongmen-arcades`, `dongmen-arcades-1984`, `dongmen-arcades-1988`, `dongmen-arcades-1992`, `guanghua-1992`, `luohu-1988`, `shangbu-1987`, `loading-lanes`, `village` and `wide-1988`. Check that refurbishment, weathering and accessory choices survive reload and detail changes without a renewed roof-colour patchwork.

## B2 · Trees, lamps and public buildings

Try softer crowns, warmer greens and a restrained mixture of fuller shade trees and palms. Improve silhouette before adding density. Keep simplified distant crowns. Place avenue trees only where junction sight lines, gates, overhead structures, walkways and loading access permit them. Clinics and police stations now stand inside ordinary blocks, marked by a sign on the wall and a cross or a blue board on the roof ([needs and mood](needs-and-mood.md)). No rooftop detail, tree or lamp may cover those marks. Vary the roofs of the older separate clinics without losing the cross.

Derive lamp anchors in world metres from completed street geometry and the final clearance layout. Use stable IDs, one owner per shared boundary and the same anchors for visible poles and B4A light pools. Internal paths, if 3.5 is ever built, get no lamps of their own. Compare missed entrances, blocked turns, repetitive clinic symbols, close triangles and both opening wide zooms.

**Built, 2026-12-27.** All of it is illustrative: no claim dates a street lamp or places an avenue tree.

- **Trees.** Near crowns have a fourth lobe and are lit as one rounded mass, and every crown is a warmer green. Avenues mix palms with broad shade trees. Other paved streets in town are mostly shade trees. Trees stay where the clearance rules already allowed them.
- **Lamps.** `streetLamps` in `campaign-lamps.ts` is the only list of lamps, for the posts and for B4A's light pools. Each has an id (road square and side), a place in world metres and the direction of its arm. They stand 2.4 m off finished paved streets, alternating sides every 50 m, once the city has closed in on that road. Junctions, road ends, bridges, level crossings, works, opening roads and the traced market have none. A lamp moves 6 m for a door, drive or building, or is left out. Below 0.8 px/m the posts aren't drawn, but trees still keep clear, so nothing jumps with zoom.
- **Separate clinics.** The cross is on one wing only, on either side. The other wing has a stair head with skylights or a tank, and a covered way joins the two. Hospitals keep a cross on both wings.

## B3A · Surface identity and first weather

Use [daylight](campaign-daylight.md) presets and [water](campaign-water.md) as the static reference. Preserve Golden Afternoon as the initial appearance. Prototype an overcast look and optional rain. Allow a shared set of per-view uniform values for night amount, rain, wetness, cloud cover, sun direction and horizon colour. Update values in place. Keep shader variants stable across presets, evaluate derivatives and implicit texture gradients outside divergent branches and test programs before and after toggles.

Build an explicit low-resolution classification mask from the same surface operations as the paint. Distinguish water, road and paving, earth, and vegetation. Give roofs material roles directly. Include 3.5 corridors and match board and horizon coordinates. Measure added bake work, texture memory and uploads. Avoid classification by colour thresholds. Use a dry fallback if a mask is unavailable. Verify wet roads, matte farms and distinct graded earth.

Pilot one camera-relative `LineSegments` rain batch. Keep streak count adjustable. Pause motion for reduced motion, hidden views and inactive effects. Provide a static look with zero redraws at rest. Verify contrast against all Planning layers and construction cues. Treat suggested frame costs as hypotheses until measured.

## B4A · Readable night

- **How the player turns it on.** One **View** / **景观** choice in Settings, **Day** / **白天** (the default, today's light) or **Evening** / **傍晚**. It is remembered like the other settings, changes only the 3D picture, and never follows the calendar. Overcast and rain join the same choice if B3A is built. Until B4A ships there is no setting.
- B4A owns its own night uniform and does not wait for B3A's surface mask.

- Start with cool blue-hour hemisphere and directional light. Use zero dynamic point lights. Check zone boundaries, routes, review marks, water and tools in both presentations.
- Give `WallBatch` stable per-bay and per-floor emission gated by its glass role. Test the seed and bay rhythm through zoom. Supply compatible treatment for detailed buildings, old houses, landmarks and distant masses. Darken distant aggregate glazing smoothly to avoid whole districts switching on at a detail threshold.
- Cache `powerView().areas[].share` on state change. Use it to modulate illustrative area-wide intensity. Never infer vacancy, disconnection, exact outage or household service from a single window. Compare controlled low and high shares. Include an area with no recorded demand.
- Pilot a 256 × 256 top-down light texture anchored in world space. Stamp only existing B2 lamp anchors, clip spill at obstructions and test both tile edges. Measure resolution, upload frequency and memory before committing to the size. Verify a stationary toggle does not rebuild buildings or rebake terrain. Record any required shadow refresh separately.

**Built, 2026-12-27** (`campaign-night.ts`, and the `evening` preset in `campaign-daylight.ts`). All of it is illustrative.

- **The switch.** Settings has View: Day or Evening, remembered in the browser and starting on Day. Day keeps its own shaders, so it draws as before. Evening gives the same materials a second shader. The switch compiles those once and rebuilds no building, ground or shadow. After the first Evening, both variants keep the same lamp uniform entries because Three.js may reuse a cached program with the last compiled variant’s bindings. Test both starting orders with full-frame pixel comparisons in Luohu.
- **Windows.** About half the panes are lit, always the same ones. Their brightness is a quarter plus three quarters of the area's recorded power share, or nothing where an area has no supply at all. An area with no recorded demand has a full share. Land outside the playable areas has no record and gets a fixed 0.7. Panes melt into patches and then into an average as they shrink, on the board and beyond it. Distant buildings opt into windows. Stacks, water tanks, park proxies and unfinished frames stay dark. A grouped block follows its largest member by volume. Only landmark boxes drawn as glass carry distant panes.
- **Lamp light.** One 512 × 512 map, seen from above, is anchored in world metres to the lamps in the picture. It holds brightness and ground height, so light reaches the road, the ground and the foot of a wall but not a roof. Each texel checks the segment from the lamp head against oriented wall footprints, including narrow obstacles, traced houses, industrial annexes, landmark solids, civic buildings and station halls. Open yards and frames let light through. This is a plan-view approximation. The texture filter can soften a shadow over a texel. 256 was too coarse at the widest zoom, about 10 m a pixel against 5 m. It takes 1 MB and is uploaded only when the model is rebuilt.
- **Left out.** Lamps beyond the detailed board, vehicle headlights, and light on people, vehicles and trains.

## B3B and B4B · Optional effects

Evaluate cloud shadows, masked water glints, a second daylight preset, landmark uplighting and vehicle headlight dots one at a time. Keep the static 7B water fallback. Defer storm flashes and event-driven weather to a separate accessibility and event review. Do not add a reflection camera or a light per vehicle. Compare idle work, animated frames and shader count with each effect off and on.

## B5 · Separate investigations

- Scope 90° yaw as a separate milestone. Audit missing faces, distant massing, horizon coverage, directional water strokes, terrain occlusion, picks and exact return to the planning focus. Consider a low inspection angle afterwards.
- Add tapered or lofted landmark helpers and arbitrary camera scouting only for a named asset or investigation needing them.
- Consider a quality governor only after sustained pan and animation measurements on actual devices. Exclude first paint and shader warmup from downgrade decisions. Preserve a repeatable fixed-quality path for comparison.

## Verification for every delivery

Run the focused tests, full project check and playable build. Record fixture and revision, matched captures, first paint including readback, seven warm repaints, draw calls, triangle count, horizon contribution and resource lifetime. Check City and Planning, stationary toggles, direct versus return captures, draft retention, reduced motion and the existing fallback. Check hardware shader programs and backend after any material change. Preserve earlier captures and report failures and unsupported views explicitly.
