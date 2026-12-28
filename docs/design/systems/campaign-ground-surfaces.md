# Campaign ground surfaces · shared renderer contract

**Legacy board and horizon producers implemented. Weather is integrated and Day remains the default.** This document owns the surface roles and their transfer to the renderer. [C1](campaign-c1-neighbourhoods.md) owns new occupied ground and path decisions. [B3A](campaign-b3a-weather.md) owns weather, texture upload and material response. [C2](campaign-c2-architecture.md) owns dry architectural appearance. All three can be tested independently on the [inspection baseline](../../../scripts/campaign-3d/README.md#inspection-tour-and-ambient-shade) at `ab902b0`. Nothing here adds a simulated land cover, road, season, trip, charge or save field.

## Parallel development baseline

The three branches share foundation `3848bee` on `fix/campaign-night-and-refits`. The earlier inspection revision above is the dry comparison point. The [joint control](../../../scripts/campaign-3d/joint-baseline.md) supersedes that pilot. The live model retains one byte per Kit instance. Dry views never opened in Rain allocate no ground role grids or role textures.

- **C1** should append accepted hard paths to the existing resolved paving once. [paintFrontage](../../../apps/slice-ui/src/campaign-ground.ts) emits the same polygons on the board and horizon, including shared industrial yards and 3.5A links. Pass an undefined context for paving-only replay. Use the existing optional `ground` writer for additional physical finishes in paint order.
- **C2** can vary architecture independently. Preserve optional trailing Kit roles and leave unsupported parts at zero. The tagged samples include Luohu roof slabs. A tag describes an instance's upper finish. Side rejection remains the weather shader's responsibility.
- **B3A** implements [SurfaceConsumer](../../../apps/slice-ui/src/campaign-surface-view.ts) as the final argument to `createLiveView`. The board and model callbacks replace prior receivers. The horizon callback attaches once, then reset clears the atlas on state replacement and tile replaces a complete slot including zeroes. Release owned resources on dispose. The optional `daylight` call gives a consumer the light in use, before the first receiver and on every change. Use [surfaceRoleStrip and paintSurfaceSeam](../../../apps/slice-ui/src/campaign-surfaces.ts) for all-role testing. Use the replay entry points below for a previously dry board.
- **Integration** enables the consumer on the first wet paint. Distant road shoulders and carriageways use sampled colour paths. Live roads use geometry tags. Use [the diagnostic runner](../../../scripts/campaign-3d/README.md#surface-diagnostics) to quantify coverage.

### Legacy producer and first Rain

On first wet paint, use `replayGround(scene, slice, board.city)` only for a retained dry board. A replacement board writes roles with colour. Attach the existing tagged model to Weather without rebuilding shadow casters. `horizon.attachSurfaces(consumer)` records dry slots. The next visible look fills required ones, then later pans fill still-missing ones. A slot replacement emits fresh roles alongside colour. State replacement clears pending identities and the atlas. The separate diagnostic `horizon.replaySurfaces` checks all resident tiles, including hidden ones. No replay on animation frames.

The producer applies these visual conventions.

- Crop interiors follow the existing damp-field decision. Dry outlines and bunds overwrite the filled quads at the widths the painter uses at that scale. A lowland crop keeps its field ID until idle or surrounding city weight reaches half. Scrub and urban grass are Vegetation. Cleared fields, reclaimed ground, formation, transport yards, town and village soil are Earth.
- Pond and open water use the same four neighbouring tones, ripple and warp as the wash at 4 m centres. A bank replaces the underlying finish where its paint opacity reaches half. Outer grass is Vegetation, exposed soil is Earth and inner shallows stay Water. Tidal flats remain matte. The traced river overlays these finishes in its original band order. A raised deck masks glints while the channel stays wet below it.
- The middle yard ring represents compacted ground. Feathering, crop highlights, garden texture, court lines and shadows never select a material. Market and park clips apply at world texel centres. Gated entrances, civic slabs and hard courts are Paving. Trodden lanes and park walks are Earth. Ditches follow the existing wet or dry decision. Unrecorded sea and land follow relief, then waterways and distant roads take their usual precedence.
- Future ground work must support an absent colour context. `fillSurface` accepts a world rectangle. `clipSurfaceWriter` intersects predicates on a grid-backed writer. A sampler may miss a feature narrower than 4 m. Do not widen a feature for wetness.

### Legacy producer verification

On the same Windows AMD D3D11 runner, the nine fresh Day views below matched the foundation with collection off and on. Six Evening views matched in both presentations, with identical ground ID maps between City and Planning. Picks, calls, triangle counts, GPU program and renderer memory counters matched on first and warm frames. The loading pair retained 6,232 hard paving texels. The wide Luohu board had 27,080 water and 2,838 hard paving texels. The 13-stop strict tour passed with zero Unknown ground samples on resident boards and tiles. This measures coverage. It cannot establish the accuracy of every material boundary.

The runner compared every role byte against replay after the timed frames. At the wide 1988 stop, replay and comparison took 325 ms with 28 resident tiles on initial capture and 555 ms with 55 after sweeping. Board-only tour stops took 30–66 ms. These single samples include layout and verification overhead. Profile the actual first wet switch, cache results, and avoid blocking a frame for all previously visited slots. No upload or wet shading was timed. SwiftShader matched the earlier loading-pair and crossing controls in both presentations with switching enabled. The software overview timing gap is unchanged in scope.

### Foundation verification (3848bee)

- Windows ANGLE D3D11 on AMD Radeon, 1280 × 720, City, fresh state, ambient off. Compared `8fcbcbc` with collection disabled and enabled for village, station, Dongmen arcades 1992, Luohu 1988, Shangbu 1987, loading pair, shared courts, wide 1988 and crossing. Zero changed RGB pixels. Picks, calls, triangles, programs and renderer memory counters matched on first draw and seven warm frames per case. Counters count resources, not bytes. The tagged attributes do cost extra bytes when enabled.
- With collection enabled, first draws ranged from 452 to 1,810 ms and warm medians from 6.4 to 16.2 ms. These are single-run observations. The strict 13-stop hardware tour passed with zero return-pixel differences, matching board bytes on return, stable resource counts and no budget misses.
- Evening City matched the six earlier ambient-off plates for village, both Dongmen arcades views (opening and 1992), shared courts, Luohu frontage and park lake. City and Planning surface counts agreed. SwiftShader smoke-tested both presentations and light switching at loading pair and crossing. Its overview cold timing gap remains open.
- The loading pair produced 6,232 Paving texels in 625 × 625, plus 43 Road and two Roof instance tags. Wide 1988 initially filled 28 horizon slots including 13,000 Road texels. The deck test uses a controlled transport fixture. Neither the crossing screenshot nor an instance count establishes correct wet shading. Recheck UV orientation, side rejection, water order and the full coverage gates below during integration.

## What the player should see

A concrete court stays concrete across City and Planning, a loading lane can become wet right up to its gate, and a bridge stays visibly above the river. The underside of a tree, a shadow and a zone tint cannot turn the paving underneath into grass. With weather off, enabling the classifier alone changes no colour pixel.

## Vocabulary and ownership

Use one exported enum in `apps/slice-ui/src/campaign-surfaces.ts`. Keep numeric IDs stable across the CPU test grid, GPU upload, geometry tags and shader constants. Generate the shader constants from this registry. Values are mutually exclusive at a point.

| ID | SurfaceRole | Source of the decision | Rain response |
|---:|---|---|---|
| 0 | Unknown | No coverage, missing role or unsupported geometry | Dry neutral fallback, no sheen |
| 1 | Water | Lake, pond, open sea or river interior from the water painter | Preserve 7B water, no second road reflection |
| 2 | Road | Finished hard carriageway, paved junction or deck top | Strongest restrained wet response |
| 3 | Paving | Hard court, concrete yard, landing, walk, hard shoulder or 3.5A loading join | Softer broken sheen |
| 4 | Earth | Compacted track, dirt shoulder, gravel, graded site, exposed flat, bare bank or dry bund | Darker and matte |
| 5 | Vegetation | Grass, scrub, planted verge, dry crop cover | Slight darkening, matte |
| 6 | Flooded | Visibly inundated field interior only | Subdued water response, preserve dry banks |
| 7 | Roof | Explicit upper roof receiver on geometry only | Limited response on upward faces |

A street's actual drawn finish determines its role. A macadam, dirt or mixed transition follows the dominant drawn substrate. A court can contain several finishes. Unknown is preferable to guessing a submerged field, roof or sealed surface from zoning or colour. Do not change the water spec's own classifications. A decorative river remains visual. Leave vertical walls, glass, signs, headlights, people and Planning ink neutral unless an owning spec adds a role.

## Producer interface

TypeScript contract, with `Pair` in world metres from `@sz/spatial`. Keep existing colour operations, batching and clip decisions intact. Pass the optional writer at the end of the existing ground parameters. It belongs to the whole current bake or a single clipped tile. Never attach it to sim state.

```ts
enum SurfaceRole {
  Unknown = 0, Water = 1, Road = 2, Paving = 3,
  Earth = 4, Vegetation = 5, Flooded = 6, Roof = 7,
}
interface SurfaceGrid {
  readonly left: number
  readonly top: number
  readonly width: number       // texels
  readonly height: number
  readonly metresPerTexel: 4
  readonly data: Uint8Array    // row-major, increasing world z
}
interface SurfaceWriter {
  clip?(allows: (x: number, z: number) => boolean): SurfaceWriter
  rect?(role: SurfaceRole, x: number, z: number, w: number, h: number): void
  polygon(role: SurfaceRole, ring: readonly Pair[]): void
  stroke(role: SurfaceRole, points: readonly Pair[], widthM: number,
         cap: 'round' | 'butt'): void
  run(role: SurfaceRole, row: number, begin: number, end: number): void
}
```

- Polygons are simple rings, implicitly closed. Union by painting the same role. Split holes or preserve underlying coverage with clipping. Strokes have round joins and the cap used by the colour primitive. A run writes local texel columns [begin, end) on one local row. Clip every operation. Zero width, empty and degenerate primitives write nothing.
- Sample at texel centres. For boundaries use half-open scanline spans, including the lower coordinate and excluding the upper. Later physical coverage replaces earlier coverage. Paint paths in world units before canvas transforms. Do not enlarge subpixel paths merely to claim wet pixels. Avoid antialiased IDs, averaging, lossy compression and reading back colour pixels.
- Share the resolved shape, filtered list, sampled centreline or procedural cover predicate with the colour operation. For existing Path2D batches, emit roles at shape construction while source coordinates still exist. A classification-only replay may skip colour work but must call the same geometry/coverage functions. Never maintain a second list of roads, buildings or C1 acceptance rules. Do not retain all path commands for the whole map.
- The dry path omits the writer. On first Rain, build the roles for the current board and visible horizon slots with a role-only replay if missing. On subsequent colour bakes while Rain is active, emit roles alongside colour. Reuse valid grids on repeat switches. If retaining cached dry slots, invalidate both representations together on reassignment. No per-frame traversal or readback.

## Resolve physical coverage once

Follow [ground()](../../../apps/slice-ui/src/campaign-ground.ts) and [the horizon bake](../../../apps/slice-ui/src/campaign-horizon.ts) in their actual order. The mapping below specifies which operations can overwrite a role.

1. Start clean. Classify the base paddy, cover, formation and wash from their resolved physical surface. Preserve canal water, inundated interiors and bunds separately. A tint over an existing surface leaves its ID alone.
2. Include settled ground, yards, alleys, verges and the cleared paving from `frontageLayout`, including loading links. Give C1 broad compound finishes their place beneath protected paths. Emit the accepted C1 path in the same paving pass as the colour. A drive that crosses a ditch must win where the colour drive wins. Painting a new path twice is a defect.
3. Respect later site, civic, park, doorstep, unused-ground and outside overrides only where they physically replace the surface. Use the actual water, bank and deck exclusions from [7B](campaign-water.md), including traced channels and partial cells. A dominant-cover lookup alone loses narrow channels. Skip decorative grain, stripes, tyre marks, shadows, light pools, texture detail and painted tree crowns.
4. On the horizon also mirror the missing-data fill, water replay and road shoulders then carriageways after the common pass. Preserve the dry/open-water distinction off the map. Keep aggregate buildings and shadow paint out of ground IDs.
5. On the board, `transport()` emits road and bridge geometry. The land underneath can correctly remain Water or Earth. Tag the visible road surface directly. Compare the topmost visible finish across the seam, and compare raw grids only for surfaces both routes actually rasterise.

## Coordinates, cache and materials

Use the existing 100 m cell convention. Tile (0,0) starts at (-50,-50) m. A texel centre is `left + (column + 0.5) * 4`, similarly for z. Never re-anchor at camera pixels. A full 25 × 25 live board becomes 625 × 625 role texels, independent of the 0.8 px/m colour canvas. Derive actual dimensions from the clipped extent. The horizon uses the existing 8-cell tile, 200 × 200 role texels, 11 × 11 repeating slots and 2,200 × 2,200 sheet. Use positive modulo for negative coordinates, clear the full slot on reuse and clip with neighbouring decisions available **before** rasterisation.

Propose a one-byte R8 DataTexture, NoColorSpace, nearest filtering and no mipmaps. Decode to the nearest byte. Never linearly interpolate IDs. The two full grids together cost 5,230,625 bytes per copy, before staging or driver overhead. Measure CPU and GPU residency separately. Prefer one live texture and one reusable horizon sheet. No texture per cell, material or road. Use upright increasing-z data with explicit UV conversion. Check the live canvas Y convention separately from the horizon's `flipY = false`, repeat wrapping and 1.5-colour-texel seam pull. Align the wet response to the same displaced horizon sample. Verify all four corners with asymmetric test data. Soften a visible edge only after decoding roles, without bleeding sheen onto water or earth.

Key the board by the existing immutable scene/slice inputs and board extent. Key each horizon slot by its current world tile, content generation and matching layout revision. Rebuild on cover, fill, works, footprint or accepted-layout change with the existing colour invalidation. Neither presentation nor view preset alone changes physical coverage. Publish grids only for the matching generation. Invalidate before reuse, avoid stale uploads, dispose on replacement, renderer loss or teardown and rebuild on restoration. If coverage is unavailable, use dry material response for the affected region.

Geometry shares the same IDs through an optional `aSurfaceRole` scalar attribute, per instance or constant across a face. Use unnormalised byte values and a neutral zero for unused instances on a shared program. Apply Road, Paving or Roof to eligible upper faces only, using the actual transformed face normal. A bridge side or a vertical parapet stays matte. Avoid a program per role. Keep existing glass, window emission and ambient attributes separate. Preserve any prior material hooks and their cache keys. Resolve dry family colour first, then weather response before lighting, retain optional indirect diffuse shading and preserve Evening emission. Material hooks remain valid in either initial light and after returning to a cached shader.

## Handoff fixture

Pin one synthetic 800 m tile seam at x = 750 m between tiles (0,0) and (1,0). Use metres and half-open extents. Begin with Vegetation. Paint an Earth pad over x = [730,770), z = [30,70). Paint a 5 m wide Paving lane from (738,48) to (762,48) across the pad. Reserve x = [766,778), z = [30,70) as Water, with a separate raised Road deck crossing that strip at z = 56. The deck is a geometry sample on the board. A distant version may paint the road over water. Do not treat these synthetic dimensions as historical evidence.

| World sample (x,z) | Underlying live grid | Visible role | What it catches |
|---|---|---|---|
| (728,48) | Vegetation | Vegetation | Unchanged planted pocket |
| (744,40) | Earth | Earth | Matte working surface |
| (748,48) and (752,48) | Paving | Paving | Same lane either side of the seam |
| (768,40) | Water | Water | Correct bank override |
| (768,56) | Water | Road | Deck does not inherit the river response |

Repeat as one grid, two independent tile clips and reused horizon slots. Check the numeric samples before judging a screenshot. C1 adds its own court and loading fixtures to this suite. B3A may implement the consumer from these samples without any C1 edits. A 4 m texel can miss a 3.5 m path. Report missed and leaking texels along narrow paths at different alignments. If unacceptable at playing distance, compare higher-resolution local sampling against its memory and upload cost or leave the uncertain feature dry. Never enlarge a physical path to fit the mask.

## First integration commit and handoff

One integrator owns this shared change before concurrent edits to the same files. See [file ownership](campaign-3d-phase-b.md#shared-file-ownership).

1. Pin baseline captures and resource counts. Land the registry, writer and CPU raster tests with no gameplay imports. Include a debug false-colour export in the runner only. No visible feature depends on this commit.
2. Wire optional producer and consumer boundaries in the ground painter, horizon, transport/Kit, model, view lifecycle and probe. Prove one real yard and one road/deck sample, an explicit roof face and a test-only grid covering all IDs. Add a neutral hook for unclassified geometry. Preserve dry pixels, programs and texture counts. Publish this tested revision as the common parent.
3. **C1** owns neighbourhood decisions and calls into the writer from the existing ground/apron path. **B3A** owns the consumer, weather presets, material response and animation. Use the test grid and original yards immediately. **C2** owns walls and distant building cues, with neutral role defaults and the reserved material hook. Neither C2 nor B3A waits for completed C1 artwork. The integrator completes legacy ground, street and horizon coverage separately, including any shared file edits. Coordinate harness switches centrally. No track copies another track's shader, classification or layout.
4. Merge each track independently against the parent with the others disabled. Finish the full producer before approving Rain. Then compare C1 alone, C2 alone, both dry, B3A on baseline and all three together. Use [the common performance and pick gates](campaign-3d.md#1-fixed-views-and-performance). Keep ambient off. A failed weather path must not hold up dry neighbourhoods.

**Required contract tests.** Pin all IDs, unclassified fallback, zero-width and clipped shapes, boundary ties, rotated and crossing paths, deck over river, wet field beside dry bund, road versus shoulder, water-to-fill transition, 3.5A link, asymmetric texture orientation and a recycled negative tile. Compare a monolithic role bake with separately cropped tiles and a cold replay with simultaneous emission byte for byte for equivalent inputs. Check a pan of eight cells and back, state replacement and reload, CSS/DPR changes and City/Planning toggles. Prove a deliberately stale slot and a swapped axis fail. Record unknown coverage by fixture and inspect unexpected holes before promotion.
