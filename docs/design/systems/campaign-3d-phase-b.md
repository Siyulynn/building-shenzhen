# Campaign 3D · Phase B and C roadmap

**Current direction.** C1 ground, C2 architecture and B3A weather now share [one measured renderer](../../../scripts/campaign-3d/joint-baseline.md) at `d214f57`. [C3F village clearance](campaign-c3-silhouettes-plan.md#c3f--keep-ordinary-village-fabric-until-physical-work-starts) is on main. Complete [P0 through P4](campaign-navigation.md) before rooftop signs. Continue [P0 and P1](campaign-navigation-plan.md) at native resolution. The [P1 ground cache and railway comparison](../../../scripts/campaign-3d/navigation-p1.md#cached-ground-and-railway) precedes route and skyline work. Keep the [additional ambient treatments](../../../scripts/campaign-3d/ambient-comparison.md) off. This roadmap covers the live campaign independently of the standalone atlas.

The [whole-scene budget](campaign-3d.md#1-fixed-views-and-performance) still applies. On the Windows laptop the default SwiftShader overview takes 4 to 5 s cold, over its 3,500 ms limit, and passes warm. SwiftShader draws without a graphics card, so it stands for no player's machine. **Proposed, not yet agreed:** judge each step by the [hardware check](../../../scripts/campaign-3d/README.md#windows-hardware-shader-check) (about 2 s to first paint and 10 ms warm on that laptop's own graphics), and use SwiftShader only to catch a step that makes the scene slower than the step before it. Until that is agreed, the software limit stands and its miss is recorded on each comparison. Compare each backend only with itself.

## Delivery sequence

| Order | Deliverable | What must be true before moving on |
|---|---|---|
| A.1 (built) | Continuous road ends, junction walkers, railway crossing, benchmark checks | Inspect actual geometry and verify hardware and software separately. |
| B1 (built) | Old-town and village facelift, roof definition, varied rooftops, works stages | Keep restrained colours, existing silhouettes and clearances. No date branching, no sim changes. |
| B2 (built) | Trees, street lamps and civic detail | Share lamp coordinates with B4A. |
| B4A (built) | Blue hour, windows, street light pools and the view setting | Preserve legibility and lighting continuity across detail levels. |
| 3.5A (pilot) | Paint straight 5 m joins between aligned loading lanes | No bends, housing, shop access or road mechanics. Review the [measured coverage](campaign-internal-roads-plan.md) before expanding. |
| Shared foundation (legacy coverage built) | [Surface roles and handoff](campaign-ground-surfaces.md) | Branch from the [tested parent](campaign-ground-surfaces.md#parallel-development-baseline). Use the [canvas-free replay](campaign-ground-surfaces.md#legacy-producer-and-first-rain) for wet integration. Validate combined coverage before shipping Rain. |
| C1 · built | [Neighbourhood ground](campaign-c1-neighbourhoods.md) · [plan](campaign-c1-neighbourhoods-plan.md) | Show courts, working yards and their entrances at ordinary zoom. Audit a short residential walk separately. |
| C2 · built | [Architecture at playing distance](campaign-c2-architecture.md) · [plan](campaign-c2-architecture-plan.md) | Read ordinary districts across close, medium, far and horizon views without shimmer or more distant faces. |
| B3A · built | [Overcast and Rain](campaign-b3a-weather.md) · [plan](campaign-b3a-weather-plan.md) | Day defaults, Auto is explicit. Recheck lazy Rain and fixed light controls on each geometry change. |
| B5A · parallel study | Audit four compass orientations | Record occlusion, missing faces, picking, return focus, water and horizon issues. No shipping camera controls yet. |
| C3A–E · reviewed | [District silhouettes and compounds](campaign-c3-silhouettes.md) · [plan](campaign-c3-silhouettes-plan.md) | Compare supported variants against ordinary neighbours. Preserve footprint, floor area, heights and evidence boundaries. |
| C3F · built | Retain homes and lanes through idle plans | Clear only on physical work or an existing exclusion. Preserve market rules. |
| P0 · first branch | Entry and navigation benchmark | Separate chapter wait, actual submissions, individual stalls and settlement. |
| P1 · first branch | Navigation continuity | Start with the railway. Verify ground edges, crossings, principal roads and distant silhouettes in motion. |
| P2 | Horizon preparation | Bound individual steps, compare worker tiles and measure the first draw after upload. |
| P3 | First interactive view | Overlap first terrain and targeted shader preparation where supported. |
| P4 | Sustained movement | Profile held keys, exact river queries, pedestrian paths and resource reuse. |
| C4A · after P4 | Rooftop signs | Check evidenced commercial hosts and skyline legibility in Luohu. |
| C4B | Period materials | Compare tile, plaster and concrete finishes under the same lighting. |
| C4C | Commercial lighting | Use the accepted daylight hosts and existing power state. |
| Parallel performance study | Shadow casting and memory | Profile camera release and retained resources at native resolution. |
| B4B / B3B · later | Landmark uplighting, headlights, moving clouds and water glints | Test individually with a static fallback and profile motion separately. |
| Chapter 4 / Part 6 | Surviving ages and redevelopment | Establish ownership of dates and replacement stock before considering migrations or economic changes. |

## Parallel delivery

1. **Reference.** The C1/C2/B3A split is complete. Keep the [shared surface contract](campaign-ground-surfaces.md) and compare to the [joint control](../../../scripts/campaign-3d/joint-baseline.md). C1 owns accepted ground and paths, C2 the wall filter and B3A the weather response.
2. **Visual sequence.** Complete the [navigation programme](campaign-navigation-plan.md) through P4 before C4A. P5 requires a separate decision only if measured overlap still dominates missed targets. It does not gate C4A. Establish the sign hosts and daylight appearance before C4C. Keep C4B comparisons on a fixed sign baseline.
3. **Independent work.** Profile shadow and memory costs on the same accepted scenes. Keep timing runs separate from visual captures and the full project check.

All work reads the existing campaign. Preserve simulation, saves, RNG, drift, picking, active drafts and inspector behaviour. Keep cached shadows and the static path's idle behaviour. Localize new controls in English and Simplified Chinese, leave place names bilingual, and keep existing user settings usable. Retain a development switch for comparing each new treatment with the last accepted baseline.

### Shared file ownership

| Owner | First deliverable | Coordination boundary |
|---|---|---|
| Integrator | Tested [surface interface and seam fixture](campaign-ground-surfaces.md#handoff-fixture) | Own common entry points in `campaign-ground.ts`, `campaign-horizon.ts`, `campaign-three.ts`, Kit/transport and the runner. Reserve hook order and merge these edits once. |
| C1 | Inventory, then one court and one working yard | Own `campaign-aprons.ts` and a neighbourhood paint module. Supply semantic pieces to the integrator's ground and tile calls. |
| C2 | One factory row and one commercial block | Own `campaign-walls.ts`, the architecture resolver and distant appearance. Coordinate existing housing and fabric batches with the geometry tags. |
| B3A | Static Overcast and wet test strip | Own view-local weather state, wet material response and proposed Settings changes. Submit clock and material binding changes through the integrator. |

The three tracks shared the dry surface foundation at `3848bee`. Retain each comparison switch for isolating regressions. No combined timing allowances. The horizon still has two draws and a 15,000-triangle ceiling. A clinic or police sign, a landmark entrance or a street crossing must remain readable in every combination.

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
- **Built, 2026-12-27.** `campaign-rooftops.ts` picks each flat roof's stair heads, lift room, tanks and ventilators from the building's own id and family, and leaves about one roof in six empty. The middle of a roof stays clear in a block that holds a clinic or police station. The construction detail currently depends on zoom. See the works baseline below.
- **Slabs.** Use stable family-specific choices for parapets, stair heads, tanks, lift rooms and vents. Include an empty option. Use footprint checks and omit details below a useful screen size. Keep the roof distinct from façade trim. Do not infer a construction year from a cohort or change heights to suggest later redevelopment.
- **Works baseline.** Ordinary `yard` plots show grading and a slab. For `frame`, [silhouette()](../../../apps/slice-ui/src/campaign-model.ts) draws poured slabs and columns without scaffolding at middle zoom, with fewer slabs and columns in its far branch. The [near fabric](../../../apps/slice-ui/src/pilot/fabric-three.ts) adds starter brick infill and street-side bamboo scaffolding. [Distant masses](../../../apps/slice-ui/src/campaign-distance.ts) use an unfinished concrete block. These are illustrations of recorded stages. They establish neither exact progress nor building age.
- Compare `overview`, `dongmen-arcades`, `dongmen-arcades-1984`, `dongmen-arcades-1988`, `dongmen-arcades-1992`, `guanghua-1992`, `luohu-1988`, `shangbu-1987`, `loading-lanes`, `village` and `wide-1988`. Check that refurbishment, weathering and accessory choices survive reload and detail changes without a renewed roof-colour patchwork.

## B2 · Trees, lamps and public buildings

Try softer crowns, warmer greens and a restrained mixture of fuller shade trees and palms. Improve silhouette before adding density. Keep simplified distant crowns. Place avenue trees only where junction sight lines, gates, overhead structures, walkways and loading access permit them. Clinics and police stations now stand inside ordinary blocks, marked by a sign on the wall and a cross or a blue board on the roof ([needs and mood](needs-and-mood.md)). No rooftop detail, tree or lamp may cover those marks. Vary the roofs of the older separate clinics without losing the cross.

Derive lamp anchors in world metres from completed street geometry and the final clearance layout. Use stable IDs, one owner per shared boundary and the same anchors for visible poles and B4A light pools. The straight industrial joins and proposed residential walks get no lamps of their own. Compare missed entrances, blocked turns, repetitive clinic symbols, close triangles and both opening wide zooms.

**Built, 2026-12-27.** All of it is illustrative: no claim dates a street lamp or places an avenue tree.

- **Trees.** Near crowns have a fourth lobe and are lit as one rounded mass, and every crown is a warmer green. Avenues mix palms with broad shade trees. Other paved streets in town are mostly shade trees. Trees stay where the clearance rules already allowed them.
- **Lamps.** `streetLamps` in `campaign-lamps.ts` is the only list of lamps, for the posts and for B4A's light pools. Each has an id (road square and side), a place in world metres and the direction of its arm. They stand 2.4 m off finished paved streets, alternating sides every 50 m, once the city has closed in on that road. Junctions, road ends, bridges, level crossings, works, opening roads and the traced market have none. A lamp moves 6 m for a door, drive or building, or is left out. Below 0.8 px/m the posts aren't drawn, but trees still keep clear, so nothing jumps with zoom.
- **Separate clinics.** The cross is on one wing only, on either side. The other wing has a stair head with skylights or a tank, and a covered way joins the two. Hospitals keep a cross on both wings.

## B3A · Surface identity and first weather

Follow the [B3A spec](campaign-b3a-weather.md) and [ordered plan](campaign-b3a-weather-plan.md). The [ground surface contract](campaign-ground-surfaces.md) owns all IDs, sampling, geometry tags, coverage and cache rules. Keep the static dry route, test wet materials before moving rain, and expose only accepted choices in Settings.

## B4A · Readable night

- **Settings.** Choose Day (default), Evening, Overcast, Rain or Auto. Only explicit Auto follows the campaign month and pending typhoon card. See [the weather specification](campaign-b3a-weather.md).
- B4A owns its own night uniform and does not wait for B3A's surface mask.

- Start with cool blue-hour hemisphere and directional light. Use zero dynamic point lights. Check zone boundaries, routes, review marks, water and tools in both presentations.
- Give `WallBatch` stable per-bay and per-floor emission gated by its glass role. Test the seed and bay rhythm through zoom. Supply compatible treatment for detailed buildings, old houses, landmarks and distant masses. Darken distant aggregate glazing smoothly to avoid whole districts switching on at a detail threshold.
- Cache `powerView().areas[].share` on state change. Use it to modulate illustrative area-wide intensity. Never infer vacancy, disconnection, exact outage or household service from a single window. Compare controlled low and high shares. Include an area with no recorded demand.
- Pilot a 256 × 256 top-down light texture anchored in world space. Stamp only existing B2 lamp anchors, clip spill at obstructions and test both tile edges. Measure resolution, upload frequency and memory before committing to the size. Verify a stationary toggle does not rebuild buildings or rebake terrain. Record any required shadow refresh separately.

**Built, 2026-12-27** (`campaign-night.ts`, and the `evening` preset in `campaign-daylight.ts`). All of it is illustrative.

- **The switch.** Settings currently offers Day or Evening, remembered in the browser and starting on Day. Day keeps its own shaders, so it draws as before. Evening gives the same materials a second shader. The switch compiles those once and rebuilds no building, ground or shadow. After the first Evening, both variants keep the same lamp uniform entries because Three.js may reuse a cached program with the last compiled variant’s bindings. Test both starting orders with full-frame pixel comparisons in Luohu.
- **Windows.** About half the panes are lit, always the same ones. Their brightness is a quarter plus three quarters of the area's recorded power share, or nothing where an area has no supply at all. An area with no recorded demand has a full share. Land outside the playable areas has no record and gets a fixed 0.7. Panes melt into patches and then into an average as they shrink, on the board and beyond it. Distant buildings opt into windows. Stacks, water tanks, park proxies and unfinished frames stay dark. A grouped block follows its largest member by volume. Only landmark boxes drawn as glass carry distant panes.
- **Lamp light.** One 512 × 512 map, seen from above, is anchored in world metres to the lamps in the picture. It holds brightness and ground height, so light reaches the road, the ground and the foot of a wall but not a roof. Each texel checks the segment from the lamp head against oriented wall footprints, including narrow obstacles, traced houses, industrial annexes, landmark solids, civic buildings and station halls. Open yards and frames let light through. This is a plan-view approximation. The texture filter can soften a shadow over a texel. 256 was too coarse at the widest zoom, about 10 m a pixel against 5 m. It takes 1 MB and is uploaded only when the model is rebuilt.
- **Left out.** Lamps beyond the detailed board, vehicle headlights, and light on people, vehicles and trains.

## C3 · District silhouettes after the dry milestone

Follow the [C3 spec](campaign-c3-silhouettes.md) and [ordered plan](campaign-c3-silhouettes-plan.md). The accepted pilots cover Shangbu hall crowns, Yuanling stairs, Luohu roof edges and Yumin terraces. Keep the corner fascia wrap, Hubei rentals and side planting deferred. [C3F](../../../scripts/campaign-3d/village-clearance.md) aligns village houses and ground with physical work. Keep [Dongmen redevelopment](dongmen-redevelopment.md) with Chapter 4 and Part 6.

## C4 · Commercial identity and period materials

[Chongqing Through Time](https://jstoppa.com/chongqing/) supplies rendering ideas. Establish Shenzhen dates, sign text, materials and host eligibility independently under the [evidence protocol](../../research/evidence-protocol.md). Build original treatments. All three steps start with a host inventory across the five saves, then a single comparison at ordinary and close zoom with far and motion controls.

- **C4A · Roof signs.** Start with one evidenced Luohu department store or hotel. Check the [sign treatment](https://jstoppa.com/chongqing/src/era.js) for silhouette ideas. Prefer an existing register identity. A hosted tenant does not acquire the roof automatically. Exclude works, incompatible tenants, blocked roofs, tanks, access, existing signs and unsupported lettering. Test muted frames and legibility before illuminated text. If no host passes, retain the inventory and move on. Consider Shangbu factories separately.
- **C4B · Facades.** Compare restrained ceramic tile, plaster and concrete finishes on supported walk-ups, commercial podiums and halls. [Compound colour grouping](https://jstoppa.com/chongqing/src/city.js) already has a per-cell equivalent for courts and sheds. Extend across cells only where a stable compound identity exists. Keep individual infill variation subtle. Use the existing wall batch, filtered detail and matching far tones. Reject shimmer, new batches or invented building ages.
- **C4C · Evening.** Try powered shopfronts first, then eligible roof signs. Compare Dongmen, Luohu and a residential control. Distinguish use and supply through existing light and obstruction data. Preserve Day as default and Auto as an option. No blanket era crossfade or additional point lights. A local eight-view probe found no overflow across 48,241 lit lamp-map samples. Revisit [soft compression and two-sided height attenuation](https://jstoppa.com/chongqing/src/light.js) only if added sources cause clipping or leaks. Accumulate before clamping. Check unpowered hosts, water, lower banks and occluded walls.

### C4A and C4C · Shared sign artwork

- **Inventory before textures.** Follow [host and tenant ownership](campaign-landmarks.md) and the [evidence protocol](../../research/evidence-protocol.md). Record which visible roof or assigned shop bays may carry each design, its legibility at ordinary zoom, evidence for lettering and separate lighting eligibility. Retain author sign-off for real signage. A shop listing grants no roof rights. Keep the existing geometry for plain bands, frames and unlettered fascias. Skip the atlas if the accepted inventory is too small to justify it.
- **C4A trial.** Compare current geometry with one bounded, slotted `CanvasTexture` per view for approved artwork. Share identical designs. Keep stable slots, mip-safe padding and a defined fallback for full pages or unreadable text. Pin slots used by both the displayed and staged board until handoff. Prepare changes outside motion. Measure whole-texture upload cost, including after font or language changes. Batch compatible faces in one geometry and material per pass where feasible. One texture alone cannot merge draws across materials, depth rules or independently culled groups.
- **C4C trial.** Add an emissive mask only if it improves readability. Apply power and eligibility per host instance so identical artwork can be lit on one shop and dark on another. Preserve Day pixels, unpowered signs, occlusion, register picks and C4B controls. Test slot reuse after demolition, tenant change, reversal and context restoration. Compare draw calls, programs, uploads, atlas memory, edge bleeding and shimmering against the original hosts.

### Parallel performance and deferred studies

- Compare selective [shadow casting](https://jstoppa.com/chongqing/src/core.js) for small distant details with the current batches. Measure actual shadow submissions, preview latency, release stalls and contact-shadow loss. Audit [temporary buffer lifetimes](https://jstoppa.com/chongqing/src/memory.js) on repeated native-resolution pans. Keep worker transfer ownership explicit. Verify re-upload, disposal and context recovery before releasing any CPU copy. Avoid automatic reloads or persistent quality changes that risk the current session.
- **Crowd uploads first if measured.** [Crowd](../../../apps/slice-ui/src/campaign-crowd.ts) already batches by figure kind with a vertex tint mask and instance colour. It rewrites visible prefixes each step. Compare full uploads with cleared and rebuilt `addUpdateRange` ranges for active matrix components (16 per instance), colours (3) and both contact-shadow batches. Cover zero counts, shrinking and regrowing prefixes, changed order and style switches. Skip untouched tails only when upload bytes and frame time measurably fall.
- **Multi-tint instancing.** Inventory compatible fixed shapes in [houses](../../../apps/slice-ui/src/campaign-houses.ts) and crowds. Test two or three compact instance tints indexed by a vertex role only where parts share one transform, material, detail cut and shadow policy. Variable roof heights, separate trim transforms and non-casting openings can defeat that saving. Preserve silhouettes, evening roles and colour variation. Count additional attributes and shader variants alongside draw savings.
- **Static transforms and compact buffers.** Profile traversal and local matrix composition separately. Bake final local transforms with `updateMatrix()` before testing `matrixAutoUpdate = false` on genuinely static nodes. Three still visits descendants and can propagate world changes. Keep cameras, animated figures, staged transforms and repositioned groups live. Compare normalized signed-byte normals and unsigned-byte linear colours on [WallBatch](../../../apps/slice-ui/src/campaign-walls.ts) and [Facades](../../../apps/slice-ui/src/campaign-model.ts) after normals are computed. Audit value ranges, dark-colour precision, alignment and shader inputs. Keep positions, wall coordinates and non-colour data at existing precision. Reject clipping, visible banding or slower uploads. Verify context-loss recovery before freeing any CPU-side arrays.
- **Deferred split shadows.** Keep the cached sun pass and crowd contact shadows. Only revisit a small dynamic pass alongside static casters if a demonstrated need for moving vehicle or crane shadows, or a measured pan-edge shadow stall, justifies it. Compare first against caster filtering and existing reuse. Check overlap, edge seams, double darkening, GPU cost and return stability.
- Keep ambient shading off. Chongqing's [sky visibility](https://jstoppa.com/chongqing/src/sky.js) uses an overhead shadow pass and a 2048-square mipmapped target on full detail. A 256-square map across our 2,500 m board gives 9.77 m per texel. If revisited, compare a bounded field against existing wall, selective and patch modes in Dongmen, courts and open land. Include preparation, self-shading, seams and hardware and software timings separately.
- Revisit small blended building pads when foothill sites warrant them. Preserve actual terrain and water boundaries. Reuse current pond, lake, tidal and river roles before considering [seam masks](https://jstoppa.com/chongqing/src/terrain.js). Keep road appearance tied to paving state. Skip timeline-loaded buildings, global road ageing, parallax rooms, full-screen AO and bloom, and runtime texture compression.

## Chapter 4 / Part 6 · Construction and transformation handoff

First define which project owns physical progress, pauses, completion and the surviving building's age. Keep the B1 stages until those facts are available. A merged cohort date or elapsed calendar time cannot supply them.

For an active taller site, test a concrete skeleton with lower-floor walls and windows rising below the poured floors. Carry the near bamboo scaffold into readable middle views only within budget. Trial a simple instanced tower crane where footprint and clearances allow. Keep scaffolding and cranes clear of neighbouring buildings, streets, power lines, rail and landmark reservations. Do not imply that every site used a crane. Verify period and site suitability before historical use.

A paused or stalled site retains its built height and has a distinct idle cue backed by project status. Stop any activity animation and preserve planning marks. Check pause, resume, reload, completion and replacement across zoom bands. Remove temporary equipment on completion. Respect reduced motion and keep any new shadow pass deferred.

## B3B and B4B · Optional effects

Evaluate cloud shadows, masked water glints, a second daylight preset, landmark uplighting and vehicle headlight dots one at a time. Keep the static 7B water fallback. Defer storm flashes and further event-driven weather to a separate accessibility and event review. Do not add a reflection camera or a light per vehicle. Compare idle work, animated frames and shader count with each effect off and on.

## B5 · Separate investigations

- **B5A now covers feasibility only.** Scope 90° yaw as a separate milestone. Audit missing faces, distant massing, horizon coverage, directional water strokes, terrain occlusion, picks and exact return to the planning focus. If viable, implement four fixed orientations separately, then evaluate a low inspection angle, then named views using the existing place register.
- Add tapered or lofted landmark helpers and arbitrary camera scouting only for a named asset or investigation needing them.
- Native resolution is fixed through P0-P4. Any later quality governor needs a separate decision after sustained measurements on actual devices. Exclude first paint and shader warmup from downgrade decisions. Preserve a repeatable fixed-quality path for comparison.

## Verification for every delivery

Run the focused tests, full project check and playable build. Record fixture and revision, matched captures, first paint including readback, seven warm repaints, draw calls, triangle count, horizon contribution and resource lifetime. Check City and Planning, stationary toggles, direct versus return captures, draft retention, reduced motion and the existing fallback. Check hardware shader programs and backend after any material change. Preserve earlier captures and report failures and unsupported views explicitly.
