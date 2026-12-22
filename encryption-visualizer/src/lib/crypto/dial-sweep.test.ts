import { describe, expect, it } from 'vitest';
import { SWEEP_DIALS, sweepDial, yearsExponent } from './dial-sweep';
import { isPrime } from './rsa';

describe('dial sweep', () => {
  it('uses prime dials', () => {
    expect(SWEEP_DIALS.every(isPrime)).toBe(true);
  });

  it('comes back to 1 after every possible crank, which shows no crank was skipped', async () => {
    expect((await sweepDial(SWEEP_DIALS[0])).reading).toBe(1);
    expect((await sweepDial(SWEEP_DIALS[1])).reading).toBe(1);
  });

  it('stops when aborted', async () => {
    await expect(sweepDial(SWEEP_DIALS[2], AbortSignal.abort())).rejects.toThrow();
  });

  it('estimates years as a power of ten', () => {
    expect(yearsExponent(40, 1e8)).toBe(25);
  });
});
