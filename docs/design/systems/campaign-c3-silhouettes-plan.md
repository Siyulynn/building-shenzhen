# C3 implementation plan · Shangbu first

[Specification](campaign-c3-silhouettes.md) · [Joint baseline](../../../scripts/campaign-3d/joint-baseline.md) · [Part 5 catalogue](campaign-architecture.md) · [Capture tools](../../../scripts/campaign-3d/README.md)

**State.** Steps 0–2 delivered the [muted production roof](../../../scripts/campaign-3d/shangbu-pilot.md) with a one-box far approximation. The common Kit draws the replacement once after seating the plot. Both original paths suppress their monitor on admitted shells. The step 3 lintel trial failed the visibility gate. Keep the existing doors. Defer split monitors pending a separate case for independent halls. Build the industrial pilot in independently reversible commits. Freeze the reference camera, accepted ground and wall treatments before judging the roof.

## 0. Choose real hosts and controls

Run `node scripts/campaign-3d/shangbu-inventory.mjs` at the repository root. Keep the zoned Area 7 count separate from the camera calculation. The latter mirrors the guard band in [cityModel](../../../apps/slice-ui/src/campaign-model.ts). Check it whenever culling changes. The 1988, 1992 and far Shangbu cameras and six yard zooms now have matched capture fixtures. Compare paired runs with identical fixture hashes.

| Camera | What the inventory shows | Test purpose |
|---|---|---|
| `shangbu-1987` at 2.1 | 261 sheds, 187 monitors, 50 accepted yard members | Primary district comparison across the road |
| `yards-ordinary` at 2.1 | 93 sheds, 75 monitors, 54 yard members | Player-scale roof and lane alignment |
| `loading-pair` at 4.2 | 77 sheds, 64 monitors, 49 yard members | Near fabric, gate clearance and the 3.5A link |
| `shangbu-far` at 1.24 | 465 sheds, 329 monitors | Roof stability and triangle pressure |
| `loading-alone` at 4.2 | 55 industrial shells outside the profile | Negative control for district leakage |
| `courts-ordinary` at 2.1 | 274 eligible district sheds in the culling window | Mixed scene. Inspect the housing separately. Do not require the whole image to stay identical. |
| `luohu-1988`, `wide-1988` | Zero live Shangbu candidates | Negative live controls. Check distant mass changes independently. |

The long planned-row filter after fabric layout gives an upper bound of **50 of the 187** monitor roofs in October 1987, 54 at ordinary yards and 49 at the loading pair. Start with `zone:1:349474:sheds:0` at ordinary yards and `zone:1:349474:sheds:2` at the loading pair. The yard and roof tests are independent even where the counts coincide. Record final admitted IDs after the size, layout, stage and exclusion tests. Record skips by reason. Match a long yard member, a short control and an isolated shed across all bands by plot ID. Retain current forms for all unsupported hosts. If no host passes, stop and review the selection. Never widen the district to rescue an empty sample.

## 1. Resolve form without drawing

- Create a pure `campaign-industrial-form.ts` beside the architecture catalogue. Reuse `resolvePlotArchitecture`, the existing industrial profile, `fabricLayout`, and the same protected host and shop-door decisions as `cityModel`. Resolve once per candidate. Pass plain local dimensions to both emitters. Keep the generic pilot independent of campaign data.
- Return the spec's optional `HallCrown`. Start with only the continuous planned-row treatment. Compute one bounded local cap and inset recess from the existing ridge and the narrower of the two supported roof envelopes. Verify eaves, plane junctions and ridge top algebraically. Decline nonfinite, undersized or inverted shapes. No dependency on current camera, zoom, neighbours' visibility, game date or mutable random state.
- Test one real eligible shed, a rotated shell, exact fit and just-under-fit, terrace, neutral profile, frame, mixed use, hosted sign, other district, phased neighbour and synthetic multi-storey block. Reverse input order. Compare selected IDs and local dimensions after reload, pan, presentation switch and zoom. Keep the real IDs and an exclusion summary with the change.
- **Exit** requires zero visual changes in both control and candidate while nothing consumes the result.

## 2. Draw one roof through both live paths

1. In [campaign-model.ts](../../../apps/slice-ui/src/campaign-model.ts), replace the existing monitor piece in `silhouette()` for admitted plots only. Reuse existing opaque batches, cap and end faces. Keep the C2 solid end rule and existing window emitter. Avoid a second overlapping ridge. Account for any extra triangles including shadows.
2. Pass the same result to [fabricModel](../../../apps/slice-ui/src/pilot/fabric-three.ts) for the near 96, preserving its no-argument behaviour. Match width, height, local orientation and centre after the fabric offsets and transformations. Do not leak an illuminated strip into Evening. Preserve existing weather receivers and keep unsupported parts neutral.
3. Keep the far proxy and [horizon](../../../apps/slice-ui/src/campaign-distance.ts) budget unchanged initially. Check both sides of the live cut. If a silhouette visibly jumps, first simplify the near/middle variant until compatible. Any changed distant tones require a new paired test of the same shell.
4. Add a development-only comparison switch in the runner, applied before the common resolver. The off image must equal the joint parent with unchanged inputs. Compare the candidate with fixed Day at ordinary scale before considering closer views.

**Exit** requires a readable change in the Shangbu row and working yards at 2.1, the same roof as it crosses the near-detail limit, no new programme, texture or draw call, and no edge or lamp regression. Keep the original when visual reviewers cannot reliably identify the difference.

## 3. Test one additional cue at a time

- Compare the optional split run on qualifying independent sheds with the continuous comparison frozen. Check the central break at 2.1. Reject it if visible only when enlarged or if shadow aliasing increases.
- Separately test the loading-face treatment. Read `frontageLayout.groups`, approved doors and the existing facade transform. Replace a trim element in the existing opening. Check shutter, gate, ditch, 5 m join, apron and turning clearances. The same ID must keep the same roof when approach detail disappears. Require byte-identical ground roles and unchanged door and link sets with the treatment disabled or enabled.
- Preserve the unmodified `industrial_block` path until a real saved example exists. A synthetic isolated shaft can test clearances and fallback only. Avoid a density or zoning change in a renderer task.

## 4. Acceptance and rollback

Use `npm run check` and `npm run build:play` for every candidate. Run the focused architecture, surface, neighbourhood, clearance and weather suites while iterating. Record renderer version, adapter, input hashes and one result per fixture. Use fixed presets for comparisons. Never compare Auto across months as a material test.

```sh
node scripts/campaign-3d/shangbu-inventory.mjs
python scripts/campaign-3d/run.py c3a-day --hardware --presentation city --fresh-state --only shangbu-1984 shangbu-1987 yards-ordinary loading-pair loading-alone shared-courts courts-ordinary luohu-1988 wide-1988
python scripts/campaign-3d/run.py c3a-wet --hardware --presentation city --daylight rain --only shangbu-1987 yards-ordinary loading-pair wide-1988
python scripts/campaign-3d/run.py c3a-switch --hardware --presentation city --lazy-rain --compare c3a-wet --only shangbu-1987 yards-ordinary loading-pair wide-1988
python scripts/campaign-3d/run.py c3a-tour --hardware --tour --strict --surfaces --daylight rain
```

- Exchange output names for each run. Also capture fixed Evening, Overcast and Planning. Repeat opening, middle and wide controls on SwiftShader separately. Keep the [common limits](campaign-3d.md#1-fixed-views-and-performance) and record existing misses. For a noisy timing, take three alternating control and candidate runs before making a performance claim.
- Add matched samples at 1.49/1.50/1.51 and 2.74/2.75/2.76 px/m around one unchanged plot. Pan through a detail eviction and eight cells out and back. Check gable darkness, stable roof lightness, no doubled ridges and no apparent extra storey. Keep horizon at or below 15,000 triangles and preserve its two draws. No additional GPU programmes, material variants, independent shadows or per-frame geometry.
- Require identical centre picks, fixture state, floor stock, doors, paving, ground role bytes, hosted signs, stable warm resources and zero changed return pixels. Negative control screenshots must be identical where there are no modified live or distant hosts. Inspect positive controls visually. A nonzero pixel difference alone does not demonstrate improvement.
- Roll back the last optional cue on failure. If the first roof fails, keep C1/C2/B3A intact and publish the reason. Archive the accepted revision and the smallest useful comparison set.

## 5. Follow-on order

### C3B · Yuanling-inspired housing

1. **Inventory complete.** The [five saves and comparison results](../../../scripts/campaign-3d/yuanling-courts.md) distinguish Area 7 court buildings, actual linear rows, and other residential plots. Preserve the zero-link result until actual access exists.
2. **Vertical bays accepted.** The ordinary and close views now share the detailed windows' physical spacing and direction. The roof comparison remains disabled. Capture the original with `--no-court-bays`.
3. **Regression checks.** Compare matched cream and sage examples at 2.1 and 4.2, both sides of 2.75 and the far cutoff. Preserve protected cells, end faces, lamps, ground roles and roof furniture. Review Evening and Rain as well as Day.
4. **Exit.** Preserve ground roles, paths, shadow bounds, picks and return pixels. Confirm the ordinary view without overlays, the 1987 clinic exclusion, unaffected two-storey court and neutral row. Do not use the number of changed pixels as the acceptance threshold.

### C3C · Luohu commerce

The [five-save inventory](../../../scripts/campaign-3d/luohu.md) found only single blocks in the target family. Defer podium and shaft details until there is a physical pair. The first pass steps the top 0.35 m of the existing parapet inward on each side. Keep the far proxy unchanged. Use `--no-luohu-caps` for the original solid edge. See the inventory for matched cameras and costs.

### C3D · Street corners

The [five-save inventory](../../../scripts/campaign-3d/corners.md) found no eligible visible wrap. No screened ordinary shop reached a street within the existing 42 m drive reach. The two unobstructed traced shops in Dongmen face away from the fixed camera and share a watchtower cell. Keep the current renderer. Recheck if a new layout or inspection angle produces a genuine corner. Require a visible existing fascia, both clearances and unchanged access before testing a return.

### C3E · Autonomous settlements

The [five-save building inventory](../../../scripts/campaign-3d/settlements.md) separates named plots, traced neighbours and generic infill. The renderer uses the existing trim colour on 20 settled two-storey Yumin terraces from 1984 onward and one opening example. The same finish applies to ordinary and detailed views, motion previews and the horizon. Use `--no-yumin-terraces` to restore the original brown control.

Hubei's named rental profile has no host in these saves. Keep the nearby candidate trace neutral and revisit when the named site supplies a rental shell. Preserve autonomous rebuilding. See C3F for physical clearance. No redevelopment, new roads or save migration.

Keep side planting deferred after the low-visibility trial.
### C3F · Keep ordinary village fabric until physical work starts

Follow [R21](city-building.md#r21--the-opening-view) and the [clearance audit](../../../scripts/campaign-3d/village-clearance.md). Share the physical clearance decision between ordinary traces, named and generic sites, yards, lanes and their wet surface masks. Keep the existing zoning test for Dongmen market fabric. Verify one idle neighbour during partial servicing, cancellation and subsequent formation. Check repeated camera returns, road reservations, protected sites, Hubei and Yumin. No change to simulation, ownership, saves, economic displacement or inspector truth.
