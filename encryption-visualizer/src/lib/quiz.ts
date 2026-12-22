import { randomInteger } from '@/lib/crypto/random';
import type { QuizQuestion } from '@/lib/types';

/** Fisher-Yates shuffle. Returns a new array. */
export function shuffle<T>(items: readonly T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = randomInteger(0, i);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** Shuffle a question's options and move `correct` with the right answer. */
export function shuffleOptions(question: QuizQuestion): QuizQuestion {
  const order = shuffle(question.options.map((_, index) => index));
  return {
    ...question,
    options: order.map((index) => question.options[index]),
    correct: order.indexOf(question.correct),
  };
}
