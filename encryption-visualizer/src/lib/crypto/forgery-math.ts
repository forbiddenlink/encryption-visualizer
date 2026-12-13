/**
 * Pure math for the forgery race scale comparison. Everything is done in
 * log10 space so 2^256 never overflows a double.
 */

export const SECONDS_PER_YEAR = 365.25 * 24 * 3600;
export const UNIVERSE_AGE_YEARS = 1.38e10;
const LOG10_2 = Math.log10(2);

/** log10 of 2^bits. */
export function log10OfPowerOfTwo(bits: number): number {
  return bits * LOG10_2;
}

/** log10 of the seconds needed for `log10Tries` tries at `rate` tries per second. */
export function log10Seconds(log10Tries: number, rate: number): number {
  return log10Tries - Math.log10(rate);
}

/** Expected tries to hit one specific value when each try matches with probability 1/odds. */
export function expectedTries(modulus: number, hashSpace = 65_536): number {
  return Math.min(modulus, hashSpace);
}

/** Human readable duration for a log10 seconds value. */
export function describeDuration(log10Sec: number): string {
  if (!Number.isFinite(log10Sec)) return 'an unknown time';
  const sec = Math.pow(10, log10Sec);
  if (log10Sec < -3) return 'under a millisecond';
  if (sec < 1) return `${Math.round(sec * 1000)} milliseconds`;
  if (sec < 60) return `${sec < 10 ? sec.toFixed(1) : Math.round(sec)} seconds`;
  if (sec < 3600) return `${Math.round(sec / 60)} minutes`;
  if (sec < 86_400) return `${Math.round(sec / 3600)} hours`;
  const log10Years = log10Sec - Math.log10(SECONDS_PER_YEAR);
  if (log10Years < 3) {
    const days = sec / 86_400;
    return days < 365
      ? `${Math.round(days)} days`
      : `${Math.round(Math.pow(10, log10Years))} years`;
  }
  if (log10Years < 6) return `${Math.round(Math.pow(10, log10Years)).toLocaleString()} years`;
  const exp = Math.floor(log10Years);
  const mantissa = Math.pow(10, log10Years - exp);
  return `about ${mantissa.toFixed(1)} x 10^${exp} years`;
}

/** How many ages of the universe a log10 seconds value spans, as a power of ten. */
export function universeAgesExponent(log10Sec: number): number {
  return Math.round(log10Sec - Math.log10(SECONDS_PER_YEAR) - Math.log10(UNIVERSE_AGE_YEARS));
}

/**
 * Split two strings into common prefix, differing middles, common suffix.
 * Used to highlight what an attacker changed.
 */
export function diffSpan(a: string, b: string) {
  let start = 0;
  while (start < a.length && start < b.length && a[start] === b[start]) start++;
  let endA = a.length;
  let endB = b.length;
  while (endA > start && endB > start && a[endA - 1] === b[endB - 1]) {
    endA--;
    endB--;
  }
  return {
    prefix: a.slice(0, start),
    aMid: a.slice(start, endA),
    bMid: b.slice(start, endB),
    suffix: a.slice(endA),
  };
}
