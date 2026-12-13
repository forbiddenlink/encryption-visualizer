export type PQAttack = 'none' | 'shor' | 'grover';
export type PQVerdict = 'untested' | 'broken' | 'weakened' | 'holds';

export interface PQStep {
  stepNumber: number;
  type: 'baseline' | 'shor' | 'grover' | 'replacements';
  title: string;
  description: string;
}

export interface PQAlgorithm {
  id: string;
  name: string;
  /** Parameter set the bit counts refer to. */
  parameters: string;
  /** Lesson route on this site. */
  lesson: string;
  /** Which quantum algorithm applies to it. */
  attack: Exclude<PQAttack, 'none'>;
  /** Approximate classical security strength in bits. */
  classicalBits: number;
  /** Approximate security strength in bits against an idealized large quantum computer. */
  quantumBits: number;
  /** Plain-language reason shown on the card after the attack is applied. */
  why: string;
}
