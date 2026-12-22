import { isCuttableGear, publicNumber } from '@/lib/crypto/secret-machine';

const KEY = 'cryptoviz-secret-machine';

function readAll(): Record<string, number> {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    return value !== null && typeof value === 'object' ? (value as Record<string, number>) : {};
  } catch {
    return {};
  }
}

/** Keeps a secret in this browser only, filed under the public number it produced. */
export function rememberSecret(secret: number): void {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...readAll(), [publicNumber(secret)]: secret }));
  } catch {
    // Storage can be blocked. The person can type their crank count in again.
  }
}

export function recallSecret(publicGear: number): number | null {
  const secret = readAll()[publicGear];
  return isSecretFor(secret, publicGear) ? secret : null;
}

export function isSecretFor(secret: number, publicGear: number): boolean {
  return Number.isInteger(secret) && secret > 0 && isCuttableGear(publicGear) && publicNumber(secret) === publicGear;
}
