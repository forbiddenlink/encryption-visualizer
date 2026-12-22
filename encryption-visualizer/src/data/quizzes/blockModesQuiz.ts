import type { QuizQuestion } from '@/lib/types';

export const blockModesQuizQuestions: QuizQuestion[] = [
  {
    id: 'block-modes-basics-1',
    question: 'Why do we need block cipher modes?',
    options: [
      'To make one block cipher call cover any key size',
      'To turn the block cipher into a public-key system',
      'To let the cipher skip its rounds on long inputs',
      'To encrypt data longer than one block securely',
    ],
    correct: 3,
    explanation:
      'Block ciphers like AES encrypt fixed-size blocks (128 bits). Modes define how to securely encrypt longer messages by handling multiple blocks.',
    difficulty: 'beginner',
  },
  {
    id: 'ecb-problem-1',
    question: 'What is the main security flaw of ECB mode?',
    options: [
      'Equal plaintext blocks give equal ciphertext blocks',
      'An error in one block corrupts all later ones',
      'Its fixed public IV lets anyone decrypt blocks',
      'Each block uses a weaker key than the last one',
    ],
    correct: 0,
    explanation:
      'ECB encrypts each block independently with the same key. Identical plaintext blocks produce identical ciphertext, revealing patterns in the data.',
    difficulty: 'beginner',
  },
  {
    id: 'ecb-penguin-1',
    question: 'What does the "ECB Penguin Problem" demonstrate?',
    options: [
      'ECB shrinks images before encrypting',
      'Image outlines survive ECB encryption',
      'ECB corrupts image files beyond repair',
      'ECB leaks the key through pixel colors',
    ],
    correct: 1,
    explanation:
      'The ECB Penguin shows that when encrypting an image with ECB mode, the outline and patterns of the original image remain visible because identical pixel blocks encrypt to identical ciphertext.',
    difficulty: 'beginner',
  },
  {
    id: 'cbc-iv-1',
    question: 'What is the IV (Initialization Vector) used for in CBC mode?',
    options: [
      'It is appended to the key before expansion',
      'It is XORed with the first plaintext block',
      'It is used as the tag that detects tampering',
      'It is encrypted in place of the last block',
    ],
    correct: 1,
    explanation:
      "The IV is XORed with the first plaintext block before encryption. This ensures that even identical messages with the same key produce different ciphertexts when using different IVs.",
    difficulty: 'intermediate',
  },
  {
    id: 'cbc-chaining-1',
    question: 'In CBC mode, what is each plaintext block XORed with before encryption?',
    options: [
      'The previous plaintext block, or the IV',
      'The encryption of a block counter value',
      'The round key derived for that position',
      'The previous ciphertext block, or the IV',
    ],
    correct: 3,
    explanation:
      'CBC "chains" blocks by XORing each plaintext block with the previous ciphertext block. The first block is XORed with the IV. This hides patterns.',
    difficulty: 'intermediate',
  },
  {
    id: 'gcm-auth-1',
    question: 'What additional feature does GCM mode provide that CBC does not?',
    options: [
      'Protection that stays safe when a nonce repeats',
      'A digital signature that proves who sent it',
      'An authentication tag that detects tampering',
      'Padding that hides the exact message length',
    ],
    correct: 2,
    explanation:
      'GCM provides authenticated encryption: it includes an authentication tag that detects tampering with the ciphertext. CBC alone does not verify integrity.',
    difficulty: 'intermediate',
  },
  {
    id: 'gcm-nonce-1',
    question: 'What happens if you reuse a nonce with the same key in GCM mode?',
    options: [
      'Only the two affected tags fail, so data stays secret',
      'The AES key can be computed directly from the two tags',
      'Plaintext relationships leak and tags can be forged',
      'Decryption of the second message returns an error',
    ],
    correct: 2,
    explanation:
      'Reusing a GCM nonce with the same key is catastrophic. It reveals the XOR of the two plaintexts and lets an attacker forge authentication tags. Never reuse a nonce.',
    difficulty: 'advanced',
  },
  {
    id: 'parallel-1',
    question: 'Which pair of modes can both encrypt blocks in parallel?',
    options: ['CBC and CFB', 'CBC and OFB', 'ECB and GCM', 'ECB and CBC'],
    correct: 2,
    explanation:
      'ECB encrypts blocks independently, so they can be parallelized. GCM uses counter mode, which also allows parallel encryption. CBC, CFB and OFB encryption each depend on the previous block.',
    difficulty: 'intermediate',
  },
  {
    id: 'iv-secrecy-1',
    question: 'Does the IV (Initialization Vector) need to be kept secret?',
    options: [
      'Yes, it must be protected like the key',
      'No, but CBC needs it to be unpredictable',
      'No, and a constant value is fine for CBC',
      'Yes, because it can decrypt the first block',
    ],
    correct: 1,
    explanation:
      'The IV does not need to be secret and is usually sent with the ciphertext. CBC needs it to be unpredictable. GCM instead needs a nonce that never repeats under the same key.',
    difficulty: 'advanced',
  },
  {
    id: 'best-practice-1',
    question: 'Which mode is recommended for modern secure applications?',
    options: [
      'GCM, which authenticates the data',
      'ECB, which needs no IV to manage',
      'CBC with one fixed IV per key',
      'CTR with no separate integrity check',
    ],
    correct: 0,
    explanation:
      'GCM provides authenticated encryption (confidentiality and integrity) and can run in parallel. Every TLS 1.3 implementation normally supports AES-128-GCM.',
    difficulty: 'beginner',
  },
];
