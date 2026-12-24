---
name: Dispatch
description: How to hand a coupled change to the architect (Gemini 4 Neon) for a work breakdown, run its steps through worker subagents, and check the result yourself.
---

# Dispatch

Two roles. The **architect** (`architect` subagent, Gemini 4 Neon, read-only) decides what to do and in what order. A **worker** (`worker` subagent, DeepSeek V4.1 Flash) does one step and runs the check. You keep the loop: you talk to the user, you decide whether a report is true, and you hold the pen for anything the plan gets wrong.

## When to dispatch

- A change too big for one pass: several files, a spec, a test and a doc, with a decision in the middle.
- A calibration pass, where the judgement is "is this movement explained" rather than "make it pass".
- A review of a diff you have already written, before you commit it.

Do not dispatch a one-file edit, a rename, a wording change, or anything you can settle by reading the spec. The architect costs 20× a worker and waits a turn.

## The brief

The architect has never seen this conversation. Give it, in this order:

1. **Target** — the outcome in one sentence, with the numbers and their claim IDs.
2. **Levers** — the exact files and parameters that may move, and the ones that may not.
3. **Instruments** — the command that measures, the command that gates, the band file.
4. **History** — what was already tried and rejected, with the reason and the number. Without this it will propose the rejected thing again.
5. **Limits** — what must not change: bands may not widen, targets may not move, no new claim may be invented.

## Running the plan

- One worker per step, and only after the step it depends on reports DONE.
- **Verify every file:line the architect cites before a worker acts on it.** It reads code well and can still attach a fact to the wrong symbol — in the first run it quoted `AGGRESSIVE_PLAN`'s corridor line as the historical plan's, which made its whole second step a no-op.
- Two workers may run together only if the plan says they are parallel and they do not share files.
- A worker never commits. You review `git diff` before anything is committed, whatever the report says.
- A worker's DONE is a claim. The evidence is `CHECK` plus your own read of the diff.

## Stopping

Two failed attempts inside one step: stop that step, do not re-brief it a third time. Either the brief is wrong or the plan is. Ask the architect once for a corrected step; if it fails again, the problem is yours to fix or the user's to decide. Never let a loop of re-briefings run unattended.

## Recording

After the run, one line to the user: what was planned, what each worker changed, and whether the gate is green. A golden-run number that moved goes in `docs/design/m6-tuning-log.md` under the round, with the reason.
