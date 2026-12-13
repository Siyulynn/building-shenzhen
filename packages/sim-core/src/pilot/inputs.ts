import type { PilotInput } from './contract.js';

function check(ok: boolean): asserts ok {
  if (!ok) throw new Error('Invalid pilot input journal');
}

function record(value: unknown): Record<string, unknown> {
  check(typeof value === 'object' && value !== null && !Array.isArray(value));
  return value as Record<string, unknown>;
}

function fields(value: Record<string, unknown>, ...keys: string[]) {
  check(Object.keys(value).length === keys.length && keys.every(key => Object.hasOwn(value, key)));
}

function positive(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0;
}

function point(value: unknown) {
  check(Array.isArray(value) && value.length === 2);
  for (const coordinate of value) {
    check(Number.isFinite(coordinate) && Math.abs(coordinate) <= 100_000);
  }
}

/** Bound the whole journal before replaying any geometry or monthly simulation. */
export function validateInputs(inputs: unknown, month: number, revision: number): asserts inputs is PilotInput[] {
  check(Array.isArray(inputs) && inputs.length <= 2_048);
  let elapsed = 0, changes = 0, vertices = 0, stations = 0;
  for (const entry of inputs) {
    const input = record(entry);
    if (input.kind === 'advance') {
      fields(input, 'kind', 'months');
      check(positive(input.months));
      elapsed += input.months;
      check(elapsed <= 1200);
      continue;
    }

    changes++;
    if (input.kind === 'control') {
      fields(input, 'kind', 'command');
      const command = record(input.command);
      if (command.kind === 'gateway') {
        fields(command, 'kind', 'online');
        check(typeof command.online === 'boolean');
      } else {
        fields(command, 'kind', 'orderId');
        check(command.kind === 'pause' || command.kind === 'resume' || command.kind === 'cancel');
        check(positive(command.orderId));
      }
      continue;
    }

    check(input.kind === 'commit');
    fields(input, 'kind', 'proposal');
    const proposal = record(input.proposal);
    if (proposal.kind === 'power_station') {
      fields(proposal, 'kind', 'anchor', 'rotation', 'edgeId');
      stations++;
      check(stations <= 128);
      point(proposal.anchor);
      const { rotation } = proposal;
      check(rotation === 0 || rotation === 1 || rotation === 2 || rotation === 3);
      check(positive(proposal.edgeId));
    } else {
      check(proposal.kind === 'road');
      const { points, junctions } = proposal;
      check(Array.isArray(points) && points.length >= 2);
      vertices += points.length;
      check(vertices <= 512);
      for (const pair of points) point(pair);
      if (Object.hasOwn(proposal, 'junctions')) {
        fields(proposal, 'kind', 'points', 'junctions');
        check(Array.isArray(junctions) && junctions.length <= points.length);
        for (const i of junctions) check(Number.isSafeInteger(i) && i >= 0 && i < points.length);
        check(new Set(junctions).size === junctions.length);
      } else {
        fields(proposal, 'kind', 'points');
      }
    }
  }
  check(month === elapsed && revision === elapsed + changes);
}
