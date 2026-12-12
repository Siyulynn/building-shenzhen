// Read the existing GIS pipeline outputs and copy just the layers used by this viewer.
import { createHash } from 'node:crypto';
import { readFile, readdir, mkdir, lstat, writeFile } from 'node:fs/promises';
import { resolve, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { parse } from 'yaml';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '../..');
const {values, positionals} = parseArgs({allowPositionals:true, options:{
  grid:{type:'string'}, 'atlas-grid':{type:'string'}, 'citations-only':{type:'boolean'},
}});
const citationsOnly = values['citations-only'];
if (positionals.length > 1 || (citationsOnly && (values.grid || values['atlas-grid']))) {
  throw Error('Usage: prepareData [research-root] [--grid DIR] [--atlas-grid DIR] or prepareData [research-root] --citations-only');
}
// npm runs workspace scripts from the app directory, even when invoked at the repo root.
const inputPath = path => resolve(process.env.INIT_CWD ?? process.cwd(), path);
const source = positionals.length ? inputPath(positionals[0]) : root;
const out = join(here, 'public/grid');
const grid = citationsOnly ? out : values.grid ? inputPath(values.grid) : join(source, 'apps/map-spike/public/grid');
const atlasGrid = values['atlas-grid'] ? inputPath(values['atlas-grid']) : join(source, 'apps/snapshot-3d/public/grid');
const layers = {'grid.bin':6, 'water1979.bin':1, 'change_79_84.bin':1};
const base = ['meta.json','sites.json', ...Object.keys(layers)];
if (!citationsOnly) base.push('landsat1979.png','landsat1984.png','kh9_1980.json','kh9_1980_slice.png');
const extras = citationsOnly ? [] : ['municipal-gis.json','municipal-water.bin','core-relief.json'];

// Preflight the entire allowlist before creating or changing any output.
const inputs = new Map();
const errors = [];
for (const [directory, files] of [[grid, base], [atlasGrid, extras]]) {
  for (const file of files) {
    const path = join(directory, file);
    try {
      const bytes = await readFile(path);
      if (!bytes.length) errors.push(`${path} (empty)`);
      inputs.set(file, {path, bytes});
    } catch (error) {
      errors.push(`${path} (${error.code})`);
    }
  }
}
if (errors.length) {
  console.error(`Atlas inputs unavailable:\n  ${errors.join('\n  ')}\n` +
    'Run npm run prepareData -w @sz/snapshot-3d -- <research-root> or specify --grid DIR and --atlas-grid DIR. See apps/snapshot-3d/README.md.');
  process.exit(1);
}
const json = file => {
  const {path, bytes} = inputs.get(file);
  try { return JSON.parse(bytes.toString('utf8')); }
  catch (error) { throw Error(`${path}: ${error.message}`); }
};
const sites = json('sites.json').sites;
const meta = json('meta.json');
const n = meta.width * meta.height;
if (meta.crs !== 'EPSG:32650' || meta.cell_m !== 100) throw Error(`Unexpected grid registration: ${inputs.get('meta.json').path}`);
for (const [file, stride] of Object.entries(layers)) {
  const {path, bytes} = inputs.get(file);
  if (bytes.length !== n * stride) throw Error(`Invalid layer size: ${path} (expected ${n * stride} bytes)`);
}
if (!citationsOnly) {
  const gis = json('municipal-gis.json');
  const [west,north] = meta.origin_top_left;
  const bounds = [west, north - meta.height * meta.cell_m, west + meta.width * meta.cell_m, north];
  if (gis.format !== 'sz-municipal-map-v1' || gis.crs !== meta.crs || gis.bounds?.join() !== bounds.join()) {
    throw Error(`${inputs.get('municipal-gis.json').path} does not match ${inputs.get('meta.json').path}`);
  }
  const sha256 = file => createHash('sha256').update(inputs.get(file).bytes).digest('hex');
  for (const file of ['grid.bin', 'water1979.bin']) {
    if (gis.inputs?.[file] !== sha256(file)) throw Error(`${inputs.get('municipal-gis.json').path} does not match ${inputs.get(file).path}`);
  }
  const water = inputs.get('municipal-water.bin');
  if (water.bytes.length !== n || gis.package?.water_bytes !== n || gis.package.water_sha256 !== sha256('municipal-water.bin')) {
    throw Error(`${water.path} does not match the packed municipal-gis.json or grid size`);
  }
  const relief = json('core-relief.json');
  if (relief.format !== 'sz-core-relief-v1' || relief.crs !== meta.crs || relief.spacing_m !== 30 || relief.scale_m !== .01 ||
      Buffer.from(relief.samples_i16le_b64 ?? '', 'base64').length !== 2 * relief.width * relief.height) {
    throw Error(`Invalid relief patch: ${inputs.get('core-relief.json').path}`);
  }
}
const read = async path => JSON.parse(await readFile(path, 'utf8'));
const atlas = await read(join(here, 'atlas.json'));
const observations = await read(join(here, 'kh9-observations.json'));
const municipal = await read(join(here, 'basemap/municipal-picks.json'));
const shenzhenxu = await read(join(here, 'shenzhenxu-lod2.json'));
const xuStreets = await read(join(here, 'shenzhenxu-streets.json'));
const xuDrawer = (await read(join(here, 'basin-gen.json'))).settlement.shenzhenxu?.drawer;
const bookends = await read(join(here, 'municipal-epochs.json'));
const stageB = await read(join(here, 'stage-b.json'));
const shennan = await read(join(here, 'shennan-review.json'));
const inventories = [...new Set([join(root,'data/evidence'),join(source,'data/evidence')])];
const claims = new Map();
for(const evidence of inventories) {
  const files = await readdir(join(evidence,'claims')).catch(error => {
    if (error.code === 'ENOENT') return [];
    throw error;
  });
  for (const file of files) {
    if (!file.endsWith('.yaml')) continue;
    for (const c of parse(await readFile(join(evidence, 'claims', file),'utf8'))) {
      if(!claims.has(c.id)) claims.set(c.id,{c,evidence});
    }
  }
}
const ids = new Set([...Object.values(atlas.epochs).flatMap(e => e.claims),
  ...Object.values(atlas.layouts).flatMap(l => l.claims),
  ...observations.places.flatMap(p => p.claims),
   ...shenzhenxu.claims,
   ...(xuDrawer?.claims ?? []),
   ...[...xuStreets.streets,...xuStreets.markers,...xuStreets.openSpaces].flatMap(record=>record.claims),
  ...bookends.context.claims,...Object.values(bookends.dates).flatMap(e=>e.claims),
   ...bookends.features.flatMap(f=>[...f.claims,...f.landmark?.form_from.claims??[],
     ...Object.values(f.states).flatMap(s=>s.claims??[])]),
   ...stageB.context,...[...stageB.sites,...stageB.roads,...stageB.extent].flatMap(f=>f.claims),
   ...shennan.views.map(view=>view.claim),...shennan.roads.flatMap(road=>road.claims),
  ...[...municipal.lines,...municipal.areas,...municipal.reservoirs].flatMap(f=>f.claims),
  ...sites.flatMap(s => s.claims.map(c => c.id))]);
// The reviewing designer's material is reference only (author decision, 2026-12-05): the shipped index names it with
// a generic credit and carries no deck title, URL, slide numbers or file names. The full records stay in data/evidence.
const DESIGNER_CREDIT = "Urban designer's reconstruction and photo notes (reference only) · 城市设计师复原资料与照片说明（仅供参考）";
const citations = {};
for (const id of ids) {
  const record = claims.get(id);
  if (!record) throw Error('Missing claim in research or atlas checkout: ' + id);
  const {c:claim,evidence}=record;
  const source = claim.source ? parse(await readFile(join(evidence,'sources', claim.source + '.yaml'), 'utf8')) : null;
  citations[id] = source?.id?.startsWith('designer_')
    ? {status:claim.status, source:DESIGNER_CREDIT}
    : {status:claim.status, source:source?.title, url:source?.url, locator:claim.locator};
}
for (const [key, layout] of Object.entries(atlas.layouts)) {
  if (!sites.find(s => s.id === layout.anchor)?.cell) throw Error('Missing site anchor: ' + key);
}
// Guard: nothing in the shipped index may point into the designer's reference-only folder or name its source records.
const leak = JSON.stringify(citations).match(/designer_20\d\d|Shenzhenxu[\\/]designer|deck[\\/]media/);
if (leak) throw Error('Reference-only designer material in the shipped citation index: ' + leak[0]);
const writes = new Map();
for (const [file, {path, bytes}] of inputs) {
  const dest = join(out, file);
  if (path !== dest) writes.set(dest, bytes);
}
writes.set(join(out,'citations.json'), JSON.stringify(citations));
// Some research checkouts junction public/ to a shared snapshot. Never write through it.
for (const path of [dirname(out), out, ...writes.keys()]) {
  const stat = await lstat(path).catch(error => { if (error.code !== 'ENOENT') throw error; });
  if (stat?.isSymbolicLink() || (stat?.isFile() && stat.nlink > 1)) throw Error(`Refusing linked atlas output: ${path}`);
}
await mkdir(out, {recursive:true});
for (const [dest, bytes] of writes) await writeFile(dest, bytes);
console.log('Prepared', meta.width, '×', meta.height, 'cells and', ids.size, 'cited records.');
