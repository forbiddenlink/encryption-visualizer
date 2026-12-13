import { describe, it, expect } from 'vitest';
import {
  describeDuration,
  diffSpan,
  expectedTries,
  log10OfPowerOfTwo,
  log10Seconds,
  universeAgesExponent,
} from './forgery-math';

describe('forgery-math', () => {
  it('computes log10 of 2^256', () => {
    expect(log10OfPowerOfTwo(256)).toBeCloseTo(77.063, 2);
  });

  it('expected tries is the smaller of modulus and 2^16', () => {
    expect(expectedTries(3233)).toBe(3233);
    expect(expectedTries(1_000_000)).toBe(65_536);
  });

  it('turns tries and rate into seconds in log space', () => {
    expect(log10Seconds(Math.log10(65_536), 1e6)).toBeCloseTo(Math.log10(0.065536), 6);
  });

  it('describes durations at several scales', () => {
    expect(describeDuration(Math.log10(0.0655))).toBe('66 milliseconds');
    expect(describeDuration(Math.log10(5))).toBe('5.0 seconds');
    expect(describeDuration(Math.log10(7200))).toBe('2 hours');
    expect(describeDuration(log10Seconds(log10OfPowerOfTwo(256), 1e6))).toBe(
      'about 3.7 x 10^63 years'
    );
  });

  it('counts universe ages for 2^256 at one million per second', () => {
    expect(universeAgesExponent(log10Seconds(log10OfPowerOfTwo(256), 1e6))).toBe(53);
  });

  it('diffSpan isolates the changed middle', () => {
    expect(diffSpan('Pay Bob $100 now', 'Pay Bob $7 now')).toEqual({
      prefix: 'Pay Bob $',
      aMid: '100',
      bMid: '7',
      suffix: ' now',
    });
    expect(diffSpan('hi', 'hi 5')).toMatchObject({ aMid: '', bMid: ' 5' });
  });
});
