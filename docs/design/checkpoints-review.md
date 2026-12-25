# The 1987 and 1992 checkpoints: review against the running game

**Date:** 2026-12-25. **Checked on:** `070b18b`. Reviews the [checkpoint plan](checkpoints-1987-and-1992-plan.md). Documents only: no game code changed.

**Finding:** the plan starts with maps, saves and scorecards. The game can't yet play past January 1984, so that comes first.

## 1. What happens after January 1984

The closing visit was removed in a throwaway probe and the scripted players ran to January 1992, 52 turns. Nothing crashed. A turn took under half a second and the largest save was about 2 MB.

| Scripted player, seed 1 | Result |
|---|---|
| Historical | Removed from office in September 1986 for too much scrutiny. Seeds 2 to 4 go the same way between June and September 1986 |
| Aggressive | Reaches January 1992 with ¥99M it never spent, 72,500 residents and flat exports |
| Cautious | Reaches January 1992 at 39,000 residents, almost unchanged since 1981 |

| What stops | Why | Needed |
|---|---|---|
| Yearly reviews | `targets.yaml` has five, the last in December 1983. Passing one also lowers scrutiny, so scrutiny then only climbs | Reviews for each later year |
| Pay | The rise in `news.1979q1.wage_growth` lasts 60 months. Pay stays near ¥136 a month; the record averages ¥189 in 1984 and ¥233 in 1987 | A dated yearly pay series |
| Prices | One steady monthly rate. The record jumps 22.5% in 1985 and 28.1% in 1988 | A dated yearly price series |
| Credit | No credit series, so `stall_after_credit` can't be checked | The 1985–86 squeeze and the 1988–90 one |
| Building | The scripts have no plan after 1983: 354 zoned cells from then on, and money piles up | Scripts that keep building |
| The run itself | The visit sets `ended`, and a save carries `ended` and `turns: 21` | A visit that is a milestone, and a new 1984 save |

Repeating the fifth review each year is not enough: seed 3 still falls in June 1986, and the cautious player is recalled in December 1984. The unpermitted share of village floor rises from 20% to 30%, so later reviews and the village choice need tuning together.

One good sign: with the fifth review repeated, seed 1's residents grow 2.06 times from 1983 to 1987. The SEZ's grew 2.10 times.

## 2. Where the plan assumes an older game

| The plan says | Today |
|---|---|
| Add living standard, food share and bus riders as measures | The game computes them; only the check reader is missing |
| Village choice, buses, families, clinics are to come | Built |
| Goods hubs and holiday trains with the 1987 chapter | Shelved until those limits bite, by the project owner |
| Compare with whole-SEZ totals | The game's land held 45% of the SEZ's people in 1979, and its city 44% in 1983. Compare growth and ratios, and use totals only as upper limits, as the 1984 checks do |
| Futian's share of jobs filled from outside above 20% | A guess. Mark it as a design target |
| Open areas mid-game | `access` has no change event. Areas are created with the 1979 start, so a save made before they exist can't gain them |

**Proposed for new land:** put Futian and Overseas Chinese Town in the 1979 start as closed areas, with their villages, farms and people, and open them by an event. Nobody appears from nowhere, and a save from 1984 already has them.

## 3. The satellite photos

Both scenes open, and line up with the game's grid by eye. Bands 7, 4 and 3 were sampled at 25 m.

- **8 December 1987:** Luohu and Shangbu are built over. Futian is fields and ponds with cleared patches.
- **20 January 1992:** the avenue runs through to the west, Futian has a road grid with much cleared ground, and the airport runway is there. It was absent in 1987.

They are good for built, cleared, field, pond and shoreline, and for main roads. At 30 m they can't show streets, buildings or land use, so industry and housing must come from documents. Every zone outline drawn this way is a design note.

## 4. Build order

1. **Play 1984 to 1987 on today's seven areas:** reviews, pay, prices, credit, scripts that keep building, a visit that doesn't end the run. Thread "Build the village choice".
2. **Chapter ends:** a scorecard that doesn't stop the game, a checkpoint list in place of `CHECKPOINT_MONTHS`, saves for each date, and a test that saving at the boundary and playing on gives the same city as never stopping.
3. **Futian and Overseas Chinese Town:** closed in the 1979 start, opened by an event.
4. **The 1987 map and history checks,** from the photo and the yearbooks. The photo is read ([ground in 1987](../research/ground-1987.md)); the scripted city covers a quarter of the real ground.
5. **Chapter look, slogans and new advisors.** They only touch the screen, so they can move earlier.
6. **To January 1992,** the same steps again: price shock, Nanshan joining with its people, firms and debts, ports, crossing and airport, with the shelved goods limits.

## 5. Evidence still missing

- Claims for the land auction of 1 December 1987 and for the 1985–86 credit squeeze. The founding of Overseas Chinese Town is only a lead.
- District populations for 1987 (Luohu and Futian). With Futian open they are the closest match to the game's area.
- A person's check of prices, pay and people, before any new check can pass or fail a run.
