import { expect, it } from 'vitest';
import { choose, newSession, submit, unanswered, type Session } from '../src/controller.js';
import { loadSlice } from '../src/load.js';
import { initialUi, renderBriefing, renderDecisions } from '../src/render.js';
import { T } from '../src/strings.js';

const slice = loadSlice();

function advance(x: Session): Session {
  do {
    for (const c of unanswered(x)) x = choose(x, c.id, c.options[0]);
    x = submit(x);
    expect(x.error).toBeUndefined();
  } while (x.mode === 'paused');
  return x;
}

it('distinguishes the scheduled processing quarter from an actionable offer and keeps required decisions first', () => {
  const start = newSession(slice);
  const scheduled = advance(start);
  const paused = submit(scheduled);
  expect(paused.mode).toBe('paused');
  const offer = paused.state.pendingCards.find((c) => c.card === 'investor.hk_processing')!;
  expect(offer).toBeDefined();
  expect(offer.interrupting).toBe(true);
  expect(unanswered(paused).map((c) => c.id)).toContain(offer.id);
  // An ordinary investor offer stays optional beside the required opening card.
  const optional = { ...offer, interrupting: false };
  const required = unanswered(start)[0]!;
  const mixed = { ...paused, state: { ...paused.state, pendingCards: [optional, required] } };
  for (const lang of ['en', 'zh'] as const) {
    const view = (x: Session) => ({ slice, x, lang, ui: initialUi(slice) });
    expect(renderBriefing(view(start))).not.toContain(T.processingDue[lang]);
    const html = renderBriefing(view(scheduled));
    const lead = html.split(`<h3>${T.news[lang]}</h3>`)[0]!;
    expect(lead).toContain(T.workFinished[lang]);
    expect(lead).toContain(T.worksRunning[lang]);
    expect(lead).toContain('data-act="drawer" data-drawer="building"');
    expect(lead).toContain(T.processingDue[lang]);
    const ready = renderBriefing(view(mixed));
    expect(ready).not.toContain(T.processingDue[lang]);
    expect(ready).toContain(`data-act="decisions">${T.reviewOffers[lang]}${lang === 'zh' ? '（1）' : ' (1)'}`);
    const cards = renderDecisions(view(mixed));
    expect(cards).toContain('<details class="more" open>');
    expect(cards).toContain(`data-card="${required.id}"`);
    expect(cards.indexOf(`data-card="${required.id}"`)).toBeLessThan(cards.indexOf('data-open-offer'));
    const answered = choose(mixed, optional.id, 'decline');
    expect(renderBriefing(view(answered))).not.toContain(T.reviewOffers[lang]);
    expect(renderDecisions(view(answered))).not.toContain('data-open-offer');
  }
});
