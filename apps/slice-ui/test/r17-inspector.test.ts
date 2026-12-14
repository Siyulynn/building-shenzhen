import { expect, it } from 'vitest';
import { choose, enqueue, newSession, submit, unanswered, type Session } from '../src/controller.js';
import { loadSlice } from '../src/load.js';
import { hoverText, initialUi, renderInspector } from '../src/render.js';
import { T } from '../src/strings.js';
import { areaAt } from '../src/views.js';

const slice = loadSlice();
const opening = newSession(slice);
const width = opening.state.grid.width;

function readouts(session: Session, x: number, y: number) {
  const area = areaAt(session.state, y * width + x);
  return (['zh', 'en'] as const).flatMap((lang) => {
    const v = { x: session, slice, lang, ui: { ...initialUi(slice), selected: { x, y } } };
    return [renderInspector(v), hoverText(v, { x, y, area })].map((text) => ({ lang, text }));
  });
}

it('shows the opening road, one market town label and the route qualifier in both languages', () => {
  for (const { lang, text } of readouts(opening, 387, 377)) {
    expect(text).toContain(T.openingRoad[lang]);
    expect(text).not.toContain(T.noFrontageNear[lang]);
    expect(text.split('深圳墟 Shenzhen market town')).toHaveLength(2);
    expect(text).toContain(T.temporaryAlignment[lang]);
  }
  for (const { text } of readouts(opening, 378, 376)) {
    expect(text).toContain('县属机关与国营单位 County offices and state units');
  }
});

it('reports the west road only after completion', () => {
  const cell = 379 * width + 371;
  let session = enqueue(opening, { type: 'build_road', path: [[374, 379], [367, 379]] });
  for (let i = 0; i < 6 && !session.state.roads.includes(cell); i++) {
    for (const { lang, text } of readouts(session, 371, 379)) {
      expect(text).not.toContain(T.completedRoad[lang]);
      expect(text).not.toContain(T.openingRoad[lang]);
    }
    for (const card of unanswered(session)) session = choose(session, card.id, card.options[0]!);
    session = submit(session);
    expect(session.error).toBeUndefined();
  }
  expect(session.state.roads).toContain(cell);
  for (const { lang, text } of readouts(session, 371, 379)) {
    expect(text).toContain(T.completedRoad[lang]);
    expect(text).not.toContain(T.noFrontageNear[lang]);
  }
});

it('keeps a railway-only alignment distinct from roads', () => {
  const routes = slice.startNetwork.routes;
  const rail = routes.find((r) => r.kind === 'railway')!.cells.find((c) =>
    !routes.some((r) => r.kind === 'road' && r.cells.includes(c)))!;
  for (const { lang, text } of readouts(opening, rail % width, Math.floor(rail / width))) {
    expect(text).toContain(T.temporaryAlignment[lang]);
    expect(text).not.toContain(T.openingRoad[lang]);
    expect(text).not.toContain(T.completedRoad[lang]);
  }
});
