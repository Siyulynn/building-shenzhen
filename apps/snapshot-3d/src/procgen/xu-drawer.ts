// The drawer entry for the generated Shenzhenxu fabric. Its text lives in basin-gen.json so the
// label, the claim ids and the design rules travel with the parameters they describe. No three.js:
// the atlas and its tests read the same record.
import gen from '../../basin-gen.json';
import {isTracedXuLane,xuStreetRegister} from './xu-streets';

export interface XuDrawer {
  /** Protocol status of the generated fabric; the traced KH-9 streets keep their own status. */
  status: string;
  statusLabel: {en: string; zh: string};
  title: {en: string; zh: string};
  claims: string[];
  note: {en: string; zh: string};
  streets: {en: string; zh: string};
  unit: {en: string; zh: string};
  rule: {en: string; zh: string};
  counts: {en: string; zh: string};
}

type XuConfig = {
  area?: string;
  drawer?: XuDrawer;
};

const xu = (gen as {settlement?: {shenzhenxu?: XuConfig}}).settlement?.shenzhenxu;

/** The Shenzhenxu settlement id the layout fills (`shenzhenxu-fabric`). */
export const xuArea: string | undefined = xu?.area;
export const xuDrawer: XuDrawer | undefined = xu?.drawer;
export const xuTracedEvidence = {
  note: xuStreetRegister._note,
  statusLabel: {en: 'Lead', zh: '线索'},
  groups: [
    {title: {en: 'Traced streets and lanes', zh: '描绘街巷'}, records: xuStreetRegister.streets},
    {title: {en: 'Gate markers', zh: '城门标记'}, records: xuStreetRegister.markers.filter(record => record.kind === 'gate')},
    {title: {en: 'Watchtower markers', zh: '炮楼标记'}, records: xuStreetRegister.markers.filter(record => record.kind === 'watchtower')},
  ],
};

export type XuRole = 'frontage_main' | 'frontage_street' | 'row' | 'courtyard';
const ROLES: readonly string[] = ['frontage_main', 'frontage_street', 'row', 'courtyard'];
export type XuFabricCounts = Record<XuRole, number> & {buildings: number; lanes: number};

// The slice of the basin plan the counts need; structural, so no import of the plan builder.
export interface XuFabricPlan {
  basin: {cover: {id: string; parent: string}[]};
  buildings: {parent?: string; role?: string}[];
  xuLanes: readonly {id?: string}[];
}

/** Generated buildings by role and the lane count, for the plan's Shenzhenxu blocks. */
export function xuFabricCounts(plan: XuFabricPlan, area: string | undefined = xuArea): XuFabricCounts {
  const parts = new Set(plan.basin.cover.filter(a => a.parent === area).map(a => a.id));
  const counts: XuFabricCounts = {frontage_main: 0, frontage_street: 0, row: 0, courtyard: 0, buildings: 0,
    lanes: plan.xuLanes.filter(lane => !lane.id || !isTracedXuLane(lane.id)).length};
  for (const b of plan.buildings) {
    if (!b.parent || !parts.has(b.parent) || !b.role || !ROLES.includes(b.role)) continue;
    counts[b.role as XuRole]++;
    counts.buildings++;
  }
  return counts;
}

/** Fill a bilingual count sentence from the drawer's `{name}` placeholders. */
export function fillXuCounts(template: string, counts: XuFabricCounts): string {
  return template.replace(/\{(\w+)\}/g, (text, key: string) => {
    const value = (counts as unknown as Record<string, number | undefined>)[key];
    return value === undefined ? text : String(value);
  });
}
