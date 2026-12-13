import type { PilotOrder, PilotRefusal } from '@sz/sim-core';
import type { Lang } from '../lang.js';
import type { Snapshot } from './types.js';
import './panels.css';

type Text = (en: string, zh: string) => string;
const n = (value: number) => value.toLocaleString('en-US', { maximumFractionDigits: 1 });
const live = (o: PilotOrder) => o.stage === 'queued' || o.stage === 'working';
const button = (action: string, label: string, id?: number) =>
  `<button type="button" data-pilot="${action}"${id === undefined ? '' : ` data-id="${id}"`}>${label}</button>`;

function reason(code: PilotRefusal, t: Text): string {
  const reasons: Record<PilotRefusal, string> = {
    stale: t('The plan changed. Preview the site again before confirming.', '方案已变更。请重新预览选址再确认。'),
    invalid_point: t('Invalid point. Pick a point inside the site.', '点位无效。请在场地内重新选点。'),
    too_short: t('Extend the road to a second point.', '道路过短。请延伸至第二个点。'),
    zero_length: t('Two points coincide. Undo the last one and move farther away.', '两点重合。请撤销末点，拉开距离再选。'),
    self_intersection: t('Crossing or tight turn. Undo the bend and leave at least 30° between branches.', '道路交叉或转弯过急。请撤销转折点，支路间至少留 30°。'),
    invalid_junction: t('Missed the junction. Pick a node or a point exactly on the centreline.', '交点无效。请选择节点或准确点在道路中心线上。'),
    crossing: t('Crossing without a junction. Turn at a road node or go around.', '交叉处没有路口。请在道路节点转向或绕行。'),
    overlap: t('Overlap. Avoid reserved sites and keep road branches at least 30° apart.', '用地重叠。请避开预留地，道路分支夹角至少为 30°。'),
    excluded: t('Outside buildable land. Move the whole footprint onto open land.', '超出可建范围。请将全部占地移至可建空地。'),
    no_access: t('No access. Clear and start at the gateway or a linked node.', '未接通。请清空后从接入点或相连节点起步。'),
    invalid_rotation: t('Invalid angle. Rotate the station by a quarter turn.', '角度无效。请将电站旋转 90°。'),
    unknown_edge: t('No road selected. Place beside a queued or built road.', '未选中道路。请移至已排队或已建道路旁。'),
    entrance_miss: t('Entrance misses the kerb. Rotate toward the road and move closer.', '入口未接到路缘。请转向道路并靠近。'),
    finance: t('Short of funds. Shorten the road or cancel unfinished work.', '资金不足。请缩短道路或取消未完工程。'),
    forex: t('Short of US dollars. Cancel an unstarted station to reclaim its dollars.', '美元不足。可取消未开工的电站以收回外汇。'),
    unknown_order: t('Order not found. Select a current order below.', '找不到工单。请从下方队列重新选择。'),
    not_live: t('Order closed. Select a queued or active order.', '工单已结束。请选择排队或施工中的工单。'),
    has_dependents: t('Other works need this road. Cancel dependent orders first.', '其他工程依赖此路。请先取消相关工单。'),
  };
  return reasons[code];
}

function draft(s: Snapshot, t: Text): string {
  const p = s.preview?.kind === 'road' && s.preview.points.length < 2 ? undefined : s.preview;
  const road = s.tool === 'road';
  const fixed = road ? s.points.length >= 2 : s.pinned;
  const issue = s.refusal ?? (p && !p.ok ? p.code : undefined);
  const guides: Record<NonNullable<Snapshot['guide']>, string> = {
    axis: t('Aligned with the guide.', '已对齐引导线。'),
    node: t('Snapped to node.', '已吸附至节点。'),
    rotate: t('Press R to face the road.', '按 R 将入口转向道路。'),
    attached: t('Entrance attached.', '入口已接通。'),
    nearer: t('Move nearer the road.', '请靠近道路。'),
  };
  const instruction = road && !s.points.length && s.view.edges.length
    ? t('To extend the network, start at a road node.', '如需延伸路网，请从道路节点起步。')
    : road
    ? !s.points.length
      ? t('Click the gateway, then the target 400 m north. Nodes snap within 8 m.', '先点接入点，再点北侧 400 米处的目标。距节点 8 米内自动吸附。')
      : fixed
        ? t('Double-click the last point or press Enter to confirm. Click elsewhere to extend.', '双击末点或按 Enter 确认。点击别处可延伸。')
        : t('Click to add a bend or double-click the endpoint to confirm. Aim north for the example route.', '单击添加转折点，双击终点确认。示例路线向北延伸。')
    : s.view.stations.length && !p
      ? t('Select a queued order to inspect it, or hover to plan another station.', '选择工单查看详情，或移动鼠标规划另一座电站。')
    : s.pinned
      ? t('Click to move the station. The entrance must touch the road edge.', '点击可移动电站。入口须紧贴路缘。')
      : t('Hover beside the road, rotate the entrance toward it, then click to pin. East side: face west.', '移到路旁，将入口转向道路，再点击定位。放在路东侧时，入口朝西。');
  const controls = road
    ? (s.points.length ? button('undo', t('Undo', '撤销')) : '')
    : button('rotate', t('Rotate ↻', '旋转 ↻'));
  const shape = p?.kind === 'road' ? `${n(p.length)} × ${p.width} m`
    : p?.kind === 'power_station' && p.dependency !== undefined
      ? t(`Road #${p.dependency} · edge #${p.edgeId}`, `道路 #${p.dependency} · 路段 #${p.edgeId}`) : '';
  return `<section>
    <h3>${road ? t('Road draft', '道路草案') : t('Power station draft', '电站草案')}
      <small>${road ? t(`${s.points.length} fixed`, `已定 ${s.points.length} 点`)
        : `${s.rotation * 90}° · ${s.pinned ? t('Pinned', '已定位') : t('Preview', '预览')}`}</small></h3>
    <p>${instruction}</p>
    ${shape || s.guide ? `<p class="pp-guide">${[shape, s.guide && guides[s.guide]].filter(Boolean).join(' · ')}</p>` : ''}
    ${p ? `<dl>
      <div><dt>${t('Cost as built', '随施工支付')}</dt><dd>¥${n(p.cost)}</dd></div>
      <div><dt>${t('Due on confirm', '确认时支付')}</dt><dd>US$${n(p.forexUsd)}</dd></div>
      <div><dt>${t('Work units', '工程量')}</dt><dd>${n(p.units)}</dd></div>
      <div><dt>${t('Crew / month', '每月施工量')}</dt><dd>${n(p.crewPerMonth)}</dd></div>
    </dl><p>${t(`${n(p.months)} mo at full crew, excluding waits`, `满员施工 ${n(p.months)} 个月，不含等待时间`)}</p>` : ''}
    ${issue ? `<p class="pp-alert" role="alert">${reason(issue, t)}</p>` :
      p?.ok ? `<p class="pp-guide">${s.canCommit ? t('Ready to build', '可以下单') : t('Valid · click to fix', '可建 · 点击定位')}</p>` : ''}
    ${controls || s.canCommit ? `<div class="pp-actions">${controls}
      ${s.points.length || s.pinned ? button('clear', t('Clear', '清空')) : ''}
      ${s.canCommit ? button('commit', t('Confirm', '确认下单')) : ''}</div>` : ''}
  </section>`;
}

function nextStep(s: Snapshot, t: Text): string {
  const { view: v } = s;
  const supplied = v.power.deliveredKw >= v.scenario.demandKw;
  const paused = v.queue.find(o => live(o) && o.paused);
  const [step, title, action] = !v.gatewayOnline
    ? ['!', t('Restore road access', '恢复通行'), button('gateway', t('Reconnect', '重新接通'))]
    : supplied
      ? ['✓', t('Demand met', '用电需求已满足'), '']
      : !v.edges.length
        ? ['1', t('Draw from the gateway', '从接入点修路'), s.tool === 'road' ? '' : button('road', t('Road', '道路'))]
        : !v.stations.length
          ? ['2', t('Attach a power station', '连接电站'), s.tool === 'station' ? '' : button('station', t('Place', '放置'))]
          : paused
            ? ['3', t(`Resume order #${paused.id}`, `继续工单 #${paused.id}`), button('resume', t('Resume', '继续'), paused.id)]
            : ['3', t('Advance time with +1 or +6', '用 +1 或 +6 推进时间'), ''];
  return `<div class="pp-step"><b>${step}</b><strong>${title}</strong>${action}</div>`;
}

function queue(s: Snapshot, t: Text): string {
  const v = s.view;
  const rows = v.queue.map(o => {
    const selected = o.id === s.selected;
    const station = v.stations.find(a => a.orderId === o.id);
    const dep = station?.dependency ?? o.dependency;
    const access = station ? v.edges.find(e => e.id === station.edgeId)?.connected : undefined;
    const waiting = live(o) && (!v.gatewayOnline || access === false || (access === undefined && o.waiting === 'access'));
    const state = o.stage === 'cancelled' ? t('Cancelled', '已取消')
      : o.stage === 'done' ? (station?.connected && v.power.deliveredKw > 0 ? t('Supplying', '供电中')
        : station && !station.connected ? t('Built · offline', '已建 · 离线') : t('Built', '已建'))
      : o.paused ? t('Paused', '已暂停')
      : waiting ? t('Needs access', '等待通路')
      : o.waiting === 'finance' ? t('Needs funds', '等待资金')
      : o.waiting === 'capacity' ? t('Needs crew', '等待施工队')
      : o.waiting === 'frozen' ? t('Frozen', '冻结')
      : o.stage === 'working' ? t('Building', '施工中') : t('Queued', '排队中');
    const progress = `${n(o.unitsDone)} / ${n(o.unitsTotal)}`;
    const detail = selected ? `<div class="pp-detail">
      <p>${t('Spent', '已付')} ¥${n(o.spent)} / ¥${n(o.budget)}</p>
      ${station ? `<p>${t('Edge', '路段')} #${station.edgeId} · ${n(station.along)} m · ${n(station.capacityKw)} kW</p>` : ''}
      ${live(o) ? `<div class="pp-actions">
        ${o.paused ? button('resume', t('Resume', '继续'), o.id) : button('pause', t('Pause', '暂停'), o.id)}
        ${button('cancel', t('Cancel order', '取消工单'), o.id)}</div>
        <p>${t('Spent yuan stay spent.', '已付工程款不退。')}${station ? t(' Dollars refunded only before work starts.', '仅开工前退还外汇。') : ''}</p>` : ''}
    </div>` : '';
    return `<article class="${selected ? 'pp-selected' : ''}">
      <button type="button" data-pilot="select" data-id="${o.id}" aria-pressed="${selected}">
        <span>#${o.id} ${o.kind === 'road' ? t('Road', '道路') : t('Power station', '电站')}</span>
        <strong>${state}</strong>
        <progress max="${o.unitsTotal || 1}" value="${o.unitsDone}"></progress><small>${progress}</small>
      </button>
      ${dep !== undefined && o.stage !== 'cancelled' ? button('select', `↳ ${t('Access via road', '经由道路')} #${dep}`, dep) : ''}
      ${detail}
    </article>`;
  }).join('');
  return `<section><h3>${t('Works queue', '工程队列')}<small>${t('Select to inspect', '点击查看')}</small></h3>
    ${rows || `<p>${t('Confirm a draft to queue work.', '确认草案后，工程将在此排队。')}</p>`}</section>`;
}

function supply(s: Snapshot, t: Text): string {
  const { gatewayOnline, scenario, power } = s.view;
  return `<section>
    <h3>${t('Power delivered', '实际供电')}<small>${t('Load', '负荷')} · kW</small></h3>
    <div class="pp-load"><strong>${n(power.deliveredKw)}</strong> / ${n(scenario.demandKw)}
      <progress max="${scenario.demandKw}" value="${power.deliveredKw}"></progress></div>
    <dl>
      <div><dt>${t('Built nameplate', '已建装机')}</dt><dd>${n(power.nameplateKw)} kW</dd></div>
      <div><dt>${t('Connected', '已接通')}</dt><dd>${n(power.connectedKw)} kW</dd></div>
    </dl>
    <div class="pp-actions"><strong>解放路 Jiefang Rd · ${gatewayOnline ? t('Online', '在线') : t('Offline', '离线')}</strong>
      ${button('gateway', gatewayOnline ? t('Disconnect', '断开') : t('Reconnect', '接通'))}</div>
    <p>${gatewayOnline ? t('Only completed roads carry access.', '仅已建成的道路可通行。')
      : t('Work and supply stop. Reconnect to restore access.', '施工和供电中断。请重新接通以恢复通行。')}</p>
  </section>`;
}

export function panels(s: Snapshot, lang: Lang): string {
  const t: Text = (en, zh) => lang === 'zh' ? zh : en;
  return `<div class="pp">${nextStep(s, t)}
    ${s.tool !== 'inspect' ? draft(s, t) : s.refusal ? `<p class="pp-alert" role="alert">${reason(s.refusal, t)}</p>` : ''}
    ${queue(s, t)}${supply(s, t)}</div>`;
}
