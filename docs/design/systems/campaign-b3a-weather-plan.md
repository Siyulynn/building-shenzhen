# B3A implementation plan · Overcast and rain

[Specification](campaign-b3a-weather.md) · [Shared handoff](campaign-ground-surfaces.md#first-integration-commit-and-handoff) · [Capture runner](../../../scripts/campaign-3d/README.md)

The merged implementation includes all five Settings choices. Use this sequence to reproduce the staged comparisons and check changes to the integrated renderer. Keep each step independently reviewable. The consumer can start alongside C1 using the published role interface and synthetic fixtures. The integrator owns common file edits until the handoff. C1 owns new ground decisions, C2 owns dry façade filtering and B3A owns weather. Do not merge parallel copies of `ground()`, `transport()` or shader hooks.

## 0. Record dry controls and reserve hooks

- Use the shared parent. Record seed, date, scale, browser, backend, DPR, presentation, motion, revision and input hashes. Pin Day and Evening before adding the new presets. Capture each twice and keep the original files.
- Verify a synthetic role strip and per-instance ramp with all IDs, a real street/deck and one yard. Include one empty and one stale slot. Obtain an asymmetric grid to catch orientation mistakes. The full C1 layout is unnecessary.
- Agree where the integrator calls the per-view weather adapter in [campaign-three.ts](../../../apps/slice-ui/src/campaign-three.ts), geometry tag output in transport/Kit and the horizon slot handoff. Reserve the two preset IDs in [campaign-daylight.ts](../../../apps/slice-ui/src/campaign-daylight.ts). Centralise runner additions in `scripts/campaign-3d`.

**Exit** — exact dry images, zero new dry texture uploads and tests for roles, stale data and fallback. If common hooks are pending, continue with pure palette, role-response and clock tests.

## 1. Static Overcast first

1. Implement the two named palette entries and a pure mapping from preset to wetness and motion intent. Use the existing `--daylight` flag. Start Rain as a static companion to Overcast. Keep both out of the menu.
2. Compare light, haze and distance across `overview`, `hills`, `shangbu-1987`, `luohu-1988`, `wide-1988` and `dongmen-arcades-1992`. Check surviving low buildings, hillside relief, bank/sea separation and the middle-to-far building transition. Inspect at normal size.
3. Test repeated preset changes starting with each dry preset, with active zoning, a route draft, a selected place and an inspector. Keep the original Day and Evening pixels on return. Reuse the same shadow projection. Record first-switch cost separately from later toggles.

**Exit** — Overcast is distinct and dry, picks and UI survive, no unrequested redraw, land rebuild or added geometry. It can ship separately after the UI step.

## 2. Static wet materials on the test grid

- Implement a view-owned weather adapter and pure role response table in a proposed `campaign-weather.ts`. Start with two controls, wetness zero and one. Bind stable uniforms and add shader tests for missing attributes, shared cache keys, instanced normals, sampler presence, hook ordering, and unchanged emission.
- Compare `Unknown`, water, pavement, road, exposed soil, vegetation, flooded crops and roofs under the same lighting. Test a neutral geometry batch beside tagged instances and a roof with vertical sides. A zero wetness value must reproduce dry pixels. Check hardware shader logs. No individual lights, new render pass or material per surface.
- Give the runner a test-only way to show the raw ID grid, topmost geometry roles and wet response separately. Log the number and extent of unclassified pixels by fixture. These controls never enter Settings.

**Exit** — material differences are visible without streaks. The fixture catches deliberately reversed axes, a water/road swap and a missing geometry attribute. This step can complete without C1.

## 3. Bind live and distant surfaces

1. Consume the integrator's base role grids and geometry tags. Instrument first Rain preparation, bytes generated, dirty slots, upload sizes and counts. Test Rain at initial creation and on an existing dry city that started without a consumer. Capture the first change separately from subsequent switches. Keep the colour canvas, live geometry and shadows intact when only the preset changes. On a turn that also changes weather, use the new state for the bake and avoid replaying the outgoing board.
2. Verify these controls before connecting new C1 layouts.

| Fixtures | Required observation |
|---|---|
| `road`, `station`, `crossing` | Correct carriageway, bridge top, shoulder and track roles. Rail hardware and river stay distinct. |
| `loading-pair`, `loading-alone`, `shared-courts` | Hard paving continues across real joins. Dirt, planting pockets and blocked mouths stay separate. |
| `water-park-lake`, `water-ponds`, `water-flat`, `water-confluence`, `water-wide` | No road glint on water. Water edges, flat, banks, missing cover and painted bends retain 7B treatment. |
| `village`, `dongmen-arcades-1992`, `guanghua-1992` | Alleys and roofs stay distinct. Fascias, arcade shadows and hosted sign remain legible. |
| `wide-1988`, `hill-edge` | Tile replacement, seam sampling, slope picks and return images match. |

3. Include a synthetic mixed bank, flooded paddy and dry bund, a reclaimed cell before and after fill and a tile reused for unrelated land. Test eight-cell pans across a cut, a full sheet wrap, zoom with unchanged board, state replacement and reload. Compare the same physical role on overlapping ground and the top surface over a deck.
4. Repeat with C1's new groups. Compare C2 on/off at fixed weather. Keep the old dry controls separately so a weather regression cannot be hidden by a changed art baseline.

**Exit** — the integrated producer covers the required surfaces, invalidation is correct and repeated switches and returns do not accumulate textures, programs or geometry.

## 4. Motion as an independent option

- Add a single pooled rain batch. Use a capped streak count and a deterministic test phase. Time static Rain first, then the exact same camera with motion. Count calls, submitted lines, frame intervals and long stalls over a fixed 30-second run. Report median and p95. Test moving and stationary cameras and an empty scene.
- Extend the existing `busy`, `paint` and `stir` lifecycle. Test Rain alone, Rain with crowd/trains, no crowd, tab hidden and restored, motion preference changed while running, slow-frame cutoff, 2D return, remount and disposal. Verify idle frame requests over a settled interval. No new interval timer or uncontrolled animation loop.
- The current probe forces reduced motion and expects one sample per requested repaint. Keep those checks. Add a separate runner-only animated measurement path with explicit start and stop. Do not waive static idle or pixel checks to allow animation.

**Exit** — no more than one incremental rain draw, no additional shadow work and no continuing frames from disabled weather. Withdraw streaks if they obscure drafting, compromise sustained motion or cannot stop cleanly.

## 5. Settings and final acceptance

- Update `TimeOfDay`, `daylightFor`, storage validation, [menu.ts](../../../apps/slice-ui/src/menu.ts), [main.ts](../../../apps/slice-ui/src/main.ts), bilingual menu strings and tests together. Test that missing, unknown or blocked storage gives Day, and each explicit choice survives reload. Verify that Auto follows the same campaign month after reload, chooses Overcast for a pending typhoon card and never overrides fixed choices. Preserve keyboard behaviour. Check the shared main and game menus, narrow layouts and both languages. Only expose approved presets.
- For each starting preset cycle Day → Overcast → Rain → Evening → Day, then reverse. Include explicit wet-to-dry and Evening-to-Rain transitions. Test both a pre-attached consumer and production first use. Include preparation time before the draw in the first-switch measurement. Check active drafts, all Planning layers, place selection, save/reload, 2D fallback, full pixel return, stable bindings and no static redraws.
- Run the [whole-scene gates](campaign-3d.md#1-fixed-views-and-performance), strict 13-stop tour in Day and static Rain, and matched Evening and Overcast controls. Separate SwiftShader from D3D11, cold from warm, and first wet upload from cached switches. Include the known software cold miss explicitly. Report per-view first paint, seven warm frames, draw calls, triangles, program and resource counts, upload and cache costs. Run focused tests, `npm run check` and `npm run build:play`. Publish matched plates, failed cases and rollback choice.

**Rollback** — remove the animated batch first, then disable wet response if necessary. Keep the shared classifications and C1/C2 dry work independent. Restore the prior settings list and default if a preset is withdrawn. Never rewrite a campaign save.
