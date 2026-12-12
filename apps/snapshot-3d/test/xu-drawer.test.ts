import {readdirSync, readFileSync} from 'node:fs';
import {describe, expect, it} from 'vitest';
import {parse} from 'yaml';
import {fillXuCounts, xuArea, xuDrawer, xuFabricCounts, xuTracedEvidence} from '../src/procgen/xu-drawer';
import {xuStreetRegister} from '../src/procgen/xu-streets';

// Every claim id in data/evidence/claims, so the drawer can be checked against the store it cites.
const claimsDir = new URL('../../../data/evidence/claims/', import.meta.url);
const claimIds = new Set<string>();
for (const file of readdirSync(claimsDir)) {
  if (!file.endsWith('.yaml')) continue;
  const records = parse(readFileSync(new URL(file, claimsDir), 'utf8'));
  for (const record of Array.isArray(records) ? records : []) if (record?.id) claimIds.add(record.id);
}

describe('Shenzhenxu fabric drawer entry', () => {
  it('labels the generated fabric as inferred, in both languages', () => {
    expect(xuDrawer, 'settlement.shenzhenxu.drawer').toBeDefined();
    expect(xuArea).toBe('shenzhenxu-fabric');
    expect(xuDrawer!.status).toBe('inferred');
    expect(xuDrawer!.statusLabel).toEqual({en: 'Inferred', zh: '推定'});
    for (const field of ['title', 'note', 'streets', 'unit', 'rule', 'counts'] as const) {
      expect(xuDrawer![field].en.trim(), field).not.toBe('');
      expect(xuDrawer![field].zh.trim(), field).not.toBe('');
      expect(xuDrawer![field].zh, field).not.toBe(xuDrawer![field].en);
    }
  });

  it('cites the fabric and main-street claims and holds the design rule apart from history', () => {
    expect(xuDrawer!.claims).toEqual([
      'atlas.shenzhenxu.street_skeleton_pre_1979',
      'atlas.shenzhenxu.arcaded_shophouses_pre_1979',
      'atlas.shenzhenxu.main_streets_1979_arcaded',
      'atlas.shenzhenxu.three_bay_row_unit',
    ]);
    for (const id of xuDrawer!.claims) expect(claimIds.has(id), id).toBe(true);
    // The orientation, light well, courtyard share and arcade depth are a design rule, not a claim.
    expect(xuDrawer!.rule.en).toMatch(/Design rule, not a historical claim/);
    expect(xuDrawer!.rule.en).toMatch(/15°/);
    expect(xuDrawer!.rule.en).toMatch(/10%/);
    expect(xuDrawer!.rule.en).toMatch(/2\.5–3\.5 m/);
    expect(xuDrawer!.rule.zh).toMatch(/设计规则/);
    expect(xuDrawer!.rule.zh).toMatch(/小天井/);
    expect(xuDrawer!.note.en).toMatch(/generated design values, not observed footprints/);
    expect(xuDrawer!.note.zh).toMatch(/并非实测轮廓/);
  });

  it('lists the network and the designer markers separately from inferred fabric', () => {
    const [streets, gates, towers] = xuTracedEvidence.groups;
    expect(xuTracedEvidence.statusLabel).toEqual({en: 'Lead', zh: '线索'});
    expect(streets!.records).toEqual(xuStreetRegister.streets);
    expect(gates!.records).toHaveLength(7);
    expect(towers!.records).toHaveLength(3);
    const records = [...xuTracedEvidence.groups.flatMap(group => [...group.records]), ...xuStreetRegister.openSpaces];
    expect(new Set(records.map(record => record.id)).size).toBe(records.length);
    for (const record of records) {
      expect(record.status, record.id).toBe('lead');
      expect(record.claims.length, record.id).toBeGreaterThan(0);
      for (const id of record.claims) expect(claimIds.has(id), id).toBe(true);
      if (record.name) {
        expect(record.name.zh).not.toBe('');
        expect(record.name.en).not.toBe('');
      }
    }
  });

  it('counts only the plan buildings inside the Shenzhenxu blocks and fills both sentences', () => {
    const plan = {
      basin: {cover: [
        {id: 'shenzhenxu-fabric', parent: 'shenzhenxu-fabric'},
        {id: 'shenzhenxu-fabric/1', parent: 'shenzhenxu-fabric'},
        {id: 'town-north-fabric', parent: 'town-north-fabric'},
      ]},
      buildings: [
        {parent: 'shenzhenxu-fabric', role: 'frontage_main'},
        {parent: 'shenzhenxu-fabric', role: 'row'},
        {parent: 'shenzhenxu-fabric/1', role: 'row'},
        {parent: 'shenzhenxu-fabric/1', role: 'courtyard'},
        {parent: 'shenzhenxu-fabric/1', role: 'frontage_street'},
        {parent: 'town-north-fabric', role: 'row'},
        {parent: 'shenzhenxu-fabric'},
      ],
      xuLanes: [{}, {}, {id:'shenzhenxu-fabric/xu/traced/west-gate:0:0:1/1/back'}, {id:'shenzhenxu-fabric/xu/traced/west-gate/0'}],
    };
    const counts = xuFabricCounts(plan);
    expect(counts).toMatchObject({buildings: 5, frontage_main: 1, frontage_street: 1, row: 2, courtyard: 1, lanes: 3});
    for (const text of [xuDrawer!.counts.en, xuDrawer!.counts.zh]) {
      const filled = fillXuCounts(text, counts);
      expect(filled).not.toMatch(/\{\w+\}/);
      expect(filled).toContain('5');
      expect(filled).toContain('3');
    }
    expect(fillXuCounts('{row} rows in {missing}', counts)).toBe('2 rows in {missing}');
  });
});
