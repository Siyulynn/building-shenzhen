# C3 · District silhouettes and compounds

**Renderer specification.** The [continuous hall pilot](../../../scripts/campaign-3d/shangbu-pilot.md) uses the muted sheet in production. The runner retains the original and pale controls. Start with 上步 Shangbu industrial architecture. [Implementation plan](campaign-c3-silhouettes-plan.md) · [Joint control](../../../scripts/campaign-3d/joint-baseline.md) · [Architecture catalogue](campaign-architecture.md) · [Ground contract](campaign-ground-surfaces.md)

## What should change at the playing camera

At 2.1 pixels per metre a player looking across the road in `shangbu-1987` should recognise a row of production halls by its roof profile and shared loading side. At 4.2 the same buildings should meet their existing doors and loading aprons. At 1.24 the roof rhythm should simplify without changing the apparent number of buildings or storeys. The current repeated narrow ridge over almost every industrial row is the first thing to address. Keep the muted C2 palette.

C3 changes how an existing shell is drawn. A silhouette may redistribute existing roof volume and articulate the upper wall within its existing envelope. It must preserve the occupied plan, floor plates, eaves, maximum height, working entrances, setbacks, active use, stage, identity, orientation and street clearance. Preserve pick results, terrain, shadows outside the existing caster bounds, plans, inspectors and save bytes. No new simulation inputs, clocks, dates, area assignments, demand, trips, rights or construction events. No new settings or tutorial steps.

## C3A · Industrial pilot

### Evidence and reach

The [Bagualing claim](../../../data/evidence/claims/phase2_1984_1992_3d_and_narrative.yaml) `phase2.district.bagualing.industrial_zone` is sourced. It supports industrial context. It does not identify the roof, machinery, entrance layout or company of a particular plot. The [catalogue](../../../apps/slice-ui/src/campaign-architecture.ts) already maps Area 7's eligible factories to `shangbu-industrial`. Keep this interpretation bounded. Do not label a generic host Bagualing or Huaqiangbei. Record proposed geometry as an artistic choice and seek exterior evidence under the [evidence protocol](../../research/evidence-protocol.md) before naming a prototype. No borrowed later conversion, signs, named firms, invented machinery or assumed worker housing.

The [inventory](../../../scripts/campaign-3d/shangbu-inventory.mjs) uses the live renderer's resolved family. These are game shells from seed 1, never a historical building count. The first pair of columns covers zoned Area 7. The remaining columns use the same 1280 × 720 camera at [355,378], scale 2.1, including the renderer's pan and shadow margins. A camera candidate can be occluded. Monitors and yard members are overlapping subsets.

| Checkpoint | Area 7 sheds | Area 7 blocks | Camera sheds | Monitor roofs | Sheds on accepted C1 yards |
|---|---:|---:|---:|---:|---:|
| Jan 1979 | 0 | 0 | — | — | — |
| Jan 1984 | 269 | 0 | 132 | 93 | 32 |
| Oct 1987 | 780 | 0 | 261 | 187 | 50 |
| Jan 1988 | 761 | 0 | 244 | 178 | 50 |
| Jan 1992 | 820 | 0 | 266 | 192 | 52 |

No mixed-frontage host was observed in that Area 7 scan. The absence of blocks in these checkpoints is a constraint on what the player can see. Preserve the density and allocation model. Use a labelled synthetic block to test fallback. Reopen multi-storey treatment only when a real host is found or a separate simulation decision changes reach.

### Form selection

1. Read the finished plot and `resolvePlotArchitecture` result. Require `shangbu-industrial`, `industrial_shed`, industrial built use, settled or extended stage, no tall form, and an existing monitor roof. Exclude protected or hosted landmark cells, traced settlements, pending works, commercial refits and mixed frontages. Ordinary terrace roofs, frames, grouped distant masses and every other profile retain their current treatment.
2. Use the shell after `fabricLayout`, in its **local** axes. A hall qualifies for a long monitor only if width is at least twice depth and the raised strip fits inside the existing roof. A planned row uses the same profile across qualifying members of a cell. Use `p.sheds` for that existing layout and check family separately. A block can also have the sheds flag. Never derive a shape from the current list of visible neighbours.
3. **First comparison.** Keep the short-hall control. Give eligible long planned halls a broader central raised strip, inset from both gables. Try a continuous cap spanning 70% of local roof length and at most 16% of depth. Use the lower of the two existing cap heights, 0.705 m above the ridge. Place a non-emissive recess under the cap with a 0.12 m lip. Require total cap depth over 1.75 m to improve on the existing detailed sheet. Keep opaque gable ends and separate the cap from the dark recess. The roof planes must meet the raised section without gaps, z-fighting or an extra storey. These proportions are trial art parameters. Compare against the existing narrow monitor at identical framing.
4. **Second comparison only if needed.** On long freestanding monitor halls, try two shorter raised runs with a central break sharing the first comparison's combined length. Keep the original roof under the break. A cell's treatment stays stable as neighbouring work finishes. Drop the second form if it only reads as rooftop clutter or requires more than the measured headroom. Do not scatter decorative vents.
5. **Working side.** If C1 already accepted a yard and door for this plot, an inset shutter surround or lintel may replace existing door trim within the same opening. Align to the existing facade transform. Preserve gate and truck clearances, door centre and width, apron, loading link and ditch. Suppress the cue without an approved door or with conflicting detail. Never select the roof by whether a door happened to clear at the board edge. No extra yard ground or new connection. Test this separately from the roof.
6. **Deferred.** For a real `industrial_block`, later test an opaque end stair bay recessed within the existing shaft. Honor recorded floors, terrace and existing vertical circulation. No attached stair tower outside the plot. Never make two independent workshops look like a bridge crossing an open loading lane.

### Interface and renderer responsibilities

C3 owns this proposed visual-only result. Keep it outside the simulation and persisted scene. Use an absent result for the old shape. Dimensions are world metres measured in the existing shell's local frame.

```ts
interface HallCrown {
  readonly kind: 'continuous' | 'split'
  readonly runs: readonly (readonly [number, number])[]  // local x intervals
  readonly halfDepth: number
  readonly top: number                                  // above existing eave
  readonly capThickness: number                        // 0.18 m in the first comparison
  readonly recessHeight: number
}
```

A pure resolver takes the existing plot, resolved architecture, protected-host decision and common shell dimensions. Return finite ordered, disjoint, inset runs with positive clearance or decline. Source roof dimensions from the same geometry helper in both paths. Do not duplicate close and middle profile tables. Keep shutter eligibility local to the approved facade. The arrangement is deterministic from existing layout and dimensions. No per-building palette lottery.

| Path | Obligation |
|---|---|
| Near detailed fabric | [fabric-three.ts](../../../apps/slice-ui/src/pilot/fabric-three.ts) skips the original strip for plots where the common Kit emits the crown. Keep the standalone pilot's default unchanged. Respect the existing 96-plot limit. |
| Middle and near overflow | [silhouette()](../../../apps/slice-ui/src/campaign-model.ts) uses the same ridge positions, end setbacks and top, including when a near plot loses a detail slot. Reuse existing batches and replace superseded cap pieces. |
| Far live | Simplify each resolved roof into existing faces. Suppress seams and trim first. Keep dominant projection and the C2 long-wall rhythm. |
| Horizon | Keep [mass grouping](../../../apps/slice-ui/src/campaign-distance.ts), existing half-rise proxy, solid end eligibility, roof tone and triangle ceiling. No new horizon geometry. |
| Light and surface | Preserve C2 windows and power share. No glow on solid gables or roof trim. Use the existing roof role only on supported upper receivers. No inferred wet walls or ground masks under roofs. Retain current neutral fallback for unsupported detailed geometry. |

## C3B · Planned courtyard housing

The [inventory](../../../scripts/campaign-3d/court-inventory.mjs) counts Area 7 court shells separately from the neutral rows. The Yuanling claims `phase2.district.yuanling.connected_walkways` and `phase2.district.yuanling.estate_scale` support a comparison with four-to-seven-storey walk-ups and record a disagreement about their count. They give no parcel identification or stair-head dimensions for the playable map. The court treatment is illustrative. Do not backdate or name the estate, change any floor count, or cross the gaps between buildings. Existing two- and three-storey courts are internal controls.

The first capture-only trial reuses existing stair heads on completed, four-to-seven-storey flat-roof fabric with `shangbu-planned-courts` and `planned_court`. Exclude protected cells, works, hosted signs, towers, retrofits and every other profile. No shape depends on neighbouring buildings entering the camera or qualifying for C1. Preserve empty roofs, tank positions, stair centres, windows and C1 ground. Reuse the existing `RoofPiece` representation. Try broader, lower stair enclosures with muted trim. Require one metre of edge clearance including the detailed lip, no tank or stair overlap, no increase in height, and no added roof pieces. Both fabric and silhouette use the same local plans. Judge the visible change at 2.1 px/m and then 4.2. Keep the original in production pending comparison.

**Production stair bays.** The [accepted vertical treatment](../../../scripts/campaign-3d/yuanling-courts.md) uses the same profile, storey and protection checks independently of rooftop furniture. For both long faces count from the side chosen by `fabricLayout`, fit a whole number of equal bays to the facade and shade every third bay starting at zero. The WallBatch shader uses a distinct punched-window style with filtered contrast. Detailed fabric and simple walls use narrow non-shadow-casting quads behind the existing openings. Keep the short walls, lighting seed, door positions and roof furniture. The separate stair enclosure experiment stays off.

## Following slices

| Slice | First comparison | Gate before expanding |
|---|---|---|
| C3B · Planned housing | Vary roof and stair rhythm within existing parallel slabs, then compare a coherent court at ordinary zoom with an unchanged row. | Keep C1 grass, court doors and paths open. Test Yuanling-specific connections only with matching evidence and an existing compatible envelope. Never span a gap to invent a wing. Re-audit actual outward mouths before revisiting inter-court walks. |
| C3C · Luohu commerce | On single commercial blocks, step the existing parapet in by 1 m above a muted lip. Defer podium edges and recessed tower crowns until a checkpoint supplies a real pair. | Area 2 eligible hosts only. Preserve plate, floor count and tower location. Keep Guomao and other landmark signatures unique. Area 3 is a control. |
| C3D · Street corners | One host with two real exposed street faces and a cleared frontage. Wrap the existing fascia at the corner. | Require both clearances. No second door, lot merger or new shop access. Skip if the face is shared, blocked or carries a hosted sign. |
| C3E · Autonomous settlements | Use the existing trim tone on settled 6 m Yumin terraces without refits or reservations at every distance. Defer Hubei rental detail until a named rental shell appears. | Respect settlement ownership, market traces, hosted signs and autonomous growth. Keep [Dongmen redevelopment](dongmen-redevelopment.md) and building ages deferred. |
| C3F | Keep village houses, yards and lanes until physical work reaches their cell. | Follow [R21](city-building.md#r21--the-opening-view). Preserve plans, autonomous growth, market traces and protected sites. |

New L-shaped plans, added wings, enclosed courtyards and shifted towers can change floor plates or access. Treat those as separate layout proposals with clearance, evidence and simulation review. They are outside the envelope-preserving pilot.

## Acceptance

Accept only a difference recognisable at ordinary play scale with the diagnostics hidden. Keep matched Day, Evening, Overcast and static Rain controls, unchanged neighbours and an out-of-area negative control. Inspect both directions across 1.5 and 2.75 px/m and the board edge. The [implementation gates](campaign-c3-silhouettes-plan.md) apply independently to each comparison. If a cue fails, retain the last simpler treatment.
