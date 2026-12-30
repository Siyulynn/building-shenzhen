# Part 7B · Water and banks

**Decision.** Make a river crossing, managed pond, open water and tidal flat distinguishable in a still frame. Extend the existing painted ground. The first release has no moving highlights, transparent water plane, reflection camera, new shader pass, flow simulation, tide or seasonal level change.

## Built, 2026-12-27

W1 to W4 stand, on the 7A daylight. What is where, and where it differs from the plan below:

- `campaign-water.ts` holds the colours, the broad patches and the strokes of still water. `surfacesOf` in `campaign-ground.ts` answers which water surely covers a point and whether a deck does. `campaign-river.ts` holds the river's strokes.
- A stroke is drawn whole or not at all. It must lie wholly on its own kind of water, clear of the bank, the river and any road or railway over it. So tiles agree without clipping.
- Strokes on still water run level across the picture. If the camera ever turns, `LEVEL` has to turn with it.
- Tidal flats changed most. They were grey with blue shallows and as many glints as open water. They are now silt with dark damp streaks and a muddy edge.
- The river yields where the record has open water: no bank crosses it. No traced reach meets open water today, so a test with a made-up mouth covers this.
- There is no development switch between old and new water. Compare against a checkout of the earlier revision with the same `fixtures.js`.
- No checkpoint holds filled land. The fill test sets it on four squares of the 1984 save.
- Unrecorded sea past the map's coverage keeps its flat colour and square edges. That is the existing out-of-coverage rule.

## Authority and appearance

Use the same resolved cover, fill state, river traces, park footprint and out-of-coverage rules as the current ground painter. Keep the existing distinction between a painted channel and a simulated wet cell. A decorative river bend cannot declare a cell blocked, and a smoothed bank cannot grant land. Preserve the exact tool overlay, crossing rules, `riverClearance`, grid picks and terrain heights.

| Existing input | Treatment | Guardrail |
|---|---|---|
| Traced reaches in `campaign-river.ts` | Preserve bank, shallows and middle bands. Test broken, low-contrast strokes parallel to the local tangent inside the middle band | Derive direction from geometry alone. No arrows or inferred flow. Keep narrow reaches open, join each width pass across confluences and skip disconnected samples |
| `pond` | Quieter green surface, short sparse marks and earthen edge | Keep shared wet edges open. Draw a dividing bund only where the source already provides one |
| `water` | Broad blue-green tonal variation with a few longer horizontal highlights | No implied bathymetry, coast classification or invented shoreline |
| `tidal_flat` | Muted silt and damp streaks with much less sparkle | Remain distinct from dry graded land, open water and crop cover. Never advance a tide |
| Existing park lake | Reuse the quiet surface within the civic painter's existing path | Retain park paths and the lake's activation and clipping |
| Filled or settling land, fields and unknown coverage | Preserve their current treatments, including any existing temporary works | No stale glints on resolved dry ground. No new playable water from modern relief beyond campaign coverage |

## Paint contract

1. Extract a shared palette and deterministic sampling helper. Inputs are existing surface role, world metres, wet-edge weight or channel half-width, local tangent where available, and paint resolution. Outputs are base tint and optional clipped mark descriptors. No scene lighting or clock dependency. Use the renderer's existing deterministic noise. Never sample by screen pixel, tile index, frame, or traversal order.
2. Preserve the current cover blend and bank extents in `campaign-ground.ts`. Separate the choice of highlight from the interpolated wet weight so a tidal flat need not inherit open-water glints. Keep the existing surface ordering for civic ground, roads, bridge decks, rail and tool marks. At a river mouth suppress duplicate highlights where the river pass overlaps an existing water surface. Reject marks crossing the water edge, road deck or approaches.
3. Sample mark origins on a world lattice. Include neighbouring origins within the longest mark reach when painting a tile, then clip to its interior. Use shared reach samples for bends. Retain the existing broad colours at both 0.8 px/m on the board and 0.25 px/m on Part 4's 800 m tiles. Fade marks below one texel instead of enlarging them or generating a different pattern. Check the seam at native viewing scale.
4. Reuse the current ground rebuild and horizon invalidation paths. On a cover change refresh affected tiles and neighbours whose blend or marks depend on it. Panning to the same world location, toggling Planning or changing light must never reseed marks. No extra full-board texture, GPU pass, draw call, triangle or idle refresh. Fall back to current bands and remove fine strokes first if paint time regresses.

## Delivery and tests

- **W1 · Baseline and masks.** Record `crossing` and `wide-1988`. Locate and log real save coordinates for adjacent ponds, exposed flat, park lake, open shore and a confluence. Add a deterministic fill sequence from the simulation tests if checkpoints lack the transition. Label synthetic edge cases. Capture the same target cells, pick results, legality and inspector before and after.
- **W2 · Still surfaces.** Introduce the cover palette and world sampling with river paint unchanged. Unit-test shared wet edges, a one-cell pond, dry neighbour, tile corners, park clipping and filled land. Compare one combined paint against independently cropped tiles at the same resolution, allowing only measured canvas edge rounding. Check that no new highlight escapes the mask.
- **W3 · River and joins.** Add tangent marks and overlap suppression. Test a thin channel, bend, fork, re-entry, bridge and mouth. Pan across the board in four directions and jump back. Reject double banks, sparkles on decks, a straight colour cut at the refill or an apparently broken crossing.
- **W4 · Combined acceptance.** Compare City and Planning under reference and candidate daylight, including build and erase. Repeat after fill, reload, zoom and a return pan. Verify unchanged selection, bridge legality, costs and saved state for identical actions. Record ground bake time, tile churn and the [shared performance checks](campaign-3d.md#shared-baseline-for-5-7a-and-7b). Keep moving water on the later roadmap.
