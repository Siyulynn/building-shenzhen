# R14 · Phase 1 exit assessment

**Decision · 2026-12-12.** The user approved [Phase 1.5](systems/city-building.md) now, with the annual trade-off, loan squeeze and prologue gaps still open. They found the game “pretty fun to try” and were “definitely intrested in trying different strategies”. That signals replay interest; it does not establish that they finished all 21 turns or that Phase 1 passed. Roads, placing special buildings such as the power station, and the UI were confusing. These are priorities for the R15 road-to-power pilot.

## R14 baseline · original recommendation

**Stay in Phase 1.** The 2D game reaches the visit and responds to choices. Annual budget and review pressure do not coincide, the prologue has a gap, and human replay interest is unknown. R14 measures these problems without changing gameplay, targets or saves. The [3D atlas](../../apps/snapshot-3d/README.md#atlas-inputs) remains a separate viewer: explicit preparation produced a 931 × 686 grid, 12 ignored input copies and 220 local citations. Reusing the output folder as both inputs refreshed only the citation index.

## Six checks

Seed 1, 21 turns, CLI `41a4fb3`. **H** = `historical_prologue`, **A** = `aggressive`, **C** = `cautious`. See [the slice spec](systems/phase1-slice.md) §§1, 5.9 and 9 for definitions. Numbers below describe simulated runs.

| Criterion | Finding |
|---|---|
| 1. Play through and grow | All reached January 1984. H/A/C ended at 70,142 / 61,756 / 40,452 residents. H and A passed 4/4 growth checks; C passed 2/4. |
| 2. Annual trade-off and later loan squeeze | **Unmet.** Each scored **0/4** in 1980–83. Only H was tight (October 1980: ¥91,101 available, review 1.00). Only A had a close review (1983 sweep veto despite 0.979, with over ¥4m available even at the low). |
| 3. Plausibility | Across the opening, 1980-Q2 and end-1983 checks: H **20/20**, A 19/20, C 16/20. These are draft bounds and multiples, **not verified history**. Readiness versus the first wave is a separate cross-run check; a stall after credit tightening is not testable here. |
| 4. Prologue choices | **Unmet across policies.** H/A 6/6, C 5/6. The opening street alternatives completed at ¥60k versus ¥150k. The survey is only an acknowledgement. In all three, the April 1979 contract first became actionable in July. H/A had the loan decision in April; C had no new measured choice then. |
| 5. Speed and invariants | **Pass.** Seed-1 reports took 1.2–1.9 s each including the loan replay and opening probe. `m6a.test.ts` checks the five-second limit and monthly population, ledger and stock invariants across policies and seeds. |
| 6. Want to play again | **Unassessed.** Automated completion cannot answer this. Ask human players whether they want another run and what they would change. |

### What the budget test catches

After the teaching review, each year needs both failure or a score below 0.75 **and** a deficit card, austerity, new arrears or monthly project money below ¥300k. None of the three had the first three ledger signals in those four years. A two-quarter C report already shows the April gap, but later turns and annual coverage are incomplete.

Against the same policy declining the briefing loan, H had less project money in **10/32** post-grace repayment months (worst: −¥326,510 in January 1982); A in **0/32**; C declined, so the test was unexercised. Construction credit remains available and later growth and commitments can diverge. A lower recurring balance alone does not imply less money for new work.

## Browser smoke tests

Two automated Chromium campaigns on gameplay `6d5c225` (seed 1, Low guidance, 1440 × 900) each finished 21 turns. Mid-campaign save, reload and load restored the quarter, five indicators and order list. Expansion ended with 43,916 residents and ¥5,988,015 debt; delayed building with 31,526 and no debt. These were not the CLI policies or a controlled comparison: some drags were refused and **neither recorded queue contained the intended west road**. In April 1983 the cited cautious campaign had five stalls and 1,662 of 1,750 crews idle. Four stalls and 1,710 idle came from earlier runs. The counts alone do not identify each stall's cause.

The replay before and after the bilingual feedback change (`bbfd758` → `ae877ae`) confirmed the distinction between queuing and construction. In a fresh opening, verify both endpoints by hover after panning. Try `(354,378) → (354,365)` alone, then queue `(374,379) → (349,379)` and retry the spur **in the same turn**. Check both queue entries. The isolated spur fails; the connected pair queues. In a separate recovery replay the blocked formation order resumed automatically once the built road reached the zone. The inspector showed **Formed, 48/48** for cell `(352,378)` — progress for one cell, not a count of sites.

A third, cautious campaign on `ae877ae` verified both road entries in the January 1981 queue and restored them after saving and reloading. Cell `(352,378)` formed; power then limited the zone's firms. The 1980 review failed. At the January 1984 visit the town had 31,991 residents, ¥2,489,407 in reserve, no debt, a +¥183,876 grant-free balance and two other orders stalled for lack of road access. The build schedule changed, so this run cannot isolate the roads' effect.

## Before tuning

Seed-1 diagnostic probes on `6d5c225` suggest four questions:

- **Whose jobs?** `foreign_firm_jobs` excludes only inland SOEs. H's 1983 review credited 20,717 posts versus 16,297 under the foreign/Hong Kong ownership filter. Both exceed the target. Correct attribution before judging difficulty.
- **Which offer resolved?** A attempted a shortcut once, but answering the underlying offer in the same call took precedence: zero successful shortcuts. Withholding that answer yielded one success. Count outcomes, not just policy answers.
- **Whose crew pace?** All three plans request 40 service crews per order. Omitting the override changed A from reaching the visit to failing in July 1983. Compare player defaults before generalising from scripted pacing.
- **Where is the squeeze?** Separate commitments and the reserve floor from recurring obligations, briefing repayments, construction-line service and the grant cliff. H's 1982 recurring balance was −¥291,781 with ¥711,600 briefing and ¥241,365 line service, yet project money stayed above ¥764k. The visit's forward test without the grant is a different measure (H −¥1,017,713, A −¥469,519, C +¥184,788).

## Reproduce

From the repo root after `npm ci` (Node 22.12+), run the following in PowerShell. Inspect `build/slice/<policy>-seed1/{run.json,report.html}`; use `--quarters 2 --out build/slice/partial` on the cautious run to inspect incomplete coverage. For the UI, run `npm run slice:ui` and open `/?lang=en&seed=1`.

```powershell
npm run check
node node_modules/vite/bin/vite.js build apps/slice-ui
npm run slice -- golden
foreach ($p in 'historical_prologue','aggressive','cautious') {
  npm run slice -- run --seed 1 --quarters 21 --policy $p
}
```

Atlas only, with a separate prepared research checkout and a clean local output directory:

```powershell
npm run prepareData -w @sz/snapshot-3d -- "<research-root>"
npm run test:atlas
$env:VITE_PHOTO_REVIEW = '0'
npm run build:atlas
```
