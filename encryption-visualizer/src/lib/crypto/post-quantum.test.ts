import { describe, expect, it } from 'vitest';
import {
  NOTHING_APPLIED,
  appliedAt,
  bitsAt,
  bitsFor,
  harvestReadable,
  pqAlgorithms,
  pqSteps,
  replacementFor,
  scorePredictions,
  verdictAt,
  verdictFor,
} from './post-quantum';
import { lessons } from '@/data/lessonCatalog';

const byId = (id: string) => pqAlgorithms.find((a) => a.id === id)!;

describe('post-quantum triage', () => {
  it('leaves every algorithm untested at the baseline step', () => {
    expect(pqAlgorithms.every((a) => verdictAt(a, 0) === 'untested')).toBe(true);
    expect(bitsAt(byId('aes128'), 0)).toBe(128);
  });

  it("applies Shor to public-key schemes only", () => {
    for (const id of ['rsa', 'dh', 'ecc', 'signatures']) {
      expect(verdictAt(byId(id), 1)).toBe('broken');
    }
    for (const id of ['aes128', 'aes256', 'sha256', 'hmac']) {
      expect(verdictAt(byId(id), 1)).toBe('untested');
    }
  });

  it('applies Grover as a halving of bits, not a break', () => {
    expect(verdictAt(byId('aes128'), 2)).toBe('weakened');
    expect(bitsAt(byId('aes128'), 2)).toBe(64);
    for (const id of ['aes256', 'sha256', 'hmac']) {
      expect(verdictAt(byId(id), 2)).toBe('holds');
      expect(bitsAt(byId(id), 2)).toBe(byId(id).classicalBits / 2);
    }
  });

  it('keeps the final verdicts on the replacements step and clamps the index', () => {
    expect(verdictAt(byId('rsa'), 3)).toBe('broken');
    expect(verdictAt(byId('rsa'), 99)).toBe('broken');
    expect(verdictAt(byId('rsa'), -4)).toBe('untested');
  });

  it('links every card to an existing lesson', () => {
    const routes = lessons.map((l) => `/${l.slug}`);
    expect(pqAlgorithms.every((a) => routes.includes(a.lesson))).toBe(true);
  });

  it('numbers steps from one', () => {
    expect(pqSteps.map((s) => s.stepNumber)).toEqual([1, 2, 3, 4]);
  });

  it('derives applied attacks from the step and from the user', () => {
    expect(appliedAt(0)).toEqual(NOTHING_APPLIED);
    expect(appliedAt(1)).toEqual({ shor: true, grover: false, replaced: false });
    expect(appliedAt(3)).toEqual({ shor: true, grover: true, replaced: true });
    // Order is free in hands-on mode: Grover first leaves Shor targets untouched.
    const groverOnly = { ...NOTHING_APPLIED, grover: true };
    expect(verdictFor(byId('rsa'), groverOnly)).toBe('untested');
    expect(bitsFor(byId('aes256'), groverOnly)).toBe(128);
  });

  it('offers a replacement on broken cards only', () => {
    expect(replacementFor(byId('rsa'))).toBe('ML-KEM');
    expect(replacementFor(byId('dh'))).toBe('ML-KEM');
    expect(replacementFor(byId('signatures'))).toBe('ML-DSA or SLH-DSA');
    expect(replacementFor(byId('aes128'))).toBeNull();
    expect(replacementFor(byId('sha256'))).toBeNull();
  });

  it('scores predictions only for cards the applied attack reached', () => {
    const guesses = { rsa: 'broken', aes128: 'holds', ecc: 'weakened' } as const;
    expect(scorePredictions(guesses, NOTHING_APPLIED)).toEqual({ correct: 0, guessed: 0, total: 0 });
    expect(scorePredictions(guesses, { ...NOTHING_APPLIED, shor: true })).toEqual({ correct: 1, guessed: 2, total: 4 });
    expect(scorePredictions(guesses, { shor: true, grover: true, replaced: false })).toEqual({ correct: 1, guessed: 3, total: 8 });
  });

  it('keeps recorded traffic readable only when key exchange was classical', () => {
    expect(harvestReadable('classical')).toBe(true);
    expect(harvestReadable('mlkem')).toBe(false);
  });
});
