# Neighbours who build themselves: Overseas Chinese Town and the other company zones

Status: Overseas Chinese Town built 2026-12-26. Shekou, Chiwan and Nanyou come with the western opening of 1990 ([new-land](new-land.md) §6). Owns `content/slice/neighbours.yaml`, `neighbours` in `params/slice.yaml`, the state field `neighbours`, `Zone.owner`, the event effects `neighbour_joins`, `neighbour_starts`, `neighbour_backed` and `neighbour_opens`, and the unlock key `neighbour.oct`.

## 1. Why
Parts of the city were not the city's to plan. Overseas Chinese Town was given to China Travel Service (Hong Kong) by the State Council's Overseas Chinese office, on Shekou's model (`phase2.oct.self_rule_model.1985`). The city took back planning power over these zones only in October 1999 (`phase2.zones.planning_powers_returned.1999`), so in January 1992 they still planned their own land. The evidence is in [semi-independent-zones](../../research/semi-independent-zones.md).

Three designs were offered on 2026-12-26: story only, neighbours who build themselves, and bargaining over powers. The second was chosen.

## 2. The rule
**You can't plan inside. You bring roads and power, and it adds homes, jobs and visitors.**

Inside its edge the city can build roads. It can't draw zones, prepare or sell land, change a use, or place a structure. The people, jobs and firms inside count in the city's figures, and its firms pay tax like any other. Its land income stays with it, so its firms pay the city no land-use fee. (How the real split worked is not known.)

## 3. What happens
| When | What | Effect |
|---|---|---|
| February 1986 | Shahe opens. The zone is inside it, held from the first day | `neighbour_joins` |
| August 1986 | Its plan arrives for approval. **Approve it as drawn**, and it starts at once with its own streets. **Ask for a public road right through**, and the city pays for a wide road to the farmland north of it; the zone starts six months later and then builds faster | `neighbour_starts` |
| September 1987 | It wants to build a tourist park. **Back it**, for more visitors and some criticism from above, or **stay out of it**. It builds the park either way | `neighbour_backed`, `scrutiny` |
| November 1989 | Splendid China opens and visitors come | `neighbour_opens` |

August 1986 is a lead: one secondary page dates the plan's approval (`phase2.oct.plan_city_approved`). The objections to the park and its opening are sourced (`phase2.oct.tourism_doubted`, `phase2.oct.splendid_china.1989`). That the city was asked for anything on either date, and what follows from each answer, is design.

A card left unanswered counts as "approve as drawn" and "stay out of it".

## 4. How it builds
From the month it starts, each month, with its own money and crews (nothing comes from the city's purse or its construction crews):

1. **Streets.** It lays its own streets in the order the content lists them, a few cells a month, each joined to a standing road. A cell the city already built, or is building, is left alone.
2. **Land.** It prepares its own blocks, the cells nearest a road first. Cells no road reaches wait.
3. **Factories.** Joint ventures move into its industrial blocks while there is room **and while the city's power reaches them**. Without power it banks one firm's worth and waits.
4. **Homes.** Family flats in its housing blocks, while fewer than a set number of flats in the area stand empty.

The pace is multiplied once the public road is finished. Its land is planned at low density.

**Visitors.** From the opening, visitors a month bring service jobs to the area around the zone, more if the city backed the park. They are not residents and are counted nowhere else.

Every pace, delay and visitor effect in `params/slice.yaml` is a guess. The one anchor is the owner's own claim of over 3 million visitors in the park's first year.

## 5. The ground
The edge (488 hectares; 4.8 km² is the recorded area, a lead) and the blocks are guesses, read from the 1996 plan's map and the photos of December 1987 and January 1992. Splendid China's ground is a guess inside the park strip. The rest of the strip, where other parks came later, stays empty held land.

## 6. State and saves
`neighbours` holds, per zone: when it joined, its edge as runs, the streets still to lay, when building starts, how the city answered, what it has banked, and when the park opened. Its blocks are ordinary zones with `owner` set and `protected`, so every reader of zones sees them and no action can change them. Cells already in one of the player's zones when it joins stay the player's.

Save version 19. A save from before February 1986 gets the zone when Shahe opens. In a save from after that, the land stays the player's and the later cards never come: they need the key `neighbour.oct`.

1979 to January 1986 plays exactly as before.

## 7. On screen
Held land is striped in both the 2D map and the 3D view, with a dashed edge. The 2D map also writes the zone's name. Clicking it says who runs it, what it has built, and what it needs from the city. The tools refuse it with the same words.

## 8. Not done
- Shekou, Chiwan and Nanyou. The same content file takes them; Shekou will also need its own schools and clinics.
- The end of independence (1998 to 1999) lies after the game's present end.
- The parks after Splendid China: Window of the World and the folk villages have no claims yet.
- The zone doesn't trade, sue or bargain. That was the third design.
