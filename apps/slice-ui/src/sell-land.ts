/**
 * Selling a lot, priced before the player chooses (zoning-and-redevelopment.md §3.4). The figures are sim-core's own for
 * the city as this turn's orders leave it, so a lot already on the list has used up its share of the buyers' money.
 */
import { applyTurnAction, cellsOfRuns, cloneState, landQuote, lotRuns, suggestLot, type CellRuns, type LandQuote, type PlayerAction, type SaleMode } from '@sz/sim-core';
import { cityContent } from './change-block.js';
import type { Session } from './controller.js';
import { tryActions, type Plan, type ToolOptions } from './tools.js';

export interface SaleOffer { runs: CellRuns; hectares: number; quote?: LandQuote; agreed?: Plan; auction?: Plan; biggest: number }

/** The lot the panel shows: marked by hand, or the best of that size, with its price each way. */
export function saleOffer(x: Session, o: NonNullable<ToolOptions['sell']>): SaleOffer | undefined {
  const s = cloneState(x.state), w = cityContent(x.slice), max = x.slice.params.land_sale?.max_hectares ?? 0;
  try { for (const a of x.queue) applyTurnAction(s, a, x.steps); } catch { return undefined; }
  const z = s.zones.find((q) => q.id === o.zone);
  if (!z) return undefined;
  const most = suggestLot(s, z, w, max), biggest = most.length, size = Math.min(o.size ?? 1, biggest);
  const cells = o.part ? cellsOfRuns(o.part, s.grid) : size === biggest ? most : suggestLot(s, z, w, size);
  if (!cells.length) return { runs: [], hectares: 0, biggest };
  const runs = lotRuns(s, cells), quote = landQuote(s, z.id, cells, w);
  const plan = (mode: SaleMode): Plan => {
    const a: PlayerAction = { type: 'sell_land', zone: z.id, mode, ...(cells.length === z.cellCount ? {} : { runs }) };
    return tryActions(x, [a], z.area, cells.length);
  };
  return { runs, hectares: cells.length, biggest, ...(quote ? { quote } : {}), agreed: plan('agreed'), auction: plan('auction') };
}
