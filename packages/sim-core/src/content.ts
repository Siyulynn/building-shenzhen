/**
 * One way to load the slice (phase1-slice.md §5.9): the tests, the CLI and the UI compose the same content.
 * Pure: the caller reads the files, parses YAML and hashes; sim-core does no IO and imports no parser or hash.
 */
import { compileEvents, type EventContent } from './events.js';
import { compileFiscal } from './fiscal.js';
import { compileTools } from './gates.js';
import { compileGateways } from './freight.js';
import { compileInvestors } from './investors.js';
import { compileLandCover, type LandCoverContent } from './landcover.js';
import { compileLandmarks } from './landmarks.js';
import { compileNewLand } from './newLand.js';
import { validateParams, type SliceParams } from './params.js';
import type { SaveContent } from './save.js';
import { compileStartNetwork, compileStartSites, type StartNetwork, type StartSite } from './sites.js';
import { compileLeaders, type AreasContent, type LeaderContent, type ScenarioContent, type StartContent } from './state.js';
import { compileTargets } from './systems/reviews.js';
import type { TickContent } from './ticks.js';
import { compilePrecedents } from './zones.js';

/** The repo-relative path of every file the slice reads. */
export const SLICE_FILES = Object.freeze({
  areas: 'data/starts/slice_areas.json',
  landcover: 'data/starts/slice_landcover.json',     // R8a (§5.5): replaces slice_buildable.json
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
  const params = validateParams(parse(text.params));
  const precedents = compilePrecedents(parse(text.precedents), areas);
  const investors = compileInvestors(parse(text.investors), params);
  const landcover = compileLandCover(JSON.parse(text.landcover) as LandCoverContent, areas);
  const start = parse(text.start) as StartContent;
  const newLand = compileNewLand(areas, start, landcover);
  const landmarks = compileLandmarks(JSON.parse(text.historicalZones), areas);
  const fiscal = compileFiscal({ regimes: parse(text.regimes), projects: parse(text.projects), teams: parse(text.teams) }, params);
  const events = compileEvents(parse(text.events), params, investors, fiscal, landmarks);
  const targets = compileTargets(parse(text.targets));
  const gates = compileTools(parse(text.tools), events);
  const leaders = compileLeaders(parse(text.leaders));
  const sites = parse(text.sites);
  const network = compileStartNetwork(parse(text.network), sites, areas);
  // the formable cells are the buildable ones (§5.5), less what the roads take of them (b&c §13.4)
  const buildable = { cells: landcover.formable, network };
  const startSites = compileStartSites(sites, JSON.parse(text.siteCells), areas, hash(text.sites));
  const gateways = compileGateways(parse(text.gateways), startSites, network, areas);
  return {
    startSites,
    startNetwork: network,
    init: { scenario: parse(text.scenario) as ScenarioContent, areas, start, params, leaders, events },
    tick: { precedents, investors, buildable, landcover, fiscal, events, targets, network, gateways, gates, landmarks, newLand },
    params,
    content: {
      areas_sha256: areas.areas_sha256, params_sha256: hash(text.params), precedents_sha256: hash(text.precedents),
      investors_sha256: hash(text.investors), landcover_sha256: hash(text.landcover),
      fiscal_sha256: hash([text.regimes, text.projects, text.teams].join('\n---\n')),
      events_sha256: hash(text.events), leaders_sha256: hash(text.leaders), targets_sha256: hash(text.targets),
      network_sha256: hash(text.network), gateways_sha256: hash(text.gateways), tools_sha256: hash(text.tools),
    },
  };
}
