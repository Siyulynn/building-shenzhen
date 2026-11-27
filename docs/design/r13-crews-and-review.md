# R13 B2 and B4: per-cell crews and the annual review's projects

The R13 plan's Phase B2 replaces the flat works crew cap with a per-cell model, and its Phase B4 makes the annual
review's `projects_completed` fair to builders whose large orders are still in progress. The system rules live in
`docs/design/systems/phase1-slice.md` §5.6 and §5.8; this note records the decisions and the calibration.

## B2: per-cell crews

**Parameters** (`params/slice.yaml` `works`):

```yaml
crew_per_cell: 20      # a service order's monthly crews per cell with road reach (formed or not)
crew_per_front: 40     # a road's active front, or a structure's site
```

- **Service:** the monthly cap is `reached cells × 20`, before the remaining work, materials, money and `crewPool`.
  A reached cell that is already formed still counts: it is the front the crews stand on while the row behind it
  opens. Counting only unfinished cells would shrink the cap toward the end and leave the last cells with a long tail.
- **Road and structure:** one active front at 40, unchanged from the old cap; a power station keeps its
  `ceil(720 ÷ 24) = 30` engineering pace.
- **Override:** `WorksOrder.crew` is still a flat monthly cap. `set_works_crews` accepts up to ten times the order's
  per-cell or per-front default; sending the default clears the field, so a service order follows its cells again.
  An older save's explicit `crew` stays a valid flat cap, so `SAVE_VERSION` does not move (still 9).
- **Commit:** `commit_works` gained an optional `crew` (the scripted plans' `service_crews`). The player's UI never
  sets it; the plans set 40 to keep their pre-R13 pacing. This is a plan choice, not a sim cap.
- **UI:** the Building drawer shows `Crews: N / pool · 20 per cell × R` (or `per front`), one queued allocation per
  order (a second click replaces the first), and the preview shows `Crews a month: N / pool` and `Months`.
  The stale `Default crews per order: 40` caption is gone.

**Why the plans keep 40.** The historical plan's target-mode orders are about two cells, so its cap was already 40;
setting `service_crews: 40` makes that explicit. The cautious and aggressive plans commit larger orders, where the
per-cell default would have been several times faster and moved their runs (the aggressive run's scrutiny crossed the
failure state). Their 40 keeps the R12.1/R12.2 calibration a controlled comparison; a player is never capped by it.

**Calibration.** `historical_prologue`, seed 1: **20 of 20 bands pass**, end-1983 residents 66,902, GDP ¥50,749,120,
scrutiny 30.3033, illegal share 0.2254 — the same values as before B2. The five seed-1 goldens move only in
`params_sha256` and `targets_sha256`, plus the aggressive review's `projects_completed` (3 → 3.625, B4). No year
value, population, fiscal or map-coverage figure moved.

## B4: `projects_completed`

A finished city project or works order in the trailing 12 months counts **one**. A live one counts **the share of its
budget paid in the window**, capped at one. Payment is work delivered and the ledger dates it; maintenance is an
`obligation`, so it is not counted twice. A co-financed order (no city budget) counts `unitsDone ÷ unitsTotal` while
live.

So a 20-cell servicing order that has formed half its cells counts about 0.5, and a 24-month station in its second
year counts its year of work. The old rule gave both zero. Review targets and weights are unchanged (`review.5`'s
projects target stays 2); the historical reviews still pass. The Politics drawer and the review card show the value to
one decimal, with a one-line definition.

## Gates

`npm run check` (typecheck, Vitest, evidence validation) and `npx tsx apps/cli/src/main.ts run --policy
historical_prologue` (20/20 bands). New tests: `packages/sim-core/test/r13-crews.test.ts`,
`packages/sim-core/test/r13-review.test.ts`, and the Building-crew case in `apps/slice-ui/test/r11_2.test.ts`.
