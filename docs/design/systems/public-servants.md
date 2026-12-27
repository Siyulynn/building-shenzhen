# Public servants and police

**Status:** §2 is built (2026-12-27); §3 is design. It reworks the user's proposal of the same day, "Public Servants Accounting & Minimal Policing"; §6 says what changed and why. The user chose both on 2026-12-27: keep the state posts and say who pays (§2), and stations on top of a basic bill (§3). Every number here is a placeholder unless it cites a claim.

## 1. What was wrong

- **Jobs nobody pays for.** `public_posts` adds 60 state posts for every 1,000 people above the 1979 town: about 30,000 by late 1991. No one paid them.
- **Payments that employ nobody.** The city paid ¥1 a month per resident for administration and ¥0.3 per person present for police (before price rises). Neither had staff or a building.
- **Police that do nothing.** `facilities.policePosts` exists and is always 0.

## 2. Who pays for state jobs (chosen, built)

The number of posts stays as it is. Each post gets an employer:

| Group | Posts | Who pays |
|---|---|---|
| City officials (`党政机关`) | A small rate per settled resident | The city |
| Public services (`事业单位`) | The staff of each school, clinic, park and other facility | The city, as before |
| State organisations | `labour.organisations.posts`, as before | Themselves; they pay the city tax |
| Other state work: shops, banks, post, utilities | The rest, the 1979 town's included | Themselves |

- **The officials' bill replaces the administration line.** `fiscal.officials` has 3 officials per 1,000 settled residents, each costing the state wage plus ¥170 a month for the office at base prices (`adminPerResident`). `admin_per_resident_month` counts only when `officials` is absent, so the two are never both charged.
- **The numbers are fits, not evidence.** They keep the bill near the old line: a tenth less in 1984, about 4% more in late 1991. In 1979 it is a third less, about ¥10,000 a month. Officials are paid through Baseline spending, so austerity and arrears treat them as before.
- **Officials are part of the posts that already exist** (`statePosts`). In 1979 they are among the town's opening state posts.
- **The Economy panel** lists the four groups for the whole city under "Who pays for the state jobs". Bus staff are paid by the city but still have no posts, as before.
- **Other state work pays no new tax.** Taxing it would add revenue and move the tuned budget. Decide that separately.
- **Reforms** may change the rate through a dated modifier in content, once a source supports one.

**Why not cut the posts.** The proposal lowers 60 per 1,000 to 8. Tested on `fafac47` with `historical_prologue` to the end of 1991:

| | Seed 1 | Seed 2 | Seed 3 |
|---|---:|---:|---:|
| People, today's rule | 539,388 | 560,640 | 545,654 |
| People, 8 per 1,000 | 497,689 | 508,719 | 481,819 |
| Worker family income 1991, today (record 350) | 333 | 333 | 333 |
| Worker family income 1991, 8 per 1,000 | 277 | 278 | 284 |

These posts give town families work, and the total of state posts also sets how many state organisations want to come (`households.ts`). So the cut spreads through the city.

**What §2 moved.** `npm run drift`, 1991, before and after:

| | Seed 1 | Seed 2 | Seed 3 |
|---|---:|---:|---:|
| People, 1979 = 100 (record 1,678) | 1,693 → 1,733 | 1,818 → 1,858 | 1,772 → 1,847 |
| Worker family income (record ¥350) | 333 → 328 | 333 → 332 | 333 → 337 |
| Output a person (record ¥13,454) | 12,724 → 12,072 | 12,159 → 12,177 | 12,747 → 12,291 |
| Spending over revenue (record 89%) | 101% → 104% | 99% → 98% | 105% → 96% |

## 3. Police (chosen, not built)

- **The basic bill stays.** The city always pays `police_per_present_month`. It buys `basic_cover` of the safety each area asks for (placeholder: half), less whatever austerity leaves unpaid.
- **Stations cover the rest.** `police_station` (`派出所`) is an ordinary facility feeding `policePosts`. It costs its own payroll, service and upkeep on top of the bill. Placeholders from the proposal: ¥200,000, 20 staff, cover for 25,000 people.
- **Where a station stands matters.** It uses the same travel reach as schools and clinics, and may sit inside an existing block as clinics do. Both come from the schools and clinics rework, so stations are built after that merges.
- **What safety asks for.** People present, raised gently by crowding, joblessness and illegal floor. Being a migrant does not raise it by itself: the proposal's `w_migrant` has no source, and it would make the game say that newcomers are criminals.
- **What it does.** A `safety` need with a small weight for each kind of people, and a part in service cover at reviews. No separate crime index before 1993.
- **Fire stations are out.** Fires stay with the fire event and village upgrades.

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
2. **Stations and the safety need** (§3), after the schools and clinics rework merges. Scripts place stations by need, as they do clinics. Rebuild the goldens and saves, and explain what moved.
3. **Patrol teams**, once sourced.

Tests for step 2: a city with no stations still pays the basic bill; a station raises safety near it more than far away; safety stays between 0 and 1; without the new params a run is unchanged.

## 6. What changed from the proposal

| Proposal | Here | Why |
|---|---|---|
| Cut state posts to 8 per 1,000 | Keep them, name who pays | §2's test |
| 8 officials per 1,000 residents, plus office costs | 3, plus a larger office cost | 8 on pay alone cost about a third more than the old line by 1991 |
| Stations replace the police line | Stations on top of it | A city with no stations would pay nothing and save about 7% of its 1991 revenue |
| Patrol teams as step 3 | Wait for a source | §4 |
| Migrants raise crime pressure | Left out | §3 |
