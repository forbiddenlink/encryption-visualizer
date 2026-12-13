export const postQuantumEducationalContent = {
  whatChanges: {
    title: 'What a quantum computer changes',
    content:
      'A large, error-corrected quantum computer would run two algorithms that matter for cryptography. Shor\'s algorithm attacks the math behind public-key schemes. Grover\'s algorithm speeds up brute-force search. No quantum computer today can run either one at the size needed to attack real keys, and nobody can say when one will exist. Cryptographers plan now because migrating takes years.',
  },

  shorVersusGrover: {
    title: 'Shor versus Grover',
    items: [
      {
        name: "Shor's algorithm",
        effect: 'Breaks',
        description:
          'It factors integers and solves discrete logarithms in polynomial time. RSA relies on factoring. Diffie-Hellman and elliptic curve schemes rely on discrete logarithms. A key that takes billions of years to attack today would fall in hours or days, at any key size you would use.',
        link: '/rsa',
      },
      {
        name: "Grover's algorithm",
        effect: 'Weakens',
        description:
          'It searches an unstructured space of N items in about the square root of N steps. A key search over 2^128 keys becomes a search over about 2^64 steps. That is a quadratic speedup, not a break. Doubling the key length restores the margin.',
        link: '/aes',
      },
    ],
  },

  symmetricNuance: {
    title: 'Why AES-128 is still acceptable',
    content:
      'On paper, Grover cuts AES-128 to about 64 bits of security. In practice the attack needs a very long serial computation, and splitting the work across many machines wastes most of the speedup. NIST defines its lowest post-quantum security category as the cost of an AES-128 key search, and IR 8547 treats AES-128 as meeting that category. The triage board shows the idealized number so you can see the shape of the attack. If you want a wider margin, AES-256 costs little.',
  },

  harvestNow: {
    title: 'Harvest now, decrypt later',
    content:
      'An attacker can record encrypted traffic today and store it. If the key exchange used RSA or elliptic curves, a future quantum computer could recover the session keys and read the old recordings. Data that must stay secret for many years is already exposed to this risk. That is why key exchange migrates first. Signatures can wait longer, because a forged signature only helps an attacker who has a quantum computer at the moment of the connection.',
  },

  replacements: {
    title: 'The replacements',
    items: [
      {
        name: 'ML-KEM (FIPS 203)',
        role: 'Key exchange',
        description:
          'A key encapsulation mechanism built on module lattices and derived from CRYSTALS-Kyber. It replaces RSA key transport and Diffie-Hellman style exchange.',
      },
      {
        name: 'ML-DSA (FIPS 204)',
        role: 'Signatures',
        description:
          'A lattice-based signature scheme derived from CRYSTALS-Dilithium. It is the general-purpose replacement for RSA and ECDSA signatures.',
      },
      {
        name: 'SLH-DSA (FIPS 205)',
        role: 'Signatures',
        description:
          'A stateless hash-based signature scheme derived from SPHINCS+. It relies only on hash functions, which makes it a conservative second choice. Its signatures are larger and slower to produce.',
      },
    ],
    note: 'NIST approved all three standards on August 13, 2024.',
  },

  timeline: {
    title: 'NIST transition timeline',
    content:
      'NIST IR 8547 (final, October 2026) says NIST will deprecate quantum-vulnerable public-key cryptography after 2030 and disallow it under NIST standards and guidelines after 2035. That covers RSA, finite-field and elliptic curve Diffie-Hellman, ECDSA and EdDSA. Federal high-value systems have earlier deadlines. These dates are policy for migration. They are not a prediction of when a quantum computer will exist.',
  },

  securityNotes: {
    title: 'What to remember',
    notes: [
      {
        type: 'warning' as const,
        text: 'Shor breaks RSA, Diffie-Hellman, elliptic curve cryptography and the signatures built on them. Bigger keys do not fix this.',
      },
      {
        type: 'strength' as const,
        text: 'Symmetric ciphers and hash functions only lose about half their bits to Grover. AES-256 and SHA-256 stay strong.',
      },
      {
        type: 'info' as const,
        text: 'HMAC depends on a shared secret key and a hash. Grover halves the cost of guessing the key, so use a 256-bit key.',
      },
      {
        type: 'info' as const,
        text: 'No cryptographically relevant quantum computer exists today. This lesson is about preparing, not about a date.',
      },
    ],
  },

  realWorldUse: {
    title: 'Already deployed',
    examples: [
      {
        name: 'Hybrid key exchange in browsers',
        description:
          'Chrome and Edge 131 and later, Firefox 132 and later on desktop, and Safari 26 and later offer X25519MLKEM768 by default. It runs X25519 and ML-KEM together and combines both secrets.',
        icon: 'globe',
      },
      {
        name: 'TLS libraries',
        description:
          'OpenSSL 3.5 and later supports the same hybrid group, so servers can negotiate it without changing certificates.',
        icon: 'terminal',
      },
    ],
  },

  commonMistakes: {
    title: 'Common mistakes',
    mistakes: [
      {
        mistake: 'Doubling RSA or ECC key sizes to be quantum safe',
        why: 'Shor runs in polynomial time, so a bigger key only slows it slightly.',
        solution: 'Move to a post-quantum scheme such as ML-KEM or ML-DSA.',
      },
      {
        mistake: 'Treating Grover as a break for AES',
        why: 'A quadratic speedup halves the key bits. It does not make the search practical.',
        solution: 'Use AES-256 if you want extra margin, and keep your key management strong.',
      },
      {
        mistake: 'Waiting for a quantum computer before migrating',
        why: 'Recorded traffic can be decrypted later, and migration takes years.',
        solution: 'Inventory where you use RSA, Diffie-Hellman and ECC, and start with key exchange.',
      },
    ],
  },

  furtherLearning: {
    title: 'Further learning',
    resources: [
      {
        type: 'Standard',
        name: 'NIST approves the first three post-quantum standards',
        description: 'The announcement for FIPS 203, FIPS 204 and FIPS 205.',
        url: 'https://csrc.nist.gov/news/2024/postquantum-cryptography-fips-approved',
      },
      {
        type: 'Guidance',
        name: 'NIST IR 8547: Transition to Post-Quantum Cryptography Standards',
        description: 'The deprecation and disallowance schedule for quantum-vulnerable algorithms.',
        url: 'https://csrc.nist.gov/pubs/ir/8547/final',
      },
      {
        type: 'Reference',
        name: 'Cloudflare: post-quantum support',
        description: 'Which browsers and libraries negotiate hybrid post-quantum key exchange.',
        url: 'https://developers.cloudflare.com/ssl/post-quantum-cryptography/pqc-support/',
      },
    ],
  },
};
