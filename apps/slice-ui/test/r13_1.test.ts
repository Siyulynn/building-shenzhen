/**
 * R13.1: the live-browser polish pass. Bottleneck noise, verdict margins and negative zero, the localized gate
 * refusal, the Old Liang power/review tips, and the locked-option layout all stay pure UI regressions.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  gateRefusalError, parseYM, SimValidationError, type GameState, type Slice,
} from '@sz/sim-core';
import { loadSlice } from '../src/load.js';
import { newSession, simError, type Session } from '../src/controller.js';
import {
  initialUi, renderFlyout, renderStack, renderVerdict, type UiState, type View,
} from '../src/render.js';
import { bottlenecks, formatValidationError, illegalTargetOf, num, yuan } from '../src/views.js';
import { TIPS, guidanceTip, tutorialView } from '../src/tutorial.js';
import * as S from '../src/strings.js';

const slice: Slice = loadSlice();
const base = newSession(slice);
const view = (x: Session = base, ui: Partial<UiState> = {}, lang: 'en' | 'zh' = 'en'): View =>
  ({ slice, x, lang, ui: { ...initialUi(slice), ...ui } });
const firm = (over: Partial<GameState['firms'][number]>): GameState['firms'][number] =>
  ({ id: 900, archetype: 'investor.hk_processing', ownership: 'hk_processing', sector: 'factory', area: 1, premises: 'existing',
    jobs: 0, floorM2: 0, dormM2: 0, powerKw: 0, waterM3Day: 0, accepted: base.state.date, opens: base.state.date,
    posted: 0, staffed: 0, output: 0, ...over }) as GameState['firms'][number];

describe('R13.1 — bottleneck strip noise', () => {
  it('does not duplicate a fiscal issue in the pill value and detail', () => {
    const s = base.state;
    const state: GameState = {
      ...s, fiscal: { ...s.fiscal, ledger: [] },
      history: { ...s.history, revenue: [1_000], obligationsDue: [2_000] },
    };
    const fiscal = bottlenecks(state, slice).find((b) => b.id === 'fiscal')!;
    expect(fiscal).toBeDefined();
    expect(fiscal.value.en).toBe('¥1,000');
    expect(fiscal.value.en).not.toContain(S.T.bnDeficitExGrant.en);
    expect(fiscal.detail.en).toBe(S.T.bnDeficitExGrant.en);   // the value is not repeated in the detail line
    expect(fiscal.detail.en).not.toContain('¥1,000');
  });

  it('does not flag power while the spare margin comfortably covers demand, and does at a critical ratio', () => {
    const s = base.state, areas = s.areas.map((a) => ({ ...a, utilities: { ...a.utilities, powerCap: a.id === 1 ? 10_000 : 0 } }));
    const comfortable: GameState = { ...s, areas, firms: [firm({ powerKw: 1_000 })] };
    expect(bottlenecks(comfortable, slice).some((b) => b.id === 'power')).toBe(false);
    const tight: GameState = { ...comfortable, areas: areas.map((a) => ({ ...a, utilities: { ...a.utilities, powerCap: a.id === 1 ? 1_100 : 0 } })) };
    expect(bottlenecks(tight, slice).some((b) => b.id === 'power')).toBe(true);
  });

  it('does not call idle vacancies a housing squeeze, but does when people are turned away', () => {
    const s = base.state;
    const empty: GameState = { ...s, history: { ...s.history, vacancies: [300] }, housing: s.housing.map((h) => ({ ...h, turnedAway: 0 })) };
    expect(bottlenecks(empty, slice).some((b) => b.id === 'housing')).toBe(false);
    const squeezed: GameState = { ...empty, housing: empty.housing.map((h) => ({ ...h, turnedAway: 5 })) };
    const housing = bottlenecks(squeezed, slice).find((b) => b.id === 'housing')!;
    expect(housing).toBeDefined();
    expect(housing.value.en).toContain('5');
  });

  it('keeps the low-guidance unlock badges compact and single-line', () => {
    const html = renderStack(view({ ...base, state: { ...base.state, events: { ...base.state.events, unlocked: ['tools.corps', 'power.purchase'] } } },
      { guidanceMode: 'low' }));
    expect(html).toContain('class="unlocks"');
    expect(html).not.toContain('class="opens"');
  });
});

describe('R13.1 — verdict polish', () => {
  const over = (over: Partial<GameState> = {}): Session => {
    const s = base.state;
    return { ...base, mode: 'over', state: { ...s, ended: { date: s.date, reason: 'visit' }, ...over } };
  };

  it('reads a safe margin as headroom and an overrun as over, never as a negative margin', () => {
    const safe = renderVerdict(view(over()))!;
    expect(safe).toContain(S.T.inspectMap.en);
    expect(safe).toContain(`${S.T.margin.en}`);
    expect(safe).toContain('within ·');
    expect(safe).toContain('below limit');
    expect(safe).not.toContain('margin −');
    const s = base.state, threshold = slice.params.climate.failure_threshold, target = illegalTargetOf(s, slice);
    const hot = over({
      climate: { ...s.climate, scrutiny: threshold + 4 },
      history: { ...s.history, illegalShare: [target + 0.018] },
    });
    const bad = renderVerdict(view(hot))!;
    expect(bad).toContain('over · +4');
    expect(bad).toContain('over · +1.8 pts');
    const zh = renderVerdict(view(hot, {}, 'zh'))!;
    expect(zh).toContain('超线 · +1.8 个百分点');
  });

  it('never prints a negative zero in money or figures', () => {
    expect(num(-0)).toBe('0');
    expect(yuan(-0)).toBe('¥0');
    const html = renderVerdict(view(over()))!;
    expect(html).not.toContain('$-0');
    expect(html).not.toContain('¥-0');
  });

  it('folds the verdict away so the final map can be inspected, and offers it again on the HUD', () => {
    const folded = view(over(), { inspectVerdict: true });
    expect(renderStack(folded)).toContain('data-act="showVerdict"');
    expect(renderStack(view(over(), { inspectVerdict: false }))).not.toContain('data-act="showVerdict"');
  });
});

describe('R13.1 — localized gate refusal', () => {
  it('carries both language names and shows the Chinese refusal in Chinese', () => {
    const s = base.state;
    const err = gateRefusalError(s, slice.tick.gates!, { type: 'set_import_quota', level: 'loose' })!;
    expect(err).toBeInstanceOf(SimValidationError);
    expect(err.code).toBe('gate_locked');
    expect(err.message).toContain('is locked');
    const zh = formatValidationError(s, err.code, err.meta);
    const en = formatValidationError(s, err.code, err.meta);
    expect(zh.zh).toContain('尚未开放');
    expect(zh.zh).toContain('随');
    expect(zh.zh).not.toContain('is locked');
    expect(en.en).toContain('is locked');
    expect(en.en).toContain('opens with');
    expect(formatValidationError(s, 'gate_locked', err.meta)).toEqual({ zh: zh.zh, en: en.en });
    expect(simError(err, s).what.zh).toContain('尚未开放');
    expect(simError(err, s).what.en).toContain('is locked');
  });

  it('keeps the English gate message unchanged for the CLI path', () => {
    const s = base.state;
    const err = gateRefusalError(s, slice.tick.gates!, { type: 'set_import_quota', level: 'loose' })!;
    const gate = slice.tick.gates!.find((g) => g.gate === 'policy.import_quota')!;
    expect(err.message).toBe(`${gate.name.en} is locked: it opens with ${gate.opener.name.en}`);
  });
});

describe('R13.1 — Old Liang tips say exactly what opened', () => {
  const postPrologue = (over: Partial<GameState> = {}): Session => ({
    ...base,
    state: { ...base.state, sez: { opened: base.state.date }, ...over } as GameState,
  });
  const seen = TIPS.map((t) => t.id).filter((id) => id !== 'power-unlock' && id !== 'review');

  it('does not claim substations are open when only power.purchase unlocked', () => {
    const x = postPrologue({ events: { ...base.state.events, unlocked: ['power.purchase'] } });
    const tut = tutorialView(x, { ...initialUi(slice), tutorial: false, scrutinySeen: true, sezReported: true, seenTips: seen }, slice)!;
    expect(tut.tip).toBe('power-unlock');
    expect(tut.body.en).toContain('Buying power is open');
    expect(tut.body.en).not.toContain('substations are open');
    expect(tut.body.zh).toContain('购电开放了');
    expect(tut.body.zh).not.toContain('变电站开放了');
  });

  it('names both when both keys are set', () => {
    const x = postPrologue({ events: { ...base.state.events, unlocked: ['power.purchase', 'power.substations'] } });
    const tut = tutorialView(x, { ...initialUi(slice), tutorial: false, scrutinySeen: true, sezReported: true, seenTips: seen }, slice)!;
    expect(tut.tip).toBe('power-unlock');
    expect(tut.body.en).toContain('Buying power and substations are open');
  });

  it('does not fire the review tip in July 1979 before any real review or illegal-floor risk', () => {
    const x = postPrologue({ date: parseYM('1979-07'), history: { ...base.state.history, months: Array.from({ length: 7 }, (_, i) => parseYM('1979-01') + i) } });
    const ui = { ...initialUi(slice), tutorial: false, scrutinySeen: true, sezReported: true, seenTips: TIPS.map((t) => t.id).filter((id) => id !== 'review') };
    expect(guidanceTip(x.state, ui.seenTips, slice)?.id).not.toBe('review');
    expect(tutorialView(x, ui, slice)?.tip).not.toBe('review');
  });
});

describe('R13.1 — compact locked options', () => {
  it('keeps locked rail buttons compact and puts the opener in the title, not in a wrapping span', () => {
    const html = renderStack(view(base));
    expect(html).not.toContain('class="opens"');
    const rail = renderFlyout(view(base, { tool: 'road' }));
    expect(rail).toContain('class="locknote"');
    expect(rail).toContain('title="');
  });

  it('gives each option of a two-option multi-effect card its own framed row', () => {
    // the decisions renderer sets .opts.framed; the browser geometry check covers the live card
    const css = readFileSync('apps/slice-ui/index.html', 'utf8');
    expect(css).toContain('.opts.framed');
    expect(css).toContain('.opts.framed .opt');
  });
});
