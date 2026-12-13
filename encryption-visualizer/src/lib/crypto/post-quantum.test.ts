import { describe, expect, it } from 'vitest';
import { bitsAt, pqAlgorithms, pqSteps, verdictAt } from './post-quantum';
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
});
