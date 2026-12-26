# The run beside the record (the History panel)

The user asked on 2026-12-25 for a good number of selected metrics, not every one in the files, to judge a run against: the standard of living against the national average, and output per person instead of a national GDP ranking, since the game covers only part of the city.

## 1. What the player sees

A sixth button in the bottom strip, **History 对照历史**, and the same table on the verdict screen. Each row sets the run's last whole year beside the national average and the real Shenzhen zone. Opening a row shows a chart, every year played, and what the row does and doesn't mean.

| Group | Rows | Set against |
|---|---|---|
| How people do | Output a person, factory pay a month, town families' income, their standard of living | Nation and Shenzhen |
| What kind of city | People (times 1979), temporary people, services' share, electricity a person, pupils, spending over revenue | Shenzhen |

- Only the first group counts as above or below. More newcomers or a larger service share is neither better nor worse, so the second group shows figures alone.
- **Nothing is scored.** The reviews, the verdict and the simulation never read this.
- **No spoilers:** only years already played are shown.
- **No total GDP.** A total would measure how much land the player was given. Output per person divides that out.

## 2. How each side is read

- The list is `data/calibration/player_comparison.yaml`. It holds names, not figures. `npm run evidence:comparison` reads the claims and writes `data/reference/run_comparison.json`, which the game loads. A test fails when a claim changed and the file was not rebuilt.
- The run's side comes from the same measures as the [drift report](drift-report.md) (`packages/sim-core/src/measures.ts`).
- National figures are sourced claims from the National Bureau of Statistics (`phase2_national_averages.yaml`). A star marks a row whose figures no person has checked.
- **Output per person:** Shenzhen's is over year-end people, temporary ones included, as is the run's. The nation's is over mid-year people, a small difference. Shenzhen's and the nation's are both from before later censuses raised them.
- **Standard of living:** nobody measured this on a 1 to 30 scale. The game works out the level that each average income would buy at the run's own prices, in the middle of that year (`levelAtIncome`). Rent is left out, as it is for the run's town families.
- A year without a figure shows a dash. Nothing is filled in between years.

## 3. What the save keeps

A running game holds only its latest state, so `History.readings` keeps four numbers at each quarter's end: pay, town income, living level and pupils. It is optional: an older save starts at its next quarter's end, shows dashes for earlier years, and needs no new save version. The two checkpoint saves were rebuilt with it, and nothing else in them changed.

## 4. Open

- Output per person was a quarter to a third of the real zone's until 2026-12-25; it is now within a fifth of it every year (phase1-slice §5.14, "What a job is worth"). Pupils and, by 1987, electricity still fall short in the scripted run.
- National figures after 1992, and Hong Kong or Guangdong as further comparisons, are not collected.

## School access and the city budget

Keep school-age demand in the original pupils series. An optional quarter-end series `servedPupils` holds the number served by the school catchment per 100 registered people. Its last observation aligns with the last pay observation. Earlier quarters in an older save have no observation. This is an access proxy for enrolment. The comparison uses the December value.

The budget drawer shows the last twelve closed months or the shorter available period, with projects split by funding account and scheduled principal separate from interest. The historical plan takes the middle service budget from chapter three. The History panel's row leaves loan-paid works out, as the record seems to ([drift-report](drift-report.md)). The budget drawer's own cash spending ratio includes loan-funded works and debt service and excludes financing receipts from revenue.
