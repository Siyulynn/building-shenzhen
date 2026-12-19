/**
 * Playing quarters with a policy through runQuarter, the path the CLI and the UI share (phase1-slice.md §5.9).
 */
import { moneyForProjects } from './fiscal.js';
import type { SliceParams } from './params.js';
import type { Rng } from './rng.js';
import { isFinished, type CardInstance, type GameState, type PlayerAction } from './state.js';
import { linkedOffer, runQuarter, type DecisionPolicy, type TickStep } from './step.js';
import type { YM } from './ym.js';

export interface PlayRecord {
  final: GameState;
  /** quarterEnds[k]: the state at the end of turn k (k = 0 is the first quarter) */
  quarterEnds: GameState[];
  /** every card the run raised that a policy saw (pending at a turn's start or a pause), in order first seen */
  cards: CardInstance[];
}

/**
 * Play up to `quarters` turns. At each turn's start the policy answers the pending cards and gives its turn actions;
 * a `paused` result's cards are answered before the quarter continues. Stops when the scenario is finished.
 */
export function playQuarters(s0: GameState, rng: Rng, steps: readonly TickStep[], policy: DecisionPolicy,
  quarters = s0.scenario.turns): PlayRecord {
  const seen = new Map<string, CardInstance>();
  const see = (s: GameState) => { for (const c of s.pendingCards) if (!seen.has(c.id)) seen.set(c.id, c); };
  const quarterEnds: GameState[] = [];
  const ask = (s: GameState): PlayerAction[] => {
    see(s);
    const acts = policy(s, s.pendingCards);
    const answered = new Set(acts.flatMap((a) => (a.type === 'answer_card' ? [a.instance] : [])));
    for (const a of acts) if (a.type === 'answer_card') {
      const card = s.pendingCards.find((c) => c.id === a.instance);
      const linked = card && linkedOffer(card, a.option);
      if (linked) answered.add(linked);
    }
    const left = s.pendingCards.filter((c) => c.interrupting && !answered.has(c.id));
    if (left.length) throw new Error(`the policy left interrupting cards unanswered: ${left.map((c) => c.id).join(', ')}`);
    return acts;
  };
  let s = s0;
  for (let q = 0; q < quarters; q++) {
    if (isFinished(s) && !s.pendingCards.some((c) => c.interrupting)) break;
    let r = runQuarter(s, ask(s), rng, steps);
    while (r.status === 'paused') r = runQuarter(r.state, ask(r.state), rng, steps);
    s = r.state;
    see(s);
    if (r.status === 'turn_end') quarterEnds.push(s);
    else break;                                         // finished
  }
  return { final: s, quarterEnds, cards: [...seen.values()] };
}

export interface MeasuredPlay extends PlayRecord {
  projectMoney: { date: YM; money: number }[];
  opportunities: { id: string; card: string; raisedAt: YM; turn: number; at: YM; answer?: string; answeredAt?: YM }[];
  firstContractId?: string;
}

/** CLI observations (§5.9). Wrap existing steps so their streams and the visit's early halt are preserved. */
export function playMeasured(s0: GameState, rng: Rng, steps: readonly TickStep[], policy: DecisionPolicy,
  params: SliceParams, quarters = s0.scenario.turns): MeasuredPlay {
  const projectMoney: MeasuredPlay['projectMoney'] = [];
  const presented = new Map<string, MeasuredPlay['opportunities'][number]>();
  let firstContractId: string | undefined;
  const observed = steps.map((step): TickStep => {
    if (step.name !== 'reviews' && step.name !== 'events') return step;
    return { ...step, run(ctx) {
      step.run(ctx);
      if (step.name === 'reviews') {
        projectMoney.push({ date: ctx.state.date, money: moneyForProjects(ctx.state, params) });
        return;
      }
      // Only effects between this scripted beat and the next event belong to the contract.
      let contract = false;
      for (const e of ctx.events) {
        if (e.step !== 'events') continue;
        if (e.kind === 'event_fired') contract = e.detail?.event === 'event.first_processing_contract';
        if (contract && e.kind === 'offer_raised' && typeof e.detail?.card === 'string') {
          firstContractId = e.detail.card;
          break;
        }
      }
    } };
  });
  const rec = playQuarters(s0, rng, observed, (s, pending) => {
    for (const { id, card, raisedAt, options } of pending) {
      if (options.length >= 2 && !presented.has(id)) presented.set(id, { id, card, raisedAt, turn: s.turn, at: s.date });
    }
    return policy(s, pending);
  }, quarters);
  for (const { action, date } of rec.final.actionLog) {
    if (action.type !== 'answer_card') continue;
    const card = rec.cards.find((c) => c.id === action.instance);
    const linked = card && linkedOffer(card, action.option);
    const original = linked && presented.get(linked);
    if (original) { original.answer = `shortcut:${action.option}`; original.answeredAt = date; }
    const opportunity = presented.get(action.instance);
    if (opportunity) {
      opportunity.answer = action.option;
      opportunity.answeredAt = date;
    }
  }
  return { ...rec, projectMoney, opportunities: [...presented.values()], ...(firstContractId ? { firstContractId } : {}) };
}

/** The state after `months` months of a played run, when that is a quarter's end the run reached. */
export function stateAfter(rec: PlayRecord, months: number): GameState | undefined {
  if (months % 3 !== 0 || months <= 0) return undefined;
  return rec.quarterEnds[months / 3 - 1];
}
