# Part 2.5 · Named places in the playable city

**All five steps are built (2026-12-26).** Between [City and Planning and the street pass](campaign-3d.md) introduce a read-only directory of places in the current campaign. Follow the [placement and evidence policy](../special-buildings-policy.md) and [existing admission rules](../landmarks.md). This spec owns the presentation records below. [Buildings and construction](buildings-and-construction.md) retains ownership of physical stock and future tracked buildings.

## What is built

- **Catalogue.** `landmarks.json` carries each place's kind, placement, tier, ground outline and real date, with the claim behind the date. `clears_squares` marks the 12 older entries that empty whole squares, and a test holds the list to those. `catalogueErrors` in `places.ts` names every fault in a catalogue.
- **Directory.** `placeDirectory` in `places.ts` resolves the places once for a state and slice, by ID and by square. The 3D view, the flat map, the square's panel and the register all read it. A building that only reaches into the board is drawn whole, once.
- **Squares.** A place covers a square when its walls stand on some of it. The 1991 station is 226 m by 40 m and crosses a line between columns, so it covers eight squares. The three in its record are the forecourt it clears.
- **Panel and register.** `places-view.ts`. The register opens from **Places / 场所名录** beside the 2D and 3D switch, on both maps.
- **Shops inside buildings.** The first is 瓦当劳 WcDonalds, the game's name for the first McDonald's, in 光华楼 Guanghua Building, on 解放路 in the old town. A made-up building with two shops still tests the rules. A tenant may name a `kit` for its signs, drawn in its host's axes. The host alone stands with no signs. Part 3 still owns generic shop fronts.
- **A plot.** A fixed building can name the ground it takes from the old houses (`plot`), walls and forecourt together. Only houses standing on it go, in both maps. No square is cleared.

**The first McDonald's: what is known.**

| | Basis |
|---|---|
| Opened 8 October 1990, in 光华楼, 西华宫, 解放路 | the municipal archive |
| 西华宫 completed in 1990 on the site of low houses; the restaurant was in its east wing | a 2010 newspaper memoir |
| Position | present-day OpenStreetMap, checked against the 西華宮 plaque beside it in a 2024 photograph. The old-town drawing is 15 to 25 m off that map, so the building is set on the north side of the drawn 解放路 |
| Form | the October 1990 opening photographs. 2006 and 2024 photographs show the same building |
| 24 m depth | the present-day map |
| 28 m front, heights, 16 m forecourt | guesses, scaled from the photographs |
| Shown from July 1990 | the wall already carried the opening notice that summer. The month is a choice |
| Floors | the sources disagree (`conflict.phase2.guanghua_mcdonalds.floors`), so the register gives none |

The author chose a parody on 2026-12-26: the arches turned over into a W, and the name WcDonalds. 瓦当劳 is the suggested Chinese form (瓦当 is a roof-tile end). There is no lettering and no rooftop figure. The rule for other companies is in the [policy](../special-buildings-policy.md) §4. The building appears on its date without a player's decision, because the old town is closed to zoning. A road or zone on its square removes it, like the houses round it. 西华宫 itself is not drawn: its plan is not known.

## Player experience

Inspect a hectare in either map. Find a named shop under its host, open the city register and locate a station outside the current view. Return to the shop without losing the presentation or changing the plan. The same places must be discoverable at every zoom, even when a small sign is culled.

**Tile inspector.** Add a compact Named places / 地标与场所 disclosure below the existing land and floor summary. Hide it when empty. Count distinct active places touching this tile. Show bilingual names, kind and current depiction, with tenants indented under their host. A host mentioned only for context does not inflate the count. A complex appears on each occupied tile with one identity. Offer View in register / 在名录中查看. Keep the existing cell pick, inspector actions and build controls.

**City register.** Add Places / 场所名录 to the existing reports surface, available in both maps. Show one row per active ID, grouped by area and sorted by localised name with ID as tie-break. Search either language and filter by area or kind. Show host, area, depiction and Locate / 定位. Show an empty state and clear filters when appropriate. Opening from a tile reveals and focuses the requested row even under an incompatible filter. Back restores the originating panel, scroll and focus. Use the chosen UI language and keep place names bilingual.

**Locate.** Re-resolve the ID, close the report and use existing map navigation to centre and inspect the entry tile. Stay in the current map and presentation, preserve zoom within existing limits and respect reduced motion. Never trigger a build click. Disable navigation during a live draft with an explanation. If the place disappeared, refresh the list and explain why locating is unavailable. Do not jump to stale coordinates. A keyboard user must be able to complete the round trip. Add one short help line explaining that named places depict the current city and do not grant capacity.

**Time.** Show only currently resolved places, including supported construction stages. Use labels such as Under construction / 在建 and Shown in city / 城市景观. Put a documented opening date under History / 史实 with its precision. Never present it as the player's opening date. No future spoilers, simulated operating status, closure log or demolition archive. Those require persistent history.

## Shared record and resolution

Extend the existing slice UI catalogue and resolver in `landmarks.json` and `landmark-sites.ts`. Keep `standing`, `earned` and `public` admission separate from geometry. Adapt existing entries without rewriting their IDs. No parallel catalogue, sim imports from the UI, save migration or new dependency on the atlas viewer.

| Record | Required meaning |
|---|---|
| Catalogue identity | Stable unique ID, bilingual name, claim IDs, modelling tier, placement kind, admission rule and applicable date bounds with source precision. Kit optional for a named area or tenant. |
| Placement | Standalone, complex, embedded, hosted, feature or area. Legacy whole-cell clearing is an explicit allowlist of existing entries. No inference from the presence of size alone. |
| Host binding | Hosted entries reference one building ID, a stable street-facing edge, a horizontal interval in metres along it and a storey range where supported. Record uncertainty separately from authored display choices. Reject missing hosts, cycles, invalid intervals and overlapping exclusive claims on the same storeys. |
| Resolved place | ID, depiction stage, area, host ID if applicable, anchor cell, sorted unique touched cells, world position, orientation, and any solid outlines, clear approaches or hosted frontage. Use existing world transforms and metres. Keep actual placement separate from the historical address. |
| Future camera | Derive a target from the entrance or occupied frontage, falling back to the footprint centre. Retain facing and bounds for later framing. Optional authored target offset, viewing direction and distance are relative to the resolved host. No shot playback or camera state in saves. |

1. Resolve the current global sites from the same state and slice as the live map, before viewport filtering. Preserve existing date, land, works, construction and floor tests. Resolve independent hosts first. For an ordinary kit host, use an authored stable plot binding that can be evaluated without a camera. Never bind by mesh order or nearest shop. If a reliable binding is unavailable, defer that entry.
2. Attach tenants only to present, compatible, completed hosts with a supported frontage. A date alone cannot create a building. Suppress a tenant when its host disappears or its space becomes incompatible. Removing a tenant restores the ordinary bays. Neither operation changes floor, jobs, money, access, zoning or protection.
3. Index by ID and by touched cell once per state and slice. Use positive-area intersection for rotated solids and areas, the occupied host bays for a tenant and the containing cell for a point. Boundary contact alone adds no neighbour. Approaches and camera targets do not add occupied cells. Choose an entry cell in the occupied set. Deduplicate host and tenant independently.
4. Feed both UI surfaces and map presentations from this directory. Include a multi-cell model once if any occupied cell intersects the live board, even when its anchor is outside. Keep 2D and 3D selection at cell level. Never walk renderer meshes to build the register. Invalidate on state or slice replacement, not pan, zoom, language or presentation changes. Recompute after load. A stable ID does not imply that legacy scenery can never relocate.

## Pilot and evidence limits

Use a synthetic two-shop fixture first. The historical pilot is 光华楼 Guanghua Building with 麦当劳 McDonald's in Dongmen. The [evidence dossier](../../research/1984-1992-3d-evidence-and-narrative-notes.md) links the three-storey account (`phase2.landmark.guanghua_mcdonalds.three_storeys`) and advance signage (`phase2.landmark.guanghua_mcdonalds.exterior_signage_1990`). Use `atlas.shenzhenxu.first_mcdonalds_1990` for the historical opening. Advance advertising does not establish an open shop. These records alone do not establish exact bay widths, a footprint or a camera direction. Later evidence did settle the position and the form: see "What is built".

The archive claim describes a second-floor location while the three-storey account describes total occupation. These may describe different aspects of the premises. Leave the exact floor range unresolved pending a plan or corroborating view. Do not assume floors one to three. Check position evidence and the host fit before enabling the historical entry. Keep inferred details generic and document them. If the host cannot be identified reliably, ship the directory with existing places and retain the synthetic fixture. No invented substitute address, copied logo or photo texture. Apply the existing author sign-off rule for real signage.

## Implementation sequence and exit tests

Each row is a separately reviewable change. Keep all work in the presentation layer and its tests.

| Order | Work | Exit test |
|---|---|---|
| 1 | Adapt the catalogue and validate references, claims, bilingual names, placement and legacy exceptions. | Existing IDs, eligibility and poses match opening and checkpoint fixtures. Bad host, duplicate ID and conflicting bays fail with useful diagnostics. |
| 2 | Build the shared resolver and indexes. Replace anchor-only board filtering in `live-city.ts`. | One station spans three cells and renders once at a board edge. Two tenants share a host without clearing neighbours. Check missing host, same frontage on distinct floors, rotation, boundary, reload and pan away and back. |
| 3 | Add the tile disclosure, translations and link to the register in the existing inspector and reports. | Empty, single, shared and multi-cell cases agree across 2D, City and Planning. Check English and Chinese at 1280 × 720 with keyboard and pointer. |
| 4 | Wire search, filters, Locate and return through existing controller navigation. | Locate an off-board place, change turns with a report open, remove a host, retry a stale row and test a suspended draft. No lost orders, forced view change or duplicate rows. |
| 5 | Exercise the hosted pilot, capture comparisons and document unresolved evidence. | Compare tenant absent and present with identical seed and camera. Host massing, adjacent plots and sim state stay identical. Run the bilingual UI check, matched Part 1 scenes in both modes, strict timing and the full project check. Explain any pixel or drift changes. |

## Handoff to Parts 3 and 5

**Part 3 owns the physical street edge.** Resolve solids and approaches before infill. Bind host entrances and tenant bays before generic awnings, paths, planting and props. Keep a continuous pavement across shop thresholds. A tenant overrides only its assigned bays and floors. An area creates no clearance. Reuse the same transformed geometry for rendering and exclusions. Test two shops, a rotated corner, shared arcade, bridge underpass and station entrance. No duplicate doors, blocked paths, displaced neighbours or extra capacity. Part 2.5 can ship before bespoke street geometry.

**Part 5 owns district appearance.** Apply ordinary district materials and bay rhythm to the host first, then add supported establishment details within the reserved span. Preserve IDs, entrances, bounds and camera targets across kit and detail changes. Compare Dongmen rows and Shangbu sheds with named details hidden, then restore them and check that only the intended frontage changes. Compare ordinary Luohu and Shangbu blocks under the existing recognition test. Keep uncertain industrial yard details generic and later photographs out of earlier period claims without corroboration. No district style may force a landmark to appear.
