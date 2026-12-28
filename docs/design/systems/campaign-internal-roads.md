# Part 3.5 · Internal circulation · 地块内部通行

**3.5A industrial pilot implemented.** Straight shared loading lanes only. [C1](campaign-c1-neighbourhoods.md) now includes a gated residential walk pilot. Other circulation remains deferred. This extends [Part 3](campaign-3d.md#3-connect-buildings-to-streets) after A.1. See the [implementation plan](campaign-internal-roads-plan.md) and [Phase B order](campaign-3d-phase-b.md).

## Player promise

At neighbourhood zoom the player should be able to follow a loading lane from a factory door, past adjacent sheds and out to an existing street where space allows. A housing court should read as somewhere people can walk. An open patch of land should remain open until there is a reason to draw a route.

[Site formation](phase1-slice.md) already pays for internal streets and hookups. One 100 m cell can contain several buildings. The new marks illustrate circulation within that stock. They have no cost, selection target, capacity, traffic, access, utility, construction progress or saved identity. Keep the same underlying drawing in City and Planning. Public-road overlays, route tools and the two-dimensional planning map retain their existing meanings. No new control or tutorial step.

**Scope.** 3.5A connects existing industrial compounds. Under 3.5B, C1 audits housing walks and can try a single bend where real court mouths and clearances support it. Commercial service access still needs a separate decision. Separate follow-up decisions cover graded tracks across empty serviced cells, moving vehicles and simulated internal trips. None are required to ship these two stages.

## What counts as an anchor

| Existing place | Source and allowed treatment | Boundary |
|---|---|---|
| Shangbu industrial pilot | Completed industrial shed groups with accepted Part 3 shared paving. Continue the existing 5 m loading lane. Reuse a clear drive and gate where present. | Keep stacks, doors and loading pads usable. Never infer a public exit from proximity alone. |
| Residential compounds | Existing court walk openings or explicit row entrances. Extend a 3–3.5 m walk towards an adjacent compatible walk or verified street approach. | Preserve the shared court and shelter. No road across its centre. |
| Commercial | Existing service-side access only. Test 3–4 m back lanes. | A front apron, awning, hosted shop sign or adjacent empty lot alone is insufficient. Defer any site without a reliable service anchor. |
| Dongmen, villages and settlements | Retain traced lanes, settlement lanes, existing forecourts and village entrances. | Exclude these sites from generic links, including after autonomous rebuilding. |
| Public facilities, named places, protected or unformed land | Retain Part 3 geometry and its attachment rules. | No new through route, including through a multi-cell landmark or railway site. |

Widths are visual design choices in world metres. They imply no surveyed width or construction date. Use existing built form and completed service, never district name, current plan colour or calendar year as the sole trigger. A new zone plan cannot repaint surviving factories as housing. A split zone may remove a link across its new boundary.

## Renderer contract

The pilot uses a narrower representation in [campaign-internal-roads.ts](../../../apps/slice-ui/src/campaign-internal-roads.ts). A loading lane retains the actual shared rectangle and its optional drive. Its two ends face north and south. Each has at most one opposite neighbour, so no general graph, competition pass or bend search is needed. The shared 5 m width, paired cell IDs, path and paving are recorded on each accepted link.

For later extensions, own the following read-only types in the slice renderer. Use the project's existing world-coordinate `Pair` and polygon convention. No addition to the simulation schema.

```ts
type AccessKind = 'loading' | 'walk' | 'service';
type AccessAnchor = {
  readonly id: string;            // stable compound and opening, independent of camera
  readonly zone: number;
  readonly cell: number;
  readonly kind: AccessKind;
  readonly point: Pair;           // centre of a usable end of existing paving
  readonly outward: Pair;         // unit vector out of the compound
  readonly width: number;
  readonly streetCell?: number;   // only with a verified existing drive to this street
};
type InternalLink = {
  readonly id: string;            // sorted anchor pair
  readonly kind: AccessKind;
  readonly cells: readonly [number, number];
  readonly path: readonly Pair[]; // two endpoints and at most one bend
  readonly width: number;
  readonly paving: readonly (readonly Pair[])[];
};
```

A local anchor identifies a particular end of a shared lane. Multiple ends of one compound share the same underlying Part 3 yard. Keep the two ends distinct. Treat a verified gate as an existing connection, never create a second gate solely for the link. The layout owns accepted links and their footprint polygons. Ground paint and prop exclusion consume those same polygons.

## Choosing a connection

1. Index the current zone runs, serviced land and eligible standing plots. Both endpoints must be in the same zone, complete, serviced, compatible and in orthogonally adjacent cells. Reject row wrapping, diagonal hops, ambiguous ownership, active works and unsupported layouts. A municipal road can be the destination of an existing approach, never an intermediate cell.
2. Part 3 resolves existing doors, local shared paving and drives first. Expose anchors directly while constructing those shapes. Do not reverse-engineer pixels or parse a plot ID to discover zone membership. A gate counts as street-connected only when the existing approach meets a completed drawn street shoulder.
3. For each shared boundary, consider outward-facing compatible ends. Try a straight continuation first. In 3.5B also allow either axis-aligned single bend. Limit to the two cells, with at most one selected crossing per edge. Reject a route that turns back through its source. Limit total new length to 100 m in A. Start with no link if endpoints are offset beyond a straight fit.
4. Test the **whole swept width** including joins and the bend, not just the centreline. Respect actual rotated buildings and annexes, closed walls, gateposts, existing reserved paths, street pavement and ditches, hosted frontage, water, river clearance, unstable banks, bridge approaches, tracks, slopes and construction. Only intentional contact with the matching paved end or mouth is allowed. Reject missing clearance data. Use Part 3 height samples and check both sides along the route. For the pilot reject a grade above 10% over any 5 m interval as an illustrative limit.
5. Prefer an existing usable street outlet, then fewer bends, shorter length and stable endpoint IDs. Compare costs in quantized world units. Keep one winner per edge. Deduplicate coincident geometry. If several edges compete for an end or intersect, retain only mutually preferred, conflict-free candidates using the same local rank. No cascading reassignment. Skip redundant shortcuts between two yards that already have direct public drives.
6. A connection between two enclosed yards can remain an internal lane. Only show an outward public connection at a verified exit. A disconnected yard retains its original pad. Never guarantee connectivity by tunnelling through an obstacle or relocating a building.

### Stability and cost

Decide in world space before clipping. Both neighbours must derive the same link from the same bounded inputs. The lower cell index supplies the canonical ordering. Each texture paints the part inside its own extent, even when the lower-index cell lies outside it. Keep edge choices independent of iteration order, camera, zoom, tile cache history and current month. Changes to distant plots must leave existing links unchanged. Local obstruction, demolition, completed service or zone changes can remove or add a local link.

Use the same pure computation for live terrain and the horizon. Include enough neighbours for both endpoint clearances and local competition. The existing one-cell live halo and a horizon tile's freshly requested cells alone do not guarantee that. Keep the visible board, village entrance inset and budgets unchanged. Cache by immutable scene inputs with bounded lifetime. Never recompute in the animation loop or on a stationary presentation toggle.

Paint broad concrete, worn gravel or pale footpaths in the existing ground bake. No yellow centre line, public-road kerb, traffic, new mesh, shadow caster, texture or draw call. Batch by finish and union touching footprints to avoid doubled lips. At 0.25 px/m simplify detail and omit subpixel paths consistently. At 0.8 px/m keep entry widths readable. Preserve material identity for later weather masks. Reserve the accepted strips before placing optional planting, lamps or props.

## Acceptance

A positive fixture must show a real or clearly labelled synthetic two-compound route from a loading door to an existing street. A negative fixture must leave a blocked yard intact. Verify matching City and Planning geometry, picks, tools, stationary toggles, save reload and board/horizon return trips. Compare measured cold ground and horizon work against A.1 on the same host. Require zero additional draw calls and triangles from the paths, no additional retained textures, and target ≤5% added median combined terrain and horizon time. Keep all [whole-scene gates](campaign-3d.md#1-fixed-views-and-performance) and report existing misses separately. See the [test matrix](campaign-internal-roads-plan.md#verification-matrix).
