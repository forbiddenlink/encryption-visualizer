export const signaturesEducationalContent = {
  whatIsSignature: {
    title: "What is a Digital Signature?",
    content: "A digital signature is a mathematical technique used to validate the authenticity and integrity of a message. Unlike encryption (which hides data), signatures show WHO holds the key that signed a message and that the message hasn't been TAMPERED with. It's like a handwritten signature, but infeasible to forge without the private key.",
    icon: "info",
  },

  howSigningWorks: {
    title: "How Signing Works",
    steps: [
      {
        name: "1. Hash the Message",
        description: "Create a fixed-size 'fingerprint' of the message",
        detail: "The hash uniquely represents the message content",
        color: "var(--accent)",
      },
      {
        name: "2. Sign with the Private Key",
        description: "Sign the hash using your PRIVATE key",
        detail: "Only you can create this signature (you have the private key)",
        color: "var(--accent)",
      },
      {
        name: "3. Attach Signature",
        description: "Send the message with the signature attached",
        detail: "The signature proves authenticity without hiding the message",
        color: "var(--accent)",
      },
      {
        name: "4. Anyone Can Verify",
        description: "Recipients verify using your PUBLIC key",
        detail: "The check takes the message, signature and public key, and answers valid or invalid",
        color: "var(--accent)",
      },
    ],
  },

  howVerificationWorks: {
    title: "How Verification Works",
    steps: [
      {
        name: "1. Receive Message + Signature",
        description: "Get the message and its attached signature",
        detail: "Both pieces are needed for verification",
        color: "var(--accent)",
      },
      {
        name: "2. Hash the Message",
        description: "Compute the hash of the received message",
        detail: "This gives you the expected hash value",
        color: "var(--accent)",
      },
      {
        name: "3. Run the Verification Algorithm",
        description: "Use the sender's PUBLIC key to check the signature against the hash",
        detail: "Textbook RSA recovers the hash here, which resembles decryption. Real schemes such as RSA-PSS and ECDSA work differently.",
        color: "var(--accent)",
      },
      {
        name: "4. Accept or Reject",
        description: "The signature is either valid or invalid",
        detail: "A valid result is strong evidence of authenticity and integrity",
        color: "var(--accent)",
      },
    ],
  },

  securityProperties: {
    title: "Security Properties",
    notes: [
      {
        type: "strength",
        text: "Authentication: Proves the message came from the claimed sender (only they have the private key).",
      },
      {
        type: "strength",
        text: "Integrity: Any change to the message invalidates the signature (hash will differ).",
      },
      {
        type: "strength",
        text: "Non-repudiation: A valid signature is evidence that the private key holder signed, assuming the key was not stolen.",
      },
      {
        type: "warning",
        text: "The signature does NOT hide the message. Use encryption for confidentiality.",
      },
      {
        type: "info",
        text: "Often combined with encryption: sign-then-encrypt for confidentiality + authenticity.",
      },
    ],
  },

  realWorldUse: {
    title: "Real-World Uses",
    examples: [
      {
        name: "Code Signing",
        description: "Software updates are signed to prove they came from the developer, not malware.",
        icon: "code",
      },
      {
        name: "HTTPS/TLS Certificates",
        description: "Websites prove their identity with certificate signatures.",
        icon: "globe",
      },
      {
        name: "Document Signing",
        description: "Legal contracts, PDFs, and official documents use digital signatures.",
        icon: "file",
      },
      {
        name: "Blockchain & Crypto",
        description: "Every Bitcoin transaction is signed to prove ownership of funds.",
        icon: "bitcoin",
      },
      {
        name: "Email (S/MIME, PGP)",
        description: "Signed emails prove the sender's identity and message integrity.",
        icon: "mail",
      },
    ],
  },

  commonMistakes: {
    title: "Common Mistakes to Avoid",
    mistakes: [
      {
        mistake: "Confusing signing with encrypting",
        why: "Signing proves authenticity; encrypting hides content. They're different operations!",
        solution: "Use signing for proof of identity, encryption for confidentiality, or both together",
      },
      {
        mistake: "Using the wrong key",
        why: "Sign with PRIVATE key (only you have it), verify with PUBLIC key (anyone can verify)",
        solution: "Remember: Private to sign, Public to verify (opposite of encryption)",
      },
      {
        mistake: "Signing the message directly",
        why: "RSA can only sign data smaller than the modulus; large messages would fail",
        solution: "Always hash the message first, then sign the hash",
      },
      {
        mistake: "Ignoring timestamp/expiration",
        why: "Old signatures can be replayed; no proof of when signing occurred",
        solution: "Include timestamps and use certificate expiration in production systems",
      },
    ],
  },

  furtherLearning: {
    title: "Want to Learn More?",
    resources: [
      {
        type: "Standard",
        name: "NIST Digital Signature Standard",
        description: "Official U.S. government standard for digital signatures (DSS/FIPS 186)",
        url: "https://csrc.nist.gov/publications/detail/fips/186/5/final",
      },
      {
        type: "Interactive",
        name: "How HTTPS Works",
        description: "Visual explanation of TLS certificates and signatures",
        url: "https://howhttps.works/",
      },
      {
        type: "Video",
        name: "Public Key Cryptography",
        description: "Computerphile's accessible explanation of digital signatures",
        url: "https://www.youtube.com/watch?v=GSIDS_lvRv4",
      },
    ],
  },

  signingVsEncrypting: {
    title: "Signing vs Encrypting",
    comparison: [
      {
        aspect: "Purpose",
        signing: "Prove identity & integrity",
        encrypting: "Hide message content",
      },
      {
        aspect: "Private Key Used For",
        signing: "Creating signature",
        encrypting: "Decrypting messages",
      },
      {
        aspect: "Public Key Used For",
        signing: "Verifying signature",
        encrypting: "Encrypting messages",
      },
      {
        aspect: "Message Visibility",
        signing: "Message is readable by anyone",
        encrypting: "Message is hidden",
      },
      {
        aspect: "Who Can Create",
        signing: "Only private key holder",
        encrypting: "Anyone with public key",
      },
      {
        aspect: "Who Can Verify/Read",
        signing: "Anyone with public key",
        encrypting: "Only private key holder",
      },
    ],
  },
};
