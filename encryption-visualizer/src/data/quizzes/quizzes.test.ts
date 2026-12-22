import { describe, it, expect } from 'vitest';
import type { QuizQuestion } from '@/lib/types';
import { aesQuizQuestions } from './aesQuiz';
import { blockModesQuizQuestions } from './blockModesQuiz';
import { cryptanalysisQuizQuestions } from './cryptanalysisQuiz';
import { diffieHellmanQuizQuestions } from './diffieHellmanQuiz';
import { eccQuizQuestions } from './eccQuiz';
import { hashingQuizQuestions } from './hashingQuiz';
import { hmacQuizQuestions } from './hmacQuiz';
import { paddingQuizQuestions } from './paddingQuiz';
import { passwordHashingQuizQuestions } from './passwordHashingQuiz';
import { postQuantumQuizQuestions } from './postQuantumQuiz';
import { rsaQuizQuestions } from './rsaQuiz';
import { signaturesQuizQuestions } from './signaturesQuiz';
import { tlsQuizQuestions } from './tlsQuiz';

const quizzes: Record<string, QuizQuestion[]> = {
  aes: aesQuizQuestions,
  blockModes: blockModesQuizQuestions,
  cryptanalysis: cryptanalysisQuizQuestions,
  diffieHellman: diffieHellmanQuizQuestions,
  ecc: eccQuizQuestions,
  hashing: hashingQuizQuestions,
  hmac: hmacQuizQuestions,
  padding: paddingQuizQuestions,
  passwordHashing: passwordHashingQuizQuestions,
  postQuantum: postQuantumQuizQuestions,
  rsa: rsaQuizQuestions,
  signatures: signaturesQuizQuestions,
  tls: tlsQuizQuestions,
};
const all = Object.values(quizzes).flat();

// Options are shuffled at render time, so none may refer to another by position.
const POSITIONAL =
  /\b(all|none|both|neither) of (the above|the below|these)\b|\bboth [A-D] and [A-D]\b|\b(option|answer|choice) ([A-D]\b|\d)|\b(first|second|third|fourth|last) (option|answer|choice)\b|\bthe (above|below)\b/i;

function isStrictly(question: QuizQuestion, compare: (a: number, b: number) => boolean) {
  const answer = question.options[question.correct].length;
  return question.options.every(
    (option, index) => index === question.correct || compare(answer, option.length),
  );
}

const share = (questions: QuizQuestion[], compare: (a: number, b: number) => boolean) =>
  questions.filter((question) => isStrictly(question, compare)).length / questions.length;

const longer = (a: number, b: number) => a > b;
const shorter = (a: number, b: number) => a < b;

describe('quiz data', () => {
  it('has unique question ids', () => {
    expect(new Set(all.map((q) => q.id)).size).toBe(all.length);
  });

  it.each(all)('$id has a valid answer and unique options', ({ options, correct }) => {
    expect(Number.isInteger(correct)).toBe(true);
    expect(correct).toBeGreaterThanOrEqual(0);
    expect(correct).toBeLessThan(options.length);
    expect(new Set(options.map((o) => o.trim().toLowerCase())).size).toBe(options.length);
  });

  it.each(all)('$id uses no positional wording or em dash', ({ question, options, explanation }) => {
    for (const text of [...options, explanation]) {
      expect(text).not.toMatch(POSITIONAL);
    }
    for (const text of [question, ...options, explanation]) {
      expect(text).not.toMatch(/\u2014| -- /);
    }
  });

  it('does not give the answer away by length overall', () => {
    expect(share(all, longer)).toBeLessThanOrEqual(0.35);
    expect(share(all, shorter)).toBeLessThanOrEqual(0.35);
  });

  it.each(Object.entries(quizzes))('%s rarely has the longest answer correct', (_name, questions) => {
    expect(share(questions, longer)).toBeLessThanOrEqual(0.5);
  });

  it('spreads the correct answer across positions', () => {
    for (let position = 0; position < 4; position += 1) {
      const count = all.filter((q) => q.correct === position).length;
      expect(count / all.length).toBeGreaterThan(0.15);
      expect(count / all.length).toBeLessThan(0.35);
    }
  });
});
