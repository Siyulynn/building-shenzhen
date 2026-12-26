/**
 * One way to load the slice (phase1-slice.md §5.9): the tests, the CLI and the UI compose the same content.
 * Pure: the caller reads the files, parses YAML and hashes; sim-core does no IO and imports no parser or hash.
 */
import { compileEvents, type EventContent } from './events.js';
import { compileFill } from './fill.js';
import { compileFiscal } from './fiscal.js';
import { compileTools } from './gates.js';
import { compileGateways } from './freight.js';
import { compileInvestors } from './investors.js';
import { compileLandCover, type LandCoverContent } from './landcover.js';
import { parseYM } from './ym.js';
import { compileLandmarks } from './landmarks.js';
import { compileBesidePay, compileBuildPrices, compileFlatSizes, compilePrices } from './living.js';
import { compileNeighbours } from './neighbours.js';
import { compileNewLand } from './newLand.js';
import { validateParams, type SliceParams } from './params.js';
import type { SaveContent } from './save.js';
import { compileStartNetwork, compileStartSites, type StartNetwork, type StartSite } from './sites.js';
import { compileLeaders, type AreasContent, type GameState, type LeaderContent, type ScenarioContent, type StartContent } from './state.js';
import { compileTargets } from './systems/reviews.js';
import type { TickContent } from './ticks.js';
import { compilePrecedents } from './zones.js';

/** The repo-relative path of every file the slice reads. */
export const SLICE_FILES = Object.freeze({
  areas: 'data/starts/slice_areas.json',
  landcover: 'data/starts/slice_landcover.json',     // R8a (§5.5): replaces slice_buildable.json
  fill: 'content/slice/fill.yaml',                   // land-reclamation.md: the water that can be filled
  neighbours: 'content/slice/neighbours.yaml',       // semi-independent-zones.md: land somebody else runs
  sites: 'content/slice/sites_1979.yaml',
  siteCells: 'data/starts/slice_site_cells.json',
  network: 'content/slice/start_network.yaml',
  gateways: 'content/slice/gateways.yaml',          // R8d (§5.12); its hash is in the header from R8e
  scenario: 'content/slice/scenario.yaml',
  start: 'content/slice/start_1979.yaml',
  params: 'params/slice.yaml',
  precedents: 'content/slice/precedents.yaml',
  investors: 'content/slice/investors.yaml',
  regimes: 'content/slice/fiscal_regimes.yaml',
  projects: 'content/slice/projects.yaml',
  teams: 'content/slice/teams.yaml',
  events: 'content/slice/events.yaml',
  targets: 'content/slice/targets.yaml',
  prices: 'content/slice/prices.yaml',             // chapters.md §4: the dated price years
  leaders: 'content/slice/leaders.yaml',
  tools: 'content/slice/tools.yaml',               // R9 (§5.8): the tool gates
  historicalZones: 'data/starts/slice_historical_zones.json',   // R13 C2 (§5.3): the named footprints
});
export type SliceFile = keyof typeof SLICE_FILES;

export interface InitialContent {
  scenario: ScenarioContent; areas: AreasContent; start: StartContent; params: SliceParams; leaders: readonly LeaderContent[];
  events: EventContent;                  // R7 (§5.8): the turn-0 beats fire in createInitialState
}
export interface Slice {
  startNetwork: StartNetwork;
  startSites: readonly StartSite[];       // fixed map anchors; no simulation stocks
  init: InitialContent;                  // createInitialState's input
  tick: TickContent & { events: EventContent };   // createTickSteps' content, all of it
  params: SliceParams;
  content: SaveContent;                  // the save header's hashes (§5.1)
}

/**
 * Compile the whole slice. `read(path)` gives a file's text, `parse` is a YAML parser, and `hash(text)` a sha256 hex
 * digest; texts are hashed with LF line endings, so a checkout's line endings never change a hash.
 */
export function compileSlice(read: (path: string) => string, parse: (text: string) => unknown,
  hash: (text: string) => string): Slice {
  const text: Record<SliceFile, string> = Object.fromEntries(
    Object.entries(SLICE_FILES).map(([k, path]) => [k, read(path).replace(/\r\n/g, '\n')])) as Record<SliceFile, string>;
  const areas = JSON.parse(text.areas) as AreasContent;
  const written = validateParams(parse(text.params));
  const params = written.living
    ? { ...written, housing: { ...written.housing, flat_sizes: compileFlatSizes(parse(text.prices)) }, living: { ...written.living, price_years: compilePrices(parse(text.prices)), beside_pay: compileBesidePay(parse(text.prices)) }, ...(written.works ? { works: { ...written.works, build_years: compileBuildPrices(parse(text.prices)) } } : {}) } : written;
  const precedents = compilePrecedents(parse(text.precedents), areas);
  const investors = compileInvestors(parse(text.investors), params);
  const cover = compileLandCover(JSON.parse(text.landcover) as LandCoverContent, areas);
  const landcover = { ...cover, fill: compileFill(parse(text.fill), areas, cover) };
  const start = parse(text.start) as StartContent;
  const newLand = compileNewLand(areas, start, landcover);
  const landmarks = compileLandmarks(JSON.parse(text.historicalZones), areas);
  const fiscal = compileFiscal({ regimes: parse(text.regimes), projects: parse(text.projects), teams: parse(text.teams) }, params);
  const neighbours = compileNeighbours(parse(text.neighbours), areas, params);
  const events = compileEvents(parse(text.events), params, investors, fiscal, landmarks, neighbours);
  const targets = compileTargets(parse(text.targets));
  const gates = compileTools(parse(text.tools), events);
  const leaders = compileLeaders(parse(text.leaders));
  const sites = parse(text.sites);
  const network = compileStartNetwork(parse(text.network), sites, areas);
  // the formable cells are the buildable ones (§5.5), less what the roads take of them (b&c §13.4)
  const buildable = { cells: landcover.formable, network };
  const laterSites: StartSite[] = [];
  const startSites = compileStartSites(sites, JSON.parse(text.siteCells), areas, hash(text.sites), laterSites);
  const gateways = compileGateways(parse(text.gateways), [...startSites, ...laterSites], network, areas, events);
  return {
    startSites,
    startNetwork: network,
    init: { scenario: checkScenario(parse(text.scenario) as ScenarioContent, events), areas, start, params, leaders, events },
    tick: { precedents, investors, buildable, landcover, fiscal, events, targets, network, gateways, gates, landmarks, newLand, neighbours },
    params,
    content: {
      areas_sha256: areas.areas_sha256, params_sha256: hash(text.params), precedents_sha256: hash(text.precedents),
      investors_sha256: hash(text.investors), landcover_sha256: hash(text.landcover),
      fiscal_sha256: hash([text.regimes, text.projects, text.teams].join('\n---\n')),
      events_sha256: hash(text.events), leaders_sha256: hash(text.leaders), targets_sha256: hash(text.targets),
      network_sha256: hash(text.network), gateways_sha256: hash(text.gateways), tools_sha256: hash(text.tools),
      prices_sha256: hash(text.prices),
    },
  };
}

function checkScenario(sc: ScenarioContent, events: EventContent): ScenarioContent {
  let before = 0;
  for (const c of sc.chapters ?? []) {
    if (!(Number.isInteger(c.turns) && c.turns > before)) throw new Error(`scenario: ${c.id} must end after the chapter before it`);
    before = c.turns;
    if (c.ends_with && !events.some((e) => e.id === c.ends_with && e.effects.some((x) => x.kind === 'chapter_end'))) {
      throw new Error(`scenario: ${c.id} ends with ${c.ends_with}, which has no chapter_end effect`);
    }
  }
  if (sc.chapters && before !== sc.turns) throw new Error('scenario: the last chapter must end on the last turn');
  return sc;
}

/** The slice stopped at the end of a chapter (chapters.md §2): same content, fewer turns. */
export function throughChapter(slice: Slice, id: string): Slice {
  const sc = slice.init.scenario, c = sc.chapters?.find((x) => x.id === id);
  if (!c) throw new Error(`no chapter ${id}`);
  const { ends_with: _e, ...rest } = sc;
  // the k-th review is the k-th December, so a shorter run has only the first ones
  const reviews = Math.floor((parseYM(sc.start) % 12 + c.turns * sc.months_per_turn) / 12);
  return { ...slice, tick: { ...slice.tick, ...(slice.tick.targets ? { targets: slice.tick.targets.slice(0, reviews) } : {}) }, init: { ...slice.init, scenario: { ...rest, turns: c.turns, ...(c.ends_with ? { ends_with: c.ends_with } : {}) } } };
}

/**
 * Let a loaded run play on to where the content now ends (chapters.md §2): a run saved when the slice had fewer turns,
 * or one that stopped at a chapter's end. A run that failed or was recalled stays over, and so does a state whose date
 * is not its turn's (the inspect-only modern save).
 */
export function resumeRun(s: GameState, scenario: ScenarioContent): GameState {
  const { start, monthsPerTurn } = s.scenario;
  if (s.scenario.turns >= scenario.turns || s.date !== start + s.turn * monthsPerTurn + s.subStep) return s;
  if (s.ended && s.ended.reason !== 'visit') return s;
  const { ended: _e, ...open } = s;
  return { ...open, scenario: { start, turns: scenario.turns, monthsPerTurn } };
}
