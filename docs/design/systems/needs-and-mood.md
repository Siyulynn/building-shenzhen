# Needs and mood

**Status:** the record of what is built. New work follows [population-and-needs.md](population-and-needs.md), with the differences in §15. Slice A, Stage 1 (`PLAN.md` §10). On 2026-12-24 the user chose families whose children grow up, and family flats that the player zones and the city pays for. It also takes in the user's fuller proposal of the same day, [`population-and-needs.md`](../proposals/population-and-needs.md): §12 says what was kept and what changed. §10 marks what is built. The numbers of step 2 are tuned against the historical checks; the rest are placeholders.

**The rule it adds:** families judge the city by what they can get, and they come, stay or leave because of it.

## 1. Why the first draft was replaced

The first draft moved migrants by mood and added skilled families last. Tested on `82234b9` with three scripted plans and seeds 1–4, to January 1984:

| Plan | Final people, unchanged | Arrivals ×0.7, extra exits 3% a month | Arrivals ×0.7, extra exits 6% a month |
|---|---:|---:|---:|
| `historical_prologue` | 80,189 | 81,407 | 79,341 |
| `aggressive` | 68,821 | 68,020 | 67,643 |
| `cautious` | 38,198 | 38,295 | 38,457 |

- **Jobs set the number of migrants.** An empty post pulls in a new worker, so mood can't change the size of a migrant city.
- **Schools had nobody to attract.** Single workers want no school places, and the local kinds never move.
- **Skilled families could never arrive.** All 5,400 state posts are filled at the start and none are added. About 1,500 local beds are spare, and nothing builds `state_flats`.
- **The real city grew through its townspeople.** The SEZ's non-agricultural residents went from 35,300 in 1979 to 152,600 in 1984 (`phase1.pop.sez.period_nonagricultural.1979` and `.1984`, both `sourced`, in the period's own definition). The slice holds its 18,000 fixed.

## 2. What the player should feel

- "Families in Shangbu are unhappy because there is no clinic" is readable in one glance.
- A school is a choice against a road, not a tax or a free bonus.
- **Done when**, on the same seed and with the same zones: a plan with no schools or parks ends clearly smaller or poorer than a balanced one, and a plan that overbuilds them hits a budget deficit first.

## 3. Who lives here

| Kind | Home | Moves? |
|---|---|---|
| `villager` | Own houses | Stays |
| `urban_resident` | Family flats | Comes and leaves, from step 2 |
| `skilled` (new, step 2): engineers, technicians, cadres, office staff, graduates | Family flats | Comes and leaves |
| `migrant_factory`, `migrant_construction` | Dormitories, village rooms | Already does |
| `settled_worker` (new, step 6) | Village rooms, then flats | Comes from long-staying migrants |
| `hk_manager` | Outside this system | No change |

Groups stay per area and kind, never individuals. That is under 100 rows.

**Children are part of `size`,** never extra people. Three stages: below school age, pupil, adult.

- **Step 1:** `households.small_children` and `households.pupils` give each kind's share. The counts are derived (`households.ts`) and not saved.
- **Step 2:** the stages become state on each group. Births add small children, small children become pupils, and pupils become adults who can work. Adults die at a small monthly rate. Every change is an explicit flow, so population stays conserved. The labour force then comes from adults: `adults × adult_participation`, where `adult_participation` is today's rate ÷ the adult share, so the 1979 labour force doesn't move.
- **Leaving:** children leave with their parents, in proportion.
- **New children always add to `size`** (a birth or an arrival). A worker is never turned into a child.

## 4. Homes and jobs for families

- **Bed pool.** `skilled` uses `local` beds, so it is not one of `MIGRANT_KINDS`: every migrant kind sleeps in the `rental` pool. It gets its own arrival rule in the `needs` step, which runs after migration.
- **Flats.** A residential zone gets a `housing` choice: worker dormitories (today's behaviour, the default) or family flats. The city pays for `state_flats` floor from project money. They supply `local` beds. It builds only for families who are waiting or crowded, spends at most `budget_share` (0.75%; 2% before flats grew, 1.5% before clinics and schools had a reach) of the money for projects a month, and uses its own contractors, so flats never slow other building. Dormitories skip family zones.
- **Roomier flats (2026-12-26).** A new family flat takes more floor a person as the years go by: 14 m² at the start, then as the record's living space a person grew (6.6 m² in 1980, 9.35 m² in 1984 and 1985, `phase2.municipal.sez.living_space.*`, in `content/slice/prices.yaml`), so 19.8 m² from 1984. Flats keep the size they were built with: a cohort's `extraM2` is the floor that adds room and no beds. Whoever builds pays for all of it. The record counts everyone's living space, and the game applies its growth to new flats only, which is a design choice.
- **Arrivals.** Families come for open state and service posts (`pull_sectors`) and only into a free flat in the same road-linked area. A share of the state posts (`skilled_share`) calls for skilled people. Those without a flat are recorded as `waiting`, which is what the city builds for. From step 4 mood also counts.
- **State organisations** (step 2b, the user's choice on 2026-12-24). State offices and firms want to come as the state's work here grows: each month new posts worth `growth_month` of the state posts in place, thinning out as they come (halved once `slows_at` posts have moved in), with at most `waiting_months` of them waiting. An organisation needs flats. It builds them in the family zones with its own money and contractors, then moves in with its posts, its staff and their families together. It takes only flats the waiting families leave. Its filled posts add to GDP and pay the city `tax_rate` of their value. They are factories and builders as well as offices, so `industry_share` of their output counts as industry (2026-12-25; the two army construction divisions that became city companies in 1983 are the best-known case, `phase1.event.construction_corps_transfer`; the share itself is fitted, not sourced). This is what makes the settled town grow, so the family land the player zones and forms sets the pace.
- **Leaving.** A small share of the families of the unemployed leaves each month (`unemployment_push`).
- **Posts.** Public buildings open real posts for their `staff`. Office posts grow by `public_posts.per_person` for each person above the 1979 town, so the opening adds none. A post that also has a payroll obligation is paid once.

## 5. Needs

Seven needs, each scored 0 to 1 for a group in its area. A need the group has no demand for is left out, and its weight is shared among the others.

| Need | Score from | Source |
|---|---|---|
| Work | Employment rate, and wage against what the kind expects (not scored in a group's first month) | labour step |
| Housing | Beds for everyone, and rent against wage | housing step |
| School | Places reached ÷ pupils | new |
| Health | Visits reached ÷ visits needed | new |
| Leisure | Places in parks and with merchants reached ÷ demand | new |
| Culture | Library and cultural centre capacity reached ÷ demand; the campus from step 9 | new |
| Safety | The basic police everyone gets, then stations reached ÷ what is left ([public-servants](public-servants.md) §3) | 2026-12-27 |

| Kind | Work | Housing | School | Health | Leisure | Culture | Safety |
|---|---:|---:|---:|---:|---:|---:|---:|
| Factory migrant | 0.40 | 0.30 | 0 | 0.10 | 0.15 | 0 | 0.05 |
| Construction migrant | 0.45 | 0.30 | 0 | 0.10 | 0.10 | 0 | 0.05 |
| Villager | 0.25 | 0.10 | 0.25 | 0.20 | 0.10 | 0.05 | 0.05 |
| Urban resident | 0.20 | 0.20 | 0.25 | 0.15 | 0.10 | 0.05 | 0.05 |
| Skilled | 0.20 | 0.20 | 0.20 | 0.10 | 0.10 | 0.15 | 0.05 |
| Settled worker | 0.25 | 0.25 | 0.20 | 0.15 | 0.10 | 0 | 0.05 |

**The curve** for the service needs, with `r` = reached ÷ needed: 0 to 0.35 below half cover (steep), 0.35 to 0.85 from half to full cover (straight), then at most 1.0. Ten parks fill leisure and leave school, health and culture where they were, and all ten still cost money every month.

**Catchment.** Each month, per service need, an area's demand splits across the areas that hold capacity, by capacity × `exp(−beta × travel cost)`. Each host then serves what it can. Whoever a full host turns away goes on to one with room within `retry_km` (8, a guess), near ones first, for up to four rounds (2026-12-26; before that they gave up, so pupils went without beside empty desks). Travel cost is 0 at home, the road distance between areas joined by finished roads, and unreachable otherwise. This is one function, `catchment(state, params, need)`: Stage 2 replaces the distance with travel time and reads the flows it returns as the school, health and leisure trips.

`serviceGap` is 1 − the people-weighted mean of the five service scores.

**Who may use services.** A policy lever, `serviceAccess` (`local_only`, `permit_holders`, `all_residents`), decides whether settled workers' children get school places. An excluded child still counts as unmet for their own group. It arrives with settled workers (step 6), because nobody else is excluded before then.

**1979 must start fair.** The town had a middle school and a hospital (`site.shenzhen_middle_school`, `site.peoples_hospital_inpatient`). Their capacity isn't known, so start capacity is a share of start demand (`start_coverage`), marked as a placeholder. Hong Kong managers live outside this and are not judged.

## 6. Mood

```
mean   = Σ weight[kind][need] × score[need]
worst  = the lowest score among needs weighted 0.10 or more
target = (1 − bottleneck) × mean + bottleneck × worst
mood  += mood_speed × (target − mood)
```

`bottleneck` is about 0.3, so one glaring gap hurts even when wages are high. `mood_speed` is about 0.15 a month. Start mood is the start target, so 1979 is at rest. A sweep's penalty then heals. Austerity, including the yearly service cut in review years, lowers what the city's own facilities can serve; shops are not cut. Stage 2 takes a commute penalty off the target.

**Effects:**

1. **Families** (`urban_resident`, `skilled`, `settled_worker`): arrivals scale with mood, and below `neutral_mood` some leave each month.
2. **Migrants** quit more often. New hires replace them, but a firm's output falls with the share of its workers who are new. The city's size holds and its income falls.
3. **Reviews:** `service_coverage` enters at a small weight. Content decides which review first uses it.

Mood never ends a run by itself. Strikes and petitions wait.

## 7. Buildings

All use the facility path that schools use today: one roadside cell, crews and money to build, then wages, service and maintenance obligations. Costs and capacities are placeholders under `works.facilities` in `params/slice.yaml`.

| Facility | Feeds | Character |
|---|---|---|
| School | School | Exists |
| Clinic | Health | Small and cheap |
| Hospital | Health | Large, slow to build, high wages |
| Park | Leisure | Cheap to run, takes land |
| Library | Culture | Modest upkeep |
| Police station | Safety | Covers what the basic police don't: [public-servants](public-servants.md) §3 |
| Cultural centre | Culture | Expensive. Raises skilled arrivals and leader standing once mood acts (step 4) |
| University (step 9) | Culture, skilled people | Very expensive, and optional |

**How far people come** (`needs.reach`, 2026-12-27; `service-reach.ts`). Where a school, clinic or hospital stands decides who uses it. The way runs along the roads from the homes, each area's old settlement or a housing zone, to the building. Everybody comes from within `best_km`, fewer from further, and nobody from beyond `far_km`:

| | `best_km` | `far_km` |
|---|---:|---:|
| School | 1 | 8 |
| Clinic | 1.5 | 6 |
| Hospital | 4 | 15 |
| Police station | 2 | 8 |

**These distances are guesses.** No source for the zone in these years was found. They are long because the scripted city's roads and districts are coarse, and one game clinic stands for about three real ones. Last month's jams count as extra kilometres, crossing queues included, so an avenue helps when it clears a jam; its number of lanes alone changes nothing. A bus line shortens the way by the time it saves. The services of 1979 stand among their own area's homes. Libraries, parks and cultural centres have no reach yet and still count by area. Without `needs.reach` every service does. The ways are worked out each time and never saved.

**A clinic can move into a block** (`works.facilities.clinic.hosted`, 2026-12-27). On a finished block of homes or shops in one of the city's own zones it takes the ground floor: the block keeps all its floor and its people, and the clinic uses no land. Anywhere else it is a small building on its own square. A school or hospital always has its square to itself: nobody prepares or builds on it (before, homes could go up on a school's square). A player can still place a school on a square that is already built on; that older gap is open.

**A school or clinic can grow where it stands** (`works.facilities.*.grow`, 2026-12-27). Placing a school on a school, or a clinic on a clinic, enlarges it. Each step adds the size it first had, up to three times that: 1,800 pupils, or 7,500 visits a month. A step takes 80% of a new one's price and work, no land, and brings a whole new one's staff and running costs. The building stays open meanwhile. The player asked for this because a grown city needed about a hundred small ones. The limit and the price are guesses. The zone's schools did grow over these years, from 285 pupils each in 1979 to 600 in 1985; how large any one became isn't known. Hospitals and police stations don't grow. The scripted players don't enlarge anything, so the calibrated runs are unchanged; the bureaus and the one-click button do ([bureaus](bureaus.md)).

**Where the scripted players put them** (`mapPlan.ts`). A building with a reach goes where the most people who go without would come, away from the next one that serves them (a clinic and a hospital serve the same need), and a clinic moves into a finished block where one will take it. A plot in a housing or shop zone counts for half a free one. No clinic or hospital goes within 300 m of another; a school may come closer only where its district has no better plot, because places are short. Other buildings go away from their own kind first, then away from any public building, then where the most homes are near; where every roadside cell is zoned, a housing or shop zone gives up an unformed cell. Two earlier rules each made rows: the first free roadside cell (until 2026-12-26), and spacing that gave way when the roads filled up (until 2026-12-27), which let a column of clinics grow back on Luohu's main road.

**School size.** A school takes 600 pupils: the zone had 49,180 pupils in 82 primary and middle schools in 1985 (`phase2.school.sez.primary_pupils.1985`, `phase2.school.sez.middle_pupils.1985`, `phase2.school.sez.primary_schools.1985`, `phase2.school.sez.middle_schools.1985`). It was 285 in 1979 and 458 in 1983, so 600 is generous for the early years. Its price is still a guess.

**The 1979 schools grow too** (`needs.old_schools`). The record's schools went from 285 pupils each in 1979 to 458 in 1983 and 600 in 1985, while the number of schools rose only from 45 to 61 by 1983. So most of the early places came from filling and enlarging schools that already stood. Once a year, in every area where children go without, the opening schools take in 10% more, up to 2.1 times their first size. The city pays their teachers and running costs at its own schools' rate. It pays nothing for the rooms: who paid for them isn't known, so that is a guess in the player's favour. The rate is a fit, slower than the record's 13% a year.

**Villages that join the city bring their own services.** Futian and Shahe open in the game's second chapter with the same opening share of schools, clinics and places to go that the 1979 areas had. Before 2026-12-26 they arrived with none.

**The scripted players' schools.** They keep back the price of the next few schools each quarter before they buy land and roads, and don't build one where fewer than 40% of its places would be used.

**How many.** The record has 14 hospitals and 222 clinics in the zone in 1987 (`phase2.health.sez.hospitals.1987`, `phase2.health.sez.clinics.1987`), but no addresses. The historical script builds a hospital for every 43,000 people once it can pay, which is the record's rate, and from 1984 builds schools by need. A game clinic takes 2,500 visits a month, about 8,300 people, so each stands for about three of the record's.

Lizhi Park, when set aside, feeds leisure. **Merchants already meet much of the everyday demand,** so the city builds no market (the user's point, 2026-12-24): every trader at work, in a shop zone or a village street, serves a few people (`leisure.per_trader`). They're private, so austerity never cuts them. **Culture isn't a general mood button:** most people barely weigh it. It pays through skilled families and leader standing.

**The university** (step 9) is an optional decision. It costs millions to build and a heavy monthly bill. It draws skilled people as soon as it opens, and after four years its graduates join `skilled`. More of them stay in a city with good jobs and high skilled mood. It never opens by date in code: a card with cited claims offers it.

Schools, clinics and police stations can also be ordered by the city's bureaus, or with one click in a district that lacks them: [bureaus](bureaus.md).

## 8. What the player sees

- **Population panel:** adults, pupils and small children (step 1); one mood word and the worst need (step 3).
- **Map:** mood, the service gap, and the gap for each service alone (step 3).
- **Zoning housing:** dormitories or family flats, with the cost.
- **Placing a facility:** how many people gain cover, and the monthly cost, before confirming. For a school, clinic or hospital, the roads people would come along in blue, darker where more would, and both distances. Over a block that takes a clinic in, a line says so.
- **A clinic inside a block:** a smaller mark on the map, and a red cross on the roof in 3D.
- **Quarter report:** families who came and left, and why.

All text is in English and Simplified Chinese.

## 9. State, saves and tests

- Parameters live under `households:` and `needs:` in `params/slice.yaml`. Without a block, its step does nothing.
- A run with the blocks left out matches the runs from before them.
- The save version went to 10 in step 2 11 in step 3 and 12 in step 5, 13 with living levels and 14 with the budgets, and goes up whenever stored state changes. Older saves load, and their children start from the shares.
- **Tests:** population stays conserved; children and adults sum to `size`; scores and mood stay in 0–1; served never exceeds capacity or demand; the 1979 start holds still for a quarter; the same seed gives the same run; ten parks can't lift a skilled group past its missing clinic or culture; the two plans in §2 end as described.

## 10. Build order

One change each, and each leaves the game playable.

1. **Count children** and show them. No balance change. *Built.*
2. **Flats, posts, births, and families who come and leave.** Recalibrate against the 20 checks and explain every golden run that moves. *Built;* figures in the [tuning log](../m6-tuning-log.md).
   - **2b. State organisations move in,** so that the settled town grows as the record says. *Built.*
3. **Scores, coverage and mood,** shown but without effect. *Built;* figures in the [tuning log](../m6-tuning-log.md).
4. **Mood acts** on families and on factory output. After step 5 (the user's choice, 2026-12-24), so that players can answer it, and after living levels.
   - **4a. Living levels** ([§14](#14-living-levels)), shown but without effect. *Built.*
   - **4b. Mood uses them,** in place of the wage part of work and the rent part of housing, and then acts. *Built* ([§17](#17-how-people-change-the-city)).
5. **Clinic, hospital, park, library, cultural centre,** with previews. *Built.*
6. **Workers settle** and bring families, with the service-access lever.
7. **Better services** ([§13](#13-better-services-draft)): what a hospital, a key school, a supermarket or a restaurant chain gives that the plain kind can't. Draft.
8. **The review indicator, and play on after the visit,** marked as unfinished.
9. **The university.** Its graduates arrive after four years, so it needs step 8 first.

## 11. Research needed before content

- Prices in Shenzhen, 1979–92, with the 1988 jump; what families spent on food, clothes and appliances before 1985; village rents; how much migrants sent home.
- School places, clinics and hospital beds in the town, 1979–84.
- Children among registered residents, 1979–84.
- How many technicians and cadres were transferred in each year, and what housing they were offered.
- When and how far long-staying workers brought families before 1992.
- Cost and opening dates of the eight cultural facilities. A press account says they took 30% of 1984 revenue; that is a lead with no claim yet.
- Supermarkets and restaurant chains. Leads, no claims yet: [ParknShop opened in Shekou in 1984](https://news.sina.cn/sa/2005-11-09/detail-ikkntiam5065512.d.html); [the first McDonald's on the mainland opened on Jiefang Road on 8 October 1990, with 500 seats and meals at HK$10–15](https://www.sz.gov.cn/szstory/202301/content/post_10368004.html).
- When the university was approved and opened, what it cost, and its first intakes.

## 12. What came from `population-and-needs.md`

**Kept:** culture as its own need, the satisfaction curve, the bottleneck penalty, the distance-based catchment and its hand-off to traffic, the service-access lever, the output loss from unhappy workers, the university, and the optional-block rule.

**Changed, with the reason:**

| In the proposal | Here | Why |
|---|---|---|
| Unhappy migrants leave faster, which shrinks the city | Their output falls; families do the leaving | §1: extra exits of 3–6% a month moved the final population by 2% at most |
| `skilled` is a migrant kind | It has its own arrival rule and uses `local` beds | Migrant kinds sleep in dormitories and village rooms, so skilled families could never use flats |
| Nothing builds family flats | The player zones them and the city pays | The user's choice, 2026-12-24 |
| One `children` stock that never grows up | Small children, pupils, adults | The user's choice, 2026-12-24 |
| Settled workers turn into children inside a fixed `size` | Births and arrivals add to `size` | Otherwise every new child removes a worker |
| Labour force = (size − children) × today's participation | Participation is restated per adult | At a 0.24 child share the town would lose 24% of its workers on the first day |
| Townspeople stay fixed | They come and leave too | The SEZ's non-agricultural residents grew more than four times by 1984 (§1) |

## 13. Better services (draft)

Not built. The user asked on 2026-12-24 what a chain supermarket or the first McDonald's gives that a street stall doesn't, and what a better school or hospital is worth. More capacity can't be the answer, because ten clinics would then equal a hospital.

**The rule: plain services meet a need up to a point, and people who earn more expect more.** The share of a group's demand that only a better service can meet comes from its living level (§14): near zero for a new factory worker, and higher as people get richer. So stalls and clinics carry a poor, fast-growing town, and stop being enough as it gets richer.

| Better service | What the plain kind can't do | What it asks of the city |
|---|---|---|
| Hospital | Serious cases: about a quarter of visits, which no clinic can take. People travel further for it | Many staff, some of them skilled; a big monthly bill |
| Key school | More of its pupils become `skilled` when they grow up. Children already grow up in the sim, so the payoff is years away | Better-paid teachers |
| Technical school | Grown pupils and settled workers fill jobs that need training | Money now, workers later |
| Supermarket | Meets what better-paid people expect of shopping. Its jobs are formal and taxed; a stall's aren't | Shop floor, a road that takes deliveries, and power that doesn't fail. Nearby stalls lose some trade |
| First restaurant chain | Draws people from the whole city, and tells foreign firms the city is ready for them. Only the first one has that second effect | A busy central site and an approval |

**Private ones aren't built by the player.** Supermarkets and chains come as offers, like factories, once enough well-paid people live within reach and the site has floor and power. The player's part is making the place they want, and saying yes or no. Dates stay in content that cites claims, never in code.

**Order:** after mood acts, because "expects more" means nothing until unhappiness has a cost. The hospital's serious cases can come first, since both buildings exist.

## 14. Living levels

The user asked on 2026-12-24 for people who earn more to demand more, along the lines of Victoria 3's standard of living, and chose **levels and expectations only**: no goods with stocks and prices. The first version ran from 0 to 5; the user's population spec replaced it with a 1–30 scale and a strict monthly budget. Built as a shadow account; since §17 it changes the city. Parameters are under `living:` in `params/slice.yaml`, and all are placeholders.

**The month's budget**, for a whole group, in whole fen (`MonthBudget`):

```
opening savings + income = rent + basic food + money home + other spending + closing savings
```

1. **Income:** wages, rations and subsidies, and for villagers the rent that tenants really paid, less upkeep.
   - **Money beside the pay (2026-12-26).** From 1985 townspeople and skilled families get either the rations or a share on top of their pay, whichever is more: whole income is 1.22 times pay in 1985 and 1.35 times in 1990, evenly between, and 1.35 after (`beside_pay` in `content/slice/prices.yaml`). Pensions, savings, side work and gifts are in it, unsplit. The multiples are the *national* survey's total income over all the work unit paid. Shenzhen's own share is an inference: one official article puts wages at 90.8% of its registered households' income in 1985, which would be about 1.1. The money comes from outside the city's budget, and nobody in the game pays it.
2. **Rent, then basic food, then money home,** each paid as far as the money goes. What is missing is recorded as `unpaid` and `hungry`; savings never go below zero.
3. **The rest:** opening savings are kept, except a share released to soften a fall below last month's level. Of new money, `save_share` is saved and the rest is spent.
4. Newcomers bring no savings, and whoever leaves takes a share of the group's.

**The level:** `1 + log(real money ÷ scale.first) ÷ log(scale.step)`, held between 1 and 30, so each level costs 20% more than the last. Real money is income and savings used, less rent and money home, per person, divided by the price of what people at that level buy. Food, goods and services each have their own price growth, and food weighs most on the poor.

| Levels | Name | The old 0–5 basket near it |
|---|---|---|
| 1–4 | Poor 贫困 | Grain, vegetables, fuel (3) |
| 5–8 | Fed and clothed 温饱 | New clothes, some meat (6) |
| 9–12 | Comfortable 宽裕 | A bicycle, a watch, a radio (9) |
| 13–16 | Well-off 小康 | A colour television, a fridge (13); imported goods (16) |
| 17–20 | Prosperous 殷实 | |
| 21–24 | Rich 富裕 | |
| 25–30 | Very rich 豪富 | |

**What people expect** follows their own level (faster up than down) and looks up at richer neighbours. Newcomers start from what they were used to at home, which also improves with time.

- **Rent moves money from migrants to villagers.** Tenants pay for the rooms they fill, and people who share a room share its rent. Dormitories and worksite sheds come with the job.
- **Simplified for now:** rent reaches the villagers in the month it is paid; whoever left during the month is not in the budget; there are no utility bills, fares or debts carried forward. These come with rehousing, services and traffic.

**Later uses:** mood reads level against expectation (step 4b); better services and private chains read the share above a level (§13); appliances raise household power; savings feed private homes after 1988.

**To compare with:** registered residents had ¥1,915 a year each to spend in 1985, 47.5% of it on food, and 80 colour televisions and 69 fridges for every 100 households ([National Bureau of Statistics, 2010](http://www.stats.gov.cn/ztjc/ztfx/dfxx/201009/t20100929_35223.html); a lead, no claim yet). The game's townspeople bring in about ¥69 a month each in January 1984, against about ¥160 there, so their income still needs a check before mood reads it.

## 15. How this fits the population spec

The user's [population spec v0.4](population-and-needs.md) and [review](../living-city-review.md) were written against `f2aa4e5`, before families, state organisations, needs, clinics and living levels were built. Settled on 2026-12-24:

| Topic | What holds |
|---|---|
| Living standard | The spec's 1–30 scale replaces the first 0–5 scale (*built*, §14) |
| Monthly budget | The spec's order: bills, minimum food, remittances, then the rest. Savings, hunger and unpaid rent are tracked (*built* as a shadow account, §14) |
| Children | §3's small children, pupils, births and family arrivals stay; the spec's yearly cohorts are added to them |
| Skilled people | One group today; the spec's split into locals and newcomers is still to build |
| Markets | No city-built market. Merchants serve that need (the user, 2026-12-24) |
| State organisations | §4 stays. The spec does not mention them |
| Mood | The spec's weighting of the worst need by the people it affects replaces §6's. Still to build |
| Mood and migration | §1's test stands: extra exits alone barely move the total. The spec's living-standard pull is new and gets its own test |
| University | After slice A's 1984–86 play works, since its first graduates take four years |
| Save versions | The spec's v10 and v11 are taken; 14 is the current one |

**Order:** pay reconciled with output (*built:* phase1-slice §5.14, [tuning log](../m6-tuning-log.md)); the 1–30 scale and shadow budgets (*built,* §14); rehousing before departure (*built,* §16); then the feedback switch (*built,* §17). Traffic and the playable neighbourhood test follow.

## 16. Another home before leaving

From the population spec's §5.3. Before this, renters pushed out by crowding, or whose rooms were gone, left Shenzhen at once even when another area had space. Parameters are under `housing.rehousing` in `params/slice.yaml`, and both are placeholders. Without them everyone leaves at once, as before.

1. **Who looks:** migrants above `crowding_max` in their area (step 7), then the share of each month's leavers whom crowding pushes (step 8). People who leave because they have no work still leave.
2. **Where:** another area joined by road, so they keep their jobs, with rent of at most `rent_share` of an average pay in their group. Those who are only crowded move if the room is at least `less_crowded` people per bed roomier than home. Those whose room is gone take any room under the cap.
3. **Who chooses first:** those whose room is gone, then the most crowded.
4. **What moves with them:** jobs, time in the city, savings, living level and expectations. The move is a `move` event, not an arrival or a departure, so it never changes the city's totals.
5. **Who finds none** leaves the city, as before.

The Population panel counts last month's moves in and out of the area, and who left the city because it was too crowded or for want of work, there and in the whole city.

**Simplified for now:** people move alone or in a group, with no moving cost and no preference for a shorter trip to work; the trip comes with traffic. Families in flats and villagers are never pushed out by crowding, so they do not look. Dormitories count as rooms for anyone in the area, as they did before.

## 17. How people change the city

The feedback switch of the population spec (its §5 and §6). Parameters are under `feedback:` in `params/slice.yaml`, and all are placeholders. Without the block, budgets, levels and moods are shown and change nothing. Everything reads last month's figures, so no month depends on itself.

1. **Spending makes service jobs.** New spending is what every group spent last month on food and everything else, above `opening_share` of the opening economy's own pay at today's wages. `local_share` of it stays in the city's shops and stalls, and supports jobs at the cost already used (`spend_per_job_month`, indexed to wages). Service workers' own spending now counts, and since each job costs more than it returns, the rounds die out.
2. **A better life draws newcomers.** The bare wage gap is replaced by how much more a newcomer could buy here than at home: the pay of the work they come for, less the rent people really pay and the money sent home, at today's prices, against the level they were used to. The pull is `weight × gain ÷ (gain + half_gain)`, so each further gain counts for less. High rents now slow arrivals.
3. **Low mood costs people and output.** Work satisfaction is now the employed share times `0.5 + 0.12 × (level − expected)`, and renters' housing score is space alone, since the rent is already in their level. Below `neutral`:
   - fewer waiting families come, and up to `family_exit` of families leave each month;
   - workers quit up to `quit` times more often on top of the usual, and factories lose up to `output_loss` of their output, because new workers are slower. Trading firms are not affected.

**Where it departs from the spec.** People still come only where there is a vacancy. The spec would let a good life alone draw people to a city with no open jobs; in this game they would find no work and leave the next month (§1's test). It can be added when casual work has its own pool.

**Still to build from the spec:** the wage floor for casual work, the shift from stalls to shops as people get richer, and the worst-need weighting by the people affected.

## 18. Homes that bring their own school and clinic

A block for families can come with its own school and clinic, so the player zones once and does not place them by hand. Parameters are in `households.families.estates`; both are guesses. Without the block's switch nothing here runs, and the scripted players never use it.

1. **Who pays.** Whoever builds flats in the block pays `levy` (5%) of the flats' price on top, into the block's fund: the city for its own flats (inside its flats budget, so it builds a little less), state organisations and developers for theirs. Builders stop paying while the fund already holds the price of the next school step and the next clinic step.
2. **Land.** One roadside hectare near the middle of the block is kept for a school. Nothing is prepared or built on it. Land not yet prepared is preferred. A block too small to fill 40% of a school (`wanted`) keeps all its land for homes. A big block keeps another plot once the first holds a school, if a free one is left.
3. **What is built.** Each month the block compares the pupils and visits its flats bring, finished or going up, with what it has. When the gap passes 40% of a school or clinic and the fund covers it, one is ordered: a bigger school on its plot (§7), or a new one; a clinic goes into a finished block and grows there. What is missed most comes first, and the fund waits for it.
4. **What the city still pays.** Staff, running costs and upkeep, as for any other school. The order itself costs the city nothing.
5. **Limits.** Only blocks for families that the city still holds: not workers' dormitories, not sold land. Switching it off stops the payments and keeps the fund. Splitting a block leaves its fund with the old part; changing it to another use drops the fund.

**What the record says.** The city's December 1990 government report asks for schools, nurseries and shops to be completed together with housing ([gazette](https://www.sz.gov.cn/zfgb/1900/gb12/content/post_10034189.html)). The 1994 rules for residential areas make developers pay 2% of an estate's construction cost into a public facilities fund ([gazette](https://www.sz.gov.cn/zfgb/1994/gb56/content/post_10060172.html)); that fund is not for schools in particular. Neither says who paid for an estate's school in the 1980s, so builders paying for it is a design choice.

**State.** `Zone.services` holds the switch, the fund in yuan and the plots; an order it pays for has `estate`, the price. Both are optional, so older saves load unchanged.

## 19. When schools and clinics fall short

Before this, a city that cut 30% of its staff for the whole run lost school places and almost nothing else: mood mixes school and health with work and housing, so it moved from 0.57 to 0.55. Parameters are in `feedback.services`; all are guesses, fitted so that the scripted run keeps its size.

1. **What families expect** grows with their living level (§14): a need score of 0.25 for schools and clinics up to level 8, rising to 0.85 at level 11.5. Poor families of the early years put up with crowded schools; richer ones do not. Only families in flats judge by it. Migrants bring no children, and villagers stay where they are.
2. **What falls short** is expected score less real score, 65% for schools and 35% for clinics.
3. **What follows.** Up to 5% of families leave in a month when all of it is missing, and fewer waiting families come (`family_arrival`). This is on top of low mood (§17).
4. **The reviews** from the sixth on have a `services_met` line: the share of the expectation that is met, across the city's families. It weighs 1 in the first two of them, on a mild scale, and 2 after that, out of about 9.

**What it does** (seed 1, end of 1991; "together" means bureaus on and family blocks bringing their own schools):

| | Families | Families who left over it | Expectation met | Last review |
|---|---:|---:|---:|---:|
| Historical script, usual staff | 195,000 | 73,000 | 90% | 0.86 |
| Historical script, 70% staff | 182,000 | 152,000 | 76% | 0.76 |
| Together, usual staff | 188,000 | 16,000 | 95% | 0.90 |
| Together, 70% staff | 183,000 | 58,000 | 82% | 0.83 |

A city that builds no school or clinic at all is recalled in 1986, as it was before.

**What it does not do.** The city's total size hardly changes, because jobs draw migrants whatever the schools are like, and flats that empty fill again. Money left over by a cut stays in the treasury. We tried making state organisations stay away too: it cost the historical run a tenth of its families and told the two cities apart no better.
