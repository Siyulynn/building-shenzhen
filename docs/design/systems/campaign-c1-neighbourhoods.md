# C1 · Neighbourhood ground and shared spaces

**Housing courts and factory yards are built. Shop fronts, village ground, building sites and court-to-court walks were checked and left as they were ([what was built](#built)).** This extends [street connections](campaign-3d.md#3-connect-buildings-to-streets) and the [industrial pilot](campaign-internal-roads.md). See the [ordered plan and fixtures](campaign-c1-neighbourhoods-plan.md). The [ground surface contract](campaign-ground-surfaces.md) owns material identities and sampling. [Weather](campaign-b3a-weather.md) and [architectural continuity](campaign-c2-architecture.md) can ship independently.

## What a player should see

At ordinary play zoom a factory group should share a working yard. A residential court should have an entrance, a recognisable common space and some lighter planted or unpaved ground. A village should retain irregular alleys. The player should see where a developed compound stops and vacant ground starts, even when individual doors have faded from view. Start at 上步 Shangbu, 园岭 Yuanling and 罗湖 Luohu. Use 东门 Dongmen and the villages as controls. Place names describe review locations. Eligibility follows the buildings actually standing there.

The [3.5A inventory](campaign-internal-roads-plan.md#0-inventory-and-control-views) found 25 straight industrial joins in January 1992. Only three pairs had one direct outlet. Changing the ground within existing developments reaches more of the picture than searching for longer driveways. First improve the shared surfaces. Evaluate the residential walk pilot separately.

This is illustration. It confers no access, traffic capacity, expenditure, completion, historical construction date or new selection target. No change to simulation, saves, RNG, place data, building positions, floor area, public roads or the 2D map. Keep identical geometry in City and Planning. The existing order queue, pick and overlays stay authoritative. No player control or new tutorial is needed.

## Sources and ownership

[LiveCity](../../../apps/slice-ui/src/live-city.ts) supplies standing plots, stage, form, built use, compound flags and traced houses. [Frontage layout](../../../apps/slice-ui/src/campaign-aprons.ts) already resolves doors, a central 18 × 18 m court with 3.5 m walks, shared shed paving, gates, benches, bicycle shelters, yard details, shade trees and straight loading links. Preserve successful results. [Ground](../../../apps/slice-ui/src/campaign-ground.ts) already draws yard washes, foot traces, settlement alleys, paving, market lanes and village approaches. Replace duplicated marks in treated areas. Do not draw a second independent representation.

The layout owns geometry and reservations. When a shared solution succeeds, retain its existing paved pieces by reference with their purpose and source instead of inferring their purpose later from shape, plot ID or pixels. C1 can add a renderer-local read-only grouping to the layout for ground painting. The following grouping is independent of the shared material encoding.

```ts
type GroundGroup = {
  readonly id: string; // stable owner and local purpose
  readonly cell: number;
  readonly kind: 'court' | 'yard';
  readonly plots: readonly LivePlot[]; // whose generic foot traces give way
  readonly paving: readonly Pair[][]; // accepted pieces already in layout
  readonly margins: readonly Pair[][]; // cleared, compacted earth only
  readonly planted: readonly Pair[][]; // a court's grass, between its walks
};
```

Use world-metre polygons. A group is a paint instruction, never a new route or exclusion for the whole compound. Existing paving and links remain canonical. A paved piece has one colour fill and one matching material decision even if referenced by a group and by the clearance list. Reuse the existing cache keyed by live city, state and slice. Keep all style variation deterministic by stable owner, with subdued differences between compounds. Avoid fresh random tones per building, dark box halos and hard cell borders.

## Treatment by occupied use

| Source and eligibility | Ground treatment | Leave untouched |
|---|---|---|
| Completed planned housing with an accepted court | Read the walked centre and its entrance arms as one light concrete surface. Retain a small worn edge inside cleared room and visible breaks of soil or planted ground. Keep existing shelter, benches, trees and entrances. | No wall-to-wall paving. A plain row or rejected court retains its individual approaches. |
| Accepted industrial shed groups | Give existing pads, drives, 5 m lanes and straight joins a continuous worn concrete finish. Merge shallow earth margins inside the same working area. Let stacks, low walls and gates remain legible. | No bends, new road markings, extra exits, new industrial links or inferred traffic. An isolated shed keeps its pad. |
| Completed commercial frontages | Carry a consistent paving finish through existing adjacent or touching accepted aprons. Follow actual frontage and building orientation. Preserve the contrasting public verge. | Never fill an unapproved gap or infer a rear access from an awning, front door or hosted sign. Preserve Guanghua's reserved area and host. |
| Autonomous settlements | Preserve existing settlement lane geometry, irregular compacted earth, rebuilt-house footprint, village approach and forecourt. Trial quieter transitions between existing disturbed patches inside the settlement only. | No generic compound, geometric through road or automatic paving on refit. Keep traced market rows, arcade reservations and named entrances under their current owners. |
| Active yard or frame | Confine disturbed earth to the actual works footprint and any already accepted work apron. Preserve grading, slabs, scaffolding, material stacks and pause cues. | No invented machinery, haul route across vacant land or completed courtyard under a frame. |
| Unknown, unbuilt, isolated or conflicting ownership | Retain the previous ground path. | Never colour a whole zone from intended use. A plan-only rezone cannot refinish standing buildings. |

Start with existing polygons. Where a narrow margin helps, try up to 2 m along a cleared edge of the shared pad, inside the source compound. Two larger areas are allowed inside an accepted group, because 2 m alone could not be seen at ordinary zoom: grass in a court's corners between two finished walks, and packed ground in front of a finished shed as far as the shared lane and the next row. Omit a strip that conflicts or lacks clearance. Never expand by buffering a whole building. Keep the central court, loading path, working doors, gate posts, frontage, civic signs, planting pockets and existing furniture usable. Reject intrusion on neighbouring plots, public streets, verges, drains, parks, reserved sites, active works, railway, water or banks. Never relocate a building or a committed prop to fit a finish.

## Shared painting and weather

- Use the same accepted ground pieces with or without a weather consumer. Feed the optional `SurfaceWriter` from the area operations that draw colour. Concrete walks, aprons and loading joins use `Paving`. Compacted dirt, disturbed earth and unsealed paths use `Earth`. Keep existing vegetation under untouched planted pockets. A path is never a public `Road`. Decorative edge strokes, noise and shadows do not change the role. [The shared contract](campaign-ground-surfaces.md) governs conflicts, narrow features, clipping, fallback and tile ownership.
- Apply yard and disturbed-earth work with the existing yard pass. Keep accepted paving above verges at real crossings and below protected market, entrance and water operations. Suppress obsolete generic foot traces only within the treated footprint. Preserve grain, entrance detail and roads drawn as meshes. C1 owns no GPU texture, wet response, shader or weather switch.
- Decide shapes before clipping. Reuse the same owners at live 0.8 px/m and horizon 0.25 px/m. A clipped tile cannot invent an edge or choose a different finish. Resolve neighbouring geometry from sufficient context before cutting the visible fragment. Paint each fragment once. Preserve broad surfaces when dropping fine strokes at distance. A recycled horizon slot must contain no previous group's marks or roles.

## Gated residential walk pilot

Only attempt the housing portion of [3.5B](campaign-internal-roads-plan.md#35b--extensions-after-the-pilot) after a coverage audit. Capture genuine openings in the accepted court paving. A spoke ending at a building door is not an outward mouth. If no reliable mouths exist, record this and ship the ground work alone. Keep commercial service connections and tracks through unoccupied plots deferred.

Use the [3.5 anchor, link and clearance rules](campaign-internal-roads.md#choosing-a-connection). Start with a 3.5 m pedestrian connection up to 100 m long between facing, compatible openings in adjacent, completed, serviced, same-zone residential cells. Try a straight path first, then each legal axis-aligned one-bend alternative for compatible directions. Require both endpoint tangents to lead out through their mouths. Test the full width, elbow and edges, grade and all reservations including shelters, planting, benches, lamp bases and existing links. Never cross a court centre or add a municipal exit. Rank and arbitrate locally using the 3.5 deterministic ordering. Retain an unchanged fallback for a blocked, competing or unknown route. Do not feed bends into the straight industrial resolver.

## Acceptance

Compare against the same untreated save, seed and camera, with C2, weather and experimental ambient shading off. Show a recognisable change in the shared ground at ordinary zoom, a surviving entrance at close zoom and an intact open-space boundary at wide zoom. Confirm no new checkerboard, overlapping edge strokes, false outlets or apparent stage changes. Require a positive and a negative example per promoted treatment. Publish coverage, exclusions and before/after plates per [implementation step](campaign-c1-neighbourhoods-plan.md). A treatment with no meaningful visible gain stays off.

Retain [whole-scene limits](campaign-3d.md#1-fixed-views-and-performance) and the 3.5 target of at most 5% extra median terrain plus horizon work for the dry C1 pass. Add no C1 draw calls, triangles, retained GPU textures, per-frame layout work or stationary rebakes. Report shared instrumentation and weather costs separately as well as combined. Verify English and Chinese Planning overlays, tool picks, save reload and repeated board returns. Existing failures stay on the record.

## Built

[campaign-neighbourhoods.ts](../../../apps/slice-ui/src/campaign-neighbourhoods.ts) holds the shapes and the paint. [Frontage layout](../../../apps/slice-ui/src/campaign-aprons.ts) fills `groups` where it accepts a court or yard, with the same clearance test as the paving. Every shape stays in its own 100 m square, so a horizon tile reaches the board's answer without knowing its neighbours. A drive or loading join gets no margin: the drive crosses the public verge, and a join spans two squares.

- **Court.** A trodden edge up to 2 m wide, and grass out to 28 m from the middle or as far as the walls allow. A corner is planted only between two finished walks, so a court with a side missing stays bare there. The walks follow the real doors, which can sit about 6 m off a block's middle.
- **Yard.** Grey packed ground in front of each accepted shed, up to 14 m deep, joined along the shared lane.
- **Weather roles.** Margins write `Earth` and a court's grass writes `Vegetation`, over whatever the ground pass wrote before. Paving follows as it did. A walk 3.5 m wide can fall between the 4 m samples. It then keeps the role of the ground beside it, so in rain it darkens like earth instead of taking the sheen of concrete. In `shared-courts` this happens to the walks that run north to south. They are not widened. [The fixture](../../../apps/slice-ui/test/neighbourhood-fixture.ts) has the expected samples.

Coverage by the live layout at seed 1, from [neighbourhoods.mjs](../../../scripts/campaign-3d/neighbourhoods.mjs). Areas are in hectares and count an overlap inside one group once. The yard counts match the [3.5A inventory](campaign-internal-roads-plan.md#0-inventory-and-control-views).

| | Courts accepted / standing | Grass | Yards accepted / standing | Packed ground |
|---|---:|---:|---:|---:|
| Jan 1979 | 0 / 0 | 0 | 0 / 0 | 0 |
| Jan 1984 | 13 / 13 | 2.2 | 17 / 18 | 4.8 |
| Oct 1987 | 35 / 35 | 6.6 | 49 / 56 | 14.1 |
| Jan 1988 | 36 / 36 | 6.4 | 50 / 57 | 14.4 |
| Jan 1992 | 129 / 137 | 18.1 | 155 / 164 | 45.9 |

Every compound left out had only one finished building. None was blocked.

**Checked and left alone.**

- **Shop fronts.** Aprons that meet already share one fill and one edge, so a group would change nothing. Joining the rest would pave gaps nobody approved.
- **Building sites.** The disturbed-earth tone was tried under frames and could not be seen, because frames already stand on a brown pad.
- **Village ground.** No defect was found to fix, so its lanes are untouched.
- **Walks between courts.** 12, 30, 29 and 128 pairs of courts touch at the four later dates, but no court has an opening that faces outwards. Every walk ends at a door. By the gate above, no walk was built.

**Checks.** On the base with weather (`ec07d34`), SwiftShader, 1280 × 720, Day: `luohu-frontage`, `village`, `dongmen-arcades`, `guanghua-1992`, `road` and `crossing` are pixel-identical with the C1 ground on and off. Calls, triangles and texture counts do not change. Median ground plus horizon time over three alternating pairs, off then on: `courts-ordinary` 336 and 320 ms, `yards-ordinary` 287 and 275 ms, `wide-1988` 989 and 981 ms. The differences are within the noise. Not run on a graphics card.
