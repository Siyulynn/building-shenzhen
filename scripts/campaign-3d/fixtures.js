// Browser only. Vite serves the live campaign modules from apps/slice-ui.
export async function fixtures() {
  const [{ loadSlice, readLater }, { newSession, enqueue, choose, unanswered, submit },
    { gateLock }, { sessionFromSave }, { sceneOf }, { cellsOfRuns }] = await Promise.all([
    import('/src/load.ts'), import('/src/controller.ts'), import('/src/views.ts'),
    import('/src/saves.ts'), import('/src/scene.ts'), import('@sz/sim-core'),
  ]);
  const slice = loadSlice(), cases = [];
  const opening = newSession(slice, 1);
  function add(name, session, focus, scale, expectedPick = focus) {
    const scene = sceneOf(session, slice, { layer: 'land_use', guide: false, selected: null, plan: null });
    cases.push({ name, scene, focus, scale, expectedPick, month: scene.state.date });
  }
  async function checkpoint(date) {
    const text = await readLater(`data/saves/shenzhen-${date}-checkpoint.json`);
    const { session } = sessionFromSave(slice, text);
    const [year, month] = date.split('-').map(Number);
    if (session.state.date !== 12 * year + month - 1 || session.seed !== 1) {
      throw new Error(`Expected ${date} checkpoint with seed 1, got month ${session.state.date}, seed ${session.seed}`);
    }
    return session;
  }
  if (opening.state.date !== 1979 * 12) throw new Error('Expected January 1979 opening');
  add('overview', opening, [386, 378], .83);
  add('village', opening, [375, 383], 3.5);

  // Reproduce the direct path in r18-campaign.test.ts with an independent RNG.
  let game = newSession(slice, 1);
  function checked(next) {
    if (next.error) throw new Error(`R18 month ${next.state.date}: ${next.error.what.en} ${next.error.detail ?? ''}`);
    return next;
  }
  function quarter() {
    for (let i = 0; i < 30; i++) {
      for (const card of unanswered(game)) game = checked(choose(game, card.id, card.options[0]));
      game = checked(submit(game));
      if (game.mode !== 'paused') return;
    }
    throw new Error('R18 quarter stayed paused');
  }
  const locked = () => gateLock(game.state, slice, 'structure.power_station');
  for (let i = 0; i < 30 && locked(); i++) quarter();
  if (locked() || game.mode !== 'turn') throw new Error('R18 station did not unlock');
  const prior = new Set(game.state.worksOrders.map(o => o.id));
  game = checked(enqueue(game, { type: 'build_road', path: [[374, 379], [349, 379]] }));
  game = checked(enqueue(game, { type: 'build_road', path: [[354, 378], [354, 365]] }));
  game = checked(enqueue(game, { type: 'place_structure', kind: 'power_station', cell: [353, 370], attach: [354, 370] }));
  quarter();
  const cell = 370 * game.state.grid.width + 353;
  const orders = game.state.worksOrders.filter(o => !prior.has(o.id));
  const roads = orders.filter(o => o.path?.length);
  if (roads.length !== 2 || !roads.some(o => o.unitsDone > 0 && o.unitsDone < o.unitsTotal)
      || !orders.some(o => o.placement?.kind === 'power_station' && o.placement.cell === cell && o.placement.attach === cell + 1)) {
    throw new Error('Expected R18 roads in progress and the attached station order');
  }
  add('road', game, [364, 379], 2.25);
  // The direct road-only policy ends before station completion under current reviews.
  // The January checkpoint has a completed station on the same site and attachment.
  const early = await checkpoint('1984-01'), autumn = await checkpoint('1987-10'), late = await checkpoint('1988-01');
  if (!early.state.structures.some(s => s.kind === 'power_station' && s.cell === cell && s.attach === cell + 1))
    throw new Error('Missing completed checkpoint station');
  add('station', early, [353, 370], 4.8);
  add('headroom-050', opening, [386, 378], .5);
  add('headroom-048', opening, [386, 378], .48);
  add('dongmen-1979', opening, [385, 375], 3.5);
  add('dongmen-arcades', opening, [386, 375], 5);
  const guanghua = await checkpoint('1992-01');
  // C3E. Keep the camera on the named site even when later works displace plots.
  for (const id of ['yumin', 'hubei']) {
    const focus = slice.startSites.find(site => site.id === 'site.' + id).landCell;
    if (id === 'yumin') {
      for (const zoom of [124, 149, 150, 151, 274, 275, 276]) add('terrace-' + zoom, early, focus, zoom / 100);
    }
    for (const [year, session] of [[1979, opening], [1984, early], [1987, autumn], [1988, late], [1992, guanghua]]) {
      add(id + '-' + year, session, focus, 2.1);
      add(id + '-' + year + '-close', session, focus, 4.2);
    }
  }
  // C3F. A real idle pair, followed by illustrative per-cell work on copies only.
  // Leave the saved sessions and the other checkpoints untouched.
  add('clearance-idle', autumn, [394, 373], 4.2);
  const north = 372 * autumn.state.grid.width + 394;
  for (const [name, started] of [['planned', []], ['north', [north]], ['south', [north + autumn.state.grid.width]]]) {
    const state = autumn.state;
    const jobs = [north, north + state.grid.width].map(cell => ({
      cell, zone: 14, workTotal: 10, workDone: started.includes(cell) ? 1 : 0,
      stage: started.includes(cell) ? 'servicing' : 'planned',
    }));
    add('clearance-' + name, { ...autumn, state: { ...state, cellWorks: [...state.cellWorks, ...jobs] } }, [394, 373], 4.2);
  }
  // C3D. Two traced shops share a watchtower cell. The
  // conventional block is a distance control, not an approved storefront.
  add('corner-market', opening, [387, 375], 5);
  add('corner-market-1992', guanghua, [387, 375], 5);
  add('corner-market-ordinary', guanghua, [387, 375], 2.1);
  add('corner-setback', guanghua, [374, 379], 2.1);
  add('corner-facing', guanghua, [398, 375], 2.1);
  add('guanghua-1992', guanghua, [386, 374], 5);
  // Match the opening arcade camera across all four checkpoints.
  for (const [year, session] of [[1984, early], [1987, autumn], [1988, late], [1992, guanghua]]) {
    add('dongmen-arcades-' + year, session, [386, 375], 5);
  }
  add('luohu-1984', early, [387, 381], 1.24);
  add('luohu-1988', late, [387, 381], 1.24);
  add('shangbu-1984', early, [355, 378], 2.1);
  add('shangbu-1987', autumn, [355, 378], 2.1);
  add('shangbu-1988', late, [355, 378], 2.1);
  add('shangbu-1992', guanghua, [355, 378], 2.1);
  add('shangbu-far', autumn, [355, 378], 1.24);
  // C3A keeps one loading yard in view through both detail transitions.
  for (const step of [149, 150, 151, 274, 275, 276])
    add('hall-' + step, autumn, [351, 379], step / 100);
  // Part 3: the detailed kit must meet the same walks as the distant buildings.
  add('loading-lanes', autumn, [353, 379], 4.2);
  // Part 3.5 inventory. An aligned pair, a lone shared lane and an isolated industrial cell.
  add('loading-pair', autumn, [351, 379], 4.2);
  add('loading-alone', autumn, [253, 374], 4.2);
  add('factory-alone', guanghua, [382, 348], 4.2);
  add('shared-courts', autumn, [355, 373], 4.2);
  // C1: the same courts and yards at ordinary zoom, where doors have faded.
  add('courts-ordinary', autumn, [355, 373], 2.1);
  // C3B. Area 7 examples, not a traced estate boundary.
  add('court-clinic', early, [355, 372], 4.2);
  add('court-sage', autumn, [356, 374], 2.1);
  add('court-sage-close', autumn, [356, 374], 4.2);
  add('court-cream', autumn, [366, 366], 2.1);
  add('court-cream-close', autumn, [366, 366], 4.2);
  add('court-partial', late, [370, 366], 2.1);
  add('court-complete', guanghua, [370, 366], 2.1);
  for (const step of [149, 150, 151, 274, 275, 276])
    add('court-' + step, autumn, [366, 366], step / 100);
  add('yards-ordinary', autumn, [351, 379], 2.1);
  for (const [year, session, focus] of [[1984, early, [392, 378]], [1992, guanghua, [392, 382]]]) {
    add('blocks-' + year, session, focus, 2.1);
    add('blocks-' + year + '-close', session, focus, 3.5);
  }
  add('blocks-control', guanghua, [377, 377], 2.1);
  for (const step of [149, 150, 151, 274, 275, 276])
    add('blocks-' + step, guanghua, [392, 382], step / 100);
  add('luohu-frontage', late, [387, 381], 3.5);
  add('wide-1988', late, [387, 381], .48);
  add('hills', opening, [440, 335], .83);
  add('hill-edge', opening, [463, 371], .98, [464, 373]);
  add('crossing', early, [385, 395], 3.5);
  // Part 7B: every kind of water in the record, and the painted river where its reaches join.
  add('water-confluence', early, [381, 389], 2.4);
  add('water-shore', early, [338, 406], 1.24);
  add('water-ponds', early, [313, 409], 1.8);
  add('water-flat', early, [281, 397], 2.4);
  add('water-reservoir', early, [425, 344], 1.24);
  add('water-park-lake', early, [371, 376], 5);
  add('water-wide', early, [365, 397], .48);

  // Step 2: planned change of use on a built industrial block where old factories remain visibly in place.
  const factoryZone = early.state.zones.find(z => z.use === 'industrial' && !z.protected &&
    (early.state.floor ?? []).some(f => f.zone === z.id && (f.use === 'factory' || f.use === 'workshop') && f.m2 > 0));
  if (!factoryZone) throw new Error('Missing built industrial zone for change-of-use fixture');
  const factoryCells = new Set(cellsOfRuns(factoryZone.runs, early.state.grid));
  const builtCell = (early.state.floor ?? []).find(f => factoryCells.has(f.cell) && (f.use === 'factory' || f.use === 'workshop') && f.m2 > 0).cell;
  let rezoned = checked(enqueue(early, { type: 'change_use', zone: factoryZone.id, use: 'commercial' }));
  for (const card of unanswered(rezoned)) rezoned = checked(choose(rezoned, card.id, card.options[0]));
  rezoned = checked(submit(rezoned));
  const updatedZone = rezoned.state.zones.find(z => z.id === factoryZone.id);
  if (updatedZone?.use !== 'commercial' ||
      !(rezoned.state.floor ?? []).some(f => factoryCells.has(f.cell) && (f.use === 'factory' || f.use === 'workshop') && f.m2 > 0)) {
    throw new Error('Expected commercial plan over surviving factory floor in change-of-use fixture');
  }
  const W = rezoned.state.grid.width;
  add('change-of-use', rezoned, [builtCell % W, Math.floor(builtCell / W)], 2.5);
  return { slice, cases };
}
