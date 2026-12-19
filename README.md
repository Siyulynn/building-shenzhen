# Building Shenzhen · 建造深圳

A historical city-builder set in Shenzhen, 1979–2009. The playable work is a deterministic,
headless simulation with a map-first interface; the 3D atlas is a separate study of the same
terrain and evidence.

**Status:** [Phase 1.5 · city building](docs/design/systems/city-building.md).
R20 revisits the [R14 opening and annual review gaps](docs/design/r14-exit-assessment.md).
Run `node --import tsx apps/cli/src/balance.ts` for the four seed-1 strategies;
see the [tuning log](docs/design/m6-tuning-log.md) for the results and remaining gaps.
See [`PLAN.md`](PLAN.md) and [`AGENTS.md`](AGENTS.md).

## Try the live campaign

After `npm ci`, run `npm run slice:ui` and open http://localhost:5174. Start a campaign with
**Full guidance**. Follow Old Liang through **Pending decisions → Zones → Use this block**,
then **End quarter**. In the next briefing, open **Building** to check unfinished orders.
Press **End quarter** in April. The simulation pauses after April so you can site
the processing contract or decline it before May runs. Each October, choose a budget
before the annual review: trim spending to free up cash at the cost of standing,
or protect services to ease scrutiny while holding cash back from construction.
If the review fails, the next briefing lists the missed targets, actual figures
and gaps, and identifies any veto. Existing v9 saves load without replaying old
offers. An offer already waiting in a July save stays available there.

In the seed-1 sweep, historical, balanced and cautious face a close review
alongside budget pressure in four of four scored years; aggressive does in
three. The first three choose actual spending cuts. Aggressive protects
services and has ample project cash by the fourth year. The historical run
passes 20/20 draft calibration bands.

With **Inspect**, select a cell (try
深圳墟 Shenzhen market town, `387,377`). Press **V** or choose **3D city**. Right-drag to pan,
scroll to zoom and use **Locate** to return to the selection. Each view remembers its camera.

Press **V** while dragging a road to review the draft in the other view. **Finish** applies it
to the shared queue; **Cancel** or **Esc** drops it. End the quarter to advance construction.
Reloading restores queued actions, not a held draft or camera. Select a cell again to enter 3D.

**Quick** queues on release. Try **Roads → Find road access** to locate a starting cell
beside a built road. This only highlights a suggestion. Choose **Draw by points** to edit.
Click to fix bends, then double-click the endpoint in the same spot or press **Enter** to queue
only the fixed route. **Backspace** undoes one edit; **V** keeps your points in either view.
Once **Power station** unlocks, choose **Find road access → Pin & review** and click the
outlined cell. **R** changes only the chosen adjacent road. Check access and cost, then
choose **Queue**. If you pick a site beside a planned road instead, waiting for the road
adds to the construction time shown.

The local view uses the campaign's 100 m cells. Roofs illustrate zone and area totals, not
individual building records. The historical plan stays in 2D, which also works without WebGL.
The [Road to power exercise](docs/design/r15-headless-pilot.md#playtest-the-exercise) has
separate vector tools and its own save.

## The 3D atlas

The January 1984 atlas renders the core basin from the September 1980 base map, the 1984
design map and registered claims:

- **Hosted page:** https://siyulynn.github.io/building-shenzhen/ (relief, streets, works and
  named anchors; the reference photographs stay local, so the public build sets
  `VITE_PHOTO_REVIEW=0` and hides the photo-viewpoint selector)
- **Source:** [`apps/snapshot-3d/`](apps/snapshot-3d)
- **Design maps:** [`docs/spikes/scene-review/zoning/`](docs/spikes/scene-review/zoning)
- **Plan and findings:** [`docs/spikes/january-1984-street-and-fabric-plan.md`](docs/spikes/january-1984-street-and-fabric-plan.md)

## Quick start

```powershell
npm ci
npm run check          # typecheck, tests and evidence validation
npm run slice          # run the headless slice
npm run slice:ui       # playable map UI on :5174
```

**Optional atlas setup:** Git and `npm ci` do not supply the GIS products. Without them,
use the [hosted atlas](https://siyulynn.github.io/building-shenzhen/) for viewing; `npm run check`
works independently. With a prepared research checkout, run these in a fresh clone from the
repo root (replace the example path; see [input list and overrides](apps/snapshot-3d/README.md#atlas-inputs)):

```powershell
npm run prepareData -w @sz/snapshot-3d -- "C:/Building Shenzhen"
npm run test:atlas
$env:VITE_PHOTO_REVIEW = '0'
npm run build:atlas
```

`npm run design:maps` also needs the prepared municipal GIS and the pipeline Python environment.

## Evidence

Every historical statement in content cites a claim in `data/evidence/claims/`. The rules
are in [`docs/research/evidence-protocol.md`](docs/research/evidence-protocol.md): AI output
is a lead, never a fact, and only a person marks a claim `verified`. Run
`npm run evidence:validate` after touching evidence, and `npm run evidence:status` for the
open leads and conflicts.

## Layout

| Path | Contents |
|---|---|
| `packages/sim-core/` | headless deterministic simulation |
| `packages/evidence/` | claim schema, cross-reference and compile |
| `apps/cli/` | headless runner and golden runs |
| `apps/slice-ui/` | playable map interface |
| `apps/snapshot-3d/` | 3D atlas study |
| `apps/map-spike/` | map import and registration spike |
| `pipeline/` | GIS, calibration, evidence and design-map generators |
| `content/` | slice content (bilingual) |
| `data/` | evidence, calibration, starts and golden runs |
| `docs/` | design specs, research notes and plans |

Photographs and scans used as research references are not shipped from this repository.
