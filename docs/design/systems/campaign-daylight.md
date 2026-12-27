# Part 7A · Basic daylight and atmosphere

**Decision.** Ship one steady daylight treatment for the playable 3D view. Aim for a readable shaded arcade, sunlit roof edges and a distant ridge that recedes without revealing the board rectangle. Use the existing orthographic scene. Keep the same physical light in City and Planning. No player setting in this pass.

The atmosphere is an illustration. It supplies no historical claim about air quality, season, weather, power supply or time of day. No calendar input, new clock, moving sun, sky mesh, particles, bloom or post-processing. Seasonal comparisons, night and weather stay on the [roadmap](../../../PLAN.md#campaign-3d).

## Contract and ownership

- A small pure module supplies a fixed palette for background, fog, hemisphere sky and ground, directional colour and intensity, plus two distance coefficients. Give the runner the existing preset and one candidate. Store numerical values with the captures. Select a single production default after review.
- Reproduce the current `campaign-three.ts` setup first. Reference background `#c0cfca`, fog `#c7d9de`, sky and ground `#d2e5ff` / `#c4ab8c` at 1.15 and sun `#ffe3b6` at 3.9. For camera distance d and existing span s use near = d − 0.27s and far = d + 5.7s. Preserve the current camera convention and shadow settings.
- First candidate matches the background to fog, uses less amber direct light and slightly more sky fill for shadow detail. Start with sun `#ffeacf` at 3.7, existing hemisphere colours at 1.25 and the reference fog distances. Compare that change alone. Then test far = d + 5.0s for stronger distance separation. These are tuning values. Reject any change that erases roof or crossing detail.
- The integrator applies values to existing Three.js objects. Keep the same sun vector, target, shadow map, cached shadow invalidation, tone mapping and colour management. Apply colour conversion once. No per-building light changes, overlay recolouring, new materials or baked haze in ground and water. Both sides of the Part 4 seam use the same fog function.
- Update distance uniforms on ordinary camera updates. Keep coefficients continuous through detail transitions. Require finite ordered fog planes and positive span, otherwise use the last valid camera calculation or reference initialization. No additional draw calls, triangles, textures, shadow passes, timers or rest redraws. No change to 2D fallback or reduced motion.

## Implementation and review

1. **Extract and reproduce.** Unit-test reference values at minimum, normal and close zoom, invalid span and repeated camera returns. Require reference captures within the runner's repeat tolerance before tuning. Check both building materials and horizon receive fog once.
2. **Tune with architecture and water fixed.** Compare native-size City pairs at `dongmen-arcades` (doorway versus shaded wall), `luohu-frontage` (bright roof versus fascia), `loading-lanes` (shutter versus yard), `hills` (ridge separation), `wide-1988` and `crossing` (bank and bridge). Record sampled light and dark patches on the same objects. Reject newly clipped highlights or crushed shade hiding a baseline detail. Check a greyscale pair.
3. **Protect play.** Repeat in Planning with a selected cell, power cues, queued work, blocked placement and legal preview. Compare the same action and pick results, grid, edge hint and legend colours. If ink loses contrast, back off the atmosphere first. Never change a gameplay status colour to accommodate the light.
4. **Integrate.** Pan across a refill at 0.48 and 0.5 px/m, zoom through both detail thresholds and return by jump. Reject a fog step, a rectangular colour boundary, or changed shadow direction. Run [shared acceptance](campaign-3d.md#shared-baseline-for-5-7a-and-7b) with the simple and filtered wall paths and candidate water. Keep reference values if the candidate gives no visible gain.
