import type { Slice } from '@sz/sim-core';
import type { Lang } from '../lang.js';
import { createPlan } from './canvas.js';
import { PilotController } from './controller.js';
import { panels } from './panels.js';
import { readPilotSlot, writePilotSlot } from './storage.js';
import type { Intent, Renderer } from './types.js';
import './pilot.css';

/** Modal isolates focus and input from the title screen. No normal game session or save slot enters here. */
export function mountPilot(slice: Slice, initial: Lang, setLang: (lang: Lang) => void): void {
  let lang = initial;
  const text = (en: string, zh: string) => lang === 'zh' ? zh : en;
  const root = document.createElement('dialog');
  root.className = 'pilot';
  root.innerHTML = `<header></header><nav></nav><main><section tabindex="-1"></section>
    <aside class="pilot-side"></aside></main><footer></footer>`;
  const header = root.querySelector('header')!, toolbar = root.querySelector('nav')!;
  const host = root.querySelector('section')!, side = root.querySelector('aside')!;
  const footer = root.querySelector('footer')!;
  let controller = new PilotController(slice);
  type Feedback = 'empty' | 'invalid' | 'unavailable' | 'ready' | 'saved' | 'resumed' | 'saveFailed' | 'writeFailed';
  let feedback: Feedback;
  let savedMonth: number | undefined;
  function probe() {
    const slot = readPilotSlot(slice);
    feedback = slot.kind;
    savedMonth = slot.kind === 'ready' ? slot.month : undefined;
    return slot;
  }
  probe();

  function saveExercise() {
    let data: string;
    try {
      data = controller.save();
    } catch {
      feedback = 'saveFailed';
      return;
    }
    if (!writePilotSlot(data)) {
      feedback = 'writeFailed';
      return;
    }
    savedMonth = controller.snapshot().view.month;
    feedback = 'saved';
  }

  function slotLabel() {
    const month = savedMonth === undefined ? '' : text(`Month ${savedMonth}`, `第 ${savedMonth} 月`);
    switch (feedback) {
      case 'empty': return text('No saved exercise', '暂无练习存档');
      case 'invalid': return text('Damaged or incompatible save', '存档损坏或版本不兼容');
      case 'unavailable': return text('Storage unavailable', '本地存储不可用');
      case 'writeFailed': return text('Save failed: storage unavailable', '保存失败：存储不可用') + (month && ` · ${month}`);
      case 'saveFailed': return text('Save failed', '保存失败') + (month && ` · ${month}`);
      case 'saved': return text(`Saved: ${month} · Drafts excluded`, `已保存：${month} · 不含草案`);
      case 'resumed': return text(`Resumed: ${month}`, `已恢复：${month}`);
      case 'ready': return text(`Save: ${month}`, `存档：${month}`);
    }
  }
  let previous = '';
  document.body.append(root);
  root.showModal();
  root.oncancel = e => e.preventDefault();
  const planHost = document.createElement('div'), threeHost = document.createElement('div');
  host.append(planHost, threeHost);
  const plan = createPlan(planHost, send);
  let three: Renderer | undefined;
  let renderer: Renderer = plan;
  let mode: 'plan' | 'three' = 'plan';
  let loading = false, failed = false;
  const button = (key: string, label: string, selected?: boolean) =>
    `<button data-pilot="${key}" ${selected === undefined ? '' : `aria-pressed="${selected}"`}>${label}</button>`;

  function paint(pointer = false, refreshBoth = false): void {
    const state = controller.snapshot();
    const { view, tool } = state;
    renderer.update(state, lang);
    if (refreshBoth) (renderer === plan ? three : plan)?.update(state, lang);
    const html = panels(state, lang);
    if (html !== previous) {
      const scroll = side.scrollTop;
      side.innerHTML = previous = html;
      side.scrollTop = scroll;
    }
    if (pointer) return;
    const title = text('Road to power', '修路与供电');
    root.setAttribute('aria-label', title);
    header.innerHTML = `${button('exit', text('← Main menu', '← 主菜单'))}
      <strong>${title}</strong><small>${text('EXERCISE', '建设练习')}</small>
      <span class="pilot-gap"></span>
      <span>${text('Available', '可用资金')} <b>¥${view.general.toLocaleString('en-US')}</b> · US$${view.forexUsd.toLocaleString('en-US')}</span>
      <span>${text('Month', '月数')} <b>${view.month}</b></span>
      ${button('month', text('+1 month', '+1 个月'))}${button('half', text('+6 months', '+6 个月'))}
      ${button('restart', text('Restart', '重来'))}${button('lang', text('中文', 'English'))}`;
    toolbar.innerHTML = `${button('road', text('1 · Road', '1 · 修路'), tool === 'road')}
      ${button('station', text('2 · Special buildings → Power station', '2 · 特殊建筑 → 发电站'), tool === 'station')}
      ${button('inspect', text('Inspect', '查看'), tool === 'inspect')}
      <span class="pilot-gap"></span>
      ${button('save-exercise', text('Save', '保存'))}
      ${button('resume-exercise', text('Resume exercise', '恢复练习'))}
      <span role="status">${slotLabel()}</span>
      <span class="pilot-gap"></span>
      ${button('plan', text('2D plan', '2D 规划'), mode === 'plan')}
      ${button('three', loading ? text('Loading…', '加载中…') : text('3D build', '3D 建设'), mode === 'three')}
      ${button('reset', text('Fit site', '全览'))}`;
    footer.innerHTML = `${failed ? `<span role="alert">${text('3D unavailable. Continue in plan or retry.', '3D 不可用，请在平面图继续或重试。')}</span>` : ''}
      <span>${mode === 'plan' ? text('Drag to pan', '拖动平移') : text('Drag to orbit · Right-drag to pan', '拖动环绕 · 右键拖动平移')}
      · ${text('Wheel to zoom · R rotate · Enter confirm · Esc clear', '滚轮缩放 · R 旋转 · Enter 确认 · Esc 清除')}</span>
      <span class="pilot-gap"></span>
      <i></i>${text('Draft', '草案')}<i class="blocked"></i>${text('Blocked', '不可建')}
      <i class="queued"></i>${text('Queued', '排队')}<i class="built"></i>${text('Built', '建成')}
      <i class="live"></i>${text('Supplying', '供电中')}`;
  }

  function send(intent: Intent): void {
    controller.dispatch(intent);
    const pointer = intent.kind === 'move' || intent.kind === 'leave';
    if (!pointer && (feedback === 'saved' || feedback === 'resumed')) feedback = 'ready';
    if (intent.kind === 'select') {
      const point = controller.location(intent.orderId);
      if (point) renderer.focus(point);
    }
    if (intent.kind === 'tool') side.scrollTop = 0;
    paint(pointer);
  }

  // Keep each camera at the player's last framing. The hidden view receives no pointer events or ticks.
  async function switchView(next: typeof mode): Promise<void> {
    failed = false;
    if (next === 'plan') {
      loading = false;
      renderer = plan;
      mode = next;
    } else if (!loading && mode !== next) {
      loading = true;
      paint();
      try {
        const { createThree } = await import('./three.js');
        if (!root.open || !loading) return;
        three ??= createThree(threeHost, send);
        renderer = three;
        mode = next;
        renderer.update(controller.snapshot(), lang);
      } catch (error) {
        if (!root.open || !loading) return;
        console.error(error);
        three?.dispose();
        three = undefined;
        threeHost.replaceChildren();
        renderer = plan;
        mode = 'plan';
        failed = true;
      }
      loading = false;
    }
    planHost.style.visibility = mode === 'plan' ? 'visible' : 'hidden';
    threeHost.style.visibility = mode === 'three' ? 'visible' : 'hidden';
    paint();
  }

  root.onclick = e => {
    const target = (e.target as HTMLElement).closest<HTMLElement>('[data-pilot]');
    if (!target) return;
    host.focus({ preventScroll: true });
    const kind = target.dataset.pilot, orderId = Number(target.dataset.id);
    switch (kind) {
      case 'exit':
        plan.dispose();
        three?.dispose();
        root.close();
        root.remove();
        return;
      case 'save-exercise':
        saveExercise();
        break;
      case 'resume-exercise': {
        const slot = probe();
        if (slot.kind !== 'ready') break;
        try {
          controller = new PilotController(slice, slot.session);
        } catch {
          feedback = 'invalid';
          break;
        }
        feedback = 'resumed';
        previous = '';
        side.scrollTop = 0;
        paint(false, true);
        return;
      }
      case 'restart':
        if (!confirm(text('Discard this exercise and start over?', '放弃本次练习并重新开始？'))) return;
        controller = new PilotController(slice);
        probe();
        plan.reset();
        three?.reset();
        break;
      case 'lang':
        lang = lang === 'en' ? 'zh' : 'en';
        setLang(lang);
        break;
      case 'plan': case 'three': void switchView(kind); return;
      case 'reset': renderer.reset(); return;
      case 'road': case 'station': case 'inspect': return send({ kind: 'tool', tool: kind });
      case 'undo': case 'clear': case 'rotate': case 'commit': return send({ kind });
      case 'select': return send({ kind, orderId });
      case 'gateway': return send({ kind: 'control', command: { kind, online: !controller.snapshot().view.gatewayOnline } });
      case 'pause': case 'resume': case 'cancel': return send({ kind: 'control', command: { kind, orderId } });
      case 'month': case 'half': return send({ kind: 'advance', months: kind === 'month' ? 1 : 6 });
    }
    paint();
  };
  root.onkeydown = e => {
    if (e.ctrlKey || e.altKey || e.metaKey || (e.key === 'Enter' && e.target instanceof HTMLButtonElement)) return;
    const key = e.key.toLowerCase();
    const action = key === 'r' ? 'rotate' : key === 'enter' ? 'commit' :
      key === 'escape' ? 'clear' : key === 'backspace' ? 'undo' : undefined;
    if (!action) return;
    e.preventDefault();
    send({ kind: action });
  };
  paint();
  host.focus();
  void switchView('three');
}
