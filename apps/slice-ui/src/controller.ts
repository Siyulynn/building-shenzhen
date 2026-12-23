/**
 * The UI's turn protocol (phase1-slice.md §11.1): pure, shaped like playQuarters. The session holds the state, the
 * run's Rng, the player's answers and queued turn actions, and the turn's start for the briefing. Nothing here calls
 * step to preview; submit is the only way into the sim. Its errors hold a string-table entry and a detail, so the
 * renderer shows them in the chosen language; an error thrown by sim-core is kept as sim-core wrote it, in English, as
 * the detail after 'Could not apply' (§11.1). The language is never part of a session.
 */
import {
  Rng, SimValidationError, createInitialState, createTickSteps, isFinished, linkedOffer, runQuarter,
  type GameState, type PlayerAction, type Slice, type TickStep,
} from '@sz/sim-core';
import { T, type L } from './strings.js';
import { dropQueued, formatValidationError } from './views.js';

export type Mode = 'turn' | 'paused' | 'over';
/** An error to show: what went wrong (a string-table entry) and, if any, a detail (ids, or sim-core's own message). */
export interface UiError { readonly what: L; readonly detail?: string }
const err = (what: L, detail?: string): UiError => (detail === undefined ? { what } : { what, detail });
export interface Session {
  readonly slice: Slice;
  readonly steps: readonly TickStep[];
  readonly seed: number;
  readonly rng: Rng;                       // advanced in place by runQuarter; replaced from its save when a call throws
  readonly state: GameState;
  readonly mode: Mode;
  readonly turnStart: GameState;           // the state at this turn's start
  readonly lastTurnStart?: GameState;      // the previous turn's start: the briefing's deltas
  readonly answers: Readonly<Record<string, string>>;   // card instance → option
  readonly queue: readonly PlayerAction[]; // turn actions, sent with End turn
  readonly error?: UiError;
}

export const modeOf = (s: GameState): Mode =>
  // R22: a removal or a recall shows its closing screen at once; only the visit has a card to read first
  isFinished(s) && (s.ended?.reason === 'failure' || s.ended?.reason === 'recalled' || !s.pendingCards.some((c) => c.interrupting)) ? 'over' : 'turn';

export function newSession(slice: Slice, seed = 1): Session {
  const state = createInitialState(slice.init);
  return { slice, steps: createTickSteps(slice.params, slice.tick), seed, rng: new Rng(seed), state, mode: modeOf(state),
    turnStart: state, answers: {}, queue: [] };
}

/** Pick an option for a pending card (or clear it with undefined). */
export function choose(x: Session, instance: string, option: string | undefined): Session {
  const card = x.state.pendingCards.find((c) => c.id === instance);
  if (!card) return { ...x, error: err(T.noSuchCard, instance) };
  if (option !== undefined && !card.options.includes(option)) return { ...x, error: err(T.noSuchOption, option) };
  const answers = { ...x.answers };
  const linked = linkedOffer(card, option);
  if (linked) delete answers[linked];
  if (option !== undefined) for (const c of x.state.pendingCards) {
    if (linkedOffer(c, answers[c.id]) === instance) delete answers[c.id];
  }
  if (option === undefined) delete answers[instance]; else answers[instance] = option;
  const { error: _e, ...rest } = x;
  return { ...rest, answers };
}

/**
 * Pick one option for a stacked card: the UI shows one card with a count, and this answers every
 * identical emergent instance together (R11.1). Toggling the same option clears the group.
 */
export function chooseGroup(x: Session, instance: string, option: string): Session {
  const card = x.state.pendingCards.find((c) => c.id === instance);
  if (!card) return { ...x, error: err(T.noSuchCard, instance) };
  if (!card.options.includes(option)) return { ...x, error: err(T.noSuchOption, option) };
  const group = x.state.pendingCards.filter((c) => c.card === card.card && !c.interrupting && c.options.includes(option));
  const answers = { ...x.answers };
  // R13: a single-option card ("Noted") stays chosen on a second click; only a real choice toggles
  const clear = card.options.length > 1 && group.length > 0 && group.every((c) => answers[c.id] === option);
  for (const c of group) { if (clear) delete answers[c.id]; else answers[c.id] = option; }
  const { error: _e, ...rest } = x;
  return { ...rest, answers };
}

/** R13: toggle a choice from a UI click. Single-option cards ("Noted") stay chosen on a second click. */
export function toggleChoice(x: Session, instance: string, option: string, group = false): Session {
  if (group) return chooseGroup(x, instance, option);
  const card = x.state.pendingCards.find((c) => c.id === instance);
  if (!card) return { ...x, error: err(T.noSuchCard, instance) };
  return choose(x, instance, x.answers[instance] === option && card.options.length > 1 ? undefined : option);
}

/** R13: clear the answers for the named card instances (the ✕ on an answered decision), and any stale error. */
export function clearAnswer(x: Session, ids: readonly string[]): Session {
  const answers = { ...x.answers };
  for (const id of ids) delete answers[id];
  const { error: _e, ...rest } = x;
  return { ...rest, answers };
}

/** Queue a turn action for End turn. Only at a turn's start (§11.1). */
export function enqueue(x: Session, a: PlayerAction): Session {
  if (x.mode !== 'turn') return { ...x, error: err(T.turnStartOnly) };
  if (a.type === 'answer_card') return choose(x, a.instance, a.option);
  const { error: _e, ...rest } = x;
  return { ...rest, queue: [...x.queue, a] };
}
/** Remove queued action k, with the queued actions that name a zone it would create (§11.2). */
export function dequeue(x: Session, k: number): Session {
  const { error: _e, ...rest } = x;
  return { ...rest, queue: dropQueued(x.state, x.queue, k) };
}

/** The interrupting cards still without an answer: End turn or Continue waits for them. */
export const unanswered = (x: Session) => x.state.pendingCards.filter((c) => c.interrupting && x.answers[c.id] === undefined
  && !x.state.pendingCards.some((a) => linkedOffer(a, x.answers[a.id]) === c.id));

/** The actions submit would send: the answers, then (at a turn's start) the queue. */
export function outgoing(x: Session): PlayerAction[] {
  const answers: PlayerAction[] = x.state.pendingCards.flatMap((c) =>
    x.answers[c.id] !== undefined ? [{ type: 'answer_card' as const, instance: c.id, option: x.answers[c.id]! }] : []);
  return x.mode === 'turn' ? [...answers, ...x.queue] : answers;
}

/**
 * End turn (or Continue a paused quarter): one runQuarter call. The session adopts the returned state on every
 * status; a call that throws leaves the session as it was, with its Rng restored and the error shown.
 */
export function submit(x: Session): Session {
  if (x.mode === 'over') return { ...x, error: err(T.ended) };
  const left = unanswered(x);
  if (left.length) return { ...x, error: err(T.answerFirst, left.map((c) => c.id).join(', ')) };
  const saved = x.rng.save();
  let r: ReturnType<typeof runQuarter>;
  try {
    r = runQuarter(x.state, outgoing(x), x.rng, x.steps);
  } catch (e) {
    return { ...x, rng: Rng.load(saved), error: simError(e, x.state) };
  }
  const base = { slice: x.slice, steps: x.steps, seed: x.seed, rng: x.rng, state: r.state, answers: {}, queue: [] };
  if (r.status === 'paused') {
    return { ...base, mode: 'paused', turnStart: x.turnStart, ...(x.lastTurnStart ? { lastTurnStart: x.lastTurnStart } : {}) };
  }
  if (r.status === 'turn_end') return { ...base, mode: modeOf(r.state), turnStart: r.state, lastTurnStart: x.turnStart };
  return { ...base, mode: 'over', turnStart: x.turnStart, lastTurnStart: x.turnStart };
}

/**
 * An error sim-core threw. R13 A3: a refused action (`SimValidationError`) is shown in the player's own words, with the
 * site named; anything else keeps 'Could not apply' and sim-core's own English message as the detail (§11.1).
 */
export const simError = (e: unknown, s?: GameState): UiError =>
  e instanceof SimValidationError && s ? { what: formatValidationError(s, e.code, e.meta) }
    : err(T.error, e instanceof Error ? e.message : String(e));
