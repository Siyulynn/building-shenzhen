# Public servants and police

**Status:** §2 and §3 are built (2026-12-27), except the patrol teams. It reworks the user's proposal of the same day, "Public Servants Accounting & Minimal Policing"; §6 says what changed and why. The user chose both on 2026-12-27: keep the state posts and say who pays (§2), and stations on top of a basic bill (§3). Every number here is a placeholder unless it cites a claim.

## 1. What was wrong

- **Jobs nobody pays for.** `public_posts` adds 60 state posts for every 1,000 people above the 1979 town: about 30,000 by late 1991. No one paid them.
- **Payments that employ nobody.** The city paid ¥1 a month per resident for administration and ¥0.3 per person present for police (before price rises). Neither had staff or a building.
- **Police that did nothing.** `facilities.policePosts` existed and was always 0.

## 2. Who pays for state jobs (chosen, built)

The number of posts stays as it is. Each post gets an employer:

| Group | Posts | Who pays |
|---|---|---|
| City officials (`党政机关`) | A small rate per settled resident | The city |
| Public services (`事业单位`) | The staff of each school, clinic, park and other facility | The city, as before |
| State organisations | `labour.organisations.posts`, as before | Themselves; they pay the city tax |
| Other state work: shops, banks, post, utilities | The rest, the 1979 town's included | Themselves |

- **The administration line pays the officials.** There are 3 for every 1,000 settled residents (`fiscal.officials_per_resident`, a guess). Their pay comes out of `admin_per_resident_month`, and what is left runs their offices. By late 1991 pay takes a little over half of the line on seed 1. The city's bill does not change, so no run moves.
- **Why the bill is not tied to pay.** We tried it: officials × the state wage, plus ¥170 each a month for offices. The bill was a third lower in 1979 and 4% higher in 1991. That was enough to cut 1991 output a person by 4 to 5% on two of three seeds, and to stop Futian's goods from using Huanggang on seed 1. Tie them together when the budget is next tuned.
- **Officials are part of the posts that already exist** (`statePosts`). In 1979 they are among the town's opening state posts.
- **The Economy panel** lists the four groups for the whole city under "Who pays for the state jobs". Bus staff are paid by the city but still have no posts, as before.
- **Other state work pays no new tax.** Taxing it would add revenue and move the tuned budget. Decide that separately.
- **Reforms** may change the number of officials through a dated modifier in content, once a source supports one and the bill follows their pay.

**Why not cut the posts.** The proposal lowers 60 per 1,000 to 8. Tested on `fafac47` with `historical_prologue` to the end of 1991:

| | Seed 1 | Seed 2 | Seed 3 |
|---|---:|---:|---:|
| People, today's rule | 539,388 | 560,640 | 545,654 |
| People, 8 per 1,000 | 497,689 | 508,719 | 481,819 |
| Worker family income 1991, today (record 350) | 333 | 333 | 333 |
| Worker family income 1991, 8 per 1,000 | 277 | 278 | 284 |

These posts give town families work, and the total of state posts also sets how many state organisations want to come (`households.ts`). So the cut spreads through the city.

## 3. Police (chosen, built)

- **The basic bill stays.** The city always pays `police_per_present_month`. It buys `needs.safety.basic_cover` of the safety every area asks for (half, a guess), less whatever austerity leaves unpaid.
- **Stations cover the rest.** `police_station` (`派出所`) is an ordinary facility feeding `policePosts`. It costs its own payroll, service and upkeep on top of the bill: ¥400,000 at 1979 prices, 40 staff, cover for 50,000 people beyond the basic police. All guesses. The proposal had half of each, which asked for about 14 stations by 1992, their reaches lying over one another in the small core. At 50,000 it takes about seven, one to a large district (the user's review, 2026-12-27).
- **The county's police of 1979** count as an opening station's worth in each area, sized to 35% of what its people asked for (`start_coverage.safety`, a guess). An older save loads without it.
- **Where a station stands matters.** It uses the same reach as schools and clinics (§7 of [needs-and-mood](needs-and-mood.md)): everyone within 2 km of road, nobody past 8 km, both guesses. It may sit inside a finished block, as clinics do. Nobody makes a trip to a station, so it adds no traffic.
- **What safety asks for** (`safetyPressure`). One person's worth for everyone present, raised by crowding past a bed each (0.2), the jobless share (0.5) and the illegal share of floor (0.3). Where people come from never counts: the proposal's `w_migrant` has no source, and it would make the game say that newcomers are criminals.
- **What it does.** A `safety` need that weighs 0.05 for each kind of people, taken from work (from housing for skilled families). That is too little to be the thing a group misses most. It is also a fifth of each area's service cover, which the reviews read. No separate crime index before 1993.
- **What the player sees.** The Facilities tool offers the station, the map has a "Gap: safety" layer, and the People panel lists safety among the needs. In the 3D plan a station has a blue band, or a blue sign and a blue roof board on the block it shares.
- **The scripted players** build one station at a time from April 1987 (`stations_from_turn`), where it reaches the most people. Starting in 1984 left seed 4 at 1.247 times its revenue that year, against a limit of 1.25.
- **Fire stations are out.** Fires stay with the fire event and village upgrades.

**What moved** (`historical_prologue`, before and after, end of 1991):

| | Seed 1 | Seed 2 | Seed 3 | Seed 4 |
|---|---:|---:|---:|---:|
| People present, before | 563,981 | 587,413 | 580,136 | 566,765 |
| People present, after | 563,701 | 583,952 | 582,018 | 567,014 |
| Highest spending over revenue 1984 to 1986, before | 1.220 | 1.263 | 1.219 | 1.230 |
| Highest spending over revenue 1984 to 1986, after | 1.221 | 1.224 | 1.221 | 1.232 |
| New stations | 4 | 2 | 2 | 3 |

Mood changes by less than 0.02. The scripted city stays thinly policed, with a safety score of 0.48 to 0.63: it builds two to four of the seven stations it could use.

**Patrol teams (`治安联防队`) come later.** The choice between none, village patrols and citywide teams needs a source for the 1990 provincial rules first. When it is built, show its cost to migrants (fees and checks) as plainly as its benefit. As proposed, citywide teams cost about a tenth of the stations they replace, so the price also needs work.

## 4. Evidence

| What | Basis |
|---|---|
| 1990 spending: administration ¥83.6M; police, prosecutors and courts ¥89M; culture, education and health ¥250.9M | `phase2.fiscal.city.administration.1990`, `phase2.fiscal.city.police_and_courts.1990`, `phase2.fiscal.city.culture_education_health.1990` |
| 61 city organs in August 1979 | `phase1.local.city_organs_1979` |
| Officials cut from 2,237 to 867 in 1981–82 | **Not found** in a quick search. Don't use |
| 1990 provincial rules for patrol teams | **Not found** in a quick search. Don't use |
| Number of officials, police and stations in any year | Not found |

- **Don't tune to the shares of the 1990 budget alone.** The game's city earns far less per person than the real one did, so the same bill per person is a much larger share.
- **The 1990 budget doesn't show a crime wave.** The report gives social stability as the reason for the overspending.

## 5. Build order

1. **State jobs** (§2): built.
2. **Stations and the safety need** (§3): built.
3. **Patrol teams**, once sourced.

Tests: `packages/sim-core/test/police.test.ts`.

## 6. What changed from the proposal

| Proposal | Here | Why |
|---|---|---|
| Cut state posts to 8 per 1,000 | Keep them, name who pays | §2's test |
| 8 officials per 1,000 residents, paid at the state wage | 3, paid from the administration line | 8 on pay alone cost about a third more than the line by 1991 |
| Stations replace the police line | Stations on top of it | A city with no stations would pay nothing and save about 7% of its 1991 revenue |
| Patrol teams as step 3 | Wait for a source | §4 |
| Migrants raise crime pressure | Left out | §3 |

## 7. How many staff the public buildings get (built)

One slider in the Population panel, beside the bureaus, sets the staff of everything the player built for the public: schools, clinics, hospitals, stations, parks and culture. It runs from 70% to 130% of the usual number, for the whole city. The scripted players never touch it.

- **Pay follows the staff.** The monthly pay of those buildings is multiplied by the slider, and so are their posts (§2). Bus staff, officials, the basic police and the 1979 schools and clinics are not touched: their pay is in other lines.
- **People served follow less closely** (`needs.staffing`, guesses). A tenth fewer staff serve 8% fewer people; a tenth more serve 5% more. So the slider bridges a bad year or a full district. It never replaces a building.
- **Running costs and upkeep stay.** The saving is only the pay, which is why cutting staff frees less money than it seems to.
- **The bureaus judge buildings as if they had their usual staff.** Otherwise a cut in staff would make them build a second school beside a half-empty one.
- **With austerity,** both cuts apply, one on top of the other.

**What it does over a whole run** (`historical_prologue`, seed 1, bureaus on, family blocks bringing their own schools, the slider set once in 1979, end of 1991):

| | 70% | 100% | 130% |
|---|---:|---:|---:|
| Children with a school place | 82% | 93% | 94% |
| Clinic visits met | 79% | 91% | 94% |
| Project money at the end | ¥28M | ¥19M | ¥13M |
| People | 543,981 | 533,118 | 529,826 |

Reviews barely differed, so a long cut cost places and hardly anything else. Since then families leave over missing places and the reviews mark them: [needs-and-mood](needs-and-mood.md) §19, with new figures. The table above is from before.

**What it is not.** It is not the wage: all state staff are still paid the state wage. No source gives the real staffing of these years, so the range and both shares are design choices.
