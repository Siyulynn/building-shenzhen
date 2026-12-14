import { expect, it, vi } from 'vitest';
import { advancePilot, createPilot, savePilot } from '@sz/sim-core';
import { loadSlice } from '../src/load.js';
import { readPilotSlot, writePilotSlot } from '../src/pilot/storage.js';

const slice = loadSlice();

it('stores one verbatim checkpoint separately from campaign saves and restores its elapsed month', () => {
  const data = new Map([['sz-slice-saves-v1', 'campaign']]);
  const setItem = vi.fn((key: string, value: string) => { data.set(key, value); });
  const storage = () => ({ getItem: (key: string) => data.get(key) ?? null, setItem });
  expect(readPilotSlot(slice, storage)).toEqual({ kind: 'empty' });

  const text = savePilot(advancePilot(createPilot(slice), 3));
  expect(writePilotSlot(text, storage)).toBe(true);
  expect(setItem.mock.calls).toEqual([['sz-pilot-save-v1', text]]);
  const slot = readPilotSlot(slice, storage);
  if (slot.kind !== 'ready') throw new Error(slot.kind);
  expect(slot.month).toBe(3);
  expect(savePilot(slot.session)).toBe(text);
  expect(data.get('sz-slice-saves-v1')).toBe('campaign');
});

it.each(['', '{', '{}'])('reports invalid stored text without replacing it: %j', text => {
  const setItem = vi.fn();
  expect(readPilotSlot(slice, () => ({ getItem: () => text, setItem }))).toEqual({ kind: 'invalid' });
  expect(setItem).not.toHaveBeenCalled();
});

it('handles blocked storage access and failed reads', () => {
  const blocked = () => { throw new Error('blocked'); };
  expect(readPilotSlot(slice, blocked)).toEqual({ kind: 'unavailable' });
  expect(readPilotSlot(slice, () => ({ getItem: blocked }))).toEqual({ kind: 'unavailable' });
  expect(writePilotSlot(savePilot(createPilot(slice)), blocked)).toBe(false);
});

it('leaves the previous checkpoint readable after a quota failure', () => {
  const session = createPilot(slice);
  const data = new Map([['sz-pilot-save-v1', savePilot(session)]]);
  const setItem = vi.fn(() => { throw new Error('quota'); });
  const storage = () => ({
    getItem: (key: string) => data.get(key) ?? null,
    removeItem: (key: string) => data.delete(key),
    setItem,
  });
  expect(writePilotSlot(savePilot(advancePilot(session)), storage)).toBe(false);
  expect(setItem).toHaveBeenCalledTimes(1);
  expect(readPilotSlot(slice, storage)).toMatchObject({ kind: 'ready', month: 0 });
});
