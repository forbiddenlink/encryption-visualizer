import { describe, expect, it } from 'vitest';
import { shuffle, shuffleOptions } from './quiz';
import type { QuizQuestion } from '@/lib/types';

const question: QuizQuestion = {
  id: 'q',
  question: 'Which one?',
  options: ['right', 'wrong a', 'wrong b', 'wrong c'],
  correct: 0,
  explanation: 'Because.',
  difficulty: 'beginner',
};

describe('shuffle', () => {
  it('keeps every item and leaves the input alone', () => {
    const input = [1, 2, 3, 4, 5];
    expect([...shuffle(input)].sort()).toEqual(input);
    expect(input).toEqual([1, 2, 3, 4, 5]);
  });
});

describe('shuffleOptions', () => {
  it('keeps `correct` pointing at the right answer', () => {
    for (let i = 0; i < 200; i++) {
      const shuffled = shuffleOptions(question);
      expect(shuffled.options[shuffled.correct]).toBe('right');
      expect([...shuffled.options].sort()).toEqual([...question.options].sort());
      expect(shuffled.id).toBe('q');
    }
  });

  it('puts the right answer in every position about equally often', () => {
    const counts = [0, 0, 0, 0];
    for (let i = 0; i < 4000; i++) counts[shuffleOptions(question).correct]++;
    for (const count of counts) {
      expect(count).toBeGreaterThan(800);
      expect(count).toBeLessThan(1200);
    }
  });
});
