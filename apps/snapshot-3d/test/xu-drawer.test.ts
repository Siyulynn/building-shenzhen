import {readdirSync, readFileSync} from 'node:fs';
import {describe, expect, it} from 'vitest';
import {parse} from 'yaml';
import {fillXuCounts, xuArea, xuDrawer, xuFabricCounts} from '../src/procgen/xu-drawer';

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

  it('cites the three fabric claims and holds the design rule apart from history', () => {
    expect(xuDrawer!.claims).toEqual([
      'atlas.shenzhenxu.street_skeleton_pre_1979',
      'atlas.shenzhenxu.arcaded_shophouses_pre_1979',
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
      xuLanes: [{}, {}, {}],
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
