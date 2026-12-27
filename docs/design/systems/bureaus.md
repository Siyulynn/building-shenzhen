# Bureaus that build

**Status:** built 2026-12-27. The player asked for it: by 1992 a city needs about a hundred schools, clinics and police stations, and placing each by hand is a chore. Buildings and who comes to them: [needs-and-mood](needs-and-mood.md) §7. Police: [public-servants](public-servants.md) §3.

## 1. What the player decides

| The player | The bureau |
|---|---|
| Switches each bureau on or off. All are off at the start | Finds the place and orders the building |
| Says how many months of bills to leave alone (0 to 24; 3 at first) | Stays above that, and inside its yearly limit |
| Hospitals, parks, libraries, cultural centres and the university, always | Schools (Education Bureau, 教育局), clinics (Health Bureau, 卫生局), police stations (Public Security Bureau, 公安局) |

The bureaus are real kinds of city office. That they chose sites this way, and every number in §3, is design, not history.

## 2. What a bureau does

In the first month of each quarter, while there is money and need:

1. The service with the worst cover in the whole city goes first, so one bureau can't take the money of the others.
2. It looks at the districts where the most people go without, counting what is already being built.
3. It first tries to enlarge a school or clinic that stands there ([needs-and-mood](needs-and-mood.md) §7): of the three that most of those people could reach, the one that would take in the most, if it fills enough of the new room.
4. Otherwise it takes the best free place by a road there, with the search the scripts already use. If the district is full, it tries the nearest district from which enough of the same people would come.
5. It orders one ordinary building or enlargement: the same price, crews, pay and rules as the player's own.

A bureau never borrows and never cancels anything. It waits while the tool to place public buildings is still locked. The Briefing says what each started, where, and for how much.

## 3. Limits (`bureaus` in `params/slice.yaml`)

| Setting | Value | Meaning |
|---|---|---|
| `cover` | 0.9 | A district with this much of what it asks for is left alone |
| `wanted` | 0.4 | A building must fill at least this much of itself on opening |
| `income_share` | 0.12 | All bureaus together order for at most this share of the last 12 months' revenue |
| `at_once` | 3 | Buildings of one kind on order at a time |

`income_share` is there because the reserve alone was not enough. Every school adds pay for ever, and without a yearly limit bureaus building from 1984 bankrupted one test city.

**Test.** The scripted historical city with its own schools, clinics and stations taken out and all three bureaus on, seeds 1 to 4, end of 1991:

| | People | Schools, clinics and stations standing |
|---|---:|---:|
| The script's own buildings | 564,000 to 584,000 | |
| Bureaus, new buildings only | 543,000 to 586,000 | 76 to 83 |
| Bureaus that enlarge first | 532,000 to 588,000 | 36 to 44 |

No mayor was recalled. Clinics and police cover more than the script's; schools less (0.70 to 0.76 of what is asked, against 1.00 on seed 1), so a player who wants every child in school still has to add some.

## 4. "Build one here"

The Population drawer lists, for the chosen district, how many pupils have no place, how many people have no clinic, and how many no police station covers beyond the basic police. Beside a gap big enough to fill 40% of a building is a button with the price, which says whether it enlarges one or builds one. It uses the bureaus' search, puts the order in the queue and shows the place on the map; the queue can still drop it. A second click counts the first.

The alert strip names the worst district when under 60% of what it asks for is served, and opens that page.

## 5. State

`PolicyLevers.bureaus? { on, reserveMonths }`, set by the `set_bureaus` action, and `WorksOrder.bureau?` on what a bureau ordered. Both are optional, so older saves need no change. Code: `packages/sim-core/src/bureaus.ts`, `apps/slice-ui/src/services-view.ts`.

## 6. Later

- Clinics run by work units and private doctors: waits for a source on who ran the city's 260 clinics of 1991.
- Built since: the staff slider ([public-servants](public-servants.md) §7), and schools that come with a housing zone ([needs-and-mood](needs-and-mood.md) §18).
