# R13 B1, B3 and B4-UI: the bottleneck strip and the planning diagnostics

This note records the UI half of the R13 revision (plan: `r13-ux-guidance-playability-revision-plan-phases-a-c.md`):
Step B1's persistent City Bottleneck Warning Strip, Step B3's tool/preview/diagnostic upgrades, and Step B4's UI half
(the construction credit line, Commercial signalling and the verdict margins). The sim itself does not change, so the
golden runs do not move. The only `sim-core` edit is exporting `totalShedBeds` from `index.ts` for the Politics
drawer's scrutiny sources; that helper is unchanged and already used by the run summary and the verdict.

## B1: the persistent bottleneck strip

- `renderStack` stacks the pre-SEZ readiness strip (`renderReadinessStrip`, now showing the weakest part) above a
  `renderBottlenecks` strip. After `sez.opened` the readiness strip retires; the bottleneck strip stays for every
  quarter of the run.
- `views.bottlenecks` reads existing views only and ranks at most four warnings: the power pool's spare margin, stalled
  works and projects (with their `WAITING` causes), housing (turned away / vacancies), fiscal and political risk
  (commitments, the grant-free balance, the illegal-floor target, scrutiny) and the annual review in the quarter
  before December. Idle crews follow. Each pill opens its drawer; the power pill also selects the utility overlay.
- `views.readinessNote` explains an early readiness dip when new firms drew on the water/power part; the readiness
  drawer and the briefing show it, so `13.1% → 9.0%` reads as a consequence, not a bug.

## B3: flyouts, previews and diagnostics

- Every build flyout carries a **Before you build** table: a zone's cost per cell, floor cap and formation months; each
  road tier's cost per cell, freight capacity and months; a substation's, station's or facility's cost (yuan and forex),
  capacity and months. A locked choice now shows the milestone/event that opens it inline (`.opens`), not just a generic
  "Unlocks later"; the rail shows the same opener under a locked tool.
- The Zone preview reports cells, formable cells, cells excluded by terrain or roads, and road access `X / Y` before
  mouse-up, with an explicit warning at `0`. Hovering an unzoned cell also reports the frontage it would get, and the
  Zone tool names the active use. Zone and road flyouts repeat the temporary-alignment disclaimer.
- Structure tools (`power`, `station`, `facility`) get a hover ghost on the map plus a preview card with capacity,
  attached road and build months. `SliceMap.setGhost` draws it; Escape and a tool switch clear it.
- The Economy drawer shows GDP by sector with the previous quarter's delta, a "What moved GDP" line (power factor,
  vacancies, import approval), per-area demand against local plant and substation delivery, power stations under
  construction, and the commercial demand / tertiary GDP / trading-company / forex cue.
- The Budget drawer shows the grant-free fiscal test, the grant schedule and the next 12 months' debt service during
  play. The Politics drawer shows the monthly scrutiny sources and fade, the risk line and pass mark, the Enforcement /
  Import approval / Temporary permits trade-offs, and migrants' mood.
- The Areas legend is now a per-district status list (residents, jobs, service gap, held-back badge) and still focuses
  the camera in one click. The `network`, `utilities` and `held` overlays use stronger, distinct palettes.

## B4-UI: credit, Commercial and verdict margins

- `views.creditView` exposes the construction line's room and terms; the Budget drawer adds preset `draw_credit`
  buttons (room, half, quarter), the queued amount, and the drawer/queue feedback. The action itself is the existing
  `draw_credit`; no sim rule changes.
- Commercial's locked button names its opener; the Zone flyout and the Economy drawer both explain the trading-company,
  tertiary-GDP and forex upside.
- The Politics review keeps every active target and the paid-share `Projects completed` definition (trailing 12
  months). The verdict adds the Scrutiny and Illegal Floor Share thresholds and pass margins beside the narrative.

## Checks

`npm run check` passes (typecheck, 1402 tests, evidence validation with its existing warnings). New tests are in
`apps/slice-ui/test/r13_b1_b3_b4.test.ts`; the older locked-choice tests were updated to the new inline opener. No file
under `data/golden/` changes.
