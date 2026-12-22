import type { QuizQuestion } from '@/lib/types';

export const tlsQuizQuestions: QuizQuestion[] = [
  {
    id: 'tls-basics-1',
    question: 'What is the primary purpose of the TLS handshake?',
    options: [
      'To compress data before it crosses the network',
      'To pick the network route to the right server',
      'To set up shared keys and authenticate the server',
      'To scan the server\'s pages for malicious code',
    ],
    correct: 2,
    explanation:
      'The TLS handshake establishes shared encryption keys through key exchange and verifies the server\'s identity through certificate verification, enabling secure communication.',
    difficulty: 'beginner',
  },
  {
    id: 'tls-basics-2',
    question: 'What does HTTPS tell you about a site?',
    options: [
      'The site has been checked for malware',
      'The site\'s owner is honest and reputable',
      'The site stores your password securely',
      'The connection is encrypted in transit',
    ],
    correct: 3,
    explanation:
      'HTTPS means the connection between your browser and the server is protected by TLS. It does not show that the site is honest or free of malware.',
    difficulty: 'beginner',
  },
  {
    id: 'tls-handshake-1',
    question: 'In a full TLS 1.3 handshake, what does the ClientHello include?',
    options: [
      'The client\'s private key and a password hash',
      'The first application data under the session keys',
      'Cipher suites, a random value and a key share',
      'The server\'s certificate chain and its signature',
    ],
    correct: 2,
    explanation:
      'The ClientHello includes supported cipher suites, a random value and the client\'s ephemeral key share. Sending the key share in the first message saves a round trip.',
    difficulty: 'intermediate',
  },
  {
    id: 'tls-handshake-2',
    question: 'How many round trips does a full TLS 1.3 handshake need?',
    options: ['Zero round trips', 'One round trip', 'Two round trips', 'Three round trips'],
    correct: 1,
    explanation:
      'A full TLS 1.3 handshake takes 1 round trip, compared with 2 in TLS 1.2. TLS 1.3 also supports 0-RTT data on resumption, with replay risks.',
    difficulty: 'intermediate',
  },
  {
    id: 'tls-cipher-1',
    question: 'What is a cipher suite in TLS?',
    options: [
      'A hardware module that stores TLS keys',
      'A named set of cryptographic algorithms',
      'A list of websites a browser will block',
      'A certificate shared by several servers',
    ],
    correct: 1,
    explanation:
      'A cipher suite names a set of algorithms used together. A TLS 1.3 suite names the AEAD cipher and the hash, as in TLS_AES_128_GCM_SHA256. Key exchange is negotiated separately.',
    difficulty: 'beginner',
  },
  {
    id: 'tls-cert-1',
    question: 'What does a Certificate Authority (CA) do?',
    options: [
      'Encrypts traffic between browsers and websites',
      'Stores the private keys of websites for safekeeping',
      'Resolves domain names to server IP addresses',
      'Signs certificates binding names to public keys',
    ],
    correct: 3,
    explanation:
      'A CA checks control of a domain and signs a certificate binding that name to a public key. Browsers ship with trusted root CAs and verify certificate chains back to them.',
    difficulty: 'intermediate',
  },
  {
    id: 'tls-fs-1',
    question: 'What is Forward Secrecy?',
    options: [
      'Past sessions stay safe if a long-term key later leaks',
      'Future sessions stay safe after a server is taken over',
      'Session keys are saved so old traffic can be replayed',
      'Traffic is relayed onward without being decrypted',
    ],
    correct: 0,
    explanation:
      'With forward secrecy, each session uses fresh ephemeral Diffie-Hellman keys. If the server\'s long-term private key is later compromised, previously recorded sessions still cannot be decrypted.',
    difficulty: 'advanced',
  },
  {
    id: 'tls-version-1',
    question: 'Which key exchange method did TLS 1.3 remove?',
    options: [
      'Static RSA key exchange',
      'Ephemeral Diffie-Hellman',
      'Ephemeral elliptic curve DH',
      'Pre-shared key resumption',
    ],
    correct: 0,
    explanation:
      'TLS 1.3 removed static RSA key exchange because it does not provide forward secrecy. Certificate-based handshakes use ephemeral (EC)DHE, and resumption can use a pre-shared key.',
    difficulty: 'advanced',
  },
  {
    id: 'tls-security-1',
    question: 'Why can TLS 1.3 encrypt the server certificate when TLS 1.2 does not?',
    options: [
      'It has handshake keys before the certificate is sent',
      'It encrypts the certificate with a key fixed in browsers',
      'It sends the certificate only after application data',
      'It replaces the certificate with a shorter password',
    ],
    correct: 0,
    explanation:
      'The key shares travel in the first messages, so handshake keys exist before the certificate is sent. This hides the certificate from passive observers. The server name (SNI) is still visible unless Encrypted Client Hello is used.',
    difficulty: 'advanced',
  },
  {
    id: 'tls-security-2',
    question: 'What is HSTS (HTTP Strict Transport Security)?',
    options: [
      'A cipher suite reserved for banking websites',
      'A list pinning one certificate for each domain',
      'A TLS extension that skips the handshake',
      'A header telling browsers to use only HTTPS',
    ],
    correct: 3,
    explanation:
      'HSTS is a response header that tells browsers to connect to a domain only over HTTPS. After the browser has seen it, or if the domain is preloaded, this blocks SSL stripping attacks.',
    difficulty: 'intermediate',
  },
  {
    id: 'tls-algorithms-1',
    question: 'Which function does TLS 1.3 use to derive its keys?',
    options: [
      'AES-GCM, built on AES',
      'HKDF, built on HMAC',
      'RSA with OAEP padding',
      'PBKDF2 with a salt',
    ],
    correct: 1,
    explanation:
      'HKDF takes the Diffie-Hellman shared secret and derives separate keys from it for handshake traffic and application data, in each direction.',
    difficulty: 'advanced',
  },
  {
    id: 'tls-practical-1',
    question: 'What should you do if a website\'s TLS certificate has expired?',
    options: [
      'Continue, since expiry has no effect',
      'Refresh until the certificate renews',
      'Avoid entering sensitive data on it',
      'Switch browsers to clear the warning',
    ],
    correct: 2,
    explanation:
      'An expired certificate is outside the period the CA vouched for, so the browser cannot rely on it. Traffic may still be encrypted, but you cannot be sure who is at the other end.',
    difficulty: 'beginner',
  },
];
