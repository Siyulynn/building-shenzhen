/**
 * needs-and-mood.md §18: a family block can bring its own school and clinic. Whoever builds flats there pays a share on
 * top into the block's fund. A plot is kept for a school; it, and a clinic in a finished building, are ordered from the
 * fund as the flats go up and grow with them, then the next ones. The city pays the staff and the running costs, as for any other.
 */
import { buildPrices, cityFlatCostPerM2 } from './fiscal.js';
import { newFlatM2 } from './systems/common.js';
import { gateAllows } from './mapPlan.js';
import { orderEstate, pricedWorks, type WorksContent } from './orders.js';
import { intensityOf, type SliceParams } from './params.js';
import type { GameState, Zone } from './state.js';
import type { TickContent } from './ticks.js';
import { canGrow, hostCells, liveOrder } from './works.js';
import { cellsOfRuns } from './zones.js';
import { buildableNow } from './fill.js';
import { openingProtectedCells } from './landmarks.js';
import { railwayCells } from './sites.js';

export type EstateService = 'school' | 'clinic';
const SERVICES: readonly EstateService[] = ['school', 'clinic'];

/** Whether a block may bring its own services: the city's own, for families, and not sold. */
export const mayHaveServices = (z: Zone): boolean => z.use === 'residential' && z.housing === 'family' && !z.owner && !z.sale && !z.protected;

/** What one service in a block has and is asked for. `cell` is where the next step goes, if there is a place for it now. */
export interface EstateNeed { service: EstateService; asked: number; have: number; step: number; yuan: number; cell?: number; busy: boolean }
/** Pupils and visits a month the block's flats bring, finished or going up, by the opening mix of a settled family. */
export function estateNeeds(s: GameState, p: SliceParams, z: Zone): EstateNeed[] {
  const W = p.works;
  if (!W || !p.needs || !p.households) return [];
  const priced = pricedWorks(W, buildPrices(s, W)), cells = new Set(cellsOfRuns(z.runs, s.grid));
  let m2 = 0;
  for (const b of s.blocks) for (const c of b.cohorts) if (c.zone === z.id && c.archetype === 'state_flats' && c.stage !== 'demolished') m2 += c.m2 - (c.extraM2 ?? 0);
  const people = m2 / p.housing.m2_per_bed.state_flats;
  return SERVICES.flatMap((service) => {
    const sp = priced.facilities[service];
    if (!sp) return [];
    const own = s.structures.filter((x) => x.facility === service && cells.has(x.cell));
    const live = s.worksOrders.filter((o) => liveOrder(o) && o.placement?.facility === service && cells.has(o.placement.cell));
    const have = own.reduce((n, x) => n + x.capacity, 0) + live.reduce((n, o) => n + o.placement!.capacity, 0);
    const grows = own.find((x) => canGrow(s, W, x)), built = new Set([...own.map((x) => x.cell), ...live.map((o) => o.placement!.cell)]);
    const free = service === 'school' ? z.services?.plots.find((c) => !built.has(c)) : undefined;
    const cell = grows?.cell ?? free;
    return [{ service, asked: people * (service === 'school' ? p.households!.pupils.urban_resident ?? 0 : p.needs!.per_person.health), have, step: sp.capacity,
      yuan: Math.round(sp.yuan * (grows ? sp.grow!.cost : 1)), ...(cell !== undefined ? { cell } : {}), busy: live.length > 0 }];
  });
}

/** The share of the flats' price builders in this block pay on top now: nothing while its fund already holds the price of the next school and clinic. */
export function estateLevy(s: GameState, p: SliceParams, z: Zone): number {
  const E = p.households?.families?.estates;
  return E && z.services?.on && mayHaveServices(z) && z.services.fund < estateNeeds(s, p, z).reduce((n, x) => n + x.yuan, 0) ? E.levy : 0;
}
/** Builders start `m2` of flats in a block: what they pay into its fund. */
export function payEstate(s: GameState, p: SliceParams, z: Zone, m2: number): number {
  const yuan = Math.round(m2 * cityFlatCostPerM2(s, p) * estateLevy(s, p, z));
  if (yuan > 0) z.services!.fund += yuan;
  return yuan;
}

const beside = (s: GameState, c: number): number[] => {
  const w = s.grid.width, x = c % w;
  return [...(c >= w ? [c - w] : []), ...(x > 0 ? [c - 1] : []), ...(x + 1 < w ? [c + 1] : []), ...(c + w < w * s.grid.height ? [c + w] : [])];
};
/** How far, in cells, a plot on prepared land may lie beyond one that isn't prepared yet: preparing it was paid for. */
const PREPARED_APART = 3;

/** The month's work: keep each block a plot for its school, and order what its fund covers and its flats call for. */
export function runEstates(s: GameState, tick: TickContent, p: SliceParams, wc: WorksContent): void {
  const E = p.households?.families?.estates, G = p.growth, W = p.works;
  if (!E || !G || !W || !tick.network) return;
  const zones = s.zones.filter((z) => z.services?.on && mayHaveServices(z));
  if (!zones.length || !gateAllows(s, tick, { type: 'place_structure', kind: 'facility', facility: 'school', cell: [0, 0], attach: [0, 0] })) return;
  const w = s.grid.width, roads = new Set([...tick.network.routes.filter((r) => r.kind === 'road').flatMap((r) => r.cells), ...s.roads]);
  const paths = new Set(s.worksOrders.flatMap((o) => (liveOrder(o) ? (o.path ?? []).map((c) => c.cell) : [])));
  const floor = new Set((s.floor ?? []).map((r) => r.cell)), served = new Set(cellsOfRuns(s.servicedLand, s.grid));
  const working = new Set(s.cellWorks.filter((c) => c.stage !== 'serviced').map((c) => c.cell)), rail = railwayCells(tick.network);
  const prot = openingProtectedCells(tick.landmarks), ground = tick.buildable && new Set(buildableNow(s, tick.buildable).cells);
  const open = (c: number) => !roads.has(c) && !paths.has(c) && !rail.has(c) && !prot.has(c) && (!ground || ground.has(c)) && beside(s, c).some((r) => roads.has(r));
  const placed = () => [...s.structures, ...s.worksOrders.flatMap((o) => (liveOrder(o) && o.placement ? [o.placement] : []))];
  for (const z of zones) {
    const S = z.services!, cells = cellsOfRuns(z.runs, s.grid);
    const mid = (n: (c: number) => number) => cells.reduce((t, c) => t + n(c), 0) / cells.length, mx = mid((c) => c % w), my = mid((c) => Math.floor(c / w));
    const off = (c: number) => Math.abs((c % w) - mx) + Math.abs(Math.floor(c / w) - my);
    const nearest = (list: number[], worth: (c: number) => number) => list.reduce<number | undefined>((m, c) => (m === undefined || worth(c) < worth(m) ? c : m), undefined);
    const all = placed(), taken = new Set(all.map((x) => x.cell)), schools = new Set(all.flatMap((x) => (x.facility === 'school' ? [x.cell] : [])));
    S.plots = S.plots.filter((c) => cells.includes(c) && (schools.has(c) || (!taken.has(c) && !floor.has(c) && open(c))));
    const needs = estateNeeds(s, p, z), school = W.facilities.school!;
    if (S.plots.every((c) => taken.has(c))) {
      // the next school's plot is kept early, by the homes the block has room for; a small block keeps all its land for homes
      const people = (cells.length * 10_000 * G.far.residential * intensityOf(G, z).far) / newFlatM2(s, p);
      if (people * (p.households!.pupils.urban_resident ?? 0) - cells.filter((c) => schools.has(c)).length * school.capacity * (school.grow?.to ?? 1) >= E.wanted * school.capacity) {
        const at = nearest(cells.filter((c) => open(c) && !floor.has(c) && !taken.has(c) && !working.has(c)), (c) => off(c) + (served.has(c) ? PREPARED_APART : 0));
        if (at !== undefined) S.plots.push(at);
      }
    }
    const hosts = hostCells(s);
    const host = () => nearest(cells.filter((c) => hosts.has(c) && open(c) && !taken.has(c)), off);
    // the one its homes miss most comes first, if there is a place for it; the fund waits for that one
    const next = needs.filter((x) => !x.busy && x.asked - x.have >= E.wanted * x.step)
      .sort((a, b) => (b.asked - b.have) / b.step - (a.asked - a.have) / a.step)
      .map((x) => ({ ...x, cell: x.cell ?? (x.service === 'clinic' ? host() : undefined) })).find((x) => x.cell !== undefined);
    if (!next || S.fund < next.yuan) continue;
    const cell = next.cell!;
    const attach = s.structures.find((x) => x.cell === cell)?.attach ?? beside(s, cell).find((r) => roads.has(r))!;
    const xy = (c: number): [number, number] => [c % w, Math.floor(c / w)];
    orderEstate(s, wc, { type: 'place_structure', kind: 'facility', facility: next.service, cell: xy(cell), attach: xy(attach) }, next.yuan);
    S.fund -= next.yuan;
  }
}
