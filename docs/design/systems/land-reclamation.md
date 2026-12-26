# Land reclamation: filling water

Status: wetland built 2026-12-26; shallow sea is next. Owns `content/slice/fill.yaml`, `works.fill` in `params/slice.yaml`, the state fields `filled` and `settling`, the action `firm_ground` and the unlock key `tools.fill`.

## 1. Why
The Futian Free Trade Zone was approved in May 1991 on tidal flats (`phase2.land.ftz_before.1991`), and took 147 hectares of the mangrove reserve (`phase2.land.ftz_reserve.1991`). The game's land cover comes from a 1979 satellite scene, which saw much of that ground as water, so nobody could build there.

It was not all sea. The photo of December 1987 shows mostly ponds, wet fields and tidal wetland. Fishponds could be prepared and built on from the start; that has not changed.

## 2. What can be filled
| Ground | Opens | State |
|---|---|---|
| Fishpond | always | ordinary site formation |
| Wetland behind the bank in Futian, 154 hectares | January 1988 | built |
| Shallow sea beside land or finished fill | when the west joins in 1990 | not built |
| River, reservoir, deep water | never | |

The cells are a list in `content/slice/fill.yaml`, traced by eye from the photos of December 1987 and January 1992. The land-cover file does not change, so its hash and old saves hold. **The list, the reserve's edge and the opening month are guesses.** January 1988 is when the third chapter starts; no source says filling began then. `event.second_chapter_close` sets the key, and a save already past it gets the key on loading (save version 17).

## 3. The rules
1. **Order.** Draw a zone over the wetland and prepare the land as usual. The order fills it. A park can't be laid on water.
2. **Price.** `works.fill.wetland`: 2.5 times the cost of flat farmland in work and money, and 1.25 times in compensation, as for a pond. In January 1988 that is about ¥105,000 a hectare, against ¥61,000 for farmland and ¥85,000 for a pond.
3. **Settling.** When its works finish, a cell joins `filled` and waits in `settling` for 6 months. Then it becomes prepared land at the tier it was built for. Nobody builds on it, sells it or raises its tier before that.
4. **Firming.** `firm_ground` pays half the fill's price again for all of a block's settling ground, due next month, and cuts the wait to 2 months from that day. It is refused when nothing would be ready sooner.
5. **Reserve.** 41 of the cells count as mangrove reserve, which became a national reserve in 1988 (`phase2.env.mangrove_national_reserve.1988`). They can be filled. Each hectare finished costs both leaders 0.2 points of standing, and the price preview says so first.
6. **Roads.** A road over filled ground is an ordinary road. Over water it is still a bridge.

Prices, times and the standing loss are design guesses. None has a source.

## 4. In the code
`packages/sim-core/src/fill.ts`. `fillableNow` says whether a cell may be filled; `buildableNow` adds the filled cells to the static buildable layer, and returns that layer unchanged when nothing is filled; `landCoverNow` is the same for drawing. The construction step moves settled cells into `servicedLand` after the month's works and before anyone builds.

The scripted runs fill nothing, so their numbers do not move.

## 5. On screen
The price preview names the wetland, how long it settles and any part in the reserve. The block panel shows what is settling and until when, with an offer to firm it. The map's no-build hatch, the ground in 2D and 3D and the hover text follow the filled ground. Su's lesson outlines the wetland when it opens.

## 6. Not done
- Shallow sea, and the coast near Shekou and Nanshan.
- Filled land floods, sinks or costs upkeep no differently from other land.
- The mangrove reserve has no effect beyond standing.
