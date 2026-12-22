import { describe, expect, it } from 'vitest';
import { encryptAESWithSteps } from './aes';
import { byteQuestion, traceByte } from './aes-trace';

const steps = encryptAESWithSteps('Hello AES!', 'SecretKey123456!');
const cells = Array.from({ length: 16 }, (_, index) => ({ row: index % 4, col: Math.floor(index / 4) }));

describe('traceByte', () => {
  it('derives every byte of every step from its named inputs', () => {
    steps.forEach((step, index) => {
      for (const { row, col } of cells) {
        const trace = traceByte(step, steps[index - 1], row, col);
        expect(trace.result, `${step.title} [${row}][${col}]`).toBe(step.state[row][col]);
        const previous = steps[index - 1]?.state;
        if (trace.kind === 'sbox') {
          expect(trace.input).toBe(previous[row][col]);
          expect(trace.lookupRow[trace.tableCol]).toBe(trace.result);
        } else if (trace.kind === 'shift') {
          expect(previous[row][trace.fromCol]).toBe(trace.result);
        } else if (trace.kind === 'mix') {
          expect(trace.terms.reduce((sum, term) => sum ^ term.product, 0)).toBe(trace.result);
          expect(trace.terms.map((term) => term.input)).toEqual(previous.map((line) => line[col]));
        } else if (trace.kind === 'xor') {
          expect(trace.input ^ trace.key).toBe(trace.result);
        }
      }
    });
  });

  it('uses the FIPS 197 MixColumns coefficients', () => {
    const mix = steps.findIndex((step) => step.type === 'mixColumns');
    const rows = [0, 1, 2, 3].map((row) => {
      const trace = traceByte(steps[mix], steps[mix - 1], row, 0);
      return trace.kind === 'mix' ? trace.terms.map((term) => term.coefficient) : [];
    });
    expect(rows).toEqual([[2, 3, 1, 1], [1, 2, 3, 1], [1, 1, 2, 3], [3, 1, 1, 2]]);
  });
});

describe('byteQuestion', () => {
  it('has nothing to ask about the loaded block', () => {
    expect(byteQuestion(traceByte(steps[0], undefined, 0, 0), 0, 0)).toBeNull();
  });

  it('accepts the right byte however it is typed and rejects everything else', () => {
    const question = byteQuestion(traceByte(steps[2], steps[1], 1, 2), 1, 2)!;
    const answer = question.answer;
    for (const typed of [answer, answer.toLowerCase(), `0x${answer}`, ` ${answer} `]) {
      expect(question.accepts(typed)).toBe(true);
    }
    for (const typed of ['', 'zz', `${answer}0`, (parseInt(answer, 16) ^ 1).toString(16)]) {
      expect(question.accepts(typed)).toBe(false);
    }
  });

  it('never puts the answer in the prompt, and gives hints on every asked step', () => {
    for (const index of [1, 2, 3, 4, 5, steps.length - 1]) {
      const question = byteQuestion(traceByte(steps[index], steps[index - 1], 2, 1), 2, 1)!;
      expect(question.hints.length).toBeGreaterThanOrEqual(2);
      expect(question.prompt).not.toContain(` ${question.answer} `);
    }
  });
});
