import type { AESStep, WorkQuestion } from '@/lib/types';
import { MIX_MATRIX, S_BOX, gmul } from './aes';

export interface MixTerm {
  coefficient: number;
  input: number;
  product: number;
}

/** How one byte of the state after a step was produced from the state before it. */
export type ByteTrace =
  | { kind: 'load'; blockIndex: number; result: number }
  | { kind: 'sbox'; input: number; tableRow: number; tableCol: number; lookupRow: number[]; result: number }
  | { kind: 'shift'; shift: number; fromCol: number; result: number }
  | { kind: 'mix'; terms: MixTerm[]; result: number }
  | { kind: 'xor'; input: number; key: number; result: number };

export function toHex(byte: number): string {
  return byte.toString(16).padStart(2, '0').toUpperCase();
}

export function toBinary(byte: number): string {
  return byte.toString(2).padStart(8, '0');
}

export function traceByte(step: AESStep, previous: AESStep | undefined, row: number, col: number): ByteTrace {
  const result = step.state[row][col];
  if (!previous || step.type === 'initial') return { kind: 'load', blockIndex: col * 4 + row, result };

  const before = previous.state;
  switch (step.type) {
    case 'subBytes': {
      const input = before[row][col];
      const tableRow = input >> 4;
      return { kind: 'sbox', input, tableRow, tableCol: input & 0x0f, lookupRow: S_BOX.slice(tableRow * 16, tableRow * 16 + 16), result };
    }
    case 'shiftRows':
      return { kind: 'shift', shift: row, fromCol: (col + row) % 4, result };
    case 'mixColumns':
      return {
        kind: 'mix',
        terms: MIX_MATRIX[row].map((coefficient, index) => ({
          coefficient,
          input: before[index][col],
          product: gmul(before[index][col], coefficient),
        })),
        result,
      };
    case 'addRoundKey':
    case 'final':
      return { kind: 'xor', input: before[row][col], key: step.roundKey![row][col], result };
  }
}

function acceptsByte(result: number): (typed: string) => boolean {
  return (typed) => {
    const hex = typed.trim().replace(/^0x/i, '');
    return /^[0-9a-f]{1,2}$/i.test(hex) && parseInt(hex, 16) === result;
  };
}

export function byteQuestion(trace: ByteTrace, row: number, col: number): WorkQuestion | null {
  if (trace.kind === 'load') return null;
  const answer = { answer: toHex(trace.result), accepts: acceptsByte(trace.result), inputMode: 'text' as const, label: 'Your byte, in hex' };

  switch (trace.kind) {
    case 'sbox': {
      const input = toHex(trace.input);
      return {
        ...answer,
        prompt: `The byte going in is ${input}. What does the S-box replace it with?`,
        hints: [
          `Split ${input} into two digits. The first picks the table row, the second picks the column.`,
          `You need row ${input[0]}, shown below. Count along to column ${input[1]}.`,
        ],
      };
    }
    case 'shift':
      return {
        ...answer,
        prompt: `Which byte lands in row ${row}, column ${col}?`,
        hints: [
          trace.shift === 0 ? 'Row 0 does not move.' : `Row ${row} moves left by ${trace.shift}. Bytes that fall off the left end come back on the right.`,
          `Look in row ${row}, column ${trace.fromCol} of the state before this step.`,
        ],
      };
    case 'mix':
      return {
        ...answer,
        prompt: `Mix column ${col} to get its row ${row} byte. What do the four terms XOR to?`,
        hints: [
          `Row ${row} multiplies the column by ${trace.terms.map((term) => term.coefficient).join(', ')}, then XORs the four products.`,
          'To multiply by 2, shift the bits left once. If the top bit was 1, also XOR with 1B. Multiplying by 3 is the ×2 result XOR the original byte.',
          `The four products are ${trace.terms.map((term) => toHex(term.product)).join(', ')}. XOR them together.`,
        ],
      };
    case 'xor':
      return {
        ...answer,
        prompt: `The state byte is ${toHex(trace.input)} and the key byte is ${toHex(trace.key)}. What is their XOR?`,
        hints: [
          'Write both bytes in binary. A result bit is 1 only where the two bits differ.',
          `${toBinary(trace.input)} XOR ${toBinary(trace.key)}. Turn the eight result bits back into two hex digits.`,
        ],
      };
  }
}
