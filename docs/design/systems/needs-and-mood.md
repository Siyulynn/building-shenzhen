# Needs and mood

**Status:** draft for Phase 2, Stage 1 (`PLAN.md` §10). Nothing here is built. The user chose this as the first new system on 2026-12-24. Every number is a placeholder until calibration.

**The rule it adds:** people judge the city by what they can get, and they come, stay or leave because of it.

## 1. Where the game stands

Checked at `f2aa4e5`.

- Every group carries `mood`, set to 0.5. Only a sweep changes it, only downward, and nothing in the sim reads it.
- A school (project or placed building) adds to `facilities.schoolPlaces` and costs wages, service and maintenance every month. Nothing uses the places.
- `clinicVisits`, `policePosts` and `serviceGap` stay at zero. The map already has a service-gap layer that reads 0.
- The `needs` tick step exists and does nothing. It runs after migration, so its result acts on the next month.
- Only the two migrant kinds move. Villagers and urban residents are fixed at their 1979 numbers, so a good school can't attract a family yet.

## 2. What the player should feel

- "People in Shangbu are unhappy because there is no clinic" is readable in one glance.
- A school is a choice against a road, not a tax or a free bonus.
- **Done when**, on the same seed and with the same zones: a plan with no schools or parks ends with clearly fewer people than a balanced one, and a plan that overbuilds them hits a budget deficit first.

## 3. Who wants what

Five needs, each scored 0 to 1 for a group in its area.

| Need | Score | Source |
|---|---|---|
| Work | 1 − the group's unemployment rate | labour step |
| Housing | 1 at crowding 1 or below, falling to 0 at `crowding_max` | housing step |
| School | places ÷ school-age children | new |
| Health | visits the clinics and hospitals can give ÷ visits needed | new |
| Leisure | park, market, library and cinema capacity ÷ people present | new |

Weights differ by kind. They sum to 1 per row.

| Kind | Work | Housing | School | Health | Leisure |
|---|---:|---:|---:|---:|---:|
| Factory migrant | 0.45 | 0.30 | 0 | 0.10 | 0.15 |
| Construction migrant | 0.50 | 0.30 | 0 | 0.10 | 0.10 |
| Villager | 0.30 | 0.10 | 0.25 | 0.20 | 0.15 |
| Urban resident | 0.25 | 0.20 | 0.25 | 0.15 | 0.15 |
| Skilled household (new, §6) | 0.25 | 0.25 | 0.20 | 0.10 | 0.20 |

- **Children** are a share of a group's `size`, by kind (`children_share`), never extra people. Population stays conserved.
- Hong Kong managers have no needs here.
- A need with no demand scores 1.
- Food, water, prices and safety stay out. They belong to the consumption loop (PLAN §3.14).

## 4. Coverage

Each month, for school, health and leisure:

1. Each area's own capacity serves its own demand first.
2. Spare capacity goes to other areas in the same reach class (`reach.ts`), shared by largest remainder, and counts at `away_value` (0.6) because it is a trip.
3. An area's `serviceGap` is the demand-weighted unmet share of the three. The existing map layer then works.

Stage 2 replaces step 2's reach class with travel time. Coverage therefore goes through one function, `coverage(state, params, need)`, so only that function changes.

**1979 must start fair.** The town had a middle school and a hospital (`site.shenzhen_middle_school`, `site.peoples_hospital_inpatient`). Their real capacity isn't known, so start capacity is a share of start demand (`start_coverage`), marked as a placeholder.

## 5. Mood

```
target = Σ weight[kind][need] × score[need]
mood  += mood_speed × (target − mood)
```

- `mood_speed` is about 0.15 a month, so a new clinic is felt within a few months and a sweep's penalty heals.
- Start mood is the start target, so 1979 is at rest.

**Effects, in the order to add them:**

1. **Leaving.** Monthly outflow gains `mood_push × max(0, neutral_mood − mood)`, beside unemployment and crowding.
2. **Coming.** Inflow is multiplied by a factor of last month's mean migrant mood, bounded to 0.7–1.2. Word gets home.
3. **Judging.** A review indicator, `service_coverage`, enters at a small weight. Content decides which review first uses it. No code reads a year.

Mood never ends a run by itself in this stage. Strikes and petitions wait.

## 6. Skilled households

A sixth group kind, `skilled_household`: technicians, teachers and cadres who move in with their families.

- They arrive only when an area has free `state_flats`, open state or service posts, and mood above a threshold. They leave like migrants do.
- They are registered locals, so they raise the registered count and the school demand.
- In this stage they fill state and service posts. In 1984–87, electronics firms and offices will need them. That is the pay-off for schools and culture.

This needs its own step because today no player action builds `state_flats` for newcomers. Decide that rule in the step's own change, before coding it.

## 7. Buildings

All use the facility path that schools use today (`works.facilities`, placed on a cell with a road). Each adds wages, service and maintenance obligations.

| Facility | Feeds | Character |
|---|---|---|
| School | School | Exists |
| Clinic | Health | Small and cheap |
| Hospital | Health | Large, slow to build, high wages |
| Park | Leisure | Cheap to run, takes land |
| Market | Leisure | Pays a little back in fees |
| Library or culture palace | Leisure | Expensive. Raises skilled arrivals |

- Lizhi Park, when set aside, feeds leisure. Its event stops being decoration.
- **Culture isn't a mood button.** Its leisure per yuan is worse than a park's on purpose. It pays through skilled arrivals and leader standing, so a flagship opera house in 1984–87 is a real decision.

## 8. What the player sees

- **Area panel:** one mood word and the single worst need, such as "Uneasy: no clinic nearby".
- **Map:** the service-gap layer, with a choice of need.
- **Placing a facility:** how many people gain cover, and the monthly cost, before confirming.
- **Quarter report:** people who left because of mood, as its own line.

All text is in English and Simplified Chinese.

## 9. State and rules

- `SliceArea.facilities` gains `leisurePlaces`. `serviceGap` becomes live.
- `History` gains `moodMean` and `leftByMood`.
- Parameters live under `needs:` in `params/slice.yaml`. Without that block the step does nothing, and every current run stays byte-identical.
- The save version goes up once, when mood first acts. Older saves load with start coverage filled in.

**Tests:** population stays conserved; scores and mood stay in 0–1; served never exceeds capacity or demand; the 1979 start holds still for a quarter; the same seed gives the same run; the two plans in §2 end as described.

## 10. Build order

One change each, and each leaves the game playable.

1. **Coverage only.** Compute scores and the service gap, show them, change nothing else.
2. **Mood moves,** still with no effect. Check that it reads sensibly over the scripted runs.
3. **Leaving and coming.** Recalibrate against the 20 checks, and explain every golden run that moves.
4. **Clinic, hospital, park, market, library,** with previews.
5. **The review indicator.**
6. **Skilled households.**
7. **Play on after the visit,** marked as unfinished.

Start step 3 only after the money for zones across roads is tuned (Stage 0). Otherwise two changes move the same numbers and neither can be judged.

## 11. Research needed before content

- School places, clinics and hospital beds in the town, 1979–84.
- Children among registered residents, 1979–84.
- How many technicians and cadres were transferred in each year, and what housing they were offered.
- Cost and opening dates of the eight cultural facilities. A press account says they took 30% of 1984 revenue; that is a lead with no claim yet.
