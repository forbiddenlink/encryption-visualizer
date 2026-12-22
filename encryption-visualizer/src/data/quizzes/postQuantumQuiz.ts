import type { QuizQuestion } from '@/lib/types';

export const postQuantumQuizQuestions: QuizQuestion[] = [
  {
    id: 'pq-shor-1',
    question: 'Which problem does Shor\'s algorithm solve efficiently on a large quantum computer?',
    options: [
      'Factoring and discrete logarithms',
      'Searching an unsorted list of keys',
      'Finding two inputs with the same hash',
      'Guessing a password from its salt',
    ],
    correct: 0,
    explanation:
      'Shor\'s algorithm factors integers and solves discrete logarithms in polynomial time. RSA depends on factoring, and Diffie-Hellman and elliptic curve schemes depend on discrete logarithms.',
    difficulty: 'beginner',
  },
  {
    id: 'pq-shor-2',
    question: 'Which of these would a large quantum computer break outright?',
    options: [
      'AES-256 encryption',
      'ECDSA signatures',
      'SHA-256 hashing',
      'HMAC with a 256-bit key',
    ],
    correct: 1,
    explanation:
      'ECDSA relies on the elliptic curve discrete logarithm problem, which Shor\'s algorithm solves. AES-256, SHA-256 and HMAC lose only part of their security margin to Grover\'s algorithm.',
    difficulty: 'beginner',
  },
  {
    id: 'pq-grover-1',
    question: 'What does Grover\'s algorithm do to a 128-bit symmetric key search, in an idealized model?',
    options: [
      'Cuts it to about 32 bits of security',
      'Leaves it at the full 128 bits of security',
      'Cuts it to about 112 bits of security',
      'Cuts it to about 64 bits of security',
    ],
    correct: 3,
    explanation:
      'Grover gives a quadratic speedup, so a search over 2^128 keys takes about 2^64 steps. In practice the attack parallelizes poorly, and NIST still counts AES-128 as meeting its lowest post-quantum security category.',
    difficulty: 'intermediate',
  },
  {
    id: 'pq-harvest-1',
    question: 'Why does key exchange migrate to post-quantum algorithms before signatures?',
    options: [
      'Signatures are safe from Shor\'s algorithm',
      'Signature keys are too large to break',
      'Recorded traffic can be decrypted later',
      'Post-quantum key exchange is proven unbreakable',
    ],
    correct: 2,
    explanation:
      'An attacker can record traffic now and decrypt it once a quantum computer exists. A forged signature only helps while the connection is happening, so there is nothing to harvest. Signatures are affected by Shor\'s algorithm and migrate on a later schedule.',
    difficulty: 'intermediate',
  },
  {
    id: 'pq-standards-1',
    question: 'Which pairing of NIST post-quantum standard and purpose is correct?',
    options: [
      'ML-KEM for signatures, ML-DSA for key exchange',
      'SLH-DSA for key exchange, ML-DSA for hashing',
      'ML-DSA for bulk encryption, ML-KEM for hashing',
      'ML-KEM for key exchange, ML-DSA for signatures',
    ],
    correct: 3,
    explanation:
      'FIPS 203 (ML-KEM) is a key encapsulation mechanism. FIPS 204 (ML-DSA) and FIPS 205 (SLH-DSA) are digital signature standards. NIST approved all three in August 2024.',
    difficulty: 'advanced',
  },
];
