import type { RSAStep, WorkQuestion } from '@/lib/types';
import { gcd } from './rsa';

export interface PowerRow {
  /** 1, 2, 4, 8, and so on. */
  power: number;
  /** base^power mod modulus. */
  value: number;
  /** Whether this power is one of those that add up to the exponent. */
  used: boolean;
  /** Product of the used values so far, mod modulus. */
  running: number;
}

/** Square-and-multiply, one row per exponent bit, lowest bit first (the order modPow uses). */
export function powerTrace(base: number, exponent: number, modulus: number): PowerRow[] {
  const rows: PowerRow[] = [];
  let value = base % modulus;
  let running = 1 % modulus;
  for (let remaining = exponent, power = 1; remaining > 0; remaining = Math.floor(remaining / 2), power *= 2) {
    const used = remaining % 2 === 1;
    if (used) running = (running * value) % modulus;
    rows.push({ power, value, used, running });
    value = (value * value) % modulus;
  }
  return rows;
}

function whole(typed: string): number | null {
  return /^\d+$/.test(typed.trim()) ? Number(typed.trim()) : null;
}

export function rsaQuestion(step: RSAStep): WorkQuestion | null {
  const { p, q, n, phi, e, d } = step.values ?? {};
  const exact = (value: number): Pick<WorkQuestion, 'answer' | 'accepts' | 'inputMode'> => ({
    answer: String(value), accepts: (typed) => whole(typed) === value, inputMode: 'numeric',
  });

  if (step.type === 'modulus-calculation' && p && q && n) {
    return {
      ...exact(n),
      label: 'n',
      prompt: `p is ${p} and q is ${q}. What is the modulus n?`,
      hints: ['The modulus is the two primes multiplied together.', `${p} × ${q - (q % 10)} is ${p * (q - (q % 10))}. Add ${p} × ${q % 10}.`],
    };
  }
  if (step.type === 'phi-calculation' && p && q && phi) {
    return {
      ...exact(phi),
      label: 'φ(n)',
      prompt: `p is ${p} and q is ${q}. What is φ(n)?`,
      hints: ['Take 1 away from each prime before you multiply.', `Multiply ${p - 1} by ${q - 1}.`],
    };
  }
  if (step.type === 'e-selection' && phi && e) {
    return {
      ...exact(e),
      accepts: (typed) => {
        const value = whole(typed);
        return value !== null && value > 1 && value < phi && gcd(value, phi) === 1;
      },
      label: 'e',
      prompt: `φ(n) is ${phi}. Pick a public exponent e that would work.`,
      hints: [
        `e must be more than 1, less than ${phi}, and share no factor with ${phi}.`,
        `${phi} is even, so e has to be odd. Try small primes until one does not divide ${phi}.`,
      ],
    };
  }
  if (step.type === 'd-calculation' && phi && e && d) {
    const multiple = (d * e - 1) / phi;
    return {
      ...exact(d),
      label: 'd',
      prompt: `e is ${e} and φ(n) is ${phi}. Which d, less than φ(n), makes d × e leave a remainder of 1 when divided by φ(n)?`,
      hints: [
        `You want d × ${e} to be one more than a multiple of ${phi}.`,
        `Add 1 to ${phi}, then to ${phi * 2}, and so on, until the result divides evenly by ${e}.`,
        `The multiple that works is ${multiple} × ${phi} = ${multiple * phi}. Add 1, then divide by ${e}.`,
      ],
    };
  }
  return null;
}
