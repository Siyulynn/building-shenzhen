# Chapters: playing on past January 1984

Status: v1, built. This covers the simulation from 1984 to the end of 1987 on today's land, and the years machinery on to the end of 1991 (§10). New land is in [new-land](new-land.md). The look and the advisors are in §9.

## 1. What was wrong

The January 1984 visit ended the run. With it removed, the game ran but stood still: no reviews after the fifth, so nothing lowered scrutiny and a sound city was removed in 1986; wages stopped at about ¥136 a month; the scripted players built nothing; and money piled up.

## 2. Chapters

- `content/slice/scenario.yaml` has 52 turns and a list of `chapters` (`id`, `name`, `turns` from the opening, `ends_with?`). The first ends with `event.deng_visit`, the second on turn 36, the third on the last turn. The dates are content; no code reads a year.
- The event effect `end_run` is now **`chapter_end`**. It puts the verdict on its card, as before. It stops the run only when the state's `scenario.endsWith` names that event. Otherwise the month goes on.
- `throughChapter(slice, id)` gives the same content stopped at a chapter's end. The systems' tests, the 1983 history checks and the first five golden runs use `chapter.first`: nothing before January 1984 moved.
- `reachedEnd(state)`: the run got to its last turn or its closing event. The closing screen uses it.
- `resumeRun(state, scenario)`: a save from when the slice had 21 turns plays on, and so does one stopped at the visit. A failed or recalled run stays over. The save version is unchanged: `endsWith` and `labour.jobValue` are optional.
- The bundled January 1984 save now stands at the end of 1983 and can be played. The visit arrives with its first turn.

## 3. Reviews

Reviews 6 to 9 (December 1984 to 1987) use the first chapter's five measures. Their targets are gameplay guesses, in the money of their year, set so that a builder passes with a small margin and a player who stands still is recalled.

## 4. Pay, prices, output and land fees

| What | How | Record |
|---|---|---|
| Prices | `content/slice/prices.yaml`: each year's index from its claim, spread evenly over twelve months. From 1980; before the first year and after the last, the steady rates hold | `phase2.cpi.*` |
| Pay | four news beats carry `wage_drift` modifiers | `phase2.wage.sez.annual.*` |
| Output per job | the same beats carry `output_drift`, which raises `labour.jobValue` month by month and stays once earned. It multiplies a firm's output, exports included | `phase2.gdp.sez.total.*` over `phase2.pop.sez.total.*`: 1983 to 1987, output per person rose about as fast as pay |
| Power a job uses | jobs' part of the electricity series is multiplied by `jobValue`: a job that turns out more does it with more machines. The series is a report; what firms need from the network is unchanged | `phase2.municipal.sez.electricity_supplied.*`: a yuan of output took 0.16 to 0.26 kWh every year |
| The city's own costs | the baselines are multiplied by `jobValue` too: staff and supplies cost more as pay rises | design note |
| Land fees | ¥0.4 a m² a year from January 1984, instead of ¥15 | `land.use_fee_share.1986`: 1.5% of revenue. The record gives no date for a cut, so the sudden step is a simplification |
| Running costs of what the city built | upkeep, a facility's or a bus's monthly service and hired crews follow `jobValue` as well (`cityPrices`, obligations with `index: prices`) | design note |
| Worksite sheds and the province | above `climate.gain.shed_city_people` (120,000 people) scrutiny from shed beds is scaled by that number over the population (`shedScrutiny`). Counted flat, any city that builds at a normal pace is dismissed for its size | a guess, set above any first-chapter city |
| Building | `building` in `prices.yaml` raises roads, land servicing, structures, facilities, land compensation and area projects (`buildPrices`). An order keeps the price of the month it was given (`WorksOrder.price`) | `phase2.build_cost.all.1983` to `.1985`: ¥253, ¥298 and ¥324 a m². No figure was found for 1986 and 1987, so they take the cost of living (`phase2.cpi.living.*`), a guess |

The same table says a square metre cost ¥93 in 1979, so building became 2.7 times dearer before 1984 as well. The first chapter does not show that: its balance was tuned on fixed prices. What firms, families and villagers pay to build, purchased power and foreign-currency costs are not raised either.

## 5. The scripted players

A plan may name a `then` plan that takes over from a turn (`SECOND_CHAPTER`, the turn after the visit). New fields: area zones with a `from_turn`; `max_stations` and `station_headroom_kw`, because the purchased line is full by 1984 and a station takes two years; and `facilities_by_need`, which places the school, clinic, hospital or other facility that reaches the most people for its money. These are test players, not history.

The second plans service land at the pace a player's orders get (`crew_per_cell`). They used to cap each order at 40 workers, one order at a time, so a large order took about two years.

The historical second plan also zones commercial land for offices, hotels and warehouses (b&c §13.3) from the first quarter of 1984, and keeps three servicing orders running (`services_at_once`), one for each of the zones with the least room. With one order at a time the offices waited for land from 1984 on.

**The historical script follows the plans on the map** (§11) from January 1984. `pipeline/m3e_target_plans.py` writes the 1992 plan's blocks and roads for it to `packages/sim-core/src/targetPlan.ts`, and `policies.ts` says which block, or part of one, is drawn at which turn. A `once` zone is drawn at its own turn on the hectares still free, and `roads_in_stretches` lays a planned road in the gaps between streets that already stand. Three rules came from trials: the large blocks go first in 1984, while the first chapter's savings last, because spending has to stay under 1.25 times income each year; a row of shops on the main road is drawn in 1987, or the first land auctions have nothing to sell; and Futian Road is widened before the inner streets are laid, or Futian's goods never use the Huanggang yard. The aggressive script keeps the older layout.

## 6. What the runs give

Seed 1, historical plan, end of 1983 to end of 1987: people present 130,500 to about 272,900 (2.09 times; the zone's record is 2.10 times, to 599,600); a year's output ¥395M to about ¥1,741M (4.4 times; the record is 3.72). Output per person rises 2.11 times, against 1.77. The game's land held 45% of the zone's people in 1979 (31,900 of 71,400); the run keeps 46% in both 1983 and 1987. All nine reviews passed. Seeds 2 and 3 also finish. The aggressive player finishes but fails reviews when its scandals come out. The cautious player, who barely builds, is recalled in December 1984. `data/golden/slice/*-full-seed1.json` keep two of these runs.

## 7. Known gaps

- Exports are in dollars at a fixed rate and reach about $235M in the scripted run of 1987; the yuan's fall is not modelled.
- The scripted historical city spends 1.12, 1.21, 1.19 and 1.15 of its income in 1984 to 1987 (the record: 0.95, 0.93, 0.92 and 0.80). The aggressive one spends 0.67 in 1987: the scripts run out of things to build before they run out of money.
- The city still covers 32% of the ground built or cleared in the December 1987 satellite photo (`docs/research/ground-1987.md`); it was 25% before the land orders sped up. Floor per hectare already matches the record, so filling more needs more people and firms, not more spread.
- Village added floors settle at about 30% of village floor.
- There is no credit squeeze: no lending series has been found yet.
- Mortgage, housing reform and shop prices by quality are not here; nor are gate or Spring Festival limits.

## 8. The close of 1987

- **`event.land_auction`** (December 1987) reports the first public land auction with its documented figures (`phase2.event.land_auction.1987` and the claims beside it). It unlocks land sales from January 1988 and changes no number itself. The verdict on 1987 comes in January 1988, once December's review is in (§10).
- **The auction as a choice, and as a way to raise money,** starts in the next chapter: see [zoning, step 5](zoning-and-redevelopment.md#what-was-agreed).
- **Saves.** `npm run save:checkpoints` writes the bundled saves. `shenzhen-1987-10-checkpoint.json` stands at the start of October 1987 with the last quarter to play, for the tests; the title screen's 1988 start is `shenzhen-1988-01-checkpoint.json`. `shenzhen-1992-01-checkpoint.json` is where the game stops today: it stands behind the 1992 chapter on the title screen, which can't be started yet. A save that has reached the end of 1987 plays on when the scenario grows longer (`resumeRun`).

## 9. Look and advisors

`content/slice/chapters.yaml` says how each chapter looks and who speaks in it. The page reads it (`apps/slice-ui/src/chapters.ts`); the sim never does, so it changes no number, save or golden run. Its chapter ids must match `scenario.yaml`.

- **Which chapter.** The first whose turns are not played out and whose closing event has not fired. So the look changes when the January 1984 visit has come, and a loaded save shows its own chapter.
- **Colours.** `theme` sets `data-chapter` on the page; the rules are in `chapters.css`. The first chapter keeps the red bureau look, the second is bronze with a drawing office's blue lines, and the third is newsprint and slate. The player can fix one look in Settings ([main-menu-and-themes](main-menu-and-themes.md) §6).
- **Opening page.** The first briefing of a chapter starts with its title, a few lines and up to three things worth watching. Ignoring them costs nothing.
- **Slogan strip.** A real slogan of the time in the top bar, from its claim. It can be hidden in Settings, and it hides by itself on a narrow window. The 1987 slogan's source gives only the year, so it shows from January.
- **Advisors.** Old Liang, Director Fang (plan and money) and Engineer Su (plans and transport) are invented people. One speaks at a time, once per subject, in full guidance only: the chapter's opening, dearer building, idle money, stuck exports, the first bus line and the western land. Each comes from the state of the city, never from a date.
- **Old Liang's retirement** comes six months after the first new land opens. That is a design choice. Afterwards Fang and Su give his older tips.

**Not built:** two advisors disagreeing on one card, rewards for the things worth watching, and a closing screen that names the path the player took.

## 10. From January 1988 to the end of 1991

The third chapter, `chapter.third`, has 16 turns (37 to 52). This is the machinery that lets those years play. The events that make them different (the price shock as a choice, the pause in investment, the west joining) are not here yet. Land sales are: see [zoning, step 5](zoning-and-redevelopment.md#what-was-agreed).

| What | How | Record |
|---|---|---|
| The verdict on 1987 | `event.second_chapter_close`, a card in January 1988 with `chapter_end`. A game that ended in December 1987 plays on and gets it | none: the game's own card |
| Prices | four more years in `prices.yaml`: food, clothing, daily goods and services exactly as given; building follows the cost of living, as from 1986 | `phase2.cpi.*.1988` to `.1991` |
| Pay and output per job | the same January beats, fitted so average pay stays within a tenth of the record | `phase2.wage.sez.annual.*` |
| Reviews 10 to 13 | the same five measures. Targets are guesses: the scripted builder scores 0.76 to 0.79, about as in the second chapter | none |
| News | the constitution on land-use rights, the separate line in the national plan, the Futian plan, the new station | each cites its claim |
| Look | its own colours, title and opening page | |

**The scripted historical player** gets a third plan, drawn from the 1992 plan (§5): blocks in 1988, 1989 and 1990, Futian Road widened to the Huanggang goods yard, then the streets around the new blocks. It builds the second Wenjindu bridge from July 1988 and forms up to four zones side by side (`MapPlan.services_at_once`). These are design roads, not alignments of the time, and the real bridge was finished in 1984: the script waits because the crossing has room until 1988. The aggressive script expands west along the older design streets with a larger credit share, a smaller school programme and a lower cash reserve. The cautious script keeps its second plan.

**Third chapter planning rules.** These are assumptions for the scripts. Both group zoning orders to leave turns for servicing, and use the connected road networks to match substation capacity to planned firm load. The optional utility field `delivery_fronts` limits new substations per turn. Completed and queued capacity count once per connected network. The optional `school_plan` gives a desired fraction of school demand and a parallel order limit, which `more` can raise from a turn on: the historical script has three schools under way at once, and six from April 1986. The optional `land_sales` puts one lot a quarter up for auction from a turn on. The optional `works_share` holds a quarter's orders to a share of a quarter's revenue, whoever pays (the historical script: 40% from 1988); a crossing project is outside it. The script sets aside construction slots for schools in areas with many unserved children, counting seats under construction toward the goal. Cash, fees, staff, sites and construction rules stay the same as for a player.

**Room for goods, builders and factories rise together** ([traffic-and-logistics §8](traffic-and-logistics.md), step 4). Any one alone did little: twice the factories and 2,500 more crews, with the crossings as they were, gave factories that stood idle.

| What | How | Record |
|---|---|---|
| A second bridge at Wenjindu | `project.wenjindu_bridge`, ordered in the Economy drawer, once: +40,000 t out and +14,000 t in a month, ¥3M at 1979 prices, a year to build | `phase2.crossing.wenjindu_second_bridge.1984`; cost and tonnes are guesses |
| The Huanggang goods yard | `gateway.huanggang` opens with `news.1989q4.huanggang` and needs a road to it. Capacity as one two-lane bridge | `phase2.crossing.huanggang.goods_1989`; tonnes are a guess |
| More factories | `news.1988q1.coastal` multiplies the firms that come by themselves by 5 (modifier `firm_demand`) to the end of 1991 | the policy: `phase2.politics.coastal_strategy_1988`; the size is a fit to the zone's output |
| More migrants | the same news multiplies the month's migrant inflow by 1.6 (modifier `migrant_draw`) to the end of 1991 | a fit to the zone's people and pay |
| Lighter goods | ordinary processing firms ship 0.002 t for each yuan of output, as joint ventures do (0.003 before) | a guess |
| More bought power | the line's limit is 45,000 kW from Shajiao B and 95,000 kW from 1990 | fits to the zone's electricity a person |
| More builders | `team.outside_builders`, 6,000 crews from January 1988 | none: no headcount found |

**Now** (seed 1; [tuning log](../m6-tuning-log.md), last section): the 1991 city has 1,665 people for every 100 in 1979 (record 1,678), output per person is ¥12,246 (¥13,454 after the service census), pay ¥417 (¥433), electricity 2,200 kWh a person (2,046), and 17.7 pupils per 100 registered residents (21.0). At the 5.5 of 2026-12-26, before the other three rows, the city built twice the factories it could run: goods, power and hands all ran short.

**Earlier run before the fiscal pass** (seed 1, with offices): 247,000 residents at the end of 1987, 409,000 at the end of 1991 (1.66 times; the record is 2.0). Without the four changes above, and before offices, it was 357,000. Output per person is ¥12,600 against ¥11,300, and pay ¥431 a month against ¥433. In a trial, twice the crews or three times the factories moved the 1991 city by 3% at most.

**Gaps in that earlier run.** Industry and construction are 44% of output in 1991 where the record has 62%, floor area is 44% below the record's, and the script ends with about ¥91M unspent. Luohu is full from 1990, and Huanggang's exports are full by the end of 1991. The price shock and the pause are not in these years yet, and will move them again. The script sold no land then.

`npm run drift -- --chapter chapter.second` compares the run at the end of 1987; without it the report compares 1991.

## 11. The plan on the map

The map's plan button draws one reference plan: `plan_1984` in the first chapter, `plan_1987` in the second and `plan_1992` in the third (`plan` in `content/slice/chapters.yaml`). While it is on, three year buttons beside it pick another. A pick lasts until another game is loaded or started. The plan creates no orders and no check or review reads it. The scripted historical player builds toward the 1992 one (§5).

- **1984** is the design map of [phase1-slice](phase1-slice.md) §5.9, unchanged.
- **1987 and 1992** are `data/reference/target_plans.json`, made by `pipeline/m3e_target_plans.py` from `pipeline/target_plans.yaml`. How they were read and how far to trust them: [target-plans-1987-1992](../../research/target-plans-1987-1992.md). Each block has a use, whether it was built, under construction or kept empty, and a `basis`.
- **Known and guessed.** A solid edge means a registered source names the place, a dashed edge that its use comes from the mid-1990s land-use map, a dotted edge a guess. Selecting a cell says the same in words.
- **Land that can't be built on yet** (Shekou, Nantou and Nanshan, and Futian and Shahe before they open) prints faint. It follows `access` in the state, so it needs no date.

The two later plans share each block's cells, so a district never shrinks between them.
