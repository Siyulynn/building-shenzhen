# C2 · Implementation plan

[Specification](campaign-c2-architecture.md) · [Capture runner](../../../scripts/campaign-3d/README.md) · [Shared ground contract](campaign-ground-surfaces.md)

Use the same baseline revision as C1 and B3A. Disable neighbourhood changes, weather and ambient shading for isolated comparisons. Keep a runner-only C2 switch until review. It must select the previous filtered renderer as the control. The existing simple-wall option bypasses the filter and serves only as a separate fallback check.

## 0. Capture the loss of detail

Use the [existing fixtures](../../../scripts/campaign-3d/fixtures.js) first. Save two identical controls with revision, browser, renderer, date, focus, scale, layer, DPR, crowd pose and input hashes. Use separate output names for every backend and treatment. Keep these images at native size.

| Pair or sweep | Look for | Negative control |
| --- | --- | --- |
| Shangbu 1984 and 1987, (355,378), 2.1 px/m | Distinct workshop ribbons and roof edges | A plain row at similar height |
| Shared courts, (355,373), 4.2 then 2.1 and 1.24 | Landing groups and horizontal eave continuity | Same-zone housing without court treatment |
| Luohu 1984 and 1988, (387,381), 3.5, 1.24 and 0.48 | Commercial base and tower, lighting across the board edge | Adjacent solid or unfinished shell |
| Dongmen at (386,375) through the five saved states, 5 then 2.1, 1.24 and 0.83 | Roof fields and market edge | Ordinary settlement housing and the hosted corner at (386,374) |
| Opening overview and both headroom views | Roof separation without shimmer or added geometry | Hills, crossing and open water |

The named runner fixtures cover only some of these scales. Add the missing fixed-focus variants and a deterministic continuous zoom sweep in the development harness. Re-anchor focus after zoom for stills and verify picks on slopes. Record a frame just below, at and just above 1.5 and 2.75 px/m in both directions. Include an oblique wall and a pan that moves the same building across the board edge. Identify the actual family and rendering path from the inventory before attributing a defect. Label missing pairs or use a clearly synthetic control.

## 1. Establish one far appearance per resolved variant

- Inspect the far wall and roof calculations in `campaign-architecture.ts`, including tower overrides in `campaign-distance.ts`. Compare the existing analytical mix with a sampled mean of a large wall of the same style, excluding shadows and signage. Document whether any mismatch comes from glazing fraction, linear versus display colour, or a lost shape cue.
- Derive just the required means and broad periods from the existing variant. Keep shader and CPU assumptions covered by the same test cases. Test ribbon, curtain and punched forms, zero podium, absent stairs, thin end walls, unfinished shells and the neutral fallback. Keep catalogue choices and stable IDs identical.
- Agree with B3A which material hook consumes the resulting base colour. Preserve the names and placement used by Evening. C2 needs no weather texture, preset, road classification or ground layout work.

## 2. Pilot one industrial row and one commercial block

Change the existing wall filter in `campaign-walls.ts`. Keep a continuous vertical floor coordinate and a separate horizontal bay coordinate. Compute projected widths before applying periodic masks. Fade individual panes, ribbons and broad podium breaks independently into the agreed means. Handle unlit walls and skipped features explicitly. Do not change the renderer's detail thresholds.

Compare the two pilot families against the control in Day and Evening before expanding. Test rotated faces, changing sun exposure, narrow walls and slowly moving zoom. Exercise the normal and simple paths, shader compile failure fallback and a double light toggle. Reject extra programs per family, moire, bright banding and illegible active construction marks.

## 3. Extend only the successful cues

1. Test vertical stair groups on planned courts and keep a plain neighbouring block unchanged. Check the detailed plot selection boundary as well as the zoom thresholds.
2. Compare `campaign-houses.ts`, `campaign-model.ts` and `pilot/fabric-three.ts`. Match the existing pitched surfaces and flat tops by their resolved tones. Preserve Dongmen's refit eligibility, opening geometry, arcade clearances, hosted signs and village rebuilding. Protect reserved clinic and police markings.
3. Carry the approved means through `campaign-distance.ts`. Verify individual and grouped masses, no added surface geometry, and preserved night eligibility. Use the same camera and vary board placement in a test fixture to compare the same shell at the same scale. Check `wide-1988` against its actual horizon contribution before and after.

Keep the comparisons separate. Revert a failing family or distance band without holding up accepted work elsewhere.

## 4. Integration and release

Run the focused suites for architecture, house architecture, walls, night, horizon and R19 detail selection. Add tests for the mean contribution, finite derivatives at edge cases, unchanged family and geometry across save reload and reordering, matching glass eligibility and fallback behaviour. Use actual WebGL captures to assess filtering and emission. Source assertions alone cannot show shimmer.

Use fresh names and run the same captures with the control and candidate. These commands capture the control revision.

```powershell
python scripts/campaign-3d/run.py c2-control --presentation both --only shangbu-1984 shangbu-1987 shared-courts luohu-frontage luohu-1988 wide-1988 dongmen-arcades dongmen-arcades-1992 village
python scripts/campaign-3d/run.py c2-control-evening --hardware --daylight evening --toggle-check --only shangbu-1987 luohu-1988 wide-1988 dongmen-arcades-1992
```

Repeat on the candidate with new names. Cover both lighting orders, the [strict tour](../../../scripts/campaign-3d/README.md#inspection-tour-and-ambient-shade), the four timing fixtures, headroom views and simple-wall fallback. Measure first frame through readback, seven warm repaints, resource counts and idle redraws. Compare each backend only with itself and report existing misses. Run `npm run check` and `npm run build:play`.

After isolated approval, compare C1 alone, C2 alone and both together in City and Planning. When B3A is ready, repeat under overcast and rain with its mask enabled and deliberately absent. Check stable lighting after a wet-to-dry return, moving and stationary views, zone overlays and active drafts. Record native-size recognition results, technical deltas, residual lookalikes and the decision for each family before changing defaults. A missing weather build does not block the dry review.
