# Phase 1.5: city building

This spec owns spatial authority, selection and the build interaction from R15. It extends the
[Phase 1 slice](phase1-slice.md), [construction §13](buildings-and-construction.md#13-phase-1-subset) and [zoning and redevelopment](zoning-and-redevelopment.md) (the block panel, density, parks and changes of use).
Those rules remain the regression baseline for cell actions. The milestones below are gates, not shipped features.

The [campaign 3D spec and implementation plan](campaign-3d.md) extends the live view below. This spec still owns picking, selection and construction in both views.

## R15 first increment: coordinates and selection only

`@sz/spatial` is pure and headless. It owns the following conversions and cell pick:

- EPSG:32650, projected NW **corner** `[164400, 2533900]`, 931 columns × 686 rows.
  Continuous plan `[u,v]` counts cells east and south from that corner; projected metres are
  `[164400 + 100u, 2533900 − 100v]`. Integer cell `[x,y]` has plan centre `[x + 0.5, y + 0.5]`.
- World `[x,z]` is east/south metres from the **first centre**: `100 × (plan − 0.5)` per axis;
  inverse `world / 100 + 0.5`. Preserve fractional points through conversions; never centre a plan point twice.
- Pick only finite `0 ≤ u < 931`, `0 ≤ v < 686`; otherwise return `null`, never clamp.
  Floor both axes and return `{x, y, index: y * 931 + x}`. Playability is a separate check.
- Use this in both real paths: Canvas pointer → plan → pick and snapshot Three.js ground query → world →
  plan → pick, with the same conversions for positioning. Adapters own viewport, pan, zoom, pixel ratio,
  camera, ray hits, elevation and drawing. No renderer imports in spatial or sim-core.

**Accept:** round-trip fractional points; NW world `[-50,-50]` picks 0, `[0,0]` is its centre,
`[50,50]` picks 932. Test last centre, all outside edges, exact east/south limits, NaN and infinities.
Pick the same target through both adapters after camera changes. No new actions, balance, save or replay changes.

## R15 placement feedback: existing cell tools

Both adapters consume a pure UI plan. Keep cell actions and v9 saves unchanged. For each accepted
road segment show its actual oriented start and supporting cell; for structures show the selected
attach cell (the footprint is a placeholder if no road touches it). Distinguish **built now**,
**unfinished order** (including paused), **this turn's queue**, and **missing**. Show effective access
separately where a different built neighbour or existing zone frontage lets construction proceed.
Frontage is not a utility connection. A later road beside a waiting site can attach it automatically.
Keep queue legality separate from readiness. Reuse the turn validator, its order paths and estimates;
quote work months at full resources after access, not a completion date. Distinguish generation into
the city pool from substation distribution. Before removing a queued road via either control, warn
of newly invalid actions or lost connections; keep dependent orders for the player to resolve.
These cell rules do not confer attachment in the vector pilot.

## R15 next: one road and one power station

Bound the pilot to a land connection from an existing road to a `power_station` and a serviced load.
Exercise it in a controlled scenario until R16; keep unsavable orders out of normal saves.

### Which representation decides?

- **100 m strategic raster:** area, terrain eligibility, land cover, zoning, servicing, growth, stock,
  demand and economic accounting stay here. Legacy road cells connect across sides only. Expose explicit
  gateway nodes at selected built cell centres; only a gateway joins the two networks.
- **25 m local allocations:** store only touched hectares, each with 4 × 4 slots in row-major order
  (`floor(4u)`, `floor(4v)` globally). Side neighbours share frontage; corners do not. Index positive-area
  intersections by owner ID. A shared slot is a candidate conflict, not proof of overlap. Count occupied
  slots once for allocation, never mint extra serviced land, floor, people or capacity.
- **Vector authority:** store road centreline vertices and closed structure outlines in integer world metres.
  Quantise only at proposal creation (nearest metre, ties toward positive infinity). Road class sets physical
  width; reserve the line buffered by half that width with round joins and ends. Screen stroke and hit slop
  never set land take. Use the rotated footprint polygon, not its bounding box, for collision and eligibility.
  These are design dimensions; coarse terrain, proxy locations and decorative roofs gain no survey precision.

### Network, placement and bills

- Nodes, edges, structures and orders have stable, never-reused IDs. Edges connect only by shared node ID.
  Snap within the tool's stated metre tolerance by distance then ID. A crossing alone never connects:
  require an explicit junction at grade or reject it; no grade separation, bridges or demolition in the pilot.
- Split at an accepted interior junction in line order. Retire the parent, record parent ID and original
  span on each child; remap attachments and apportion existing work and cost by length, remainder by ID.
  Splitting cannot create a bill or interrupt an already built through route.
- Rotate the station and its entrance together in clockwise quarter turns about the template anchor.
  The entrance must touch the selected road boundary; store edge ID and along-edge position. Show the
  connector. Neither proximity nor sharing a hectare attaches a station.
- Check every touched hectare and exact shape against exclusions, built assets and earlier reservations
  in action order, ties by ID. Reject zero length, self-intersection and interior overlap except at authorised
  joins. Boundary contact is allowed. Preview and commit run the same headless validator; recheck stale
  previews atomically. Refusal changes no IDs, reservations, cash, forex, work or RNG.
- Price new centreline length once per order (sum segment lengths, round up to metres, prorate the
  100 m rate, round up once per integer total). Use the station template once. No charges per touched slot,
  display segment or split. Use [construction §13.2](buildings-and-construction.md#132-municipal-works-orders-r2)'s queue and ledger; cancellation releases unbuilt reservations and
  unpaid commitments, preserving sunk costs. No duplicate raster order, maintenance or capacity credit.
- Queued edges reserve space and can be named dependencies, never paths. Build from connected ends.
  A station waits for its built route; disconnection stalls work or disables output without losing progress.
  Restore the route to resume. Only completed, connected capacity enters component allocation once;
  show actual supplied demand separately from nameplate capacity.

### Controlled session and UI contract

Design fixture only, not a historical claim. Use the default `Slice` and a separate funded opening
general balance of ¥3,000,000. Within inclusive cells x=387…394, y=369…377 allow only formable dry
land, excluding the load and legacy roads except the Jiefang gateway `[390,375]` (world `[39000,37500]`).
The serviced load `[389,374]` requests 1,200 kW. The example street runs 400 m north to `[39000,37100]`,
width 12 m. The station is a convex 60 × 40 m rectangle with 5 m corner chamfers, centred on its
anchor. Rotate local entrance `[0,-20]` with the outline: three clockwise turns at `[39026,37200]`
put it at `[39006,37200]`, on the east boundary. Draw its connector to the centreline.

`pilotStationAnchor(edge, near, rotation)` suggests the nearest integer anchor along the selected
straight side, clamped to its ends. It returns `null` for incompatible orientations, including
diagonals: the entrance is midway along a flat wall, so a nonparallel road side would cut through
the footprint. Use preview for round-end contact, land eligibility and other reservations.

`packages/sim-core/src/pilot/contract.ts` owns the public records. UI treats `PilotSession` as opaque:

```ts
createPilot(slice: Slice): PilotSession
inspectPilot(session: PilotSession): PilotView
previewPilot(session: PilotSession, proposal: PilotProposal): PilotPreview
commitPilot(session: PilotSession, proposal: PilotProposal, revision: number): PilotResult<PilotSession>
controlPilot(session: PilotSession, command: PilotCommand): PilotResult<PilotSession>
advancePilot(session: PilotSession, months = 1): PilotSession
```

- Use the returned session. Successful changes invalidate previous revisions; reject stale commits.
  Return a typed reason on refusal. Preview includes snapped geometry and estimates even when blocked;
  keep the rotated station and entrance visible even if no edge exists to project onto.
- Snap road vertices to nodes within 8 m. `junctions` lists zero-based proposed vertex indices for
  splits: after quantisation each must lie exactly inside an existing segment, never a projected near
  miss. Only adjacent segments, shared nodes and these explicit splits authorise local join overlap;
  each new outward ray must make at least 30° with every other outward ray at that join (check both
  halves of a split). This bounds shared pavement to within `6 / sin(15°)` metres of the join and
  rules out backtracking and coincident runs. A narrower angle returns `overlap` against an existing
  edge or `self_intersection` within a draft: widen the angle or continue straight. This exception
  applies only to the two segments at that join; all other buffers still need full clearance.
  Resolve prior conflicts across the whole proposal by
  ascending order ID, then asset ID, before draft self-overlap. Require a connection into the gateway-rooted
  graph, allowing queued dependencies. Only built edges reachable from the online gateway confer access.
- Use normal street and station works rates. One order gets at most one front's crew per month across
  all its pieces, station work also capped at `ceil(units / build_months)`. Preview months assume full
  crew and exclude waits. Advance whole months in stable order ID order, checking access at each turn;
  no banking missed work. Charge yuan as work advances, drawing station forex at commit.
- Pause/resume live orders by ID. Cancel live orders without orphaning other orders (cancel dependents
  first); retain completed pieces and spent yuan, release unfinished geometry and unpaid commitments,
  return station forex only before work starts. Gateway offline stalls access, preserving all assets.
- Sum completed nameplate separately from connected kW. Feed connected kW once at the gateway into
  `allocateUtility` with the serviced load's legacy frontage and demand. Recompute delivery on outage
  and reconnection without advancing time.

Internal `PilotGraph` holds mutable `nodes: PilotNode[]`, `edges: PilotEdge[]` and
`stations: PilotStation[]`, monotone numeric next-free IDs `nextNode`, `nextEdge`, `nextStation`,
and `gatewayOnline: boolean`. Connectivity is derived; cancellation checks rooting with queued
edges included and the gateway assumed online.

Internal `PilotSession` holds `state: GameState`, `graph: PilotGraph`, `scenario: PilotScenario`,
`content: WorksContent` (fixed slice inputs) and `revision: number`. Clone state and graph for
changes; elapsed months are the state date minus its start. Snapshot access at month start so a
newly completed connection opens dependent work next month. Inspection reflects connectivity immediately.

### Player acceptance

One controller owns tool, draft and selection; both views use one queue and inspector. In English and
Simplified Chinese (place labels bilingual), test **Road → draw → snap → inspect → commit**, then
**Special buildings → Power station → rotate → attach**. Highlight nodes, entrance and dependency;
distinguish draft, queued, built and supplying by text and line style. Before confirmation show units,
cost, forex, crew time and blockers. Every disabled or rejected action gives a reason and next valid step.
Pause the road: locate the stalled station from the queue, resume, advance and inspect delivered kW.
Headless fixtures must also prove corner isolation, crossing refusal, split conservation, rotated collisions,
duplicate/stale rejection without bills, cancellation and supply loss/recovery.

## R16 — a city that resumes in place

Persist the controlled construction exercise first. Its gateway, funded opening and monthly works
clock belong to that scenario. Campaign `sz-save` v9, migrations, action log and historical runs keep
their cell semantics. Neither loader accepts the other format. Never infer vector geometry from old
road cells, run pathless orders through campaign `step`, or add exercise money to a campaign.

### 1. Headless checkpoint and replay (integration)

Public synchronous exports from `@sz/sim-core`; the browser stores the returned JSON text verbatim.

```ts
savePilot(session: PilotSession): string
loadPilot(slice: Slice, text: string): PilotSession
exportPilotReplay(session: PilotSession): string
replayPilot(slice: Slice, text: string): PilotSession

type PilotInput =
  | { kind: 'commit'; proposal: PilotProposal }
  | { kind: 'control'; command: PilotCommand }
  | { kind: 'advance'; months: number }
```

- **Shared header:** `format` (`sz-pilot-save` or `sz-pilot-replay`), `version: 1`, `content`
  (all `Slice.content` hashes), `rulesHash` (SHA-256 of canonical pilot constants and explicit
  rules revision; bump for semantic changes), `revision` and elapsed `month`. The fixture consumes
  no random draws. Identical inputs give identical text; no timestamps or device details.
- **Journal:** both carry `inputs: PilotInput[]` from creation, detached on acceptance, in execution
  order. Record requested geometry including explicit junction indices, never renderer hits or
  preview results. Rejects, stale previews and zero-month advances leave no entry. Replay from
  `createPilot(slice)` through the same commit (current revision), control and advance operations.
  An advance by n adds n revisions and runs n month-start access snapshots. Continue the same history
  after loading; replay text carries no final state to copy.
- **Checkpoint only:** also store the authoritative graph and mutable simulation state. Preserve
  nodes, edges, stations, gateway switch, every next-free ID, order links, parent/root IDs and spans,
  geometry and attachment, built flags, progress and bills. Keep date, full queue including wait,
  pause, cancelled and completed records, balances, ledger references and obligations. Immutable
  inputs and area cells can be reconstituted from the matching slice. Never reconstruct counters
  from survivors. Retired parents need not be live; their splits remain reproducible in the journal.
- **Restore:** validate before returning a fresh session. Throw on malformed text, wrong kind,
  unsupported version, mismatched inputs, invalid references, impossible operations or inconsistent
  checkpoint/history. Comparing the checkpoint with a deterministic replay is acceptable for this
  bounded exercise. Rebuild graph connectivity, reservations, spatial views and supply; keep the
  last tick's wait result even when access just opened. No time passes or money posts on restore.
  No persisted meshes, caches, content callbacks, camera, draft or selection.
- **Exercise v1 limits:** before replay, reject text over 2 Mi UTF-16 code units, more than
  2,048 accepted inputs, 1,200 elapsed months, 512 cumulative requested street vertices or
  128 station proposals. Apply the same limits when writing. These are exercise storage limits,
  not campaign rules; a failed write must leave the previous slot readable.

### 2. Parallel consumers

- **Organic fabric:** use `derivePilotFabric(view: PilotView)` as a pure projection of committed
  simulation facts. Own a separate fabric module, fixtures and the exercise Canvas/Three drawing
  paths (`apps/slice-ui/src/pilot/{canvas,three}.ts` and supporting art). Both views read the same
  identities. Follow [construction §2](buildings-and-construction.md)'s untracked principle:
  deterministic local variation keyed by place/owner, not frame, camera, array position or a
  fresh monthly seed. Show uneven existing clusters, incremental work and additions around access;
  retain recognisable footprints and older layers across unrelated builds, stalls and reload.
  Respect exclusions, footprints and rights of way; distinguish illustrative context from selectable
  work. No second land, population, service or capacity ledger. Test stable IDs and positions before
  and after local change and reload. Document any additional fabric schema before coding it.
- **Visible save/resume:** own `apps/slice-ui/src/pilot/` controller, mount, panels, storage, labels,
  styling and UI tests. Use the four exports above as needed, with one dedicated local exercise slot
  `sz-pilot-save-v1`, separate from campaign saves. Offer explicit Save and Resume after reopening,
  show saved month, success, unavailable storage and incompatible/corrupt data in both languages.
  Replace the controller session only on success, reset stale interaction state and refresh both
  views and inspector. Failure preserves live play and existing save; saving excludes uncommitted
  drafts. Verify a stalled save across teardown/reopen through to delivered power. Coordinate pointer
  handlers separately with the double-click change; it is not a persisted input.

#### Illustrative fabric projection (exercise UI only)

`derivePilotFabric(view: PilotView): FabricPlot[]` in `apps/slice-ui/src/pilot/fabric.ts` returns
disposable drawing instructions, never selectable stock, a claim about a real site, or a constraint
on orders. Each plot has:

```ts
interface FabricPlot {
  id: string; // existing cluster + plot, or road root + absolute chainage + side
  centre: Pair; // world metres
  yaw: number; // clockwise radians in plan; local +depth faces the lane or street
  width: number; depth: number; // complete rectangular envelope including apron, eaves and additions
  height: number; // main wall height in metres
  roof: 'gable' | 'terrace' | 'monitor' | 'lean';
  palette: number; // 0–5
  stage: 'yard' | 'frame' | 'settled' | 'extended';
}
```

Offset groups of settled plots follow short implied lanes. New street plots follow built spans;
nearby committed station work reveals staggered frames, finished roofs and secondary volumes inside
their original envelopes. Use work accomplished, never elapsed time or current supply as a growth
clock. Existing plots take priority. Keep clear of excluded land, markers, all reserved corridors,
station sites and approaches. A reservation may mask local scenery; it cannot move other plots.
Plan and model use the same envelopes; inset architecture and unlabelled muted roof marks sit below
the exercise overlays. Drafts affect visibility only, never the projection.

### 3. Acceptance fixtures and integration gate

Use the R15 `pilot.test.ts` geometry and rates. At each checkpoint compare uninterrupted, loaded
and independently replayed branches immediately and after each subsequent tick: canonical state,
queue, IDs, ledger, attachments, reachable capacity and delivered kW. Save again after new inputs.

1. Pause the example road for three months with its station queued. Resume for two months: the
   finished road has spent ¥120,000, the station zero. Advance once, disconnect for two months
   and save stalled at 30 units / ¥62,500. Reconnect; after 23 working months deliver 1,200 kW.
   Toggle the gateway off and on at fixed time without duplicating maintenance or capacity.
2. Split at world y=37327 after month 1 and separately after month 26. Preserve `[0,173]` and
   `[173,400]`, station on the latter at 127 m, original work and bill totals. Split a child again;
   verify root and immediate parent, through access and fresh IDs after reload.
3. Refuse cancellation with dependents. Cancel in legal order after partial multi-leg work; retain
   the built leg and sunk cost, release unfinished space, rebuild without ID reuse. Check station
   forex refund before work versus after work. Rejected duplicate and stale commits cannot change text.
4. Reject corrupted or mismatched headers, journal and checkpoint. Run campaign migrations,
   historical goldens and `npm run check` without rebasing expected numbers. Exercise save → reopen
   → resume in both views; verify the same evolving streetscape and no campaign-slot collision.

## R17a — live campaign view (implemented first vertical slice)

Switch between strategic Canvas and a local oblique Three.js view in the running campaign.
Inspect, build with the existing cell tools and watch the city change on submit. Keep v9,
the headless rules and replay intact. The vector exercise and the inspectable reference atlas
stay separate; neither supplies campaign stock.

### One interaction, two cameras

In `apps/slice-ui/src/interaction.ts` keep the logical gesture independent of pointer capture.
Use `Gesture`, `XY`, `ToolOptions` and `Plan` from `tools.ts`:

```ts
interface Draft { gesture: Gesture; suspended: boolean }
function preview(x: Session, opts: ToolOptions, draft: Draft): Plan {
  return planGesture(x, opts, draft.gesture);
}
```

`main.ts` owns one `Draft | null`, `ui.selected`, tool/options, session, queue, inspector and
submit path. Both adapters report the same `MapHandlers` cell events. Preview is pure; draw
the logical draft ahead of hover. A normal release finishes once through the shared controller.

- Provide a visible view toggle and **V** even during pointer capture (ignore key repeats and
  text entry). Respect modal and tool gates. Localise controls, status and errors in English
  and Simplified Chinese; place names remain bilingual.
- Before `cancelDrag()` or releasing capture, freeze the last valid endpoints, mark the draft
  suspended and invalidate the old input stream. Ignore late move/up/cancel/lost-capture events
  and inactive adapters. Clear transient hover and ghost. Switching again preserves the draft;
  hover cannot rewrite it. An ordinary pointer cancellation discards the active gesture.
- Show **Finish / Cancel** in either view for a suspended draft. Cancel or Escape discards it
  without orders. Finish re-runs `planGesture` against current state/options/queue; show refusals,
  apply actions once via `applyPlan`. For removal, retain the original queued action identity
  outside the draft; reject a stale or retargeted index. Use `main.ts`'s `removeQueued` with
  fresh impact and the same confirmation as the queue panel. Require Finish or Cancel before
  starting another gesture, changing tools/options or submitting. Never submit on switch.
  While suspended, the review replaces the selection inspector and hides its highlight.
  Restore the selection on Finish or Cancel. Keep the review and order stack clear of each
  other at 1280 × 720 and larger; allow scrolling within panels.
- Preserve each camera independently. On first entry centre Three on the draft endpoint or
  actual selected cell; absent both, ask for a selection. On return offer an explicit jump
  to a changed target, including one outside the restored view. Rendering, resizing and
  switching must not silently refit either view. Route camera commands to the active adapter;
  label Canvas-only commands as such.

### Campaign adapter and projection

Lazy-load the Three module on demand into a separate campaign canvas. UI boundary
(`Scene`, `SliceMap` and `MapHandlers` from `map.ts`, `Slice` from sim-core, `FabricPlot`
type only from `pilot/fabric.ts`). `campaign-three.ts` owns `createLiveView`; `live-city.ts`
owns the projection. `main.ts` routes modes and structure ghosts through the same methods.

```ts
interface LiveView extends Pick<SliceMap, 'setScene' | 'setDrawMode' | 'setPointMode' | 'setZoneMode' |
  'setGhost' | 'isDragging' | 'cancelDrag' | 'zoomBy'> {
  jump(focus: XY): void;
  setActive(active: boolean): void;
  dispose(): void;
}
declare function createLiveView(canvas: HTMLCanvasElement, slice: Slice,
  handlers: MapHandlers, focus: XY, unavailable: () => void): LiveView;

interface LivePlot extends FabricPlot { cell: number }
interface LiveCity { cells: number[]; plots: LivePlot[] }
declare function deriveLiveCity(scene: Scene, slice: Slice, focus: XY): LiveCity;
```

Build `sceneOf(x, slice, inputs)` once per refresh for both views, including after submit
and load. Replace stale geometry even at the same tick. Key committed geometry by state
identity and window, not hover or selection. The adapter owns camera, controls,
resize and drawing. Raycast the ground, use R15 world → plan → pick and derive area as on
Canvas; reject misses and out-of-window hits. Pan or jump anywhere on the grid; rebuild a
fixed-radius, grid-clipped window around focus. Suspend hidden input and frames, dispose
listeners and GPU resources on teardown. Ignore stale async opens. On import/WebGL failure
or context loss return to working Canvas with feedback, selection, draft and orders intact.
On successful load, new game or restart reset to Canvas, clearing capture, draft, selection,
hover and old view caches. A failed load preserves play. `sz-slice-ui-save` v2 still carries
answers and queue around `sz-save` v9; no persisted camera, draft, selection or geometry.

`deriveLiveCity` is pure. Return row-major window indices and stable plots using R16's
envelope vocabulary. Draw land, zones, roads, bridges, structures and works from `Scene`
within the window, including `Scene.state` order progress, waits and pauses. Show opening
routes from `slice.startNetwork` as prototype alignments, without double-drawing roads.
Historical plan overlays stay on Canvas. Keep built lines solid, unfinished distinct, queue
dashed and preview legibly valid/refused; keep selection and tool marks above muted roofs.
The inspector reports cell facts and zone totals. Distinguish a road on the cell from
frontage for a zone; show identical bilingual area and site names once. Label massing as illustrative in both
languages: only pick ground cells, never decorative objects. No inferred vector footprints.

- Canvas `floorSpread` draws the floor recorded on each cell ([zoning](zoning-and-redevelopment.md#what-was-agreed)). For each growth zone
  use `zoneBuiltM2(scene.state, z.id)` once (built **plus building**, including firms and
  dorms; never add cohorts again). Fix candidates by
  zone ID, absolute cell and slot. Give each fixed increasing floor thresholds for appearance
  and successive stages, independent of developable count/order, camera and tick. Mask locally
  for eligibility, exclusions and committed works; never redistribute hidden plots.
- Anchor settlement clusters at `slice.startSites` settlements, using `scene.villages`
  (`villageFloors`) as an area-level thickening signal. `BlockStock.cell` is an area placeholder,
  not a building location. Key by site ID and slot; keep clear of roads and structures. Show offset
  lanes, irregular yards, staggered frames, varied roofs and additions within stable envelopes.
  Stages convey visual intensity, not recorded completion. No new ledger or sim RNG draws.
  Persistent individual buildings or saved footprints require a separate migration decision.

### Evidence to pass

Compare identical gestures from both adapters and both mid-capture switch directions:
preview, `outgoing`, queue, post-submit state and RNG must agree. Exercise stale releases,
cancel, removal warnings and stale dequeue. Test camera/pick parity and local masking under
frontage changes, including stable IDs and positions across overlapping windows. Record a
real campaign before/after growth and works sequence, save → teardown → load, reselect the
same location and compare projection and subsequent turn against uninterrupted play. Show
both languages, working WebGL, forced fallback and the separate R16 save/resume exercise.
Run `npm run check` and `npx vite build apps/slice-ui --target es2022`; retain goldens.

## R18a — review a campaign road and its power station (implemented, cell authority)

Keep R17a's **Quick** path as default: Road click or drag queues on release; Power station
uses the hover ghost and automatic attachment. Beside it, offer **Draw by points** for Road
and **Pin & review** for Power station, with a one-line instruction before the first click.
These are modes of the same gated tools, in both cameras. Scope ends at `road` and `station`
(`power` is the substation). Keep R17a's suspended quick gestures, other tools and removal
warnings. Queue means add to this turn; only the existing Submit advances the campaign.

### One transient editor

- `interaction.ts` owns pure edits; `main.ts` holds **one** active draft (quick gesture,
  ordered fixed road cells, or pinned station cell and selected attach cell). Keep edit
  history, hover, pending press and click sample out of actions and saves. A primary click
  fixes a cell on release, never on press. In review modes require a valid ground pick on
  down and up in the same cell with movement under 4 CSS pixels; dragging cannot queue.
  Keep camera controls. A miss, cancelled capture or late event cannot add or lose a point.
- Each distinct next road point extends the route, even if the partial route is disconnected.
  Join consecutive picks with `roadWaypoints` (east/west first, then north/south), dropping
  only the repeated join. Show inserted corners. Preserve explicit collinear picks; never
  remove a retrace to make it legal. One point can order one cell under §13.2. **Undo**
  (Backspace) removes one pick and its generated leg; undoing the first returns to empty.
- As in `pilot/controller.ts`, a second road click on the last point confirms only for
  consecutive primary clicks at **identical client coordinates**, same picked cell, pointer
  type and unchanged adapter/camera frame, 0–500 ms apart. The first click fixes the endpoint
  once; a nonmatching repeat on that cell adds nothing. A different cell extends. Invalidate
  the pair on pan, zoom, resize, view change, drag, interruption, edit command or completion.
  Consume once; no second native `dblclick` handler. Timing is UI input only.
- Station click pins; another moves the pin and restores `attachFor`'s default (lowest cell
  index). Show the connector and label its direction, cell and road status. **Next road** (R)
  cycles through actual side-neighbour roads clockwise N/E/S/W, skipping absent sides, from
  that default. Include queued and unfinished roads from `placement.ts`'s replay. With one
  candidate show why it is fixed; with none show the footprint placeholder and how to connect
  later. Disable cycling in both cases. Undo reverses one cycle or pin edit. This changes
  `attach`, not the building's shape or an irrevocable choice of access.
- Show focusable **Undo / Queue / Cancel** with shortcuts Backspace / Enter / Escape.
  Enter and Queue use only fixed picks, never the hover extension. Disable empty confirmation.
  Guard shortcuts against repeat, modifiers, typing/IME, modal input and native control
  activation. Give refusals and next steps in text, not colour alone. Localise all feedback
  in English and Simplified Chinese; keep place names bilingual.
- V or the toggle keeps fixed edits and undo history editable in the other view; discard
  hover, pending press and click pair before releasing capture. Same on WebGL fallback.
  Focus by last fixed point/pin per R17a. Block conflicting tools, options and Submit with
  guidance until queued or cancelled. Cancel discards only the draft. Preserve R17a's
  selection, save/load and reset rules; a save includes queued actions, never pending edits.

### One quote and queue path

1. `tools.ts` shares quick planning, class/pace handling and `placement.ts`'s cloned
   `previewOrders` validation. Price **one** `build_road` with the complete orthogonal path,
   or one `place_structure { kind: 'power_station', cell, attach }` without pace. Check all
   gates, turn and queue order. No `step` for preview. No separate validation per leg.
2. `scene.ts` supplies both `map.ts` and `campaign-three.ts` with the fixed route, distinct
   tentative extension and actual work. Today `actionCells` expands the requested line and a
   refusal may show only the endpoint. Instead show the whole request even on refusal, mark
   a known blocker, and use validated order paths for priced and queued road cells. Distinguish
   stripped existing stretches from upgrades, bridges and new work. Show each segment's oriented
   start and support. Never bill by painted length or imply one order per click.
3. `render.ts` keeps the fixed quote visible apart from any clearly labelled hover estimate:
   orders, affected work cells, bridges, units, yuan, forex, crew and full-resource months
   after access (longest order, not an ETA). Reuse R15 placement feedback: built, unfinished
   or paused, queued, missing; show effective access or waiting separately. A different built
   neighbour or frontage may allow work. Generation joins the city pool on completion;
   neither frontage nor nameplate proves delivery.
4. Revalidate against current session and queue on every confirmation. On changed quote,
   support or target, show the revision for fresh confirmation; never silently retarget a
   vanished explicit attachment. On refusal keep edits and explain correction. Only success
   calls `applyPlan` once, clears the editor and exposes the queued item for inspection.
   Preserve sim actions, ledger rules, RNG sequence, content, UI envelope v2 and `sz-save` v9.

### Acceptance and ownership

1. In the `apps/slice-ui/test/placement.test.ts` unlocked opening fixture, quick-drag
   `[374,379] → [349,379]`. In Draw by points click `[354,378]`, then `[354,370]`, undo,
   switch V and double-click `[354,365]`. Expect exactly the fixture's two road actions.
   Repeat with cameras reversed and Enter over a different hover cell. Separately pin a bend,
   retrace, inspect refusal, undo and correct it. Cancel a fresh draft without changing the queue.
2. Pin `[353,370]`; see east `[354,370]`, queued and waiting. Move, undo, switch views and
   queue once. Check the fixture's exact third action, removal warning and save/reopen.
   In a second fixture with two neighbouring roads cycle, undo, cycle again and verify the
   chosen neighbour in the action. Cover missing, paused, alternate built and stale support.
3. UI unit tests own edit history, exact click negatives (including nearby pixels in one
   cell), gates, one-cell and multi-bend paths, reversed/split runs, upgrades, bridges,
   refusals and quote parity against the existing validator. Controller tests compare queue,
   `outgoing`, submitted state, works, ledger and RNG with direct actions, restored and
   replayed branches. Keep sim-core, campaign migrations, historical goldens and pilot v1 green.
4. Browser acceptance uses real campaign unlocks (also demonstrate locked tools), both
   languages and cameras, keyboard and visible controls, mid-press V both ways, stale releases,
   fallback, quick drag, save/load and subsequent submit. Record the before/after inspection.
   Run `npm run check` and `npx vite build apps/slice-ui --target es2022` for implementation.

### Decision before widening R18

The campaign can express a 100 m cell route and neighbour choice. The exercise's R turns a
real polygon and entrance; campaign R must never imply that. Free angles, metre snapping,
width-based land take, edge splits, rotated collision, persistent entrances or guaranteed
edge dependencies need headless authority first. Decide whether legacy roads remain behind
explicit gateways or are converted (v9 cannot recover surveyed lines or entrances), how to
reconcile reservations, access, crews, pricing and supply without duplicate credit, and how
old checkpoints and action histories continue or migrate with versioned rules and hashes.
Those choices affect compatibility and calibration. Require separate approval and replay
fixtures before adopting any of them; never backfill authority from rendered geometry.

## R18b — opening campaign playability

- At 1280 × 720 in either language and camera, guidance must leave tool modes clickable.
  Choosing a different tool during the starter exercise must not hide its controls. Keep
  guidance available without marking unread tips seen.
- Roads and Power station offer a way to locate built access from the selection or starter
  area. Show where to begin beside the road, never auto-order. Use completed playable roads,
  not rail, reference lines or plans. Keep ordinary validation, queue and cost previews;
  explain that a queued connection can delay work beyond the quoted construction time.
- After End quarter, lead the briefing with finished work, running/stalled counts and a
  route to Building. Signal the scripted processing offer during its scheduled quarter;
  surface actionable offers from the briefing and reveal them in Decisions without hiding
  required answers. Keep manual folding and existing choice semantics.
- Verify in English and Chinese through the station unlock with real controls. R14's actual
  presentation lag, cautious 5/6 and annual 0/4 remain open: moving event processing ahead
  of planning or tuning finances requires a separate calibration decision. No save, vector,
  sim or historical target changes.

### R15 internal municipal queue hooks

Only the controlled session supplies `WorksContent.vector`. All its orders are normal-pace vector
roads or stations without raster `path` or `placement`. The pool needs only tick state and events.

- `area(o: WorksOrder): number | undefined` locates the crew for materials and reporting.
- `usable(o: WorksOrder): number` returns remaining reachable work at this turn, including the
  station's monthly limit. The pool applies the one-front crew cap and affordability.
- `progress(o: WorksOrder, units: number, pay: number): void` applies this turn's deltas to vector
  assets after the order totals advance, instead of completing raster assets. Cumulative yuan are
  `Math.round(o.budget * o.unitsDone / o.unitsTotal)`. The queue settles and adds maintenance once.

## R19 — living campaign city

At overview scale the eye should follow water, tree belts, lanes and the edge of the
settlement before it sees hectares. Close up, a player should recognise where people
enter a yard, where a road crew stopped and how a station meets its street. Keep the
R17a orthographic camera, ground picking and R18a ink. A place must remain recognisable
after panning away, returning, working on the next cell or loading the same save.

### What the picture can claim

`sceneOf` and the loaded slice decide what exists in this campaign. Opening routes are
prototype alignments. The GIS-derived `data/starts/slice_landcover.json` is explicitly
**placeholder / lead** (`phase1.map.landsat_1979`, `phase1.map.kh9_1980`); its classes
are inputs, not surveyed edges, depths, elevations or building records. Unknown ground
stays subdued. The atlas separates elevation, water hypotheses, cover polygons and
exclusion masks (`snapshot-3d/src/terrain.ts`, `procgen/gis.ts`). Borrow that separation,
its layered ground, frontage rhythm and depth cues. Do not load atlas epochs, footprints,
municipal water or modern DEM as campaign truth (R21 below allows them as scenery only). No new asset pipeline, licensed or
external assets without clearance. No named reconstruction or period-specific design
without claim IDs from `data/evidence/claims`.

One coordinated UI change with the view-bar owner: broaden the live caption in both
languages, including when editing: “Scenery, buildings and activity are illustrative.
Select a cell for records.” / “地貌、建筑和活动均为示意。点选网格查看记录。”
Keep the active tool instructions visible. No decorative picks, counts, power connections
or saves. Variation uses absolute world keys and stable site/zone/slot IDs, never sim RNG,
window enumeration, date-based balance or frame timing.

### Order of work

1. **Ground and water (high payoff, medium effort).** Replace full-cell colour stamps
   beneath plots with irregular yard and path masks; keep authoritative zone boundaries
   and planning marks crisp. Join adjacent wet cells with a shared-edge bank contour,
   differentiate pond embankments, open water and tidal margins, break up paddies with
   narrow bunds and flooded strips. Wet classes guide the illustration; river bends only
   where supported by contiguous water, no invented river through dry cells. Infer hill
   volume with directional hillshade from neighbouring slope classes, using a halo across
   the window edge. Start with painted relief so the visible ground matches y=0 picks;
   actual displaced terrain requires a separate pick/ink/drape design. Bake once per board
   into the existing ≤2000² texture, no extra full-screen pass.
2. **Light and vegetation (high payoff, medium effort).** A cooler sky fill, warm raking
   sun, subtle distance haze scaled to the camera span and contact shade beneath eaves
   should separate roofs, banks and tree crowns. Keep ink fog-free. Reuse a cached soft
   shadow map; no sky dome or postprocessing. Replace paired 16-sided drums with asymmetric
   low-poly crown clusters, dark undersides and occasional exposed trunks. Group them by
   slope, field boundary and wet margin; crop rows belong in the ground texture. All
   illustrative; target fewer triangles than today's trees and ≤3 vegetation batches.
3. **Settlement grain (high payoff, higher effort).** R16 already supplies courtyards,
   gables, monitor roofs, additions, frames and weathered finishes. The campaign places
   four rows on independently turned hectares. Give each settlement a shared lane bearing,
   bends and connected gaps, taper out into gardens and sheds; vary plot widths and
   setbacks within non-overlapping envelopes. Contrast low attached homes and shaded
   shopfronts with long workshops and taller residential blocks. Use R17a eligibility,
   totals and fixed thresholds, never a per-building inference. Preserve slot identity
   across LOD; instance near details, collapse distant plots to wall and roof silhouettes.
   Keep the standalone R16 exercise and its kits compatible.
4. **Street and works edges (high payoff, medium effort).** Follow actual half-links,
   bridge flags, structure attachment where available and work progress. Soften the
   uninterrupted stripe with dirt shoulders, verge drainage, worn tracks, shade gaps
   and aligned poles outside junctions; keep rail, deck and gate clear. Show stockpiles
   and a graded face at the active road front, retain the station scaffold and hoist.
   Props are illustrative, poles do not assert supply. Bake wear into surfaces and batch
   props by shape, never per link; queue, waits and refusals must still read first.
5. **Activity (medium payoff, variable effort; last).** Sparse carts or bicycles on
   completed links only, workers at advancing orders only, warm windows only in areas
   with delivered power. No station smoke unless operation is supported by station-level
   data; no boat routes inferred from pond cover. These are illustrative cues, not trips,
   crews or household service records. First use deterministic poses tied to state.
   Optional motion on fast devices only: ≤12 updates/s, ≤2 unshadowed batches, no board
   rebuild, stop on hidden/inactive, reduced motion or slow frames. Static fallback must
   still convey activity. Never run a permanent idle loop on software WebGL.

### Matched views and performance gate

Baseline `44aa0f9`, Chromium headless, 1280×720 CSS and buffer, DPR 1, full campaign
canvas without panels, `land_use`, no selection or tool. The default WebGL renderer
reported ANGLE SwiftShader too; these are forced SwiftShader measurements, not hardware
GPU results. Use `createLiveView` at the given focus and `zoomBy(scale / 1.24)` before
first paint. Use `newSession(loadSlice())` for opening shots, then the direct action
sequence and first answers in `apps/slice-ui/test/r18-campaign.test.ts`. Road: first
quarter after enqueue (120/312 units on the first order); station: first quarter with
the completed station. Dates below are sim month indices.

| View | Focus, px/m, month | First paint calls / triangles / ms | Warm calls / triangles / median ms |
|---|---|---:|---:|
| Overview | 386,378 · 0.83 · 23748 | 13 / 1,550,178 / 3438 | 7 / 775,090 / 675 |
| Village edge | 375,383 · 3.5 · 23748 | 13 / 815,074 / 2683 | 7 / 407,538 / 459 |
| Road and works | 364,379 · 2.25 · 23772 | 11 / 374,040 / 2592 | 5 / 121,132 / 141 |
| Station | 353,370 · 4.8 · 23805 | 15 / 222,450 / 2217 | 8 / 111,226 / 120 |

Reset `renderer.info` manually before render with auto-reset off to include the shadow
pass. Time paint entry through a synchronous one-pixel centre readback, including board
creation and shader setup on first paint. Warm = seven `setScene` repaints of the same
state with cached shadows. These are blocking draw costs, not display FPS. Compare on
the same host and report variance near a limit; keep profiling outside shipped code.

**Do the LOD work first.** Seven calls still submit 775k triangles. A close-up pays for
offscreen detail in window-wide batches. Retain the 25×25 logical window but trim
render batches to the projected view plus pan, caster and tall-roof margins; refresh
on scale-band or margin crossings. Use coarse instances for distant silhouettes, omit
subpixel trim and shadow casters, reduce shadow resolution on slow devices, and never
regenerate ground on hover. Preserve authoritative roads, structures and all ink before
decorations. Target across the four fixtures: ≤32 warm calls / 250k triangles, ≤64
first-paint calls / 500k triangles including shadows, ≤3500 ms first paint. SwiftShader
warm median ≤350 ms overview, ≤300 ms village, ≤180 ms road and station each. If slow,
cut decorative detail before adding motion. Idle redraws: zero on the static path.

Review paired PNGs at 1:1, plus an upland/water window and a crowded grown zone.
Check no seams, floating trees, covered feedback, detached station gate or changing
plot identities. Recheck pan/zoom picking, tool review, both captions, WebGL fallback,
v9 save/reload, R16 exercise, `npm run check`, production slice build and unchanged
historical goldens before accepting implementation.

### Implemented pass and measurements

The campaign now keeps the board texture and planning ink independent of camera-clipped
geometry. At 2.75 CSS px/m and above the closest 96 visible plots can use R16 trim;
other plots use batched walls, pitched roof faces and window bays. The ground is a CPU
canvas bake. Relief is painted on slope classes; flooded fields require a wet neighbour,
and ground outside coverage has a flat neutral finish. Opening settlements skip ponds.
The station faces its stored attachment; an approach is shown only to an existing road.
Carts, working-front figures and occasional warm windows use static poses. No ambient
frame loop, simulated trips, station dispatch inference or added save fields.

Matched SwiftShader run after merging `69ed499`, same method as above. First paint
includes the ground bake. The overview had taken 4360 ms mid-pass before requesting
CPU-backed Canvas 2D; all four now fit the 3500 ms target.

| View | First paint calls / triangles / ms | Warm calls / triangles / median ms | Warm limit ms |
|---|---:|---:|---:|
| Overview | 9 / 125,430 / 1860 | 5 / 62,716 / 101 | 350 |
| Village edge | 15 / 153,882 / 1174 | 8 / 76,942 / 147 | 300 |
| Road and works | 10 / 15,564 / 1033 | 6 / 7,848 / 76 | 180 |
| Station | 15 / 19,602 / 983 | 8 / 9,802 / 72 | 180 |

## R21 — the opening view

The same scenery permission applies to the 2D planning sheet. Generalized Copernicus relief, USGS Landsat 3 MSS water with modern fallback, river traces and the atlas's reconstructed market fabric are illustrative only. Preserve source credits. Campaign cells and orders alone control water crossings, eligibility, cost and inspection. In Land and while drawing, show the simulated water boundary. Suppress roofs where the player develops land. The guided opening points to the fields in area 2 at (387,380) and (387,381), outside the traced market.

The traced market and the four settlements beside it are drawn in both views from one list (`old-town.ts`), on the same terms. `export-xu.mjs` copies them from the atlas: the market into `xu.json`, its neighbours into `xu-around.json`. The neighbours' outlines are September 1980 image picks with no claims, and their lanes and houses are generated, so all of it stays at `lead`.

- **How the neighbours are laid out** (`old-town-layout.mjs`, fixed seeds; run it alone to rewrite `xu-around.json`). Lanes come first: a few drawn by hand from the market outward, then short spurs. Houses line them up to four deep, in runs broken by paths and plots, and thin out in patches and before the outline. A few yards hold long sheds. The atlas keeps its own filler, which set them in straight ranks and looked stamped from above.
- **Old Hubei** follows the one layout on record: a block of about 180 by 120 m with three long lanes and eight cross lanes ([open questions §3](../../research/shenzhenxu-fabric-open-questions.md)). Where it stands inside the outline, and the looser houses around it, are guesses.
- The trodden ground follows the houses still standing (`yardOf`), not the image outline.

- **C3F.** Ordinary village traces, named houses, generic infill, yards and lanes survive zoning, rezoning and untouched service plans. The first unit of physical work on that cell clears its village fabric. Pause, detachment and cancellation cannot undo sunk work. Serviced land, completed parks, protected non-growth uses, replacement floor, physical roads and stand-alone structures keep their exclusions. For an unbuilt village road segment, work starts when the order has spent more units than its preceding segments require. An unstarted stand-alone site likewise stays in planning ink. Keep the planning sheet’s order overlays. Bridges, upgrades and hosted tenants keep their own placement rules. Hosted signs do not clear their neighbours. Opening route clearances and the separate market zoning rule remain intact. Generic village houses stay off the traced ground. See the [clearance audit](../../../scripts/campaign-3d/village-clearance.md).
- Inside the market, 解放路 and 人民北路 stand in for the opening roads on their line, and those strips are hidden. Each street runs on through the houses and widens to meet the road outside, so no road is cut off at the market's outline. Any other opening road that clips the outline is drawn whole.
- The few traced houses standing on those joins are left out (`old-town.ts`). The atlas data doesn't change. If the player paves or develops a street's squares, their road is drawn instead. The roads still count in the rules throughout.
- **Traced market today.** Surviving shops keep their original roofs and storeys regardless of date or village floor ratio. Existing clearance and landmark exclusions still apply.
- **Proposed opt-in [Dongmen redevelopment](dongmen-redevelopment.md).** Autonomous commercial growth would require a completed private `shop_market` addition tied to a vetted main or side street parcel. Keep the roof until completion and resolve the result once for 2D and 3D. Fit-outs add zero floor area. Exclude reserved landmark ground and hosted frontage. No new zoning, village conversion, calendar trigger or area-wide height increase.
- **Villages rebuild themselves.** As an area's village floor grows, its houses are replaced one by one on the same plots and lanes. The stage follows the area's floor ratio (village floor ÷ plot footprint), never a year:
  - up to 1.65, the opening's tiled houses;
  - from there to 5, a growing share are rebuilt with flat roofs, in a fixed order. At 3, the most the rules allow at medium enforcement, that is about four in ten, at two or three storeys;
  - rebuilt houses keep rising with the ratio, to eight storeys at most.
  - The rules cap this era at 4 floors, so a campaign stops well short of the dense stage. Only the 2025 test shows it.
  - Two-storey rebuilding beside older low houses follows `phase1.housing.yumin.houses.1983_02` and `phase1.housing.yumin.villas.1984_02`, which describe Yumin alone. The dense stage has no claim and is illustrative.
  - Spacing was checked against the 2025 map: 19.5 houses a hectare covering 37% drawn, against 22 covering 31% there. Its village heights are mostly a 5 m filler and are not used.
  - Paid rebuilding is out until evidence supports it.
- **Slants.** `road-geometry.ts` eases a road that steps sideways by one or two cells and then runs on. Single corners, junctions, bridges and straight streets keep their centrelines. The widest pavement stays inside the road's own cells. Rules and saves don't change.
- **3D widths.** Pavement is 9 m for a track, 16 m for a street and 30 m for an avenue. An arm at a junction takes the narrower of the two classes it joins.

**Height from density (3D and the 2D footprints).** A zone's density is its floor space ÷ the net land of its formed cells (b&c §13.4). The game stores floor by zone, not by cell, so nothing finer is implied.

- **Up to 1.5** the massing is unchanged: rows of small buildings that appear as the zone's floor grows. In the 1984 save only the high-intensity commercial centre is above this (2.7), since offices fill it (b&c §13.3).
- **Above 1.5** each cell gets a share of the density, 0.6 to 1.4 times the zone's, fixed by its hash. Cells turn one by one as the zone passes 1.5, largest share first. A cell whose share is above 1.5 is redrawn with fewer, larger buildings whose floors add up to that share: **blocks** of 3 to 33 storeys (industrial at most 12), and from 4 up, **towers on podiums** of up to 95 storeys.
- A road's shared cell does the same along the road, off the pavement.
- The rules stop at 2.7 (commercial or housing, high intensity), so a campaign can reach blocks but not towers until later-era density exists. The modern save shows towers.
- `LivePlot` gains `form?: 'block' | 'podium' | 'rental'` (a rebuilt village house of four storeys or more) and `tower?: { width, depth, height }` (metres, centred on the podium, height from the ground). These buildings stay on the plain silhouette path at every zoom, with windows drawn as a fixed number of strips.
- They are illustrative. No building stands for a real one, apart from the municipal compound under *Public places* and the named buildings in [`landmarks.md`](../landmarks.md).

**Layouts (3D and the 2D footprints).** Formed squares follow one of four plans, so districts differ from each other. Each patch of 3 × 3 squares keeps one plan, the way one developer would build it.

- **Scattered plots**: the original loose lanes. All shops use it, and so does the rest of any use below.
- **Rows**: long parallel blocks facing south, all one height, for about four in ten housing patches. These read as dormitories or work-unit housing.
- **Court**: four blocks round a planted green, for about a quarter of housing patches.
- **Sheds**: three long, low factory halls side by side, for about half of industrial patches.
- Dense squares use the same plans for blocks. Towers and squares shared with a road keep their own lots.
- The plan never changes as a zone grows. The zone's floor, its density and its rules are the same whatever the plan. The plans and their shares are illustrative, with no claim behind them.

**Fields give way (3D and 2D).** Rice fields go in two steps as the city grows. No calendar year or area border is involved, and neither step runs backwards while the city grows.

1. **Idle.** The test is the share of the farmland and upland within 600 m that the player has formed or paved. Each field gives up at its own share, from 5% to 35%, so they go one by one. Zoned fields go first, at 5%. An idle field is rough grass, or bare earth for 37 in 100, with the old bunds showing faintly; the flat map stops drawing its strips. Bare earth only appears from about 14%, so a lone road through open country leaves no bare patches. The shape of the rule and the 37 follow the December 1987 photo ([ground-1987](../../research/ground-1987.md), "Fields left between"); the exact shares are a design choice.
2. **Town ground.** The second test counts the 24 squares within two of a field that the player has formed or paved: up to 5 nothing changes, from 12 it is town ground, and it fades between.

- Only farmland and upland change, and only as drawn. The land keeps its cover, its cost and its rules, and the Land layer still marks it as farmland.
- The market town, the villages and the opening roads don't count, because they stood among working fields. The 1979 opening looks the same.
- Fields on the river banks go idle like any other. The 60 m river rule only keeps gardens, courts and yards off the banks.
- Formed squares draw worked ground, whether or not the save kept their works record.
- Once any zone passes a density of 1.5, paved streets at least half closed in carry cars instead of handcarts. 1984 hasn't reached that. Dirt opening roads keep their carts.
- Village houses stay, and rebuild themselves as village floor grows (*R21*).

**Public places (3D).** Land an event sets aside, and a finished school, are drawn as what they are. The drawing follows the protected zone or the structure in the save, never a date. Rules and saves don't change, and the flat map keeps its colours.

- **Lizhi Park**: rows of lychee trees, a lake and footpaths. The orchard, and the hollow turned into a lake, follow `phase1.site.municipal_government.site_choice`. The lake's outline is simplified from the 2025 OpenStreetMap shape and cut to the park's own squares; its original shape is unknown, so it stays at `lead`. Paths and tree spacing are illustrative. Parks elsewhere, which only the 2025 test has, get grass and loose trees.
- **Municipal compound**: a *named building* in the policy's terms, not a measured landmark.
  - The six-storey block follows `phase1.site.municipal_government.1981_form`. Its flat roof, window bands, lower wing, canopy on columns and low planted wall follow `phase1.photo.1984.municipal_government_form`.
  - The five six-storey dormitory blocks behind it follow `phase1.site.municipal_government.1981_dorms`. The 1982 map puts them north of the compound; they are drawn at the back of its own squares.
  - No source gives a plan, so every position and size is illustrative. The front faces the side with the most road. A part that would leave the compound's squares isn't drawn.
  - The 孺子牛 sculpture is left out: its earliest claim is a 1986 photograph.
- **School**: a generic teaching block with open corridors, a side wing and a ball court, facing its road. It rises with the works. No claim describes it. Other facility types would keep the plain box.
- These squares lose the zone colour in 3D, because the drawing says what they are. Selection still marks them.
- Where ground works are ordered under a finished structure, the progress bar shows once work starts, without the hatching. The flat map marks the order from the start.

**Spare land (3D).** A field or upland square that the city has closed in on, and that nobody has zoned, is put to small everyday uses instead of standing empty.

- It counts as spare once 9 of the 24 squares around it are formed or paved, the same count as *Fields give way*. The 1979 opening therefore has none.
- What it becomes follows its eight neighbours, then a fixed draw for each square: a **garden** or open grass by homes and shops, a **ball court** by homes, a **materials yard** or a **nursery** by factories, and a nursery or grass where neither is near.
- Formed, zoned ground that has no building yet holds a materials yard. Reserve land is left as it is.
- Squares with houses, roads, works or structures keep what they have. So does anything beside a drawn river.
- All of it is illustrative. No claim places any of these, no name is given, and nothing can be selected, bought or saved. Zoning or paving the square replaces it at once.

**Village entrances (3D and the close 2D map).** A paved road that stops within 60 m of market or village houses ends in an entrance. Other dead ends stay bare: a longer link would be a strip across open ground.

- The road keeps its full width to a square end. A small forecourt fills the gap from there to the nearest old house it can reach without crossing another building, water, a railway or unfinished works. If it can't reach any, nothing is drawn.
- The forecourt has a banyan and stalls if there is room.
- Once the houses around it have mostly been rebuilt (four floors or more on average), an archway stands where the forecourt leaves the road. It follows the houses, never a year, and carries no name. The market never gets one: the project's only notes on its gates are leads.
- Modern Shenzhen villages suggested this arrangement. It is illustrative, with no claim, and drawing only: frontage, reach and cost don't change.

**Trees (3D).** Besides the two general shapes and the park's lychee trees, there are four kinds, each tied to a place:

- **Banyans**, wide and low, among village houses: at most one to a square.
- **Palms** along paved avenues, a little over half the trees there.
- **Shade trees**, broad and full, for the rest of an avenue and most of the trees on other paved streets in town.
- **Flowering trees**, about one in four in small gardens.

They are illustrative. No claim places a banyan, a palm or a street's shade trees. `phase1.housing.yumin.site_layout.1984_02` mentions roadside flowering trees, for Yumin only. Village squares keep the number of trees they had.

On 2026-12-22 the user allowed modern data and the atlas's river traces **as scenery** in the live view.
This replaces the R19 bar on them for drawing only. Neither is campaign truth: they are labelled
illustrative, stay at `lead`, and never reach the sim, land cover, costs, bridges, picks or saves.
Displaced hills from the Copernicus DEM are allowed on the same terms (see *Hills* below).

- **Fields.** The lattice keeps local jitter only. The earlier long sine bend read as folded ground on a
  flat plain. Crops now vary by block of 3 × 4 plots, with a few exceptions.
- **Town and village land.** Cells classed `town` or `village` get houses beyond the 3 × 3 patch around
  each named site. Before this none of the 154 town cells near the start had any, so they read as paddies.
  Density follows the number of built neighbours and the area's village floor space. Formed, zoned-protected,
  road and works cells are still excluded.
- **River.** `apps/slice-ui/src/scenery-rivers.json` copies three reaches (Shenzhen River west and east, lower
  Buji) from `snapshot-3d/core-basin-gis.json`, a September 1980 image trace with provisional widths of 75, 42
  and 35 m. A trace that simply stops is narrowed out. Illustrative houses and trees keep off the channel;
  a developed cell keeps its buildings if clearing the channel would empty it. Roads cross as drawn, and the
  sim charges no bridge for them.
- **Outside coverage.** Plain muted ground replaces the grey, with no crop, house or slope implied.

SwiftShader, same views, both versions run together, opening state (not the R19 fixtures' later months):

| View | Warm triangles, before → after | Warm median ms, before → after |
|---|---:|---:|
| Overview, 0.83 px/m | 62,716 → 174,536 | 143 → 214 |
| Village edge, 3.5 px/m | 76,942 → 78,326 | 181 → 219 |
| Station site, 4.8 px/m | 5,018 → 5,678 | 104 → 96 |
| Widest zoom, 0.5 px/m | 95,962 → 271,082 | 169 → 253 |

The three fixture views stay inside the R19 targets. The widest zoom is not a fixture and passes the 250k warm
triangle target by 8%; its time is within the overview limit.

### Hills

`pipeline/scenery_relief.py` crops the Spike A grid to `apps/slice-ui/src/scenery-relief.json` (100 m, `lead`,
2011–2015 surface). Lowland is smoothed hard because the model carries modern towers and fill; water bodies are
set level. `campaign-relief.ts` then stretches heights by `2.4h / (1 + h/640)`: a 50 m hill draws at 111 m, and
Wutong keeps roughly its true height. This is the pick/ink/drape design R19 asked for.

- **One surface.** A 25 m triangle lattice gives the board mesh, `surface(x, z)`, ink and props the same height.
  Cell edges fall on lattice points.
- **Picks.** A click takes the first crossing of the view ray with that surface, so it lands on the nearer slope.
- **Camera.** It follows a slower, kilometre-wide height. Pan and wheel solve for the grabbed point at its own
  height, so it stays under the cursor. The view is lower (`eye` 1560 instead of 1960) so slopes show.
- **Drape.** Roads, rail and junctions lie on the slope. A building sits on one level with a plinth on the
  downhill side. Trees and small props stand on the ground beneath them.
- **Ink.** Marks are split at the lattice. Marks (selection, works, routes) ignore depth so roofs never cover them; the area wash lies on the ground behind buildings; overlay, grid and zoning
  hatches are skipped on cells behind a ridge. Selection, previews, queues and progress always show.
- **Horizon.** Scenery reaches 3.6 km around the centre, with no picks, people or ink. Since step 4 of the
  [3D plan](campaign-3d.md#4-continue-scenery-beyond-the-board) it carries the fields, rivers, roads, buildings and trees on past the board.
- **No sim meaning.** Drawn slope is not the cost rule: cost and formability still come from land cover.

The opening area is close to flat, so hills mostly change the north and east. SwiftShader, opening state,
`96a7ec0` against this version:

| View | Warm calls / triangles | Warm median ms, before → after | First paint ms, before → after |
|---|---:|---:|---:|
| Overview, 0.83 px/m | 6 / 233,178 | 178 → 334 | 1080 → 1657 |
| Village edge, 3.5 px/m | 9 / 110,308 | 205 → 217 | 1099 → 1197 |
| Station site, 4.8 px/m | 4 / 36,398 | 108 → 142 | 732 → 990 |
| Widest zoom, 0.5 px/m | 6 / 309,146 | 214 → 330 | 1174 → 1804 |
| Reservoir hills, 0.83 px/m | 4 / 169,646 | 146 → 245–341 | 862 → 1317 |

The R19 fixture views stay inside their targets, but the overview is close to its 350 ms limit. Spend no more
there without cutting something first.
