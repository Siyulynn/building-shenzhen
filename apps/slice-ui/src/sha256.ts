import { sha256Bytes } from '@sz/sim-core';

export function sha256(text: string): string {
  return sha256Bytes(new TextEncoder().encode(text));
}
