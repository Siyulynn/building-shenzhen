/** What stands where inside an area: homes by who lives in them, and jobs by sector (traffic-and-logistics.md §4.1). */
import { isMigrant, type PopKind, type Sector } from './enums.js';
import { nearest, sum } from './road-graph.js';
import type { GameState, Zone } from './state.js';
import { isOpen } from './systems/industry.js';
import type { AccessPoint } from './traffic-state.js';
import { cellsOfRuns } from './zones.js';

export function middle(z: Zone, s: GameState): number {
  const w = s.grid.width, cells = cellsOfRuns(z.runs, s.grid);
  const x = sum(cells.map((c) => c % w)) / cells.length, y = sum(cells.map((c) => Math.floor(c / w))) / cells.length;
  return nearest(cells, Math.round(y) * w + Math.round(x), w)!;
}

export type Weights = Map<number, number>;                          // by index into the access points
export const put = (m: Weights, i: number, n: number) => { if (n > 0) m.set(i, (m.get(i) ?? 0) + n); };

/** What stands at each point: homes by who lives in them, and jobs by sector. Floor in no zone is in the old settlement. */
export function places(s: GameState, points: readonly AccessPoint[]) {
  const old = new Map(points.flatMap((x, i) => (x.area !== undefined && x.zone === undefined ? [[x.area, i] as const] : [])));
  const zoned = new Map(points.flatMap((x, i) => (x.zone !== undefined ? [[x.zone, i] as const] : [])));
  const spot = (area: number, zone?: number) => (zone !== undefined ? zoned.get(zone) : undefined) ?? old.get(area)!;
  const table = () => new Map([...old.keys()].map((a) => [a, new Map() as Weights]));
  const village = table(), flats = table(), rooms = table(), shops = table(), sites = table(), works = table(), offices = table();
  for (const b of s.blocks) for (const c of b.cohorts) {
    const at = spot(b.area, c.zone);
    if (!old.has(b.area)) continue;
    if (c.stage === 'under_construction') { put(sites.get(b.area)!, at, c.m2); continue; }
    if (c.stage !== 'completed') continue;
    if (c.use === 'residential_owner') put((c.archetype === 'village_house' ? village : flats).get(b.area)!, at, c.m2);
    else if (c.use === 'residential_rental' || (c.use === 'dormitory' && c.zone !== undefined)) put(rooms.get(b.area)!, at, c.m2);
    else if (c.use === 'shop') put(shops.get(b.area)!, at, c.m2);
  }
  for (const f of s.firms) if (isOpen(f, s.date) && old.has(f.area)) {
    put(rooms.get(f.area)!, spot(f.area, f.zone), f.dormM2);
    put((f.sector === 'factory' ? works : offices).get(f.area)!, spot(f.area, f.zone), f.staffed);
  }
  const only = (area: number): Weights => new Map([[old.get(area)!, 1]]);
  const some = (m: Weights | undefined, area: number) => (m && m.size ? m : only(area));
  return {
    spot, shops, sites, only,
    homes: (area: number, kind: PopKind) => some((kind === 'villager' ? village : isMigrant(kind) ? rooms : flats).get(area), area),
    jobs: (area: number, sector: Sector): Weights => {
      if (sector === 'construction') return some(sites.get(area), area);
      if (sector !== 'factory' && sector !== 'services') return only(area);
      const out: Weights = new Map((sector === 'factory' ? works : offices).get(area));
      const rest = Math.max(0, (s.labour.jobs.find((r) => r.area === area && r.sector === sector)?.filled ?? 0) - sum(out.values()));
      const over = sector === 'services' ? some(shops.get(area), area) : only(area), all = sum(over.values());
      for (const [i, n] of over) put(out, i, (rest * n) / all);
      return some(out, area);
    },
  };
}
