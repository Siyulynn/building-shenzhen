# R13 C1: Old Liang's one-time dialogues and the guidance switch

This note records Step C1 of the R13 revision (plan: `r13-ux-guidance-playability-revision-plan-phases-a-c.md`). It is
UI-only: `packages/sim-core` is untouched, the shell still has one session protocol, and no golden run moves.

## Modes

`UiState.guidanceMode` is `'full'` or `'low'`. It never enters the `Session`.

- **Full guidance** runs the 6-step opening on a new game, then Old Liang's one-time contextual dialogues (below).
- **Low guidance** suppresses every Old Liang panel, including the opening, the scrutiny panel and the SEZ result. New
  features appear as compact, dismissible `新解锁` / `New unlocked` badges above the persistent bottleneck strip; the
  bottleneck warnings themselves are unchanged.

The switch is live and never resets the run. It is offered on the title screen, in the Game menu, on the quarter plate
(`#quarter`) and in Old Liang's dialogue header, where it replaces the old dead-end Skip. Switching back to full
re-enables dialogues that have not been dismissed; a low-guidance badge dismissal stands in for its dialogue, so
returning to full does not repeat it. Dismissing a dialogue with `Got it` or `Escape` records it in `seenTips`.

## Catalogue (`apps/slice-ui/src/tutorial.ts`)

Everything is read from sim state, never from a calendar year.

| id | Trigger | Helper |
| --- | --- | --- |
| `corps` | `tools.corps` unlocked | Population |
| `power-unlock` | `power.purchase` or `power.substations` unlocked | Economy |
| `power-deficit` | firms installed and `powerView.spare <= 0` | Economy |
| `stalled` | any live order/project with a waiting reason | Building |
| `credit` | `finance.credit` unlocked, the line open, or a loan held | Budget |
| `quota` | `tools.import_quota` unlocked | Politics |
| `intensity` | `intensity.high` unlocked | Economy |
| `review` | a failed review, the illegal share over its target, or a review score under 0.85 after six months of play | Politics |

The older one-off panels remain: the 6-step opening, the first scrutiny explanation (now pointing at Politics and its
risk line) and the SEZ result (now fired even if the opening was never finished, and introducing Commercial zones,
avenues, power stations, construction credit and investor offers). The opening's readiness step explains an early
water/power dip from new firms and repeats the temporary-alignment rule.

## Persistence

`UiSave` is version 2 in `apps/slice-ui/src/saves.ts`, adding `guidanceMode`, `seenTips` and `seenUnlocks`. The stored
preference (`localStorage` key `sz.slice-ui.guidance`, every access in try/catch) is the default for a new game.

A pre-C1 save (version 1, no fields) loads cleanly: the mode comes from the stored preference, and the unlock/transition
tips whose state trigger is already true are seeded seen, as are the unlock badges. Live warnings (power deficit,
stalled works, the review) are deliberately not seeded, because they are still actionable on the first render.

## Checks

`npm run check` passes (typecheck, 1453 tests, evidence validation). `apps/slice-ui/test/r13_c1.test.ts` covers the live
switch, the one-time dedup for every major trigger, low-guidance suppression with the badge strip, the save round-trip and
the pre-C1 migration. `git diff data/golden/` is empty.
