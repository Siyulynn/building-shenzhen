import { moneyForProjects, SimValidationError, type OpeningProbe, type Slice } from '@sz/sim-core';
import type { play } from './slice.js';

/** §5.9: vary only the street length in two fresh cautious openings. */
export function openingProbe(slice: Slice, seed: number, run: typeof play): OpeningProbe {
  const alternatives: OpeningProbe['alternatives'] = [];
  const refusals: string[] = [];
  for (const start of [354, 357]) {
    const path: [number, number][] = [[369, start], [369, 353]];
    try {
      const { quarterEnds } = run(slice, { policy: 'cautious', seed, quarters: 1 }, (policy) => (s, pending) => {
        const actions = policy(s, pending);
        if (s.turn === 0 && s.subStep === 0) actions.push({ type: 'build_road', path });
        return actions;
      });
      const end = quarterEnds[0];
      if (!end) {
        refusals.push(`Street from 369,${start}: opening quarter did not finish`);
        continue;
      }
      // Orders run outward from the network, which can reverse the drawn path.
      const cells = new Set(Array.from({ length: start - 353 + 1 }, (_, i) => (start - i) * end.grid.width + 369));
      const completed = end.worksOrders.some((o) => o.kind === 'road' && o.stage === 'done'
        && o.path?.length === cells.size && o.path.every(({ cell }) => cells.has(cell)));
      alternatives.push({ path, completed, spend: end.history.projectSpend.reduce((sum, x) => sum + x, 0),
        moneyForProjects: moneyForProjects(end, slice.params) });
    } catch (e) {
      if (!(e instanceof SimValidationError)) throw e;
      refusals.push(`Street from 369,${start}: ${e.code}: ${e.message}`);
    }
  }
  const [short, long] = alternatives;
  const proven = !!short && !!long && short.completed && long.completed
    && short.spend !== long.spend && short.moneyForProjects !== long.moneyForProjects;
  return { proven, alternatives, ...(refusals.length ? { error: refusals.join('; ') } : {}) };
}
