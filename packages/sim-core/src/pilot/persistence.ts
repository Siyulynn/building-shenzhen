/** R16: bounded construction-only records. Only the headless operations can create live state. */
import type { Slice } from '../content.js';
import { canonicalJson } from '../save.js';
import { sha256Bytes } from '../sha256.js';
import { PILOT } from './contract.js';
import { validateInputs } from './inputs.js';
import { advancePilot, commitPilot, controlPilot, createPilot, type PilotSession } from './session.js';

const SAVE = 'sz-pilot-save', REPLAY = 'sz-pilot-replay';
type Format = typeof SAVE | typeof REPLAY;
const MAX_TEXT = 2 * 1024 * 1024;
// PILOT contains only ASCII keys and numerical dimensions. Bump for changes to simulation semantics.
const rules = canonicalJson({ pilot: PILOT, revision: 1 });
const rulesHash = sha256Bytes(Uint8Array.from(rules, c => c.charCodeAt(0)));

function checkpoint({ graph, state }: PilotSession) {
  const { edges, stations, ...network } = graph;
  const { date, fiscal, worksOrders, nextOrderId } = state;
  return {
    graph: { ...network,
      edges: edges.map(({ connected, ...edge }) => edge),
      stations: stations.map(({ connected, ...station }) => station) },
    state: { date, fiscal, worksOrders, nextOrderId },
  };
}

function write(session: PilotSession, format: Format): string {
  const { state, inputs, revision, hashes: content } = session;
  const month = state.date - state.scenario.start;
  validateInputs(inputs, month, revision);
  const header = { format, version: 1, content, rulesHash, revision, month };
  const text = canonicalJson({ header, inputs, checkpoint: format === SAVE ? checkpoint(session) : undefined });
  if (text.length > MAX_TEXT) throw new Error('Exercise record too large');
  return text;
}

// Traverse only the shape of trusted data; never adopt or recursively canonicalise a supplied graph.
function matches(expected: unknown, actual: unknown): boolean {
  if (expected === actual) return true;
  if (!expected || typeof expected !== 'object' || !actual || typeof actual !== 'object') return false;
  if (Array.isArray(expected) !== Array.isArray(actual)) return false;
  const entries = Object.entries(expected).filter(([, value]) => value !== undefined);
  return entries.length === Object.keys(actual).length &&
    entries.every(([key, value]) => Object.hasOwn(actual, key) && matches(value, (actual as Record<string, unknown>)[key]));
}

function read(slice: Slice, text: string, format: Format): PilotSession {
  if (typeof text !== 'string' || text.length > MAX_TEXT) throw new Error('Invalid exercise record size');
  const record = JSON.parse(text);
  const { header, inputs } = record ?? {};
  if (header?.format !== format || header.version !== 1 || header.rulesHash !== rulesHash ||
      !matches(slice.content, header.content) || Object.keys(header).length !== 6 ||
      Object.keys(record).length !== (format === SAVE ? 3 : 2) ||
      (format === SAVE && !record.checkpoint)) throw new Error('Incompatible exercise record');
  validateInputs(inputs, header.month, header.revision);
  let session = createPilot(slice);
  for (const input of inputs) {
    if (input.kind === 'advance') {
      session = advancePilot(session, input.months);
      continue;
    }
    const result = input.kind === 'control' ? controlPilot(session, input.command)
      : commitPilot(session, input.proposal, session.revision);
    if (!result.ok) throw new Error(`Invalid exercise input: ${result.code}`);
    session = result.session;
  }
  // Returning the reconstruction preserves month-start waits while discarding all derived caches.
  if (format === SAVE && !matches(checkpoint(session), record.checkpoint)) {
    throw new Error('Exercise checkpoint disagrees with its history');
  }
  return session;
}

export function savePilot(session: PilotSession): string { return write(session, SAVE); }
export function loadPilot(slice: Slice, text: string): PilotSession { return read(slice, text, SAVE); }
export function exportPilotReplay(session: PilotSession): string { return write(session, REPLAY); }
export function replayPilot(slice: Slice, text: string): PilotSession { return read(slice, text, REPLAY); }
