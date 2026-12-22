import { describe, expect, it } from 'vitest';
import type { RSAStep } from '@/lib/types';
import { generateRSAKeyPairWithSteps, modPow } from './rsa';
import { powerTrace, rsaQuestion } from './rsa-trace';

describe('powerTrace', () => {
  it('ends on the same value as modPow', () => {
    for (const [base, exponent, modulus] of [[42, 17, 3233], [2557, 2753, 3233], [0, 3, 143], [7, 1, 143], [142, 103, 143]]) {
      const rows = powerTrace(base, exponent, modulus);
      expect(rows.at(-1)?.running).toBe(modPow(base, exponent, modulus));
    }
  });

  it('uses exactly the powers that add up to the exponent', () => {
    const used = powerTrace(42, 2753, 3233).filter((row) => row.used).map((row) => row.power);
    expect(used.reduce((sum, power) => sum + power, 0)).toBe(2753);
  });
});

describe('rsaQuestion', () => {
  const { steps } = generateRSAKeyPairWithSteps('small');
  const ask = (type: RSAStep['type']) => rsaQuestion(steps.find((step) => step.type === type)!);

  it('asks only where there is something to calculate', () => {
    expect(ask('prime-selection')).toBeNull();
    expect(ask('complete')).toBeNull();
    for (const type of ['modulus-calculation', 'phi-calculation', 'e-selection', 'd-calculation'] as const) {
      expect(ask(type)?.hints.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('accepts its own answer and rejects a wrong or empty one', () => {
    for (const type of ['modulus-calculation', 'phi-calculation', 'e-selection', 'd-calculation'] as const) {
      const question = ask(type)!;
      expect(question.accepts(question.answer)).toBe(true);
      expect(question.accepts('')).toBe(false);
      expect(question.accepts('2.5')).toBe(false);
      expect(question.accepts('0')).toBe(false);
    }
  });

  it('accepts any valid public exponent, not only the one this key uses', () => {
    const question = rsaQuestion({
      stepNumber: 4, type: 'e-selection', title: '', description: '',
      values: { p: 11, q: 13, n: 143, phi: 120, e: 7 },
    })!;
    expect(question.accepts('7')).toBe(true);
    expect(question.accepts('11')).toBe(true);
    expect(question.accepts('9')).toBe(false);
    expect(question.accepts('1')).toBe(false);
    expect(question.accepts('121')).toBe(false);
  });
});
