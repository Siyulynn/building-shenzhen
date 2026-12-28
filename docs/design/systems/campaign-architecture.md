# Part 5 · Architecture across neighbourhoods and periods

**Decision.** Build a small library of reusable building families. A locality can favour certain variants, and dated evidence can qualify an individual treatment. The same street can contain surviving old shops, new construction and a converted frontage. Judge the result from ordinary buildings with place labels, zoning wash and named decoration hidden.

This is a specification for the playable campaign through January 1992. Keep the same selection rules through 2009. Later appearances need their own evidence and test saves. Follow the [campaign constraints and wall shader contract](campaign-3d.md#5-make-districts-recognisable), [landmark policy](campaign-landmarks.md) and [evidence protocol](../../research/evidence-protocol.md).

## The handoff at the pavement

| Owner | Owns | Cannot change through styling |
|---|---|---|
| Live city and Part 3 | Existing footprint, height, orientation, works stage, use, door, walk, apron, loading sweep, shared court, reserved frontage and collision envelope | Net floor, access, traffic, placement or picks |
| Part 5 | Bay divisions around fixed doors, wall finish, sill and stair rhythm, eaves, parapets, roof accents, shop fascia and the finish of Part 3 details | Passage width, canopy clearance, entrances, pavement coverage or the number of shops |
| Part 2.5 | Named kit or reserved host slot, activation, facing, sign and inspection identity | Generic decoration cannot occupy a reserved slot or create another landmark |
| Part 4 | Far masses from the same plots, with the same representative roof and wall tones | No detailed shop attachments, wall shader or new distant pick targets |

Freeze the current Dongmen shades, counters, court furniture and yard stacks as illustrative prototypes. First separate **where a piece fits** from **which finish it takes**. Pass immutable slots in building-local metres, including the allowed projection and reserved intervals. If an embellishment cannot fit, omit it. Any new obstruction goes back through Part 3 clearance review. Use the same attachment for geometry and ground contact. Never repaint the ground to fake a disconnected door.

## Selection contract

### Dongmen pilot and autonomous rebuilding

Shenzhenxu uses two paths in the same view. [Village floor intensity](../../../apps/slice-ui/src/views.ts) divides completed village floor by village footprint for each area. [Neighbouring houses](../../../apps/slice-ui/src/old-town.ts) use that signal to switch to a taller flat-roofed form on the same plot. [Other settlements](../../../apps/slice-ui/src/live-city.ts) use it in the settlement layout and rental form. Resolve those forms after growth. Zoning density alone cannot reproduce them.

The traced market is the exception under [city building](city-building.md). Surviving main and secondary shop rows retain their original shells. Clearing and landmark occupation can still remove a house. Use the surviving objects directly for Part 3's frontage lookup. Select Part 5 finishes by trace ID, frontage type and dimensions. Losing room for an awning affects only the ground-floor projection. Rebuilding a neighbour does not reset an upper window. The illustrative paired openings and fascia colours carry no construction date. Interior houses, autonomous conversions and named kits keep their own treatments.

**Dynamic cosmetic refurbishment (Phase B1 pilot).** Before full parcel redevelopment lands, surviving traced Dongmen rows may take a pure renderer-only cosmetic refurbishment state (`facade` or `parapet`) driven solely by [completed physical shop floor in playable Area 1](campaign-3d-phase-b.md#b1--buildings-and-construction) (`shop` records, never calendar dates, planned uses or village ratios), ordered by frontage priority (`arcade > streetShop > interior`) so 1979 opening and stagnant cities remain untouched while 1984–1992 rows renew organically around Guanghua Building without altering footprints, storey counts, `dongmenStyle(h)` or Part 3 awning clearances. Autonomous village houses (traced settlements and generic settlement plots) likewise gain an intermediate `facade` refurbishment band driven monotonically by `scene.villages` ahead of the `rebuiltFloors` flat-roof lift, and rebuilt flat-roof traced houses add rooftop water tanks and ground-floor shutter cues within existing instanced batches.

**Deferred opt-in growth.** [Dongmen redevelopment](dongmen-redevelopment.md) is parked for post-Part 5 / Chapter 4. Under that deferred proposal, only a completed private `shop_market` addition on a vetted main or side street parcel could change its shell, keeping the existing roof through proposals and construction and protecting Guanghua and its hosted frontage. Parts 3 and 5 ship strictly on surviving shells with no simulation or save changes.

The [market tests](../../../apps/slice-ui/test/campaign-market.test.ts) still cover the opening, all four checkpoints, board refills and synthetic increases in village intensity. Require unchanged slots for the default rules, finish-only comparisons and surviving shops without a completed addition. With growth enabled, test the completed parcel separately and retain unchanged neighbours as controls. Keep the [village rebuilding tests](../../../apps/slice-ui/test/village-rebuilding.test.ts) independent.

### Profile data

Keep profiles in versioned renderer content. Implement a pure resolver beside `live-city.ts`, shared by detailed and distant drawing. No new simulation fields. The following records describe renderer inputs and outputs only.

| Record | Required contents |
|---|---|
| Family | Stable ID, compatible built uses and forms, eligible stages, neutral variant, allowed bay modules, roof and frontage options, material role palette |
| Local profile | Stable ID, bilingual name, existing area ID or sourced subarea membership, compatible families, weighted variant IDs, claim IDs and explicit uncertainties |
| Dated treatment | Target shell, host or independently recorded alteration, evidence IDs, applicability interval in campaign months, layer affected and fallback. Store dates in content. An observation date alone grants no activation date |
| Resolved appearance | Family, chosen variant, bay origin and spacing, wall/trim/glazing/roof roles, allowed attachments and representative distant colours. Development report also gives matched profile, evidence, reason for fallback and stable key |

1. Resolve the real shell first. Use traced old houses or the actual built use, form, court, shed flag and works stage of a live plot. Keep shells with mixed uses distinct. Keep yard and frame stages on their existing construction path. A planned zone, neighbouring landmark or road category supplies no built use.
2. Reserve named geometry first. On a hosted building resolve the ordinary shell once, subtract the host slot, then let the hosted detail draw last. Disabling named details for review retains the same building, slot and neighbours.
3. Use the most specific compatible coverage available, in order of traced site, documented subarea, existing playable area from `playableAreaOf`, generic family. Resolve a whole shell at its anchor. No camera-relative tests, nearest-landmark radius or invented district polygon. Reject ambiguous equal-priority overlaps at validation. Missing coverage falls back locally.
4. Select from **timeless** compatible variants with independent deterministic samples for mass detail, finish and frontage. Prefer a persistent source ID. Otherwise use cell, stable plot anchor in local coordinates and form, with a fixed renderer salt. Exclude current month, changing road, zone, camera, draw order and unrelated plots. Keep IDs and choices stable across profile extensions with per-variant weighted selection. Share a base rhythm within a traced row or planned court, vary minor details by shell.
5. Apply a dated layer only with the corresponding recorded identity and event. A fixed surviving shell keeps its finish across a calendar boundary. A documented conversion can change the shop layer alone. A replacement uses the new form. Unknown cohort, merged floor, missing event or an unsupported date leaves the neutral or timeless local treatment intact. Never infer age from first render, aggregate era, checkpoint name or a newly visible plot. Exact age propagation belongs to Part 6.
6. Resolve once outside the paint loop. Pass the same selection to simple geometry, shaded walls and far colours. Cache only derived values with all dependencies, discard them on reload and reproduce the result from state. Include a development trace for a selected shell without exposing speculative dates in the inspector.

Validate unique IDs, references, bilingual names, positive finite weights, compatible fallbacks, valid intervals and non-overlapping exclusive slots. Check claim existence and status against the evidence protocol. Keep unverified treatments visibly identified in draft review records. Leads stay out of specific historical variants. Use generic finishes where evidence cannot distinguish places. Record artistic choices separately from claims.

## Local art direction and limits

These are tests to run against the [evidence dossier](../../research/1984-1992-3d-evidence-and-narrative-notes.md), not a claim that a single photograph describes a district. Check the underlying claim, location and date before enabling each treatment.

| Place and compatible family | Read at street scale | Limit and evidence key |
|---|---|---|
| 东门 Dongmen / 深圳墟 Shenzhenxu market | Continuous arcade shadow on main rows, smaller openings and intermittent canvas on side shops, varied fascia widths within a shared eave line | Preserve the trace. No demolition from a plan and no automatic backdating of later signage. `phase2.dongmen.plan_1988_unexecuted`, `phase2.photo.dongmen.renmin_erhengjie_streetscape` |
| 广华楼 Guanghua host | WcDonalds interrupts one frontage. Compare the same row with the sign suppressed | Host policy controls visibility. No copied sign across the block. `phase2.landmark.guanghua_mcdonalds.three_storeys`, `phase2.landmark.guanghua_mcdonalds.exterior_signage_1990` |
| 罗湖 Luohu commercial | Broader glazed bases, regular upper bays, clear parapet break where a podium exists | Keep Guomao's atrium and dimensions unique. Test bay rhythm as an interpretation. `phase2.district.luohu.guomao_podium_atrium` |
| 上步 Shangbu / 八卦岭 Bagualing workshops | Repeated structural bays, long window bands and shutters facing actual loading lanes. Multi-storey factories retain their floors | Yard finish remains generic pending exterior evidence. `phase2.district.bagualing.industrial_zone` |
| 华强北 Huaqiangbei mixed frontage | Shallow shop layer on a surviving industrial shell only with recorded conversion or compatible mixed frontage | No district-wide conversion from a market opening. If the shell relationship is unknown, defer the retrofit. `phase2.district.shangbu.organic_retrofit`, `phase2.district.huaqiangbei.seg_market_1988_area` |
| 园岭 Yuanling and planned housing | Repeating stair landings, aligned roof ends and shared walk entrances. Compare against a non-court block | No invented block count or borrowed later undercroft. `phase2.district.yuanling.connected_walkways` |
| 渔民村 Yumin / 湖贝 Hubei settlements | Keep the existing low house, market edge or rental form. Test stair heads only on a compatible roof | Exclude later Yumin handshake imagery from this slice. Preserve player-built height. `phase2.district.yumin.handshake_buildings_post_1992`, `phase2.district.hubei.village_and_market` |
| Other areas, including 福田 Futian, and uncertain boundaries | Neutral family, existing land cover and real stage | No skyline inferred from a later business centre, no early transfer of 1996 finishes. Add a coverage record before extending |

### Current coverage and colour rules

- Use the Luohu commercial treatment only in Area 2. Area 3 keeps the generic family. Area 7 covers several neighbourhoods. Give its planned courts a common Shangbu finish inspired by Yuanling and keep ordinary rows generic. The area alone cannot identify a Yuanling estate or a Huaqiangbei street.
- A mixed industrial cell in Shangbu may show one illustrative ground-floor shop at a cleared door. Require completed shop activity and a commercial secondary share of at least 10%. Skip cells already given separate shop slots. Choose the lowest stable eligible plot ID before camera culling. Preserve the industrial variant, upper bays, roof and distant mass. The inventory counts the underlying shell. This is a visual interpretation of mixed use, never a dated parcel conversion.
- Require the named site and compatible form for low Yumin houses and rebuilt Hubei rentals. The low-house reference is `phase1.housing.yumin.villas.1984_02`. Other settlements and candidate traces keep neutral finishes unless supported independently. Both distances use the same resolved traced-house colours.
- Use subdued mineral roof finishes, including over projecting parapets. Reserve stronger colour for small features such as shop cloth and signage. Blend a quarter of the previous traced swatch into each resolved finish to keep some variation within a row.

### Period review

Use these as comparison windows. They never select a city-wide palette.

- **1979–84** — establish surviving traced rows and the generic opening stock. Compare the actual 1979 and 1984 shells. Later photographs can suggest a prototype, but cannot establish an earlier shop fit-out.
- **1985–87** — inspect the coexistence of new courts, workshops and completed or unfinished commercial forms. Carry unchanged rows through the October 1987 checkpoint.
- **1988–January 1992** — inspect the January 1988 and January 1992 saves for real host activations, retained shells and mixed use. Record unsupported transformations as gaps. Never promote a commercial plan to a completed street.
- **After January 1992 through 2009** — retain the fallback. Extend one locality and family at a time with dated sources, demonstrated state ownership, predecessor and successor views and a surviving neighbour. Keep later photo references separate until those conditions hold.

## Implementation and acceptance

1. **Inventory and control views.** After the [shared baseline](campaign-3d.md#shared-baseline-for-5-7a-and-7b), report counts by area, family, form, stage, supported profile and fallback reason for each save. Identify genuinely comparable ordinary shells. Add a fixed view at the same Dongmen coordinates across dates. The current opening and Guanghua close-ups differ by one cell.
2. **Dongmen first.** Extract one row and the Guanghua exclusion as a vertical test of the resolver with simple materials. Compare main and side shops, with and without named detail, in City and Planning. For a fixed simulation state, assert identical slots, picks, obstacles, hosted register and approach polygons. Keep old-town instancing intact.
3. **Commercial and industrial pilot.** Compare Luohu and Shangbu in the existing daylight. Include the same use and similar height in two areas, two uses within one area, and an unchanged building beside a changed one. If no matching save pair exists, use a controlled renderer fixture and label it synthetic. Do not imply local specificity without evidence.
4. **Wall experiment.** Follow the [wall contract](campaign-3d.md#architectural-continuity-and-shader-checks). Compare simple strips and filtered walls on those identical plots. Test failure fallback, existing power cues, roof joins, slopes, rotated façades, shadow cost and the 1.5 and 2.75 px/m transitions. Keep the simple path if shading adds shimmer, breaks a budget or offers no readable improvement.
5. **Expand by family.** Planned courts, then settlement housing, then eligible retrofit. Each addition needs a positive case, an incompatible neighbour, missing evidence and unchanged-shell tests. Keep excluded cases in the coverage report.
6. **Review.** Randomise unlabelled crops with named details off. Record which street reviewers identify and the architectural cue they used. A result explained solely by use, colour, signage or skyline fails the locality test. Repeat in greyscale and at normal zoom. Record unresolved lookalikes before expanding. Test pan versus jump, road upgrade, zone-only change, month advance, save reload and reordered input. Compare resolved keys and geometry separately from pixels. Run the combined performance and interaction gates before promotion.
