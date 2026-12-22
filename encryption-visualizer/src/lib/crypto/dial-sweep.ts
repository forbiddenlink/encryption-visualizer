import { STARTER_TEETH } from './secret-machine';

/** Prime dial sizes used to time a full search in the visitor's own browser. */
export const SWEEP_DIALS = [10_007, 1_000_003, 100_000_007] as const;

const CHUNK = 4_000_000;

/** Turns the starter gear once per possible secret, yielding between chunks so the page stays responsive. */
export async function sweepDial(teeth: number, signal?: AbortSignal): Promise<{ milliseconds: number; reading: number }> {
  let reading = 1;
  let milliseconds = 0;
  let left = teeth - 1;
  while (left > 0) {
    signal?.throwIfAborted();
    const cranks = Math.min(left, CHUNK);
    const started = performance.now();
    for (let i = 0; i < cranks; i++) reading = (reading * STARTER_TEETH) % teeth;
    milliseconds += performance.now() - started;
    left -= cranks;
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
  return { milliseconds, reading };
}

const SECONDS_PER_YEAR = 31_557_600;

/** Power of ten, in years, to sweep a dial with this many digits at the measured rate. */
export function yearsExponent(digits: number, cranksPerSecond: number): number {
  return Math.round(digits - Math.log10(cranksPerSecond) - Math.log10(SECONDS_PER_YEAR));
}
