import type { PQAlgorithm, PQStep, PQVerdict } from '@/lib/types/post-quantum';

/**
 * Idealized quantum strength below this many bits shows as weakened, at or above
 * it as holding. This is a teaching threshold, not a NIST rule: NIST still counts
 * AES-128 as meeting its lowest post-quantum category (NIST IR 8547, section 4.1.3).
 */
export const SAFE_QUANTUM_BITS = 128;

export const pqAlgorithms: PQAlgorithm[] = [
  {
    id: 'rsa',
    name: 'RSA',
    parameters: 'RSA-2048',
    lesson: '/rsa',
    attack: 'shor',
    classicalBits: 112,
    quantumBits: 0,
    why: 'Shor factors n into p and q in polynomial time, so the private key can be rebuilt from the public one.',
  },
  {
    id: 'dh',
    name: 'Diffie-Hellman',
    parameters: '2048-bit group',
    lesson: '/diffie-hellman',
    attack: 'shor',
    classicalBits: 112,
    quantumBits: 0,
    why: 'Shor solves the discrete logarithm, so an eavesdropper can recover a private exponent from the public values.',
  },
  {
    id: 'ecc',
    name: 'Elliptic curves',
    parameters: 'P-256 / X25519',
    lesson: '/ecc',
    attack: 'shor',
    classicalBits: 128,
    quantumBits: 0,
    why: 'Shor also solves the elliptic curve discrete logarithm, and the shorter keys need a smaller quantum computer.',
  },
  {
    id: 'signatures',
    name: 'Signatures',
    parameters: 'RSA-2048 / ECDSA P-256',
    lesson: '/signatures',
    attack: 'shor',
    classicalBits: 112,
    quantumBits: 0,
    why: 'RSA and ECDSA signatures rest on the same factoring and discrete log problems, so an attacker could forge them.',
  },
  {
    id: 'aes128',
    name: 'AES-128',
    parameters: '128-bit key',
    lesson: '/aes',
    attack: 'grover',
    classicalBits: 128,
    quantumBits: 64,
    why: 'Grover halves the key bits on paper, to about 64. It parallelizes poorly, and NIST still counts AES-128 as post-quantum category 1.',
  },
  {
    id: 'aes256',
    name: 'AES-256',
    parameters: '256-bit key',
    lesson: '/aes',
    attack: 'grover',
    classicalBits: 256,
    quantumBits: 128,
    why: 'Grover halves the key bits to about 128, which is still far out of reach.',
  },
  {
    id: 'sha256',
    name: 'SHA-256',
    parameters: 'preimage search',
    lesson: '/hashing',
    attack: 'grover',
    classicalBits: 256,
    quantumBits: 128,
    why: 'Grover halves the cost of finding a preimage, to about 128 bits. Hashing is weakened in theory, not broken.',
  },
  {
    id: 'hmac',
    name: 'HMAC',
    parameters: 'HMAC-SHA-256, 256-bit key',
    lesson: '/hmac',
    attack: 'grover',
    classicalBits: 256,
    quantumBits: 128,
    why: 'Guessing the key falls to about 128 bits under Grover. A shared secret key keeps the construction usable.',
  },
];

export const pqSteps: PQStep[] = [
  {
    stepNumber: 1,
    type: 'baseline',
    title: 'Security today',
    description: 'Each card shows the approximate strength, in bits, that classical computers give it. Nothing has been attacked yet.',
  },
  {
    stepNumber: 2,
    type: 'shor',
    title: "Apply Shor's algorithm",
    description: 'Shor solves factoring and discrete logarithms in polynomial time. Every public-key scheme built on them is broken.',
  },
  {
    stepNumber: 3,
    type: 'grover',
    title: "Apply Grover's algorithm",
    description: 'Grover speeds up brute-force search, but only quadratically. It halves the bits of a key or a hash preimage. It does not break them.',
  },
  {
    stepNumber: 4,
    type: 'replacements',
    title: 'What replaces them',
    description: 'Move key exchange to ML-KEM, signatures to ML-DSA or SLH-DSA, and symmetric primitives to 256-bit keys and larger hashes.',
  },
];

export const pqReplacements = [
  {
    role: 'Key exchange',
    replaces: 'RSA, Diffie-Hellman, ECDH',
    use: 'ML-KEM (FIPS 203)',
    note: 'Browsers and TLS stacks already pair it with X25519 as a hybrid.',
  },
  {
    role: 'Signatures',
    replaces: 'RSA, ECDSA',
    use: 'ML-DSA (FIPS 204) or SLH-DSA (FIPS 205)',
    note: 'SLH-DSA relies only on hash functions, so it makes a conservative backup.',
  },
  {
    role: 'Symmetric and hashing',
    replaces: 'AES-128',
    use: 'AES-256 and SHA-384 or larger',
    note: 'No new algorithm is needed. Larger sizes restore the margin.',
  },
] as const;

/** Which attacks (and the migration) have been applied to the board. */
export interface PQApplied {
  shor: boolean;
  grover: boolean;
  replaced: boolean;
}

export const NOTHING_APPLIED: PQApplied = { shor: false, grover: false, replaced: false };

/** What the guided stepper has applied after the first `stepIndex + 1` steps. */
export function appliedAt(stepIndex: number): PQApplied {
  const shown = pqSteps[Math.min(Math.max(stepIndex, 0), pqSteps.length - 1)];
  const order = ['baseline', 'shor', 'grover', 'replacements'];
  const at = order.indexOf(shown.type);
  return { shor: at >= 1, grover: at >= 2, replaced: at >= 3 };
}

/** The verdict an algorithm ends on once its own attack is applied. */
export function finalVerdict(algorithm: PQAlgorithm): Exclude<PQVerdict, 'untested'> {
  if (algorithm.quantumBits === 0) return 'broken';
  return algorithm.quantumBits < SAFE_QUANTUM_BITS ? 'weakened' : 'holds';
}

/** Verdict for one algorithm given the attacks applied so far. */
export function verdictFor(algorithm: PQAlgorithm, applied: PQApplied): PQVerdict {
  return applied[algorithm.attack] ? finalVerdict(algorithm) : 'untested';
}

/** Bits to display on a card: classical until its attack is applied. */
export function bitsFor(algorithm: PQAlgorithm, applied: PQApplied): number {
  return applied[algorithm.attack] ? algorithm.quantumBits : algorithm.classicalBits;
}

/** Verdict for one algorithm after the first `stepIndex + 1` steps have been shown. */
export function verdictAt(algorithm: PQAlgorithm, stepIndex: number): PQVerdict {
  return verdictFor(algorithm, appliedAt(stepIndex));
}

/** Bits to display on a card at a step: classical until its attack is applied. */
export function bitsAt(algorithm: PQAlgorithm, stepIndex: number): number {
  return bitsFor(algorithm, appliedAt(stepIndex));
}

/**
 * The NIST standard that takes over a broken card. Only broken cards get one:
 * a card that merely weakens or holds keeps its algorithm (AES-256 is the
 * margin fix, covered by the replacements panel).
 */
export function replacementFor(algorithm: PQAlgorithm): string | null {
  if (finalVerdict(algorithm) !== 'broken') return null;
  return algorithm.id === 'signatures' ? 'ML-DSA or SLH-DSA' : 'ML-KEM';
}

export type PQGuess = Exclude<PQVerdict, 'untested'>;

export interface PQScore {
  correct: number;
  guessed: number;
  total: number;
}

/** Score predictions. Only cards whose attack has been applied are counted. */
export function scorePredictions(guesses: Record<string, PQGuess | undefined>, applied: PQApplied): PQScore {
  let correct = 0;
  let guessed = 0;
  for (const algorithm of pqAlgorithms) {
    const guess = guesses[algorithm.id];
    if (!guess || !applied[algorithm.attack]) continue;
    guessed += 1;
    if (guess === finalVerdict(algorithm)) correct += 1;
  }
  return { correct, guessed, total: pqAlgorithms.filter((a) => applied[a.attack]).length };
}

/** NIST IR 8547 migration policy dates. These are policy, not a forecast of any machine. */
export const NIST_DATES = { deprecatedAfter: 2030, disallowedAfter: 2035 } as const;

export type HarvestKeyExchange = 'classical' | 'mlkem';

/**
 * Can a recorded session be read once a (hypothetical) cryptographically relevant
 * quantum computer exists? Only if its key exchange fell to Shor.
 */
export function harvestReadable(keyExchange: HarvestKeyExchange): boolean {
  return keyExchange === 'classical';
}
