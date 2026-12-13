import { inspectPilot, loadPilot, type PilotSession, type Slice } from '@sz/sim-core';

const KEY = 'sz-pilot-save-v1';

export type PilotSlot =
  | { kind: 'empty' }
  | { kind: 'unavailable' }
  | { kind: 'invalid' }
  | { kind: 'ready'; session: PilotSession; month: number };

export function readPilotSlot(slice: Slice, storage: () => Pick<Storage, 'getItem'> = () => localStorage): PilotSlot {
  let text: string | null;
  try {
    text = storage().getItem(KEY);
  } catch {
    return { kind: 'unavailable' };
  }
  if (text === null) return { kind: 'empty' };
  try {
    const session = loadPilot(slice, text);
    return { kind: 'ready', session, month: inspectPilot(session).month };
  } catch {
    return { kind: 'invalid' };
  }
}

export function writePilotSlot(text: string, storage: () => Pick<Storage, 'setItem'> = () => localStorage): boolean {
  try {
    storage().setItem(KEY, text);
    return true;
  } catch {
    return false;
  }
}
