/**
 * The UI's own strings (phase1-slice.md §11.1), each with an English and a Simplified Chinese entry; the UI shows one
 * of them (src/lang.ts). They name mechanics only: no dates, figures, names or claims. Content names (events,
 * investors, projects, teams, areas, leaders, zones) come from content, never from here.
 */
import type { LocalizedString, ValidationCode } from '@sz/sim-core';
import type { ThemeId } from './chapters.js';

export type L = LocalizedString;
const l = (zh: string, en: string): L => ({ zh, en });

export const ROAD_ACCESS = {
  find: l('查找已通道路', 'Find road access'),
  road: l('从框选格起修', 'Start at the outlined cell'),
  station: l('建议电厂位置（框选格）', 'Suggested site: outlined cell'),
  none: l('附近未找到可用位置。请另选一处再试。', 'No suitable start found nearby. Select another area and try again.'),
  wait: l('若依赖计划中的道路，等候通路的时间不计入预计工期。',
    'Waiting for a queued road can add time beyond the construction estimate.'),
};

export const REVIEW = {
  quick: l('快速', 'Quick'), road: l('逐点绘制', 'Draw by points'), station: l('选址并确认', 'Pin & review'),
  quickRoad: l('点击或拖动，松开即加入计划。', 'Click or drag to queue on release.'),
  quickStation: l('点击即加入计划，自动选路。', 'Click to queue; auto-pick road.'),
  draw: l('点击定点，双击终点加入计划。', 'Click points. Double-click to queue.'),
  pin: l('点击选址或移动，按 R 切换相邻道路，再确认。', 'Click to pin or move. R selects an adjacent road.'),
  choose: l('R 只切换相邻道路，不旋转电厂。', 'R changes the adjacent road only, not the station’s orientation.'),
  bend: l('每段先横后竖。新路须与已有、在建或计划中的道路共边。', 'Each leg runs east/west first. Join a built, unfinished or queued road along a side.'),
  fixed: l('已定路线', 'Fixed route'), site: l('电厂选址', 'Station site'),
  undo: l('撤销', 'Undo'), queue: l('加入计划', 'Queue'), cycle: l('下一条路', 'Next road'),
  backspace: l('退格键', 'Backspace'), enter: l('回车键', 'Enter'), escape: l('退出键', 'Escape'),
  changed: l('方案有变，请核对后再确认。', 'Draft changed. Check it before queuing again.'),
  fixRoad: l('请接到道路，或撤销后改线。', 'Extend to a road or undo and reroute.'),
  fixStation: l('请点击空格重新选址。', 'Click an empty cell to pin again.'),
  total: l('工程合计', 'Work total'), orders: l('工单', 'Orders'), cells: l('施工格', 'Work cells'),
  duration: l('最长工单（月）', 'Longest order (months)'),
  generation: l('完工后电力并入全市，供电还需配电。', 'Adds to the city pool on completion. Delivery requires distribution.'),
  north: l('北', 'North'), east: l('东', 'East'), south: l('南', 'South'), west: l('西', 'West'),
  only: l('只有一条相邻道路。', 'Only one adjacent road.'),
  placeholder: l('暂用厂址占位。', 'Site placeholder.'),
  built: l('已建成', 'Built'), queued: l('已排队', 'Queued'), unfinished: l('在建', 'Unfinished'), missing: l('缺路', 'Missing road'),
  waiting: l('等待通路', 'Waiting for access'), upgrade: l('升级原路', 'Upgrade'),
};

export const PLACEMENT = {
  allowed: l('可加入计划', 'Can queue'),
  built: l('已通路', 'Built access now'),
  queued: l('等本季计划的道路建到', 'Wait for queued road at'),
  unfinished: l('等在建道路', 'Wait for road'),
  missing: l('未接路。请修路到地块一侧，不能只接对角。', 'No connection. Extend a road to a side, not a corner.'),
  frontage: l('可通过区块临路面施工，但尚未直接接路。', 'Work can start via zone frontage. No direct road yet.'),
  start: l('起点', 'Start'),
  generation: l('全市新增发电容量', 'City generation'),
  delivery: l('配电容量（不发电）', 'Delivery only'),
  estimate: l('接通后按足额人力、资金和材料估算，不含等待。', 'After access, with full crews, funds and materials. Excludes waits.'),
  lost: l('撤销后，下列工程将失去道路连接，请补路。', 'These works will lose their road link. Reconnect them.'),
  invalid: l('剩余计划将无法提交。请先撤销或重画后续道路。', 'The remaining queue cannot be submitted. Remove or redraw dependent roads.'),
  confirm: l('保留其他工程，仍撤销这条道路？', 'Remove this road and keep the other orders?'),
};

/** Titles of the cards that systems raise (events' cards are named in content). */
export const SYSTEM_CARDS: Readonly<Record<string, L>> = {
  'leader.shortcut': l('领导的捷径', "The leader's shortcut"),
  'fiscal.project_loan': l('银行项目贷款', 'The project loan'),
  'fiscal.deficit': l('财政赤字', 'The deficit'),
  'review.annual': l('年度考核', 'The annual review'),
  'climate.failure': l('被撤职', 'Removed from office'),
  'review.recalled': l('被省里召回', 'Recalled by the province'),
};

/** Options shared by several cards. Event options are named in content first. */
export const OPTIONS: Readonly<Record<string, L>> = {
  noted: l('知道了', 'Noted'),
  decline: l('拒绝', 'Decline'),
  take: l('接受贷款', 'Take the loan'),
  borrow_short: l('短期借款', 'Borrow short-term'),
  use_land_money: l('动用土地收入', 'Use land money'),
  austerity: l('削减开支', 'Cut spending'),
};
export const ACCEPT_ZONE = l('接受，落户：', 'Accept, sited in');
export const ACCEPT_PREMISES = l('接受，用现有厂房：', 'Accept, in existing premises in');
export const ZONE = l('区块', 'Zone');
export const NEW_ZONE = l('新区块', 'New zone');
export const LOAN_KIND: Readonly<Record<string, L>> = { project: l('项目贷款', 'Project loan'), short: l('短期借款', 'Short-term loan') };
export const AREA = l('片区', 'Area');

export const LAND_USE: Readonly<Record<string, L>> = {
  industrial: l('工业', 'Industrial'), residential: l('居住', 'Residential'), commercial: l('商业', 'Commercial'),
  reserve: l('储备', 'Reserve'), park: l('公园', 'Park'), civic: l('机关院落', 'Civic'),
};
export const ENFORCEMENT: Readonly<Record<string, L>> = { low: l('低', 'Low'), medium: l('中', 'Medium'), high: l('高', 'High') };
/** R10d (phase1-slice §5.13): the import quota setting. */
export const IMPORT_QUOTA: Readonly<Record<string, L>> = {
  strict: l('从严审批', 'Strict approval'), balanced: l('按常规审批', 'Standard approval'), open: l('从宽审批', 'Lenient approval'),
};
export const PERMIT: Readonly<Record<string, L>> = { loose: l('宽松', 'Loose'), standard: l('一般', 'Standard'), strict: l('严格', 'Strict') };
export const PRIORITY: Readonly<Record<string, L>> = { high: l('优先', 'High'), normal: l('正常', 'Normal'), low: l('靠后', 'Low') };
export const POP_KIND: Readonly<Record<string, L>> = {
  villager: l('村民', 'Villagers'), urban_resident: l('城镇居民', 'Town residents'),
  migrant_factory: l('外来工人', 'Factory migrants'), migrant_construction: l('建筑工人', 'Construction migrants'),
  hk_manager: l('港方管理人员', 'Hong Kong managers'), skilled: l('技术人员家庭', 'Skilled families'),
};
export const SECTOR: Readonly<Record<string, L>> = {
  state: l('国营单位', 'State units'), farming_fishing: l('农渔业', 'Farming and fishing'), factory: l('工厂', 'Factories'),
  construction: l('建筑', 'Construction'), services: l('服务业', 'Services'),
};
export const OBLIGATION: Readonly<Record<string, L>> = {
  baseline: l('基本支出', 'Baseline'), debt_service: l('还本付息', 'Debt service'), payroll: l('工资', 'Payroll'),
  service: l('公共服务', 'Services'), maintenance: l('维护', 'Maintenance'), compensation: l('征地补偿', 'Land compensation'), transfer: l('转移支付', 'Transfers'),
  arrears: l('拖欠', 'Arrears'),
};
export const INDICATOR: Readonly<Record<string, L>> = {
  exports_usd: l('出口（美元）', 'Exports (USD)'), forex_earned_usd: l('留成外汇（美元）', 'Forex earned (USD)'),
  foreign_firm_jobs: l('外资企业岗位', 'Jobs at foreign firms'), projects_completed: l('完工项目', 'Projects completed'),
  order_check: l('违建比例（可见）', 'Illegal floor share (visible)'),
};
/** R20: the reasons an annual review can be vetoed, in the player's language. */
export const VETO_REASON: Readonly<Record<string, L>> = {
  sweep_caught: l('突击检查发现扫荡行动', 'The unannounced inspection caught the sweep'),
  order_check: l('火灾致违建检查不合格', 'The fire failed the order check'),
  leader_corruption: l('领导牵涉捷径', "A leader's entangled shortcut"),
};
/** R13 B3: the GDP by sector the Economy drawer shows; construction is a part of secondary. */
export const GDP_SECTOR: Readonly<Record<string, L>> = {
  primary: l('第一产业', 'Primary'), secondary: l('第二产业', 'Secondary'),
  tertiary: l('第三产业', 'Tertiary'), construction: l('其中建筑业', 'of which construction'),
};
/** R13 B3: migrants' mood, banded for the Politics drawer. */
export const MOOD: Readonly<Record<'low' | 'mid' | 'high', L>> = {
  low: l('低落', 'low'), mid: l('一般', 'fair'), high: l('稳定', 'steady'),
};
/** needs-and-mood §6, §8: a group's mood in one word, and the six needs. */
export const PEOPLE_MOOD: Readonly<Record<'low' | 'mid' | 'high', L>> = { low: l('不满', 'Unhappy'), mid: l('凑合', 'Getting by'), high: l('满意', 'Content') };
/** needs-and-mood §14: what the living scale's bands are called, by the level each starts at. */
export const LIVING: readonly { from: number; word: L }[] = [
  { from: 1, word: l('贫困', 'Poor') }, { from: 5, word: l('温饱', 'Fed and clothed') }, { from: 9, word: l('宽裕', 'Comfortable') },
  { from: 13, word: l('小康', 'Well-off') }, { from: 17, word: l('殷实', 'Prosperous') }, { from: 21, word: l('富裕', 'Rich') }, { from: 25, word: l('豪富', 'Very rich') }];
export const NEED: Readonly<Record<string, L>> = {
  work: l('工作', 'Work'), housing: l('住房', 'Housing'), school: l('上学', 'Schools'), health: l('看病', 'Health care'),
  leisure: l('休闲', 'Leisure'), culture: l('文化', 'Culture'),
};
export const ROLE: Readonly<Record<string, L>> = { secretary: l('书记', 'Secretary'), mayor: l('市长', 'Mayor') };
export const TRAIT: Readonly<Record<string, L>> = { deal_maker: l('善于谈判', 'Deal-maker'), cautious: l('谨慎', 'Cautious') };
export const RISK: Readonly<Record<'low' | 'medium' | 'high', L>> = { low: l('低', 'low'), medium: l('中', 'medium'), high: l('高', 'high') };
export const STAGE: Readonly<Record<string, L>> = {
  committed: l('已立项', 'Committed'), building: l('施工中', 'Building'), stalled: l('停工', 'Stalled'),
  done: l('完工', 'Done'), cancelled: l('取消', 'Cancelled'),
};
export const VILLAGE_CHOICE: Readonly<Record<string, L>> = {
  'project.village_upgrade': l('改造村屋', 'Improve it'), 'project.village_clearance': l('直接清拆违建', 'Clear it now'),
  'project.village_rehousing': l('先安置，再清拆', 'Rehouse first, then clear'),
};
export const WAITING: Readonly<Record<string, L>> = {
  capacity: l('等施工力量', 'waiting for crews'), finance: l('等资金', 'waiting for money'),
  mobilization: l('等进场', 'mobilising'), frozen: l('冻结', 'frozen'),
  rooms: l('等空房', 'waiting for rooms'), paused: l('已暂停', 'paused'), access: l('道路未通', 'no road access'),
};

// ---- R5: the planning map (§11.2) ----

/** The constraint ladder's rungs, as the inspector's "Held back by" names them. */
export const RUNG: Readonly<Record<string, L>> = {
  unbuildable: l('不可建设用地', 'Unbuildable land'), unzoned: l('未规划', 'Not zoned'),
  not_queued: l('未安排三通一平', 'No site formation ordered'), waiting: l('工程在等待', 'Works waiting'),
  no_frontage: l('不临路：三通一平无法开工', 'No road frontage: site formation cannot start'),
  servicing: l('三通一平进行中', 'Site formation under way'),
  utility: l('企业用电不足', 'Not enough power for its firms'), low_demand: l('需求不足', 'Low demand'),
  building: l('正在建设', 'Building under way'), active: l('无：已在运转', 'Nothing: active'),
};
export const ORDER_KIND: Readonly<Record<string, L>> = {
  service: l('三通一平工程', 'Site formation order'), park: l('修公园', 'Park works'), upgrade: l('加密改造', 'Density works'), road: l('道路', 'Road'), structure: l('设施', 'Structure'),
};
/** A works order's name: laying out a park and raising a block's ground are service orders too. */
export const orderKind = (o: { kind: string; park?: true; upgrade?: true }): L =>
  ORDER_KIND[o.park ? 'park' : o.upgrade ? 'upgrade' : o.kind] ?? { zh: o.kind, en: o.kind };
export const ORDER_STAGE: Readonly<Record<string, L>> = {
  queued: l('排队中', 'Queued'), working: l('施工中', 'Working'), done: l('完工', 'Done'), cancelled: l('已取消', 'Cancelled'),
};
export const STRUCTURE: Readonly<Record<string, L>> = {
  water_source: l('水源', 'Water source'), power_source: l('电源', 'Power source'), facility: l('公共设施', 'Facility'),
  power_substation: l('变电站', 'Substation'), power_station: l('电厂', 'Power station'),
};
export const FACILITY: Readonly<Record<string, L>> = { school: l('学校', 'School'), clinic: l('诊所', 'Clinic'), hospital: l('医院', 'Hospital'),
  park: l('小公园', 'Small park'), library: l('图书馆', 'Library'), cultural_centre: l('文化中心', 'Cultural centre') };
/** needs-and-mood §7: what a facility's capacity counts. */
export const FACILITY_UNIT: Readonly<Record<string, L>> = { school: l('个学位', 'places'), clinic: l('人次/月', 'visits a month'), hospital: l('人次/月', 'visits a month'),
  park: l('人', 'people'), library: l('人', 'people'), cultural_centre: l('人', 'people') };
/** needs-and-mood §4: who a residential zone is for. */
export const HOUSING_FOR: Readonly<Record<string, L>> = { workers: l('工人宿舍', 'Worker dormitories'), family: l('家庭住宅', 'Family flats') };
/** zoning-and-redevelopment.md §6.1: a block, read from top to bottom. */
export const PLANNED_FOR: Readonly<Record<string, L>> = {
  industrial: l('工厂', 'Factories'), residential: l('工人宿舍', 'Worker dormitories'), commercial: l('商铺', 'Shops'),
  reserve: l('留着以后用', 'Held for later'), park: l('公园', 'Park'), civic: l('机关院落', 'Government compound'),
};
export const FLOOR_USE: Readonly<Record<string, L>> = {
  factory: l('厂房', 'Factories'), dormitory: l('宿舍', 'Dormitories'), shop: l('商铺', 'Shops'), residential_owner: l('家庭住宅', 'Family flats'),
  residential_rental: l('出租房', 'Rented rooms'), workshop: l('作坊', 'Workshops'), office: l('办公楼', 'Offices'),
  warehouse: l('仓库', 'Warehouses'), vacant: l('空楼', 'Empty floors'),
};
export const BLOCK = {
  hectares: l('公顷', 'hectares'), plan: l('规划', 'Plan'), density: l('密度', 'density'), onSite: l('现状', 'On site'), room: l('余量', 'Room'),
  nothing: l('还没有楼房', 'Nothing built yet'), building: l('在建', 'being built'), left: l('还能建', 'left to build'),
  nearlyFull: l('快满了：还剩', 'Nearly full:'), prepared: l('已平整', 'Prepared'), of: l('共', 'of'),
  noRoom: l('现在还不能建', 'No room yet'),
  estimated: l('旧存档没有记下每栋楼的位置，这里是估计。', 'This older save did not record where each building stands, so the places are estimated.'),
  mismatch: l('规划改了，楼没拆。这里还有', 'The plan has changed, the buildings have not. Still here:'),
  open: l('地方够，等有人来建。', 'There is space. Builders come when they need it.'),
  noRoad: l('没有路通到这里，盖不了楼。', 'No road reaches it, so nobody can build.'),
  unprepared: l('场地还没平整。用“平整场地”工具安排。', 'The ground is not prepared yet. Order it with the Form site tool.'),
  prepareMore: l('平整好的地用满了，剩下的还没平整。', 'The prepared ground is full. The rest still needs site work.'),
  atLimit: l('到了密度上限。', 'Held back by the density limit.'),
  power: l('有地方，但电不够。', 'There is space, but not enough power.'),
  fewFirms: l('有地方，但眼下来找厂房的企业不多。', 'There is space, but few firms are looking for a factory.'),
  fewShoppers: l('有地方，但顾客还不够多，没人再开店。', 'There is space, but not enough customers for more shops.'),
  bedsEnough: l('有地方，但附近的床位还够住。', 'There is space, but workers nearby still have beds.'),
  noFamilies: l('有地方，但没有家庭在等房。', 'There is space, but no family is waiting for a flat.'),
  protected: l('受保护，不会在这里盖楼。', 'Protected. Nothing gets built here.'),
  reserve: l('留着的地，没人会来盖楼。', 'Held back. Nobody builds here.'),
  thisHectare: l('这一公顷', 'This hectare'), allows: l('最多可建', 'may hold up to'), details: l('本格详情', 'Details for this square'),
  help: l('怎么看这块地', 'How to read this'),
  thisTurn: l('本回合已安排', 'Ordered this turn'), undo: l('撤回', 'Undo'), underway: l('正在施工', 'Under way'),
  prepare: l('平整剩下的地', 'Prepare the rest'), raise: l('把地改造到规划密度', 'Raise the ground to the plan'), layOut: l('动工修公园', 'Lay out the park'),
} as const;
/** zoning-and-redevelopment.md §4.2: making a block denser, or the other way. */
export const DENSITY = {
  open: l('改密度', 'Change density'), close: l('先不改', 'Not now'), pick: l('改成多密？', 'How dense should it be?'), current: l('现在', 'now'),
  holds: l('这块地最多能盖', 'The block may hold'), planOnly: l('只改规划', 'Plan only'), build: l('改规划并动工', 'Plan and build'),
  planFree: l('只在图上改。现有的地还按老密度算，等你出钱改造。', 'A mark on the map. The ground still counts at its old density until you pay to raise it.'),
  planLower: l('以后少盖。已有的楼一栋不拆，花过的钱不退。', 'Less gets built from now on. No building comes down, and nothing spent comes back.'),
  planEnough: l('这块地早就平整到这个密度了，改了马上算数。', 'The ground is already prepared for this, so it counts at once.'),
  planBare: l('地还没平整。之后平整时按新密度算价。', 'The ground is not prepared yet. Site work will be priced at the new density.'),
  buildDoes: l('把水管、电线和道路加大，地才撑得起更高的楼。施工时老楼照常用。', 'Bigger pipes, lines and roads, so the ground can carry more floor. The block stays in use meanwhile.'),
  months: l('个月左右', 'months or so'), nobody: l('楼都照常用，谁也不用搬。', 'Every building stays open. Nobody is moved.'),
  unlock: l('还没开放', 'Not open yet'),
} as const;
/** zoning-and-redevelopment.md §4.4: a block's shape. */
/** zoning-and-redevelopment.md §4.3: a new plan for a block, and moving its factories out. */
export const CHANGE = {
  open: l('改用途', 'Change use'), to: l('改成什么？', 'What should it be?'), now: l('现在', 'now'), howMuch: l('改多少？', 'How much of it?'),
  all: l('整块', 'All of it'), part: l('只改一部分', 'Only a part'), dragHint: l('在这块地里拖着圈，可以圈几次。', 'Drag inside the block. You can drag more than once.'),
  picked: l('公顷已圈出', 'hectares marked'), again: l('重新圈', 'Start over'), notHere: l('只能在这块地里圈', 'Drag inside this block'), busy: l('这里正在施工，等完工再改', 'Works are under way here. Wait until they are done'),
  planOnly: l('只改规划', 'Plan only'), ownBlock: l('划成单独一块', 'Make it a block of its own'), move: l('请工厂搬走', 'Move the factories out'),
  planDoes: l('楼都留着，厂照开。以后新盖的才按新规划来。', 'Every building stays and every factory runs on. Only what is built from now on follows the new plan.'),
  splitDoes: l('用途不变。分开以后可以单独改密度、改用途。', 'Its use stays the same. After that you can change its density or its use by itself.'),
  firms: l('家工厂', 'factories'), jobs: l('个工位', 'jobs'), goTo: l('搬去', 'move to'), more: l('等地', 'and others'),
  shut: l('停工至少', 'Shut for at least'), months: l('个月', 'months'),
  shops: l('商铺', 'of shops'), after: l('大约', 'open in about'), toAbout: l('到', ' to '), rooms: l('宿舍不动，工人照住。', 'The workers\' rooms stay.'),
  slower: l('要等多久，看施工队忙不忙。', 'How long depends on how busy the builders are.'),
  short: l('平整好的工业用地还差', 'Prepared factory land is short by'), shortFix: l('先在别处平整工业用地，或者少改一点。', 'Prepare factory land somewhere else first, or mark a smaller part.'),
  tooDear: l('比手上的钱还多。', 'This is more than you have.'),
  customers: l('客人还撑得起多少商铺：', 'Shops the customers can still fill:'), empty: l('再多就空着。', 'The rest would stand empty.'),
  roomElsewhere: l('现有商业区还能盖：', 'Room left in your shop blocks:'), stillBuilding: l('家还在盖的厂会留下。', 'factories still going up will stay.'),
  close: l('先不改', 'Not now'), nothing: l('这里没有开着的工厂。', 'There is no open factory here.'),
} as const;
export const SHAPE = {
  open: l('改形状', 'Edit shape'), add: l('加地', 'Add land'), trim: l('减地', 'Trim land'), done: l('改好了', 'Done'),
  addHint: l('从这块地的边上往外拖。只有连着的空地会加进来，不花钱。', 'Drag outward from the edge of the block. Only free land that touches it joins, and it costs nothing.'),
  trimHint: l('在这块地里拖。有楼的、开工的留下，空着的划出去。', 'Drag inside the block. Hectares with buildings or works stay; empty ones leave the plan.'),
  nothingToAdd: l('这里没有连着这块地的空地', 'No free land here touches the block'),
  nothingToTrim: l('这里不在这块地里', 'That is outside the block'),
  allBuilt: l('这里都盖了楼或开了工，得留在这块地里', 'Everything here has buildings or works, so it stays in the block'),
  wholeBlock: l('要整块取消，请用“撤销”工具', 'To remove the whole block, use the Erase tool'),
  stay: l('公顷有楼或在施工，留在原处', 'hectares have buildings or works and stay'),
} as const;
/** zoning-and-redevelopment.md §3.3: parks. */
export const PARK = {
  open: l('公园，已开放', 'Park, open'), planned: l('规划中的公园', 'Planned park'), laying: l('公园在修', 'Park being laid out'),
  now: l('现况', 'Now'), opened: l('已开放', 'Open'), visitors: l('每月可供休闲', 'People it serves'), upkeep: l('每月养护', 'Upkeep a month'),
  onlyPlan: l('还只是图上的公园。没人来，也不用养护。', 'Only a plan so far: no visitors, and nothing to keep up.'),
  noGate: l('没有路通到这里。修条路挨着它，公园才开得了门。', 'No road reaches it. Build one beside it and the park has its gate.'),
  running: l('开着，天天有人来。', 'Open, and people come every day.'),
  partly: l('开了一部分，剩下的还要动工。', 'Partly open. The rest still has to be laid out.'),
  notes: l('一条路通到边上就够了。划在图上不花钱，动工才花钱，开放后每月要养护。', 'One road at its edge is enough. The plan is free, the works cost money, and an open park costs a little every month.'),
} as const;
/** R8d (§5.12): the road tiers. */
/** R8b (§5.3): zone intensity tiers. */
export const INTENSITY: Readonly<Record<string, L>> = { low: l('低', 'Low'), standard: l('标准', 'Standard'), high: l('高', 'High') };
/** R11.1: one brief line for the selected tier; the long form is in the hover title and the details switch. */
export const INTENSITY_BRIEF: Readonly<Record<string, L>> = {
  low: l('低：每平方米楼面最省电，占地最多。', 'Low: least power per m², most land.'),
  standard: l('标准：造价、土地和用电都居中。', 'Standard: balanced cost, land and power.'),
  high: l('高：每平方米楼面最省钱，但需要大道。', 'High: least money per m², but needs an avenue.'),
};
export const INTENSITY_DETAIL: Readonly<Record<string, L>> = {
  low: l('低强度：每平方米楼面最省电，但占地最多。', 'Low: the least power per m² of floor, but the most land.'),
  standard: l('标准强度：造价、用地和用电都居中。', 'Standard: balanced cost, land and power.'),
  high: l('高强度：每平方米楼面最省钱，但需要大道，用电也更多。', 'High: the least money per m² of floor, but it needs an avenue and more power.'),
};
export const ROAD_CLASS: Readonly<Record<string, L>> = { track: l('土路', 'Track'), street: l('街道', 'Street'), avenue: l('大道', 'Avenue') };
/** R11.1: the selected works pace, one brief line. */
export const PACE_BRIEF: Readonly<Record<string, L>> = {
  normal: l('正常：按标准施工力量和单价。', 'Normal: standard crew and cost per unit.'),
  push: l('加快：进度更快，单位造价更高。', 'Push: faster, more expensive per unit.'),
  all_out: l('全力：最快，单位造价最高。', 'All-out: fastest, most expensive per unit.'),
};
/** A cell's works stage, and the stage of a zoned cell with no works. */
export const WORK_STAGE: Readonly<Record<string, L>> = {
  zoned: l('已规划，未安排工程', 'Zoned, no works'), planned: l('已安排', 'Planned'),
  servicing: l('平整中', 'Forming'), serviced: l('已平整', 'Formed'),
};
export const TOOL: Readonly<Record<string, L>> = {
  select: l('查看', 'Inspect'), road: l('道路', 'Roads'), zone: l('规划', 'Zones'), service: l('平整土地', 'Form site'),
  shape: l('改形状', 'Edit shape'), change: l('改用途', 'Change use'), erase: l('撤销', 'Erase / cancel'), power: l('变电站', 'Substation'), station: l('电厂', 'Power station'), facility: l('公共设施', 'Facilities'),
  bus: l('公交', 'Buses'),
};
/** What each tool does, shown in its flyout. */
export const TOOL_HINT: Readonly<Record<string, L>> = {
  select: l('点击地块查看', 'Click a cell to inspect it'),
  road: l('拖画道路（先横后竖）。新路须与原路共边，不能只接角。可接在建或已排队的道路，待接点建成后开工。与旧路并排时只在两端相接；从一条路拖到旁边那条，即可接通。',
    'Drag across, then vertically. Connect by a side, not a corner. You can extend even a queued or unfinished road. Crews wait for the connection to be built. A road drawn beside another joins it only at the two ends. Drag from one to the other to join them.'),
  zone: l('拖出一个矩形：划区并安排三通一平', 'Drag a rectangle: zone it and order its site formation'),
  service: l('点击区块安排三通一平；拖动只平整拖过的格', 'Click a zone to order its site formation; drag to form only the cells you drag over'),
  shape: l('拖画来增减这块地', 'Drag to add land to the block or trim it'),
  change: l('选新用途，可以只改一部分', 'Pick a new use for the block, or for part of it'),
  erase: l('点击撤销未开工的工程或本回合的指令', "Click to cancel unstarted work or this turn's orders"),
  power: l('点击与道路共边的空格（斜角不算）。路未建成也可排队，待路建成后开工。变电站只沿道路向附近区块配电，不发电。',
    'Click a cell beside a road (side, not corner). You can queue now and wait for the road to be built. A substation distributes power along roads to nearby zones but generates none.'),
  station: l('点击与道路共边的空格（斜角不算）。路未建成也可排队，待路建成后开工。电厂建成后为全市发电。',
    'Click a cell beside a road (side, not corner). You can queue now and wait for the road to be built. A completed power station generates power for the whole city.'),
  facility: l('点击临路的地块放置公共设施', 'Click a cell beside a road to place a facility'),
  bus: l('在道路上依次点击设站，再开通线路。把住处和工厂连起来，尤其是走路太远的地方。', 'Click roads to place stops in order, then open the line. Join homes to jobs, above all where the walk is too long.'),
};
/** R7 (§11.2): the visible caption above each chip stat. */
export const CHIP_STAT: Readonly<Record<string, L>> = {
  crews: l('施工力量 · 已承诺', 'Crews · committed'), works: l('进行中／停滞', 'Running / stalled'),
  forProjects: l('项目资金', 'For projects'), commitments: l('已承诺 · 之后', 'Committed · after'),
  residents: l('常住人口', 'Residents'), turnedAway: l('缺住房', 'Turned away'),
  gdp: l('本季度GDP', 'GDP, quarter'), vacancies: l('空缺岗位', 'Vacancies'),
  scrutiny: l('上级关注', 'Scrutiny'), targets: l('考核达标', 'Targets met'),
  aboveNation: l('高于全国', 'Above nation'), aboveShenzhen: l('高于深圳实况', 'Above Shenzhen'),
};
export const CHIP: Readonly<Record<string, L>> = {
  building: l('建设', 'Building'), budget: l('预算', 'Budget'), population: l('人口', 'Population'),
  economy: l('经济', 'Economy'), politics: l('政治', 'Politics'), history: l('对照历史', 'History'),
};
/** The I/C/R cue's letters: one character each. */
export const CUE: Readonly<Record<string, L>> = { i: l('工', 'I'), c: l('商', 'C'), r: l('住', 'R') };
export const CUE_INPUT: Readonly<Record<string, L>> = {
  industrialDemand: l('工业用地需求', 'Industrial floor demand'), headroom: l('新企业的水电余量', 'Utility headroom for a new firm'),
  spending: l('消费带动的正式服务岗位', 'Formal service jobs from spending'), shopPosts: l('有铺面的正式岗位', 'Formal posts with shop floor'),
  crowding: l('出租屋拥挤度', 'Rental crowding'), turnedAway: l('上月缺住房人数', 'Turned away last month'),
};
/** R8a (phase1-slice §5.5): the land-cover classes; the four formable ones say so. */
export const LAND_COVER: Readonly<Record<string, L>> = {
  water: l('水面（不可平整）', 'Water (not formable)'), tidal_flat: l('滩涂（不可平整）', 'Tidal flat (not formable)'),
  pond: l('鱼塘', 'Fishponds'), hill: l('山地（不可平整）', 'Hill (not formable)'),
  village: l('村庄（不可平整）', 'Village (not formable)'), town: l('镇区边缘', 'Town fringe'),
  upland: l('坡地', 'Upland'), lowland_farm: l('平地农田', 'Lowland farmland'),
  transport_yard: l('站场口岸（不可平整）', 'Rail and port yard (not formable)'),
};
/** The December 1987 satellite photo's two readings, with their limit. */
export const GROUND: Readonly<Record<string, L>> = { built: l('已建成', 'Built on'), cleared: l('已推平', 'Cleared') };
export const GROUND_NOTE = l('据1987年12月8日卫星照片，每格100米，仅供参考', 'Read from a satellite photo of 8 December 1987, in 100 m cells. Reference only');
export const OVERLAYS: Readonly<Record<string, L>> = {
  areas: l('片区', 'Areas'), land_use: l('用地规划', 'Land use'), plan_1984: l('1984年规划', '1984 plan'), ground_1987: l('1987年实景', '1987 photo'), illegal: l('违建比例', 'Illegal floor share'),
  occupancy: l('出租屋拥挤度', 'Rental crowding'), service_gap: l('公共服务缺口', 'Service gap'),
  mood: l('居民心情', 'Mood'), gap_school: l('缺口：上学', 'Gap: schools'), gap_health: l('缺口：看病', 'Gap: health care'),
  gap_leisure: l('缺口：休闲', 'Gap: leisure'), gap_culture: l('缺口：文化', 'Gap: culture'),
  buildable: l('可建设用地与已平整土地', 'Buildable and formed land'), land_cover: l('1979年土地覆盖', 'Land cover, 1979'),
  stages: l('工程阶段', 'Works stages'), network: l('路网与临路深度', 'Road network and frontage'),
  traffic: l('早晚高峰路况', 'Rush-hour traffic'),
  utilities: l('水电供应', 'Utility supply'), held: l('受制约因素', 'Held back by'), demand: l('需求', 'Demand'),
};

/** traffic-and-logistics §5: the rush-hour map's bands, and what people and lorries are on the road for. */
export const TRAFFIC: Readonly<Record<string, L>> = {
  free: l('通畅', 'Flowing'), busy: l('繁忙', 'Busy'), jammed: l('超出通行能力', 'Over capacity'),
};
export const TRIP: Readonly<Record<string, L>> = {
  work: l('上下班', 'Work'), school: l('上学', 'School'), goods: l('货运', 'Goods'), leisure: l('看病与休闲', 'Clinics and leisure'), bus: l('公共汽车', 'Buses'),
};

export const T = {
  title: l('特区：深圳', 'Special Zone: Shenzhen'),
  turn: l('回合', 'Turn'),
  quarter: l('季度', 'Quarter'),
  quarters: l('个季度', 'quarters'),
  endTurn: l('结束回合', 'End turn'),
  continue: l('继续', 'Continue'),
  paused: l('季度中途：先回答这张卡', 'Mid-quarter: answer this card first'),
  mustAnswer: l('必须回答', 'Must be answered'),
  optional: l('可稍后回答', 'Can wait'),
  moreOffers: l('更多要约', 'More offers'), firstWaveMix: l('首批投资构成', 'First-wave mix'),
  reviewOffers: l('待决事项：查看未答复的投资要约', 'Decisions: review unanswered offers'),
  processingDue: l('本季度将收到来料加工要约。结束本季度时会在季度中途暂停，先答复这份要约，再点「继续」完成本季度。', 'A processing offer is due this quarter. Ending the quarter pauses when it arrives so you can answer the offer; Continue finishes the quarter.'),
  offerZonesGroup: l('新建厂房（已划工业/商业区块）', 'New factory sites (zoned)'),
  offerPremisesGroup: l('现有厂房（按片区）', 'Existing premises (by district)'),
  shortcutFrom: l('来自要约', 'Shortcut for'),
  expires: l('到期', 'Expires'),
  noCards: l('没有待办的卡片', 'No cards waiting'),
  cancelPending: l('取消待生效', 'Cancel pending'),
  highPriority: l('高优先级', 'High priority'),
  compensation: l('征地补偿', 'Land compensation'),
  showGap: l('显示缺口', 'Show gap'),
  crewHint: l('成片土地按可施工格数分配施工队；道路与设施每次一个作业面。', 'Site formation scales crews with its reachable cells; roads and structures work one front.'),
  crewPerCell: l('每格', 'per cell'), crewPerFront: l('每个作业面', 'per front'),
  crews: l('施工队', 'Crews'),
  overspend: l('超出可用资金；本季度将动用下期补助或储备', 'Over available; the quarter draws on the next grant or reserve'),
  briefing: l('简报', 'Briefing'),
  cards: l('卡片', 'Cards'),
  queue: l('本回合的指令', "This turn's orders"),
  emptyQueue: l('还没有指令', 'No orders yet'),
  remove: l('移除', 'Remove'),
  error: l('无法执行', 'Could not apply'),
  residents: l('常住人口', 'Residents'),
  presentNonlocal: l('在地外来人口', 'Non-locals present'),
  firmJobs: l('企业岗位', 'Firm jobs posted'), offerJobs: l('提供岗位', 'Jobs offered'),
  gdpQuarter: l('本季度GDP（元）', "The quarter's GDP (yuan)"),
  gdpYear: l('全年GDP', "A year's GDP"),
  moneyForProjects: l('可用于项目的资金（元）', 'Money for projects (yuan)'),
  scrutiny: l('上级关注度', 'Scrutiny'),
  ledger: l('财政', 'Ledger'), area: l('片区', 'Area'), leaders: l('领导', 'Leaders'), review: l('考核', 'Review'),
  build: l('建设', 'Build'), policy: l('政策', 'Policy'), zones: l('规划', 'Zones'),
  recurring: l('经常性收支（每月）', 'Recurring (per month)'),
  revenue: l('收入', 'Revenue'), due: l('应付', 'Due'), available: l('结余', 'Balance'), perYear: l('全年', 'Per year'),
  projectsView: l('项目资金', 'Money for projects'), funds: l('资金', 'Funds'), unspent: l('已承诺未支出', 'Committed, unspent'),
  forex: l('外汇额度（美元）', 'Forex quota (USD)'), borrowing: l('可借额度', 'Borrowing capacity'),
  obligations: l('按类别的支出（每月）', 'Obligations by kind (per month)'),
  loans: l('贷款', 'Loans'), outstanding: l('未还本金', 'Outstanding'), noLoans: l('没有贷款', 'No loans'),
  balances: l('账户余额', 'Balances'),
  pops: l('人口', 'People'), size: l('常住', 'Usual residents'), present: l('在地', 'Present'),
  beds: l('床位与住户', 'Beds and occupants'), localBeds: l('自住', 'Own homes'), rentalBeds: l('出租', 'Rental'),
  crowding: l('拥挤度', 'Crowding'), rent: l('租金', 'Rent'),
  jobs: l('岗位（已填/总数）', 'Jobs (filled / posted)'), utilities: l('富余容量', 'Spare capacity'),
  power: l('电力（千瓦）', 'Power (kW)'), water: l('供水（吨/日）', 'Water (m³/day)'),
  powerPool: l('全市电力（千瓦）', 'City power pool (kW)'), powerLocal: l('本地电源', 'Local plant'),
  powerBought: l('外购（已到）', 'Bought (arrived)'), powerOnOrder: l('外购（在途）', 'Bought (on order)'),
  powerStations: l('电厂', 'Power stations'), powerSited: l('企业用电', 'Firms\' need'), powerSpare: l('富余', 'Spare'),
  powerUnmet: l('供电不足的片区', 'Areas short of power'), buyPower: l('外购电力', 'Buy power'),
  roadTier: l('道路等级', 'Road tier'),
  roadTierHint: l('等级越高，造价越高，运力越大；在已有道路上拖动可升级', 'A higher tier costs more and carries more freight; drag along an existing road to upgrade it'),
  freight: l('货运（吨/月）', 'Freight (t/month)'), freightUnmet: l('上月未运出', 'Not moved last month'),
  freightCapacity: l('容量 进/出', 'Capacity in / out'), freightRoute: l('片区至口岸的最弱路段', 'Weakest link, area to gateway'),
  goodsStuck: l('吨出口货物上月没运出去，工厂因此少招工。', ' tonnes of exports did not get out last month, so factories hired fewer people.'),
  goodsGateFull: l('已经满负荷。', ' is full.'),
  goodsRoadNarrow: l('的出口路太窄，把它拓宽。', ': the road out is too narrow. Widen it.'),
  goodsRoadWidest: l('的出口路已是最宽一级，也装满了。新工厂放到别的片区。', ': the road out is full and already the widest kind. Put new factories in another area.'),
  gateNoRoad: l('还没有路通到这里', 'no road reaches it yet'),
  bridgeOpen: l('已通车', 'open'), bridgeQueued: l('已加入本季计划（结束本季生效）', 'Bridge queued (applies on End Quarter)'),
  bridgeAdds: l('吨/月（进/出）', 'tonnes a month (in / out)'), bridgeMonths: l('个月建成', 'months to build'),
  freightHint: l('口岸容量为设计设定，非历史数据', 'Gateway capacities are design settings, not historical figures'),
  buyPowerHint: l('全市购电：到货前有等待期，到货后每月付费；线路有上限', 'A city purchase: it arrives after a wait, then is paid monthly; the line has a ceiling'),
  powerBuyQueued: l('已加入本季购电计划（结束本季生效）', 'Power purchase queued (applies on End Quarter)'),
  drawCredit: l('提取建设信贷', 'Draw construction credit'),
  noLandToZone: l('此处没有可划区的空地', 'No land here can be zoned'),
  offMap: l('所选位置超出了地图范围', 'Outside the map'),
  lifeStages: l('大人与孩子', 'Adults and children'), adults: l('成年人', 'Adults'),
  smallChildren: l('学龄前儿童', 'Children below school age'), pupils: l('学龄儿童', 'School-age children'),
  childrenHint: l('儿童人数由估算推演，长大后会找工作', 'Children start from an estimate; they look for work when they grow up'),
  housingFor: l('住给谁', 'Homes for'), flats: l('家庭住宅（人/床位）', 'Family flats (people / beds)'), familiesWaiting: l('等房的家属人数', 'Family members waiting for a flat'),
  flatsHint: l('国营单位在这里出钱给自己的职工盖楼；市里只为其他等房的家庭盖，每月最多动用建设资金的2%。', 'State organisations build here for their own staff and pay for it. The city builds for other waiting families, with at most 2% of its project money a month.'),
  organisationPosts: l('迁入单位的岗位', 'Posts of state organisations'), organisationsWaiting: l('等住房的单位岗位（全市）', 'Organisation posts waiting for flats (whole city)'),
  flatCost: l('市里每人造价', 'City cost per person housed'), dormHint: l('单位出钱盖宿舍，市里不花钱。', 'Employers pay for the dormitories; the city does not.'),
  noFamiliesWaiting: l('没有等房的家庭或单位', 'no families or organisations are waiting'),
  facilities: l('公共设施', 'Facilities'), schoolPlaces: l('新增学位（不含1979年已有学校）', 'School places added since 1979'), clinicVisits: l('新增门诊（人次/月）', 'Clinic visits added a month'),
  leisurePlaces: l('新增公园可容人数', 'People new parks have room for'), culturePlaces: l('新增文化设施可容人数', 'People new cultural buildings have room for'),
  monthlyCost: l('每月运行费', 'Running cost a month'), peopleGain: l('新增受益人数', 'People who gain'),
  noGain: l('这一带的需求已经满足，建了也没人受益', 'This need is already met around here: nobody would gain'),
  policePosts: l('派出所', 'Police posts'), illegalShare: l('违建比例', 'Illegal floor share'), roadKm: l('道路（公里）', 'Roads (km)'),
  firms: l('企业', 'Firms'), pickArea: l('点击地图上的片区', 'Click an area on the map'),
  rapport: l('默契', 'Rapport'), standing: l('省里的信任', "Province's trust"), disciplineRisk: l('纪律风险', 'Discipline risk'),
  shortcuts: l('记录在案的捷径', 'Shortcuts on record'), falls: l('撤换', 'Replacements'),
  thisYear: l('今年的考核指标', "This year's review"), projected: l('按现在算的得分', 'Score if held now'),
  target: l('目标', 'Target'), floor: l('底线', 'Floor'), value: l('现值', 'Now'), held: l('已进行的考核', 'Reviews held'),
  pass: l('通过', 'pass'), fail: l('未通过', 'fail'), vetoed: l('一票否决', 'vetoed'), noReviewLeft: l('没有更多考核', 'No review left'),
  // R20: failed annual review recap at the top of the next briefing
  actual: l('实际', 'Actual'), failedReview: l('年度考核未通过', 'Annual review failed'),
  missedIndicators: l('未达标指标', 'Missed targets'), overBy: l('超出', 'Over by'),
  reviewDetailMissing: l('此存档未记录该次考核的指标明细。', 'This save has no indicator detail for this review.'),
  reviewVetoOnly: l('各项考核指标均达标，但因一票否决未通过。', 'All indicator targets were met; the veto failed the review.'),
  vetoReasonOther: l('原因未记录', 'Reason not recorded'),
  projectsCompletedHint: l('完工项目按 1 个计；未完工的项目或工程，按最近 12 个月已支付的预算比例计入。',
    'A finished project counts 1; an unfinished project or works order counts the share of its budget paid in the trailing 12 months.'),
  enforcement: l('违建执法力度', 'Enforcement against illegal floors'), permits: l('暂住证政策', 'Temporary permits'),
  importQuota: l('进口审批松紧', 'Import approval'), forexBurned: l('外汇：进口花去 · 留成所得 · 余额', 'Forex: spent on imports · earned · left'),
  drawZone: l('画一个区块：选用途，在地图上拖动', 'Draw a zone: pick a use, then drag on the map'),
  drawOff: l('不画', 'Not drawing'),
  template: l('历史规划', 'The historical plan'), apply: l('采用', 'Apply'),
  removeZone: l('撤销区块', 'Remove zone'), cells: l('格', 'cells'),
  commit: l('立项', 'Commit'), target_: l('地点', 'Where'), priority: l('优先级', 'Priority'),
  projectsList: l('项目', 'Projects'), cancel: l('取消', 'Cancel'),
  teams: l('施工队伍', 'Construction teams'), contract: l('签约（统筹使用）', 'Contract (pool)'), live: l('在场', 'on site'),
  verdict: l('结局', 'The verdict'), growth: l('增长（相对第一年）', 'Growth (over the first year)'),
  fiscalTest: l('财政检验（不计补助）', 'The fiscal test (without the grant)'), reserve: l('储备', 'Reserve'),
  bankShare: l('基建贷款占比（最近两年）', 'Bank share of construction (last two years)'),
  residentsGrew: l('居民（相对第一年）', 'Residents, against the first year'), gdpGrew: l('产值（相对第一年）', 'Output, against the first year'),
  reviewsPassed: l('通过的年度考核', 'Annual reviews passed'),
  debtToRevenue: l('债务 ÷ 年收入', 'Debt ÷ yearly revenue'), wage: l('工厂月工资', 'Factory monthly wage'),
  sheds: l('工棚床位', 'Worksite shed beds'), briefingLoan: l('1980年简报贷款', 'The 1980 briefing loan'),
  debtService: l('未来12个月还本付息', 'Debt service, next 12 months'),
  debt: l('债务', 'Debt'), arrears: l('拖欠', 'Arrears'), ended: l('试玩结束', 'The slice is over'),
  failure: l('因上级关注度过高被撤职', 'Removed: scrutiny stayed too high'),
  // R22 (§11): what a failed review costs, the recall, the village upgrade and early repayment
  recalled: l('多次考核未通过，省里不再信任这套班子，把你们召回了。', 'Recalled: after repeated failed reviews, the province no longer trusts this leadership.'),
  failedCount: l('未通过的考核', 'Failed reviews'),
  provinceTrust: l('省里的信任', "Province's trust"),
  trustRule: l('信任归零后再有考核不过，就会被召回，游戏结束。', 'If a failed review leaves trust at zero, you are recalled and the game ends.'),
  trustPassFail: l('考核通过 / 未通过', 'Review passed / failed'),
  lastWarning: l('最后警告：下一次考核再不通过，你们就会被召回，游戏结束。', 'Last warning: fail the next review and you are recalled. The game ends.'),
  villageUncoded: l('未达标的村屋面积', 'Village floor not up to code'),
  villageTitle: l('这个村怎么办', 'What to do with the village'), villageDecide: l('决定这个村怎么办', 'Decide what to do with this village'),
  villageLeave: l('什么都不做：村民照旧加建，房租不受影响，但违建越多，上面查得越紧。',
    'Do nothing: villagers keep adding cheap rooms, but the more of them are illegal, the harder the province looks.'),
  villageImproveEffect: l('加装水管、排水和消防通道，违建变合法。没人搬走，以后每年要付维护费。',
    'Adds water, drains and fire lanes, so the rooms become legal. Nobody moves. You pay upkeep every year.'),
  villageClearEffect: l('人失去住处。便宜、快，但他们会上访，附近房租会涨。', ' people lose their room. Cheap and quick, but they petition and rents nearby rise.'),
  villageRehouseReady: l('先让租客搬进够得着的空房，再拆。现在的空房够住。', 'Tenants move to other rooms in reach first, then it is cleared. There are enough rooms now.'),
  villageRehouseWait: l('现在还缺住处的人数：', 'People with nowhere to go yet:'),
  villageNeedRooms: l('要等有了足够的空房才拆。可以划宿舍用地来加快。', 'Clearing waits until there are enough rooms. Zone dormitories to speed it up.'),
  villageLostRoom: l('上次清拆失去住处的人', 'Lost their room in the last clearing'), villageMoved: l('上次清拆前安置的人', 'Rehoused before the last clearing'),
  villageBan: l('禁止加建至', 'No new building until'),
  villageHint: l('只涉及村里违规加建的房间，村民自己的老屋不动。价格和安置办法是游戏设定，并非史实记录。',
    "This covers only rooms added outside the rules. The villagers' own houses stay. Prices and rehousing are game rules, not records."),
  upgradeQueued: l('已加入本季计划', 'Queued for this quarter'),
  upgradeTooLittle: l('这里的违建太少，不值得立项。', 'Too little illegal floor here for a project.'),
  upgradePointer: l('清查只是暂时压住数字。想真正降下来，请到“人口”面板处理村里的违建。',
    'A sweep only hides the number for a while. To lower it for good, deal with the village in the Population panel.'),
  repayLoan: l('提前还款', 'Repay early'),
  repayHint: l('提前还款会减少以后每年的还本付息，用的是可用于项目的钱。', 'Repaying early lowers every later payment. It uses money for projects.'),
  repayQueued: l('已加入本季还款计划', 'Repayment queued'),
  report: l('报告', 'Report'), preview: l('预估', 'Preview'), opensIn: l('开工还需（月）', 'Months to open'),
  bedsNeeded: l('需要床位', 'Beds needed'), powerNeed: l('用电', 'Power'), powerFree: l('富余电力', 'Spare power'),
  powerEnough: l('电力够', 'Power enough'), powerShort: l('电力不足', 'Power short'),
  bedsEnough: l('床位够', 'Beds enough'), bedsShort: l('床位不足', 'Beds short'),
  inPremises: l('现有厂房', 'in premises'), inNewFactory: l('新建厂房', 'in a new factory'),
  premisesFree: l('现有厂房空位', 'Premises jobs free'),
  perYearOutput: l('满产年产值', 'Output a year at full ramp'), cash: l('本季度现金', 'Cash this quarter'),
  retained: l('每年留成税收', 'Retained tax a year'), newObligations: l('每年新增支出', 'New obligations a year'),
  shortfall: l('缺口', 'Shortfall'), capacity: l('可借', 'Can borrow'), principal: l('本金', 'Principal'),
  rate: l('月利率', 'Monthly rate'), grace: l('宽限期（月）', 'Grace (months)'), term: l('期限（月）', 'Term (months)'),
  bar: l('准备程度', 'Readiness'), readyRoads: l('道路', 'Roads'), readyLand: l('已平整土地', 'Formed land'),
  readyWaterPower: l('水电', 'Water and power'),
  mandate: l('任务', 'The mandate'), mandateMet: l('已完成', 'met'), mandateOpen: l('未完成', 'not yet met'),
  noMandate: l('特区成立后确定', 'Set when the zone is established'),
  answerFirst: l('请先回答', 'Answer first'), turnStartOnly: l('指令只能在回合开始时下达', "Orders are given at a turn's start"),
  noSuchCard: l('没有这张卡片', 'No such card'), noSuchOption: l('没有这个选项', 'No such option'), forecast: l('首批投资者预计', 'First wave forecast'), score: l('得分', 'Score'),
  grantFactor: l('补助系数', 'Grant factor'), warning: l('补助将削减', 'The grant will be cut'),
  seed: l('随机种子', 'Seed'), restart: l('重新开始', 'Start again'),
  month: l('月', 'month'), none: l('无', 'none'),
  temporaryAlignment: l('临时走线', 'Temporary alignment'),
  temporaryAlignments: l('临时走线', 'Temporary alignments'),
  temporaryAlignmentHint: l('临时道路走线可接新路，也能为相邻区块提供临路条件，但不计入新建市政道路。',
    'Temporary road alignments give zones access and let you extend roads. They do not count as new roads.'),
  roadsJoin: l('接通这两条路，不花钱', 'Joins these two roads, at no cost'),
  roadAccess: l('道路可达', 'Road access'), freeLand: l('道路以外的可用地', 'Land beside the road'),
  noRoadAccess: l('无道路连接', 'No road access'), language: l('语言', 'Language'),
  // R5 (§11.2)
  endQuarter: l('结束季度', 'End quarter'), pendingDecisions: l('待决事项', 'Pending decisions'),
  toAnswer: l('必须回答', 'to answer'), overlay: l('图层', 'Overlay'), close: l('关闭', 'Close'),
  planOnly: l('只规划，不安排三通一平', 'Plan only (no site formation)'), showGuide: l('显示1984年规划', 'Show the 1984 plan'),
  zoneGuide: l('按历史规划划区', 'Zone the historical plan'), facilityType: l('设施类型', 'Facility type'),
  cell: l('地块', 'Cell'), use: l('用途', 'Use'), stage: l('阶段', 'Stage'), progress: l('工程进度', 'Work progress'),
  supplied: l('水电', 'Power and water'), noDemand: l('无需求', 'no demand'),
  areaShare: l('片区企业的水电保障', "The area's firms' utility share"),
  villageFloor: l('村屋楼面（片区存量）', 'Village floor (area stock)'),
  areaJobsBeds: l('岗位与床位（片区存量）', 'Jobs and beds (area stock)'),
  perCell: l('本格的事实', 'This cell'), heldBackBy: l('受制于', 'Held back by'),
  notZoned: l('不在区块内', 'Not in a zone'), depth: l('临路深度', 'Frontage depth'),
  protectedPark: l('保护公园', 'Protected park'),
  protectedCivic: l('市政机关保护用地', 'Protected civic ground'),
  protectedOldTown: l('老街历史保护区', 'Protected old town'),
  upgradeHere: l('升级此路', 'Upgrade this road'),
  workFinished: l('完工情况', 'Where work finished'), heldBackArea: l('最受制约的片区', 'The area most held back'),
  nothingHeld: l('没有受制约的片区', 'Nothing is held back'), noWorkFinished: l('上季度没有完工的工程', 'No work finished last quarter'),
  toMap: l('回到地图', 'To the map'), servicedCells: l('格土地平整完成', 'cells formed'), roadCells: l('格道路', 'road cells'),
  sourcesPlaced: l('个水电源', 'sources'), facilitiesPlaced: l('个公共设施', 'facilities'), ordersDone: l('项工程完工', 'works done'),
  firmsOpened: l('家企业开业', 'firms opened'), cellsHeld: l('格', 'cells'),
  cost: l('费用', 'Cost'), crewPerMonth: l('每月施工', 'Crew a month'), months: l('满负荷月数', 'Months at full pace'),
  bridges: l('座桥', 'bridges'), units: l('工作量', 'Work units'), landCover: l('土地覆盖', 'Land cover'), refused: l('不能这样建', 'Cannot build this'),
  nothingToService: l('没有可以平整的格', 'No cells to form'),
  startedWork: l('已开工的工程不能撤销', 'Started work cannot be erased'),
  builtRoad: l('已建成的道路不能拆除', 'A built road cannot be removed'),
  startRoad: l('原有道路不能拆除', 'A start road cannot be removed'),
  builtStructure: l('已建成的设施不能拆除', 'A built structure cannot be removed'),
  zoneHasWorks: l('这块地已经平整、有楼或在施工，不能整块取消', 'This block has prepared ground, buildings or works, so it cannot be erased'),
  existingStock: l('原有村镇是现有存量，不是规划', 'An existing settlement is stock, not zoning'),
  nothingToErase: l('这里没有可撤销的东西', 'Nothing to erase here'),
  worksQueue: l('工程队列', 'Works queue'), remaining: l('剩余费用', 'Remaining cost'),
  pause: l('暂停', 'Pause'), resume: l('恢复', 'Resume'),
  crewsInUse: l('在用施工力量／总数', 'Crews in use / total'), worksRunning: l('进行中／停滞的工程', 'Works running / stalled'),
  netQuarter: l('每季度净收支', 'Net per quarter'), turnedAway: l('缺住房人数', 'Turned away'),
  vacancies: l('可到达的空缺岗位', 'Accessible vacancies'), targetsMet: l('达标的考核指标', 'Review targets met'),
  demandCue: l('需求', 'Demand'), low: l('偏低', 'low'), exports: l('出口（美元，本季度）', 'Exports (USD, this quarter)'),
  newZone: l('新区块', 'new zone'), queued: l('本回合', 'this turn'), stocks: l('区块与片区的存量', 'Zone and area stock'),
  // R7 (§13 vocabulary): 三通一平 is site formation; the hint says the plot-edge connections are already included
  siteFormation: l('三通一平', 'Site formation'),
  formationHint: l('清场、平整、内部道路，以及地块边上的接水接电。这些已经包含在内，不必另外建设。',
    'Clearing, levelling, internal lanes, and the water and power connection at the plot edge. Already included — you do not build these separately.'),
  // R8b (§5.3): the zone intensity
  intensity: l('开发强度', 'Intensity'),
  intensityHint: l('低强度：每平方米楼面最省电，但占地最多。高强度：每平方米最省钱，但需要大道。',
    'Low: the least power per m² of floor, but the most land. High: the least money per m², and it needs an avenue.'),
  highLocked: l('高强度尚未开放，需要特区政策。', 'High intensity is not available yet: it comes with the zone policy.'),
  // R7 (§11.2): the money committed and the funds left after it
  committed: l('已承诺未支出', 'Committed'), afterCommitments: l('承诺之后的项目资金', 'Funds after commitments'),
  commitmentsHint: l('已承诺未支出：在建工程、项目和本回合排队的指令，加上本季度到期的一次性支出 · 扣除之后可用于项目的资金',
    "Committed: live orders and projects, this turn's queued orders, and one-off costs due this quarter · money for projects after them"),
  crewsCommitted: l('在用施工力量／总数 · 已承诺未支出', 'Crews in use / total · committed'),
  queuedThisTurn: l('本回合排队的指令', "This turn's queued orders"), oneOffDue: l('本季度到期的一次性支出', 'One-off costs due this quarter'),
  // R9 (§11.2): locked tools, the works pace, the news and the live modifiers
  opensWith: l('随此开放：', 'Opens with '), locked: l('尚未开放', 'Locked'), unlockLater: l('稍后解锁', 'Unlocks later'),
  pace: l('施工节奏', 'Pace'),
  paceHint: l('加快：同样的工程，每月施工力量做得更多，但每单位花钱更多。只影响尚未完成的部分。',
    "Faster: the same work, more of it done by each month's crew, at more money a unit. Only unworked units are re-priced."),
  showDetails: l('显示详细说明', 'Show details'),
  formationBrief: l('清场、平整和地块边的接水接电已包含在内。', 'Clearing, levelling and the plot-edge connections are included.'),
  roadTierBrief: l('等级越高，造价越高，运力越大。', 'Higher tiers cost more and carry more freight.'),
  monthsSaved: l('节省月数', 'Months saved'), extraYuan: l('额外费用', 'Extra cost'),
  news: l('消息', 'News'), noNews: l('上季度没有新消息。', 'No news since the last quarter.'),
  liveModifiers: l('仍在起作用的影响', 'Effects still in force'), quartersLeft: l('剩余季度', 'quarters left'),
  noModifiers: l('没有。', 'None.'),
  // R11.1 (playtest revision): map framing, the map key, the readiness target and the guided opening
  mapKey: l('图例', 'Map key'), playableArea: l('可开发片区', 'Playable area'),
  cardOnlyArea: l('尚不能建设的片区', 'Area you cannot build in yet'), cardsOnly: l('仅卡片', 'cards only'), closedLand: l('尚未开放', 'not open yet'),
  cityBorder: l('市界', 'City limit'),
  farmlandBuildable: l('农田（可平整，有补偿）', 'Lowland farmland (buildable, compensated)'),
  notFormable: l('不可平整（划区时显示红色斜线）', 'Not formable (red stripes while zoning)'),
  notFormableVillage: l('村庄：米色底上的红色斜线', 'Village: red stripes on beige'),
  notFormableHill: l('山丘：绿色底上的红色斜线', 'Hill: red stripes on green'),
  zoneKey: l('规划用地', 'Zoned land'),
  historicalPlan: l('1984年规划', '1984 proposal'),
  historicalPlanZones: l('1984年规划用地', '1984 plan zones'),
  historicalRoadAvenue: l('1984年干道', '1984 avenue'),
  historicalRoadStreet: l('1984年街道', '1984 street'),
  historicalRoadTrack: l('1984年小路', '1984 track'),
  historicalProposal: l('建议用地', 'Proposed zone'),
  historicalWorks: l('在建用地', 'Works zone'),
  historicalReference: l('公园、机关与站场（参考，无效果）', 'Park, civic and yard (reference, no effect)'),
  startRoutes: l('临时道路／铁路', 'Temporary road / rail'),
  areasLegend: l('片区', 'Areas'), focusArea: l('定位', 'Focus'),
  fitPlayable: l('可开发片区', 'Fit playable'), fitAll: l('全境', 'Whole city'),
  zoomIn: l('放大', 'Zoom in'), zoomOut: l('缩小', 'Zoom out'),
  mapGestureHint: l('左键拖动建设 · 右键拖动平移 · 滚轮缩放', 'Drag to build · right-drag to pan · scroll to zoom'),
  mapNavigationHint: l('右键拖动平移 · 滚轮缩放', 'Right-drag to pan · scroll to zoom'),
  outsidePlayable: l('不在已开放的片区之内，请在片区内选格', 'Outside the areas open for building — choose a cell inside one'),
  frontageIfZoned: l('划区后可临路', 'Frontage if zoned'), noFrontageNear: l('附近没有临路条件', 'No road frontage nearby'),
  openingRoad: l('本格已有道路', 'Existing road on this cell'), completedRoad: l('本格道路已建成', 'Road built on this cell'),
  raised: l('提出', 'Raised'), allAnswered: l('已全部答复', 'all answered'), stacked: l('本季度共', 'This quarter:'),
  // R13: the optional-decision confirmation state
  chosenApplies: l('已选 — 结束本季时生效', 'Chosen — applies on End Quarter'), chosenCount: l('已选', 'chosen'),
  confirmContinue: l('确认并继续', 'Confirm & continue'), confirmClose: l('确认并关闭', 'Confirm & close'),
  structure: l('设施建筑', 'Structure'), structureBuilt: l('已建成', 'Built'), structureBuilding: l('建设中', 'Under construction'),
  attachedRoad: l('道路接入', 'Attached road'), places: l('个学位', 'places'), structCapacity: l('容量', 'Capacity'),
  readinessTarget: l('序章目标', 'Prologue target'), readinessForecast: l('首批投资卡预计', 'First-wave cards forecast'),
  readinessCards: l('张首批投资卡', 'first-wave cards'),
  weakestPart: l('最弱的一环', 'Weakest part'), startHere: l('先从这里开始', 'Start here'),
  points: l('个百分点', 'pts'), newFirms: l('家新企业接入，消耗了备用电力', 'new firms connected, drawing on spare power'),
  readinessExplainer: l('道路算新建的道路格；已平整土地算准备区里完成三通一平的格；水电算全市余量够不够再开一家标准企业。',
    'Roads counts newly built road cells; formed land counts serviced cells in the readiness areas; power asks whether the city pool can carry one more standard firm.'),
  guideReference: l('仅供参考；只显示，不下达指令', 'Reference only; showing it creates no orders'),
  verdictGrew: l('城市长大了，账面也撑住了这一轮建设。', 'The town grew, and the books carried the build.'),
  verdictStagnant: l('城市几乎没有长大；规划跑在了建设前面。', 'The town barely grew; the plan outran the building.'),
  verdictFiscalGood: l('不算补助，第一年也能自己撑住。', 'Without the grant, the city can carry its first year.'),
  verdictFiscalDeficit: l('不算补助，第一年就出现赤字。', 'Without the grant, the first year ends in deficit.'),
  verdictFiscalBad: l('不算补助，第一年就出现赤字；繁荣是靠借款撑起来的。', 'Without the grant, the first year ends in deficit; the boom was carried by borrowing.'),
  verdictReviewsGood: l('历次年度考核都过了。', 'Every annual review held.'),
  verdictReviewsMixed: l('至少有一次年度考核没有通过。', 'At least one annual review failed.'),
  tutorialTitle: l('上手引导', 'Getting started'), tutorialSpeaker: l('老梁', 'Old Liang'),
  tutorialRole: l('市革委会办公室', 'Committee office'),
  tutorialSkip: l('跳过引导', 'Skip guide'), tutorialNext: l('下一步', 'Next'),
  tutorialStart: l('开始', 'Start'), tutorialDone: l('开始建设', 'Start building'), tutorialUseBlock: l('直接采用这块地', 'Use this block'),
  tutorialWait: l('完成上面的操作后继续', 'Finish the step to continue'),
  tut0Title: l('先坐下', 'Sit down first'),
  tut0Body: l('小同志，来，先坐。我是老梁，在市革委会办公室管些杂事。县里的印封了，市里的印还没刻好，咱们先不立章程，先看地图。亮着的是可开发的地，别处先压暗；拖一拖，滚轮缩放。',
    'Sit down, comrade. I am Old Liang, from the committee office. The county seal is sealed up and the city seal is not cut yet, so we will not write rules first. Look at the map. The lit land is playable, the rest is covered; drag to look around, scroll to zoom.'),
  tut1Title: l('先摸清情况', 'Find out what we have'),
  tut1Body: l('省里让咱们先按“出口基地”做方案，“特区”这个名字先别对外讲。桌上那张摸底调查，你先签个“知道了”。',
    'The province wants us to plan on an export-base footing, and the name “special zone” stays off the record for now. Sign the survey on the desk with Noted.'),
  tut2Title: l('先选一块地', 'Pick one piece of land'),
  tut2Body: l('别贪大。先选一块能开工的地。左边点“规划”，工业和标准强度我都替你选好了。',
    'Do not be ambitious. Pick one piece of land we can actually start. Choose Zones on the left; I have set Industrial and Standard for you.'),
  tut3Title: l('就画这两格', 'Draw these two cells'),
  tut3Body: l('就画这两格，靠着这条路，划区后就有临路条件。三通一平会自己排队；账上钱不多，别铺开。',
    'Draw these two cells beside the road; they get frontage once zoned, and site formation queues itself. There is not much money, so do not spread out.'),
  tut4Title: l('看账，结束季度', 'Check the books, end the quarter'),
  tut4Body: l('右下角是这一季的指令。看一眼钱和施工队，然后结束季度。饭堂在楼下，饭票自理——这句你记住就行。',
    'The bottom right holds this quarter’s orders. Check the money and the crews, then end the quarter. The canteen is downstairs; meal tickets are your own — just remember that.'),
  tut5Title: l('准备程度', 'Readiness'),
  tut5Body: l('省里明年补助会少。准备程度到一半，第一批投资才像样。先补最弱的那一环；点开上方的准备度就能看到细账。新企业接进来会用掉备用电力，水电那一项可能掉一格，那是电网的事，不是你算错了。划了区也要临路——临时走线只照顾挨着它的地块。',
    'The province’s grant will shrink next year. Get readiness to half and the first wave looks decent. Fix the weakest part first; open Readiness at the top for details. New firms drawing on the spare power margin can dip the water-and-power reading for a quarter; that is the grid, not a mistake. Zoned cells still need road frontage — the temporary alignment covers only the cells beside it.'),
  tutScrutinyTitle: l('审查分是什么', 'What scrutiny means'),
  tutScrutinyBody: l('你头上现在有审查分了。省里看你怎么迈步：抢工、破例、人情，都会记上一笔。摸着石头过河，但别成了垫脚石。分高了会来检查，评审不过，人就得走。政治面板里有来源明细和风险线，心里没底就去看看。',
    'You have a scrutiny score now. It is the province’s file on how boldly you move: rushed work, exceptions and favours all leave a mark. Cross the river by touching the stones — but do not become the stepping stone. High scrutiny brings inspections, and a failed review can remove you. Politics shows where it comes from and the risk line; look there when you are unsure.'),
  tutScrutinyDone: l('知道了', 'Understood'),
  sezResult: l('序章结果', 'Prologue result'),
  sezResultTitle: l('特区成立', 'The zone opens'),
  sezResultMet: l('特区成立时，序章目标达到了。', 'The prologue target was met when the zone opened.'),
  sezResultMissed: l('特区成立时，序章目标没有达到。', 'The prologue target was missed when the zone opened.'),
  sezResultDone: l('继续', 'Continue'),
  // R13 C1: the guidance mode, the one-time dialogues and the low-guidance unlock strip
  guidance: l('指导', 'Guidance'),
  guidanceFull: l('完整（顾问）', 'Full (advisors)'),
  guidanceLow: l('精简', 'Low'),
  guidanceToLow: l('切换到精简提示', 'Switch to Low Guidance'),
  guidanceFullTitle: l('完整指导：顾问会随时提点；点一下改为精简提示。', 'Full guidance: your advisors speak up as things change; click to switch to low guidance.'),
  guidanceLowTitle: l('精简提示：不弹顾问对话，新解锁和瓶颈只显示在提示条上。', 'Low guidance: no advisor pop-ups; new unlocks and bottlenecks show only on the strips.'),
  tipGotIt: l('知道了', 'Got it'),
  tipOpen: l('打开', 'Open'),
  unlockNew: l('新解锁：', 'New unlocked:'),
  unlockDismiss: l('不再提示这一项', 'Dismiss this notice'),
  // R13 B1: the persistent city bottleneck strip and the pre-SEZ readiness stack
  cityBottlenecks: l('城市瓶颈', 'City bottlenecks'),
  noBottleneck: l('没有瓶颈，城市运转正常。', 'No bottleneck: the city is running.'),
  bnPower: l('电力', 'Power'),
  bnPowerNeed: l('需求', 'Need'),
  bnPowerSupply: l('供给', 'Supply'),
  bnPowerHint: l('打开经济面板，外购电力或建电厂', 'Open the Economy drawer to buy power or build a station'),
  bnStalled: l('工程停滞', 'Works stalled'),
  bnRoadAccessHint: l('补上缺口，或等道路修到工地。', 'Add the missing link or wait for the road to reach the site.'),
  bnStalledHint: l('打开建设面板查看原因', 'Open the Building drawer to see why'),
  bnHousing: l('住房紧张', 'Housing squeeze'),
  bnHousingHint: l('打开人口面板查看住房与岗位', 'Open the Population drawer for housing and jobs'),
  bnFiscal: l('财政风险', 'Fiscal risk'),
  bnFiscalHint: l('打开预算面板查看账目', 'Open the Budget drawer to see the books'),
  bnReview: l('考核风险', 'Review risk'),
  bnReviewHint: l('打开政治面板查看考核', 'Open Politics to see the review'),
  bnIdle: l('施工队闲置', 'Idle crews'),
  bnIdleHint: l('打开建设面板给它们安排工程', 'Open the Building drawer to give them work'),
  bnDeficitExGrant: l('不计补助出现赤字', 'Deficit without the grant'),
  bnOverCommitted: l('承诺超出项目资金', 'Commitments over funds'),
  bnIllegalOver: l('违建比例超过考核目标', 'Illegal floor share over the review target'),
  bnScrutinyHigh: l('上级关注偏高', 'Scrutiny is high'),
  bnTargetsLow: l('考核指标未达标', 'Review targets unmet'),
  bnSpare: l('余量', 'Spare'),
  readinessDipFirms: l('新企业接入动用了备用电力', 'New firms connected and drew on the spare power margin'),
  readinessDipLine: l('水电准备程度', 'Water and power readiness'),
  // R13 B3: the flyouts' pre-commit numbers, pre-flight checks and the ghost preview
  toolNumbers: l('开工前的数字', 'Before you build'),
  costPerCell: l('每格费用', 'Cost a cell'),
  forexCol: l('外汇', 'Forex'),
  capacityCol: l('容量', 'Capacity'),
  tonMonth: l('吨/月', 't/mo'),
  buildMonthsCol: l('工期（月）', 'Build (months)'),
  floorCap: l('每格楼面上限（平方米）', 'Floor cap a cell (m²)'),
  preflight: l('落笔前的检查', 'Before you let go'),
  formableCount: l('可平整', 'Formable'),
  excludedCount: l('划入但不可平整', 'In the zone, not formable'),
  accessCount: l('临路格数', 'Cells with road access'),
  noAccessWarn: l('尚未通路。道路修到区块边缘后，三通一平才能开工。',
    'No access yet. Site formation waits for a road to reach the zone edge.'),
  zoneTypeActive: l('划区用途', 'Zone type'),
  demandOk: l('正常', 'normal'),
  // R13 B3: the Economy drawer's sector, power and commercial diagnostics
  gdpBySector: l('GDP 构成（本季）', 'GDP by sector (quarter)'),
  gdpDeltaPrev: l('比上季', 'vs last quarter'),
  gdpShare: l('占比', 'Share'),
  whatMovedGdp: l('GDP 变动的原因', 'What moved GDP'),
  powerFactorLine: l('电力保障', 'Power factor'),
  powerThrottled: l('企业因电力不足被压低', 'firms throttled by the power pool'),
  commercialDemand: l('商业需求', 'Commercial demand'),
  tertiaryShare: l('第三产业占 GDP', 'Tertiary share of GDP'),
  tradingFirms: l('贸易公司', 'Trading companies'),
  forexCue: l('留成外汇', 'Retained forex'),
  powerByArea: l('片区用电与变电站供电', 'Area demand and substation delivery'),
  areaNeed: l('需求', 'Demand'),
  areaLocalPlant: l('本地电源', 'Local plant'),
  areaDelivered: l('变电站供电', 'Substation delivery'),
  areaSupplied: l('保障', 'Supplied'),
  stationsBuilding: l('在建电厂', 'Power stations under construction'),
  monthsLeft: l('预计还需（月）', 'Months left'),
  commercialUpside: l('商业区块带来贸易公司岗位、第三产业 GDP 和留成外汇；进口审批越宽，见效越快。',
    'Commercial zones bring trading-company jobs, tertiary GDP and retained forex; a looser import approval speeds it up.'),
  // R13 B3/B4: the Budget drawer's ex-grant test and construction credit line
  fiscalExGrant: l('不计补助的财政检验（每月）', 'Fiscal test without the grant (monthly)'),
  revenueLastMonth: l('上月收入', 'Revenue last month'),
  grantOfRevenue: l('其中省补助', 'of which the provincial grant'),
  balanceExGrant: l('不计补助结余', 'Balance without the grant'),
  grantSchedule: l('补助安排', 'Grant schedule'),
  grantMonthly: l('省补助（每月）', 'Provincial grant (monthly)'),
  creditLine: l('建设信贷额度', 'Construction credit line'),
  opensAt: l('开放于', 'Opens'),
  creditRoom: l('可用额度', 'Room'),
  creditTerms: l('条件', 'Terms'),
  creditBankShareMax: l('银行占基建支出上限', 'Bank share cap'),
  creditCeiling: l('债务上限倍数', 'Debt ceiling multiple'),
  creditQueued: l('本季已排队提取', 'Queued this quarter'),
  creditHint: l('向银行提取基建贷款：款项进入债务账户，按还款表偿还。', 'Draw on the bank line: the money enters the debt account and is repaid on its schedule.'),
  creditNoRoom: l('额度已用满', 'No room left'),
  // R13 B3: the Politics drawer's scrutiny sources, thresholds and trade-offs
  scrutinySources: l('上级关注的来源（每月）', 'Where scrutiny comes from (monthly)'),
  scrutinyFade: l('自然消退', 'Fades each month'),
  scrutinySheds: l('工棚床位', 'Worksite sheds'),
  loosePermits: l('暂住证宽松', 'Loose permits'),
  scrutinyQuota: l('进口审批（外汇下降时）', 'Import approval (while forex falls)'),
  scrutinyEvents: l('事件与决定', 'Events and decisions'),
  scrutinyEventsNote: l('事件、整顿和捷径另行加分；见消息与卡片。', 'Events, rectification and shortcuts add separately; see the news and cards.'),
  sweepInForce: l('扫荡行动进行中：违建暂时被遮掩，外来人口情绪下降。', "A sweep is under way: illegal floors are hidden and migrants' mood falls."),
  scrutinyRiskLine: l('风险线与撤职', 'Risk line and removal'),
  reviewPassMark: l('通过分数线', 'Pass mark'),
  permitHint: l('暂住证越宽，外来工人来得越快，但上级关注也涨得更快。', 'Looser permits bring migrant workers sooner but raise scrutiny faster.'),
  enforceHint: l('执法越严，违建越少，但村里能出租的床位也越少。', 'Stricter enforcement cuts illegal floors, but also the rental beds the villages add.'),
  quotaHint: l('审批越宽，贸易公司越活跃、用汇越多；外汇下降时上级关注上升。', 'A looser approval keeps trading companies busier and spends more forex; scrutiny rises while forex falls.'),
  migrantsMood: l('外来人口情绪', "Migrants' mood"),
  jobsShort: l('岗位', 'Jobs'),
  livingTitle: l('生活水平', 'Standard of living'), livingNow: l('现在', 'Now'), livingExpects: l('期望', 'Expect'),
  movesTitle: l('上月搬家和离开', 'Moved or left last month'), movesHere: l('本区', 'Here'), movesCity: l('全市', 'City'),
  movedIn: l('从别的区搬来', 'Moved in from another area'), movedOut: l('搬去别的区', 'Moved to another area'),
  leftNoRoom: l('住得太挤，离开深圳', 'Left the city: too crowded'), leftNoWork: l('没有工作，离开深圳', 'Left the city: no work'),
  leftUnhappy: l('过得不满意，离开深圳', 'Left the city: unhappy'),
  trafficTitle: l('上月交通', 'Traffic last month'), trafficPeak: l('高峰', 'Rush hour'), trafficOff: l('其余时段', 'Rest of day'),
  trafficFull: l('占用通行能力', 'Capacity used'), trafficCrossing: l('路口占用', 'Crossing used'),
  trafficHint: l('自行车也占路面。超出通行能力时，工人迟到，货物积压；拓宽道路可缓解。', 'Bicycles take up road too. Over capacity, workers arrive late and goods wait. A wider road helps.'),
  commuteTitle: l('怎样上班', 'Getting to work'), commuteMinutes: l('单程平均（分钟）', 'Average minutes one way'),
  commuteWalk: l('步行', 'On foot'), commuteBike: l('骑自行车', 'By bicycle'), commuteRide: l('乘车', 'By van or shared minibus'), commuteBus: l('乘公共汽车', 'By bus'), commuteCut: l('无路可达的岗位', 'Jobs no road leads to'),
  jamTitle: l('堵车的代价', 'What jams cost'), jamLate: l('上班因堵车多花（分钟）', 'Extra minutes to get to work'), jamOutput: l('企业产出损失', 'Firms\' output lost to it'),
  jamGoods: l('企业被堵住的货物', 'Firms\' goods held up'), jamHint: l('按上班地点计算。看「通达」里的早晚高峰路况，找出堵点。', 'Counted where people work. The rush-hour layer under Access shows where it jams.'),
  busNew: l('新线路', 'New line'), busHow: l('点击道路依次设站', 'click roads to place stops in order'), busStopCount: l('站', 'stops'), busStops: l('车站', 'Stops'), busFleet: l('车辆', 'Buses'), busOpen: l('开通线路', 'Open the line'), busClear: l('清除车站', 'Clear stops'),
  busPrice: l('购车', 'Buying the buses'), busRun: l('每月人工和油料', 'Crews and fuel a month'), busSpare: l('闲置车辆', 'Spare buses'),
  busLines: l('线路', 'Lines'), busNone: l('还没有公交线路。', 'No bus lines yet.'), busRiders: l('上月乘客人次', 'Riders last month'), busFull: l('最挤一段', 'Fullest stretch'),
  busRefused: l('没挤上车', 'Found no room'), busWait: l('高峰候车（分钟）', 'Rush-hour wait (minutes)'), busMoney: l('票款减去开支', 'Fares less costs'), busSevered: l('道路中断，停运', 'Road cut, not running'),
  busStop: l('停运', 'Stop'), busResume: l('恢复', 'Resume'), busRemove: l('撤线', 'Remove'), busFirst: l('下月才有乘客数据', 'Riders are known after a month'),
  busHint: l('撤线或减车后，车辆留着备用。停运的线路不花钱。', 'Buses taken off a line stay as spares. A stopped line costs nothing.'),
  busNoRoad: l('附近没有道路', 'No road near here'), busChange: l('调整公交', 'Change buses'), busClose: l('撤销公交线路', 'Remove bus line'),
  effectsTitle: l('人们怎样影响城市（全市）', 'How people change the city (whole city)'),
  spendingJobs: l('新增消费能养活的店铺和摊贩岗位', 'Shop and stall jobs their new spending supports'),
  newcomerGain: l('新来的工人比在老家多买得起', 'More a new factory worker can buy here than at home'),
  moodLoss: l('工人心情低落让工厂少产', 'Factory output lost to unhappy workers'),
  effectsHint: l('大家花得多，店铺和摊位就多。工资高、房租低，外地人更愿意来。学校、诊所、公园不够，人就不满意。', 'More spending means more shops and stalls. Good pay and low rents draw newcomers. Too few schools, clinics and parks leave people unhappy.'),
  movesHint: l('租客住得太挤或没了房子，会先在通路的别区找更宽松、租得起的房间；找不到才离开。', 'Renters who are too crowded or lose their room first look in other areas joined by road, for a roomier place they can afford. They leave only if they find none.'),
  livingHint: l('按 1 到 30 级算，每高一级大约要多花两成的钱。新来的人期望低，过惯了好日子就会要求更多。达不到期望，人就不满意。', 'From 1 to 30: each level costs about a fifth more. Newcomers expect little, and ask for more once they are used to a better life. Living below what they expect makes people unhappy.'),
  budgetTitle: l('每人每月的钱', 'A person’s month'), budgetIn: l('收入', 'Income'), budgetRent: l('房租', 'Rent'), budgetFood: l('基本口粮', 'Basic food'),
  budgetHome: l('寄回家', 'Sent home'), budgetOther: l('其他开销', 'Other spending'), budgetSaved: l('存下', 'Saved'), budgetDrawn: l('动用存款', 'From savings'),
  budgetHungry: l('缺的口粮', 'Food they can’t afford'), budgetUnpaid: l('付不起的房租', 'Rent they can’t pay'),
  needsTitle: l('心情与最缺的', 'Mood, and what is missing most'), cityMood: l('全市', 'Whole city'), notJudged: l('第一个月后才有结果', 'Known after the first month'),
  needsHint: l('心情低落时，家属会离开，来的人变少，工厂也会减产。用“公共设施”工具建学校、诊所、医院、公园和文化设施；商铺和村里的摊贩也能满足休闲需要。', 'When mood is low, families leave, fewer come, and factories make less. Build schools, clinics, hospitals, parks and cultural buildings with the Facilities tool. Shops and village stalls cover leisure too.'),
  // run-comparison.md: the History drawer
  cmpYou: l('本局', 'You'), cmpNation: l('全国', 'Nation'), cmpShenzhen: l('深圳实况', 'Shenzhen'),
  cmpLiving: l('过得怎样', 'How people do'), cmpCity: l('城市的样子', 'What kind of city'),
  cmpHint: l('上一个完整年度，对照当年的全国平均和真实的深圳特区。点一行看历年变化。', 'Your last whole year beside the national average and the real Shenzhen zone that year. Open a row for every year.'),
  cmpNotYet: l('第一个完整年度结束后，这里会对照全国平均和真实的深圳。', 'After your first whole year, this shows it beside the national average and the real Shenzhen.'),
  cmpAboveNation: l('高于全国', 'above the nation'), cmpBelowNation: l('低于全国', 'below the nation'),
  cmpAboveShenzhen: l('高于深圳', 'above Shenzhen'), cmpBelowShenzhen: l('低于深圳', 'below Shenzhen'),
  cmpMissing: l('短横表示没有数字：当年没有统计，或存档较旧，没有记下。', 'A dash means no figure: nobody counted it that year, or an older save did not keep it.'),
  cmpUnchecked: l('* 抄自统计年鉴，尚未经人核对。', '* Read from the statistical yearbooks, not yet checked by a person.'),
  aboveNationHint: l('比得上的项目中，高于全国平均的有几项', 'Of the measures that can be ranked, how many beat the national average'),
  aboveShenzhenHint: l('比得上的项目中，高于真实深圳的有几项', 'Of the measures that can be ranked, how many beat the real Shenzhen'),
  serviceGap: l('服务缺口', 'Service gap'),
  areaHeld: l('受制', 'Held'),
  // R13 B3/B4: verdict margins and the annual review definition
  verdictMargins: l('阈值与余量', 'Thresholds and margins'),
  inspectMap: l('查看地图', 'Inspect map'),
  showVerdict: l('查看结局', 'Show verdict'),
  riskLine: l('风险线', 'Risk line'),
  within: l('以内', 'within'),
  over: l('超出', 'over'),
  reviewTarget: l('考核目标', 'Review target'),
  margin: l('余量', 'Margin'),
  reviewTargetsAll: l('今年全部考核指标', "This year's targets"),
  // R13 C1: the one-time Old Liang dialogues (state-driven, never a calendar branch)
  tipBlockTitle: l('认认这块地', 'Get to know a block'),
  tipBlockBody: l('有楼盖起来了，过去瞧瞧。点一下我圈出来的那块地，它有什么、还缺什么，都写着呢。',
    'Something has gone up out there. Go and look: click the block I have marked, and it will tell you what it has and what it lacks.'),
  tipBlockCells: l('点这里看看', 'Click this block'),
  blockLesson: l('“规划”是你想要什么，“现状”是地上真有什么。规划怎么改，盖好的楼都不会动。“余量”是还能盖多少，底下那句说的是卡在哪儿。先看那句，再决定花不花钱。',
    '“Plan” is what you want here. “On site” is what really stands here, and it stays put whatever you plan. “Room” is how much more fits, and the line under it says what is in the way. Read that line before you spend anything.'),
  tipWenjinduRoadTitle: l('把去口岸的沙土路修宽', 'Upgrade the crossing road'),
  tipWenjinduRoadBody: l('东门往东通向口岸的那条还是土路，运力很低。趁早用道路工具顺着原路拖一遍，升成街道或大道，往后出口货运才不会卡在半道上。',
    'The road running east from the market town to the border crossing is still a narrow track with low freight capacity. Drag along it with the Roads tool to upgrade it to a street or avenue before export traffic bottlenecks there.'),
  tipCorpsTitle: l('人要来了', 'People are coming'),
  tipCorpsBody: l('居住区、公共设施和施工队都开放了。先盖住房，再接工人——人口面板里的“缺住房”往上走，就是有人被挡在城外。学校、诊所这类公共设施也别落下，人口面板会告诉你大家最缺什么。',
    'Residential zones, facilities and contracting teams are open. Build housing before you bring in more workers: when Turned away rises in Population, people are being stopped at the gate. Do not skip facilities such as schools and clinics; the Population panel shows what people miss most.'),
  tipPowerTitle: l('电从哪里来', 'Where the power comes from'),
  tipPowerBody: l('购电和变电站开放了。城市只有一个电力池：买来的电、电厂和本地电源都汇进去，变电站再把电送到附近片区。留一点余量，新企业接进来才不会把老企业压低。',
    'Buying power and substations are open. The city runs one power pool: purchased power, stations and local plant all feed it, and substations deliver it to the areas nearby. Keep a spare margin so a new firm does not throttle the ones already running.'),
  tipPowerBuyOnlyBody: l('购电开放了；变电站还没有。买来的电先进城市的电力池，再由现有的变电站送到附近片区。先买电保住眼前的生产，变电站则要等它自己的里程碑。',
    'Buying power is open; substations are not yet. Purchased power joins the city pool and the substations already built deliver it to the areas nearby. Buy power to keep production up now; substations wait for their own milestone.'),
  tipPowerSubOnlyBody: l('变电站开放了；购电还没有。变电站只把现有电力池里的电送到附近片区，池子本身要靠电厂和本地电源；先看经济面板里的电力池。',
    'Substations are open; buying power is not yet. Substations only carry the existing city pool to the areas nearby; the pool itself comes from stations and local plant. Check the power pool in the Economy drawer.'),
  tipDeficitTitle: l('电不够用了', 'The power is short'),
  tipDeficitBody: l('有企业因为电力不足被压低了产量。快办法是去经济面板购电，一按就能补上；长办法是建电厂，工期要两年上下。先保住眼前的生产，再排长远的电源。',
    'Some firms are being throttled for lack of power. The quick fix is Buy power in the Economy drawer; the long fix is a power station, which takes about two years to build. Keep production up now, then plan the capacity.'),
  tipStalledTitle: l('工程停在那儿', 'Works have stalled'),
  tipStalledBody: l('有工程停住了：多半是没有临路，或者账上没钱。临时走线只给挨着它的地块临时临路条件；真要开工，还是把路接过去。去建设面板看是哪一单、缺什么。',
    'Some works have stalled: usually no road frontage, or no money. A temporary alignment gives frontage only to the cells beside it; to build for real, connect a road. Open the Building drawer to see which order and what it lacks.'),
  tipCreditTitle: l('借钱也是本事', 'Borrowing is a skill too'),
  tipCreditBody: l('基建贷款额度开了。贷款能让你今年多开工，但从放款后要按月还本付息。先看预算面板里“不计补助的财政检验”，确认经常性收入撑得住，再决定借多少。',
    'The construction credit line is open. Credit lets you start more this year, but principal and interest fall due every month after it is drawn. Check the grant-free fiscal test in the Budget drawer first: make sure recurring revenue can carry it before you decide how much to draw.'),
  tipQuotaTitle: l('外汇要会用', 'Make the forex work'),
  tipQuotaBody: l('进口审批开了。留成外汇放在账上不生钱：放宽审批，贸易公司和海关业务会更活跃，用汇也更快；但外汇往下走的时候，上级关注会跟着涨。松紧自己拿捏。',
    'Import approval is open. Retained forex earns nothing sitting in the account: a looser approval keeps trading companies and customs busier and spends it faster, but scrutiny rises while the forex balance falls. Set the dial as you see fit.'),
  tipIntensityTitle: l('往高处建', 'Build taller'),
  tipIntensityBody: l('高强度开发开了。高强度地块吃路、吃电，最好贴着大道成片规划，电也要先留出余量；东一块西一块，路和变电站都跟不上。',
    'High-intensity zoning is open. Tall blocks eat road capacity and power, so lay them in coherent blocks along an avenue and keep a power margin in hand; scattered patches outrun both the roads and the substations.'),
  // chapters.md §9: the second chapter's beats
  tipSecondChapterTitle: l('客人走了，摊子要铺开', 'The visitors have gone'),
  tipSecondChapterBody: l('样板过了关，往后是铺一整座城，我一个人盯不过来。给你找了两个帮手：方主任管钱和计划，苏工管图纸、路和学校。我那本县里的旧账本，他们俩已经在抢着看了。',
    'The showcase passed. Now it is a whole city, and I cannot watch all of it alone. I have found you two helpers: Director Fang minds the money and the plan, Engineer Su the drawings, the roads and the schools. They are already fighting over my old county notebook.'),
  tipDearerTitle: l('明年只会更贵', 'It costs more next year'),
  tipDearerBody: l('工资、材料年年往上走，工程也一年比一年贵。单子按下单那个月的价算，定下要建的，早下单比晚下单省；借来的钱除外，利息可不等人。',
    'Pay and materials rise every year, and so does the cost of building. An order keeps the price of the month you give it, so what you are sure of is cheaper sooner. Borrowed money is the exception: interest does not wait.'),
  tipWestTitle: l('往西的地开了', 'The west is open'),
  tipWestBody: l('福田和沙河能动工了。先从上步把路接过去，再划区，电也要跟上；别一上来就摊满，没有路的地块只会干等。那边村子里本来就住着人，学校和诊所也得算上他们。',
    'Futian and Shahe can be built on. Bring a road across from Shangbu first, then zone, and see that power follows. Do not fill it all at once: land without a road only waits. People already live in the villages there, so count them in for schools and clinics.'),
  tipRetireTitle: l('我该交班了', 'Time I handed over'),
  tipRetireBody: l('七九年那枚县里的章，盖得住一个镇，盖不住这么大一座城喽。本子留给方主任，图留给苏工，我回家种荔枝。你别送，把路修好就行。哪天路过，记得来吃荔枝。',
    'The county seal I carried in ’79 covered a town. It will not cover a city this size. Fang gets the notebook, Su gets the maps, and I am going home to my lychee trees. Do not see me off; just mend the roads. Come by when the fruit is ripe.'),
  tipBusTitle: l('路上堵了，还没有一条公交', 'Jams, and not one bus line'),
  tipBusBody: l('早晚高峰有路段已经超出通行能力，城里却一条公交线都没有。左边点“公交”，沿着住房和工作之间点几个站。一辆车能替下好多辆，比拓宽路便宜。',
    'Some roads are over capacity at rush hour and the city has no bus line at all. Choose Buses on the left and put stops between homes and jobs. One bus takes many trips off the road, and it is cheaper than widening it.'),
  tipStuckTitle: l('货出不去', 'Goods are stuck'),
  tipStuckBody: l('有出口货压在城里运不出去，这都是外汇。季度简报里写着是哪条路、哪个口岸满了：路能拓宽就拓宽，拓不动，新厂就换个片区放。',
    'Export goods are sitting in the city, and that is foreign currency. The briefing names the road or crossing that is full. Widen the road if you can; if it is already as wide as it goes, put new factories in another area.'),
  tipIdleTitle: l('钱在账上睡觉', 'The money is asleep'),
  tipIdleBody: l('账上的工程款够一个季度的收入了，施工队却有一多半闲着。钱放着，明年买到的东西更少。先看哪个片区缺路、缺电、缺学校，把单子下出去；留一笔应急就够。',
    'Money for projects has passed a full quarter of revenue, and more than half the crews are idle. Left alone, it buys less next year. See which area lacks roads, power or schools and place the orders. Keep a reserve, not a hoard.'),
  advisors: l('顾问', 'Advisors'), chapter: l('章', 'Chapter'), chapterFocus: l('这一章可以留意（不做也不扣分）', 'Worth watching this chapter (no penalty if you don’t)'),
  slogans: l('时代标语', 'Period slogans'),
  tipReviewTitle: l('考核快到了', 'The review is close'),
  tipReviewBody: l('违建比例在往考核目标上走，或者今年的分数还压在线下。政治面板里有“执法力度”和“今年考核”，先看还差哪一项；年度考核一到，账就按那一年的指标算。',
    "The illegal-floor share is climbing toward the review target, or this year's score is still under the pass mark. Politics has Enforcement and This Year's Review: see which item is short. When the annual review comes, the books are judged on that year's targets."),
  unlockCorps: l('居住区 · 公共设施 · 施工队', 'Residential zones · Facilities · Teams'),
  unlockPower: l('购电', 'Buy power'),
  unlockSubstation: l('变电站', 'Substations'),
  unlockSez: l('商业区 · 大道 · 电厂', 'Commercial zones · Avenues · Power stations'),
  unlockCredit: l('基建贷款', 'Construction credit'),
  unlockQuota: l('进口审批', 'Import approval'),
  unlockIntensity: l('高强度开发', 'High intensity'),
  unlockParks: l('划公园', 'Drawing parks'),
  // zoning-and-redevelopment.md §6.3: the lessons on parks and on density
  tipConvertTitle: l('商铺没地方开了', 'The shops have run out of room'),
  tipConvertBody: l('商业区都盖满了，客人还排在门外。不一定要去找空地：点一下圈出来的工厂，按“改用途”，选“商铺”，也可以只圈一部分。只改规划不花钱，厂也照开；出钱请工厂搬走，旧厂房才腾得出来。两张卡都看看，再定。',
    'The shop blocks are full and the customers are still queueing outside. You need not go looking for empty land. Click the factories I have outlined, press Change use and choose Shops; a part of the block will do. A new plan is free and closes nothing. Paying the factories to move is what empties the halls. Read both cards before you decide.'),
  tipConvertCells: l('可以改成商铺的工厂', 'Factories that could make way'),
  tipParksTitle: l('给城里留块绿地', 'Leave the city some green'),
  tipParksBody: l('图上圈出来的是上步的荔枝园，盖了楼可就长不回来了。想留，点“规划”，选“公园”，照着圈拖过去。划在图上不花钱，铺路种树才花钱。不想留也行，这地盖厂也是好地，你定。',
    'I have outlined the lychee orchard at Shangbu. Build on it and those trees are gone for good. To keep it, choose Zones, then Park, and drag over the outline. The plan is free; the paths and planting are what you pay for. If you would rather have factories there, that is good ground too. Your call.'),
  tipParksPlainBody: l('现在可以划公园了：点“规划”，选“公园”，在空地上拖。划在图上不花钱，动工才花钱。挑住得挤、又挨着路的地方。',
    'You can draw parks now: choose Zones, then Park, and drag over open ground. The plan is free, the works are not. Pick a spot beside a road, close to where people live packed together.'),
  tipParksCells: l('荔枝园', 'The orchard'),
  tipGateTitle: l('公园还没有门', 'The park has no gate'),
  tipGateBody: l('公园的人手和树苗都进不去。修一条路挨着它的边，一条就够，工程自己就接着干。', 'Nobody can get in, not even the crew with the trees. Build one road up to its edge. One is enough, and the works carry on by themselves.'),
  tipGateCells: l('公园在这里', 'The park'),
  tipParkOpenTitle: l('公园开门了', 'The park is open'),
  tipParkOpenBody: l('听，有人在树底下下棋。附近的人有地方歇脚，心情会好些；每月要付一点养护的钱。以后规划怎么改，它都还是公园。',
    'Listen: somebody is playing chess under the trees. People nearby have somewhere to rest and will be a little happier; you pay a little each month to keep it. However the plan changes later, it stays a park.'),
  tipDenserTitle: l('这块地盖满了', 'This block is full'),
  tipDenserBody: l('空地没了，不一定要往外找。点一下圈出来的地，按“改密度”。只改规划不花钱，也不会多出地方；出钱把水电路加粗，才能往上盖。老厂照开，谁也不用搬。',
    'Out of room does not have to mean moving out. Click the outlined block and press Change density. Changing the plan alone is free and adds nothing; paying for bigger pipes, lines and roads is what lets it grow upward. The old factories stay open and nobody is moved.'),
  tipDenserCells: l('点这块地', 'Click this block'),
} as const satisfies Record<string, L>;

/** R13 A3: a refused action's words, keyed by the sim's stable `ValidationCode` (formatValidationError adds the site). */
export const VALIDATION_ERROR: Readonly<Record<ValidationCode, L>> = {
  cell_is_road: l('该格已是道路，请选择临路的空地', 'That cell is a road — choose a cell beside a road instead'),
  cell_holds_structure: l('该格已有设施建筑，请另选空格', 'That cell already holds a structure — choose an empty cell'),
  cell_not_playable: l('该格不在可开发片区之内，请在片区内选格', 'That cell is outside the playable areas — choose a cell inside one'),
  road_squeezes_buildings: l('这条路要占的地上已有建筑，放不下。请改线，或用窄一级的道路', 'Buildings already need the land this road would take — move the road or use a narrower one'),
  cell_has_works: l('该格已有在建工程，请另选空格', 'That cell already has works underway — choose an empty cell'),
  cell_already_zoned: l('该格已属于其他区块', 'That cell is already in another zone'),
  cell_not_buildable: l('该格地形不可平整建设', 'That terrain cannot be formed for building'),
  cell_already_formed: l('该格已平整、已有工程，或没有可平整的土地', 'That cell is already formed, already has works, or has no land left to form'),
  cell_not_in_zone: l('该格不在所选区块内', 'That cell is not inside the selected zone'),
  cell_off_grid: l('所选位置超出了地图范围', 'That position is outside the map'),
  zone_no_formable: l('该区块内没有可平整的土地', 'That zone has no formable land'),
  zone_no_cells_left: l('该区块已没有剩余待平整地块', 'That zone has no cells left for site formation'),
  zone_empty: l('划区至少需要一个可划地块', 'A zone needs at least one usable cell'),
  road_no_new: l('这条路线没有新增道路，请从原路延伸到相邻空格。', 'No new road. Extend from a road into an adjacent empty cell.'),
  road_needs_connection: l('每段新路至少一端须与已有或已排队的道路共边，不能只接对角。请先补上缺口。',
    'Start or end each segment next to a road, including queued roads. Share an edge, not a corner. Fill any gap first.'),
  road_crosses_self: l('道路路径不能与自身交叉', 'The road path cannot cross itself'),
  station_own_pace: l('发电厂按固定工期施工，不能加急', 'A power station builds on its own schedule and cannot be rushed'),
  structure_needs_forex: l('外汇额度不足，无法开工建设，请等额度充足后重试', 'Not enough foreign-exchange quota to build this structure — retry when you have enough'),
  high_intensity_locked: l('高强度开发尚未开放', 'High-intensity zoning is not available yet'),
  high_intensity_needs_avenue: l('高强度区块必须紧邻主干道', 'High-intensity zoning requires an avenue beside the zone'),
  cancel_no_unstarted: l('该工程此处已无未动工部分可取消', 'That works order has no unstarted work left to cancel here'),
  power_import_cap: l('购电线路已达上限', 'Power import line is at capacity'),
  crews_over_max: l('单个工程施工队数量已达上限', 'Crews per order exceed the allowed limit'),
  attach_not_adjacent: l('接入点必须紧邻设施所在格', 'The road attachment must be adjacent to the structure cell'),
  zone_protected: l('这里是保护用地，不能修改或取消', 'This is protected land: it cannot be changed or removed'),
  zone_use_reserved: l('机关用地由事件划定，不能手工圈地', 'Government land is set aside by an event, not painted as a zone'),
  cell_has_building: l('这一格有楼，得留在这块地里', 'That hectare has a building on it, so it stays in its block'),
  cell_is_park: l('这里是已开放的公园', 'This is an open park'),
  park_kind_fixed: l('公园要单独划，不能由别的地块改成', 'Draw a park as a block of its own; another block cannot be turned into one'),
  nothing_to_convert: l('这块地上没有开着的工厂可以搬', 'No open factory here can move'),
  no_room_to_move: l('工厂没地方搬：先平整出更多工业用地', 'The factories have nowhere to go. Prepare more factory land first'),
  nothing_to_upgrade: l('这块地已经平整到规划的密度了', 'This ground is already prepared for its plan'),
  cell_protected_site: l('这里是保护用地，不能建设', 'This is protected land: nothing can be built on it'),
  bus_stops_count: l('一条线路需要 2 到 12 个不同的站', 'A line needs 2 to 12 different stops'),
  bus_stop_off_road: l('车站必须设在市区的道路上', 'A stop has to be on a road in the city'),
  bus_stops_not_joined: l('没有道路通到这个站', 'No road leads to this stop'),
  bus_fleet_range: l('一条线路可用 1 到 60 辆车', 'A line runs 1 to 60 buses'),
  bus_money: l('项目资金不够买车', 'Not enough money for projects to buy the buses'),
  gate_locked: l('尚未开放', 'Locked'),
};

/** R9 (§5.6): the works pace steps. */
export const PACE: Readonly<Record<string, L>> = { normal: l('正常', 'Normal'), push: l('加快', 'Push'), all_out: l('全力', 'All-out') };
/** R9 (§11.2): the news desks, as the briefing's headings. */
export const DESK: Readonly<Record<string, L>> = {
  beijing: l('来自北京', 'From Beijing'), province: l('来自省里', 'From the province'), city: l('来自本市', 'From the city'),
  hong_kong: l('来自香港', 'From Hong Kong'),
};

/** R9 (§5.8, §11.2): what each timed-modifier target scales, in words. */
export const MODIFIER_TARGET: Readonly<Record<string, L>> = {
  investor_rate: l('投资者到来', 'Investor arrivals'), scrutiny_gain: l('上级关注的增长', 'Scrutiny gains'),
  cohort_crew: l('民间施工每平方米所需人力', "Builders' crew per m²"), wage_drift: l('名义工资增长', 'Nominal wage growth'),
  output_drift: l('每个岗位产值的增长', 'Growth in what a job turns out'),
  firm_demand: l('自己来办厂开店的', 'Firms coming to build here'),
  reserve_months: l('财政储备月数', 'Fiscal reserve months'),
  service_budget: l('经常性支付比例', 'Recurring spending paid'),
  grant: l('省里补助', 'Provincial grant'),
};

/** R7 (§11.2): an option's effect badges, derived from its on_answer effects in views.ts effectBadges. */
export const BADGE: Readonly<Record<string, L>> = {
  cost: l('花费', 'Cost'), scrutiny: l('上级关注', 'Scrutiny'), standing: l('省里的信任', "Province's trust"),
  commits: l('立项：', 'Commits '), permit: l('暂住证政策：', 'Permits: '), rush: l('在建项目全部改为优先', 'Every live project to high priority'),
  sweepHides: l('暂时遮住违建（月）', 'Hides illegal floors (months)'), sweepMood: l('外来人口情绪下降', "Migrants' mood falls"),
  team: l('施工队伍：', 'Adds a team: '), cofinance: l('不花城市的钱：', 'At no city cost: '),
  offer: l('一份投资意向', 'An investor offer'), offerTerms: l('附优惠条件', 'with a concession'),
  landFee: l('地价', 'Land fee'),
  loan: l('提供项目贷款', 'Offers the project loan'), sezOpen: l('特区开放', 'Opens the zone'),
  credit: l('动用基建贷款额度', 'Draws on the construction credit line'),
  regime: l('新的财政体制', 'A new fiscal regime'), unlockInvestment: l('开放投资', 'Unlocks investment'),
  unlock: l('开启新的一步', 'Unlocks the next step'), firstWave: l('第一批投资者', 'The first wave of investors'),
  orders: l('香港订单变化', 'Hong Kong orders change'), veto: l('今年考核一项不及格', "Fails one of this year's review items"),
  chapterEnd: l('本章收尾，城市接着建', 'Closes this chapter; the city goes on'), report: l('一份汇报', 'A report'), noEffect: l('没有影响', 'No effect'),
  // R9 (§11.2): a key that opens tool gates, a timed modifier and its shift
  opens: l('开放：', 'Opens '), months: l('个月', 'months'), monthsFor: l('，为期', ' for'),
  sooner: l('提前结束', 'end sooner by'), later: l('推迟结束', 'end later by'), effectsOf: l('的影响', "'s effects"),
  // R13 C2 (§5.8): a protected landmark designation, a city-funded structure and purchased power
  setAside: l('留作保护用地：', 'Sets aside: '), opensArea: l('开放建设：', 'Opens for building: '), ordersStructure: l('立项建设：', 'Orders: '),
  buyPower: l('购买电力', 'Buys power'),
};

/** Every table above, for the tests: each entry has an en and a zh. */
export const TABLES: Readonly<Record<string, Readonly<Record<string, L>>>> = {
  SYSTEM_CARDS, OPTIONS, LOAN_KIND, LAND_USE, LAND_COVER, ENFORCEMENT, IMPORT_QUOTA, PERMIT, PRIORITY, POP_KIND, SECTOR, OBLIGATION, INDICATOR,
  VETO_REASON, ROLE, TRAIT, RISK, STAGE, WAITING, VILLAGE_CHOICE, OVERLAYS, T, RUNG, TRAFFIC, TRIP, ORDER_KIND, ORDER_STAGE, STRUCTURE, FACILITY, WORK_STAGE, TOOL,
  PLANNED_FOR, FLOOR_USE, BLOCK, DENSITY, SHAPE, CHANGE, PARK, TOOL_HINT, CHIP, CHIP_STAT, CUE, CUE_INPUT, BADGE, PACE, DESK, MODIFIER_TARGET,
  INTENSITY_BRIEF, INTENSITY_DETAIL, PACE_BRIEF, VALIDATION_ERROR, MISC: { ACCEPT_ZONE, ACCEPT_PREMISES, ZONE, NEW_ZONE, AREA },
  GDP_SECTOR, MOOD, REVIEW,
};

/** Both names, Chinese first: how a place label reads in either language. */
export const bi = (s: L) => `${s.zh} ${s.en}`;
/**
 * A place label (an area, a 1979 site, a route, a precedent zone): it stays bilingual in both languages, so both its
 * fields read `zh en` (§11.1).
 */
export const place = (s: L): L => ({ zh: bi(s), en: bi(s) });
/** R12: the main menu and the in-game Game menu (save and load). */
export const MENU = {
  // the masthead: Chinese on one line, English as a small line over the city's name
  kicker: l('', 'Special Zone'), title: l('特区：深圳', 'Shenzhen'),
  subtitle: l('在南海之滨打造改革', "The Making of China's Reform on the Southern Frontier"),
  archive: l('深圳市城市规划档案', 'Municipal Planning Archive'), file: l('深特档', 'SEZ File'),
  office: l('★ 深圳 · 规划建设局', '★ Shenzhen · Planning'),
  continue: l('继续', 'Continue'), load: l('读取存档', 'Load…'), loadTitle: l('读取存档', 'Load a save'), loadSlot: l('读取', 'Load'),
  chapters: l('选择战役开局', 'Campaign start'), chaptersHint: l('默认从1979年完整开始', 'Defaults to the 1979 full campaign'),
  badgeDefault: l('默认', 'Default'), badgeChapter: l('章节', 'Chapter'), badgeSoon: l('开发中', 'Soon'),
  scope: l('开局起点', 'In this start'), scopeSoon: l('开发进度', 'Development status'),
  residents: l('常住人口', 'Residents'), budget: l('可用资金', 'Budget'), entry: l('接管节点', 'Entry'),
  span: l('战役跨度', 'Campaign'), turns: l('回合', 'turns'), ends: l('当前终点', 'Current end'),
  advisors: l('顾问指引：', 'Advisors: '), advisorsFull: l('完整指引', 'Full guidance'), advisorsLow: l('简短提示', 'Brief notes'),
  settings: l('设置', 'Settings'), settingsLink: l('设置与外观', 'Settings & Theme'),
  checkpointError: l('存档加载失败。请刷新页面后重试。', 'Checkpoint unavailable. Refresh and try again.'),
  modernPill: l('只看不建 · 矢量三维', 'View only · Vector 3D'), modernTitle: l('2025 · 核心盆地三维', '2025 · Core Basin 3D'),
  modernText: l('今日深圳核心盆地：8,312 栋建筑与真实路网，可自由漫游。',
    "Today's Shenzhen core basin to fly around: 8,312 buildings on the OpenStreetMap street network."),
  modernGo: l('进入矢量三维全景', 'Launch Vector 3D'),
  modernError: l('2025 视图加载失败。请刷新页面后重试。', 'The 2025 view is unavailable. Refresh and try again.'),
  theme: l('界面外观主题', 'Interface theme'), themeHint: l('默认随章节演进，也可固定一种', 'Follows the chapters, or stays on the one you pick'),
  themeAuto: l('随年代自动切换（默认）', 'Follow the Era (Default)'),
  themeFollows: l('随年代', 'Auto'), themeLocked: l('已锁定', 'Locked'),
  sloganHint: l('显示在顶栏，都有史料出处', 'In the top bar; each has a source'), show: l('显示', 'Show'), hide: l('隐藏', 'Hide'),
  guidance: l('顾问指引', 'Advisor guidance'), guidanceHint: l('游戏中可随时切换', 'Can be changed at any time in play'),
  game: l('游戏', 'Game'), save: l('保存', 'Save'), close: l('关闭', 'Close'),
  mainMenu: l('主菜单', 'Main menu'), resume: l('回到游戏', 'Resume'),
  slot: l('存档位', 'Slot'), auto: l('自动存档', 'Autosave'), empty: l('空', 'Empty'),
  turnShort: l('第', 'Turn '), turnSuffix: l('回合', ''),
  exportFile: l('导出到文件', 'Export to file'), importFile: l('从文件读取', 'Load from file'),
  delete: l('删除', 'Delete'),
  saveOnlyAtTurnStart: l('只能在回合开始时保存（季度进行中或游戏结束后不能保存）。',
    'You can save only at the start of a turn, not mid-quarter or after the end.'),
  saved: l('已保存', 'Saved'),
  storageFull: l('浏览器存储已满或被禁用；请改用“导出到文件”。', 'Browser storage is full or blocked; use Export to file instead.'),
  otherContent: l('此存档用不同版本的游戏内容制作，读取后结果可能与原来不同。',
    'This save was made with different game content; it loads, but play may differ from the original.'),
  badFile: l('无法读取此文件', 'Could not read this file'),
  leaveWarning: l('未保存的进度将丢失。', 'Unsaved progress will be lost.'),
  autosaveNote: l('每个回合开始时自动存档。', 'The game autosaves at the start of each turn.'),
};
/** The five looks (main-menu-and-themes.md §6). The years are labels only: the look follows the chapter. */
export const THEMES: Readonly<Record<ThemeId, { name: L; years: L }>> = {
  founding: { name: l('红色机关', 'Red Bureau'), years: l('1979–83', '1979–83') },
  drafting: { name: l('青铜图纸', 'Bronze Drafting'), years: l('1984–87', '1984–87') },
  auction: { name: l('土地与报刊', 'Auction & Press'), years: l('1988–91', '1988–91') },
  spring: { name: l('春潮画册', 'Spring Celadon'), years: l('1992–99', '1992–99') },
  glass: { name: l('现代规划馆', 'Civic Glass'), years: l('2000年代 · 2025', '2000s · 2025') },
};
