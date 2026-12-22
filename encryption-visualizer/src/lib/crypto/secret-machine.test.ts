import { describe, expect, it } from 'vitest';
import {
  crackByCranking, crank, DIAL_TEETH, isCuttableGear, MAX_SECRET, parseGear, publicNumber,
  sharedNumber, STARTER_TEETH, USABLE_SECRETS, wordFor,
} from './secret-machine';

const crankTimes = (gear: number, times: number) => {
  let reading = 1;
  for (let i = 0; i < times; i++) reading = crank(reading, gear).reading;
  return reading;
};

describe('secret machine', () => {
  it('reports the teeth, wraps and reading of one crank', () => {
    expect(crank(8, 11)).toEqual({ turns: 8, teethMoved: 88, wraps: 3, reading: 1 });
  });

  it('reaches every number on the dial with the starter gear', () => {
    const readings = new Set(Array.from({ length: DIAL_TEETH - 1 }, (_, i) => crankTimes(STARTER_TEETH, i + 1)));
    expect(readings.size).toBe(DIAL_TEETH - 1);
  });

  it('cranking matches modular exponentiation', () => {
    for (let secret = 1; secret <= MAX_SECRET; secret++) {
      expect(crankTimes(STARTER_TEETH, secret)).toBe(publicNumber(secret));
    }
  });

  it('lands both people on the same number for every usable pair', () => {
    for (const a of USABLE_SECRETS) {
      for (const b of USABLE_SECRETS) {
        const mine = crankTimes(publicNumber(b), a);
        expect(mine).toBe(crankTimes(publicNumber(a), b));
        expect(mine).toBe(sharedNumber(publicNumber(b), a));
        expect(wordFor(mine)).not.toBe('');
      }
    }
  });

  it('only offers secrets whose public number can be cut as a gear', () => {
    expect(USABLE_SECRETS.length).toBeGreaterThan(20);
    expect(USABLE_SECRETS.every((secret) => isCuttableGear(publicNumber(secret)))).toBe(true);
  });

  it('rejects link values that are not cuttable gears', () => {
    expect(parseGear('17')).toBe(17);
    for (const bad of [null, '', '5', '29', '-7', '7.5', '1e1', '<b>', '017']) expect(parseGear(bad)).toBeNull();
  });

  it('recovers the exact secret by brute force', () => {
    for (const secret of USABLE_SECRETS) expect(crackByCranking(publicNumber(secret))).toBe(secret);
  });

  it('has a distinct word for each reading', () => {
    const words = Array.from({ length: DIAL_TEETH - 1 }, (_, i) => wordFor(i + 1));
    expect(new Set(words).size).toBe(DIAL_TEETH - 1);
  });
});
