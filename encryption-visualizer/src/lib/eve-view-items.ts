import type { EveItem } from '@/lib/eve-view';
import type { BlockModeStep, DHStep } from '@/lib/types';
import type { TLSStep } from '@/lib/types/tls';

/**
 * Items for a passive eavesdropper (Eve) who can read the network but not change it.
 * Each builder lists only what exists by the current step, so the counter grows with the lesson.
 * Cursor is clamped, so a stale or out-of-range index cannot throw.
 */
function reachedSteps<T>(steps: T[], currentStep: number): T[] {
  if (steps.length === 0) return [];
  const last = Math.min(Math.max(Math.trunc(currentStep) || 0, 0), steps.length - 1);
  return steps.slice(0, last + 1);
}

function mergedValues(steps: { values?: Record<string, string | number> }[]): Record<string, string | number> {
  return Object.assign({}, ...steps.map((step) => step.values ?? {}));
}

export const TLS_EVE_FOOTNOTE =
  'Eve only listens. She cannot see inside encrypted records, but the unencrypted parts and the traffic pattern are open to her.';

export function tlsEveItems(steps: TLSStep[], currentStep: number): EveItem[] {
  const reached = reachedSteps(steps, currentStep);
  const has = (type: TLSStep['type']) => reached.some((step) => step.type === type);
  if (!has('client-hello')) return [];

  const clientHello = reached.find((step) => step.type === 'client-hello');
  const serverHello = reached.find((step) => step.type === 'server-hello');
  const clientShare = clientHello?.values?.['Key Share (g^a mod p)'];
  const serverShare = serverHello?.values?.['Key Share (g^b mod p)'];

  const items: EveItem[] = [
    {
      label: 'Server name (SNI)',
      value: 'example.com',
      visibility: 'readable',
      note: 'Sent in the ClientHello before any key exists. Only Encrypted Client Hello (ECH) hides it.',
    },
    {
      label: 'Cipher suites and version',
      value: serverHello?.cipherSuite ? `TLS 1.3, ${serverHello.cipherSuite}` : 'TLS 1.3, 3 suites offered',
      visibility: 'readable',
      note: 'The hellos are plaintext, so Eve sees what you offer and what the server picks.',
    },
    {
      label: 'Key shares',
      value:
        serverShare !== undefined
          ? `client ${clientShare}, server ${serverShare}`
          : `client ${clientShare}`,
      visibility: 'public-by-design',
      note: 'Safe to expose. Without a private value, Eve cannot compute the shared secret from them.',
    },
    {
      label: 'Traffic metadata',
      value: 'IP addresses, record sizes, timing',
      visibility: 'readable',
      note: 'Encryption does not hide who talks to whom, how big each record is, or when it was sent.',
    },
  ];

  if (has('key-share')) {
    items.push({
      label: 'Shared secret and traffic keys',
      value: String(mergedValues(reached)['Shared Secret'] ?? ''),
      visibility: 'hidden',
      note: 'Each side computes them locally. They never cross the wire.',
    });
  }
  if (has('certificate')) {
    items.push({
      label: 'Server certificate',
      value: 'example.com',
      visibility: 'hidden',
      note: 'TLS 1.3 encrypts it under the handshake keys. In TLS 1.2 Eve could read it.',
    });
  }
  if (has('verify')) {
    items.push({
      label: 'Signature and Finished',
      value: 'CertificateVerify, Finished',
      visibility: 'hidden',
      note: 'The rest of the handshake is encrypted too.',
    });
  }
  if (has('application-data')) {
    items.push({
      label: 'Application data',
      value: 'GET / HTTP/1.1',
      visibility: 'hidden',
      note: 'Encrypted with AES-GCM. Eve sees ciphertext of about the same length.',
    });
  }
  return items;
}

export const DH_EVE_FOOTNOTE =
  'Eve only listens. An attacker who can also change messages needs authentication, which plain Diffie-Hellman lacks.';

export function dhEveItems(steps: DHStep[], currentStep: number): EveItem[] {
  const reached = reachedSteps(steps, currentStep);
  const has = (type: DHStep['type']) => reached.some((step) => step.type === type);
  if (!has('setup')) return [];
  const values = mergedValues(reached);
  const show = (key: string) => (values[key] === undefined ? undefined : String(values[key]));

  const items: EveItem[] = [
    {
      label: 'Prime p',
      value: show('p'),
      visibility: 'public-by-design',
      note: 'Both sides agree on it in the open. Security does not depend on hiding it.',
    },
    {
      label: 'Generator g',
      value: show('g'),
      visibility: 'public-by-design',
      note: 'Also public. It is a shared starting point, not a secret.',
    },
  ];
  if (has('alice-private')) {
    items.push({
      label: "Alice's private a",
      value: show('a'),
      visibility: 'hidden',
      note: 'Never leaves Alice.',
    });
  }
  if (has('alice-public')) {
    items.push({
      label: "Alice's public A",
      value: show('A'),
      visibility: 'public-by-design',
      note: 'Sent in the open. Recovering a from A is the discrete log problem: hard at real sizes, easy with this lesson\'s small numbers.',
    });
  }
  if (has('bob-private')) {
    items.push({
      label: "Bob's private b",
      value: show('b'),
      visibility: 'hidden',
      note: 'Never leaves Bob.',
    });
  }
  if (has('bob-public')) {
    items.push({
      label: "Bob's public B",
      value: show('B'),
      visibility: 'public-by-design',
      note: 'Sent in the open, like A.',
    });
  }
  if (has('alice-shared') || has('bob-shared')) {
    items.push({
      label: 'Shared secret s',
      value: show('s (Alice)') ?? show('s (Bob)'),
      visibility: 'hidden',
      note: 'Each side computes it locally. It never crosses the wire.',
    });
  }
  return items;
}

function repeatedBlockIndexes(blocks: string[]): number[] {
  const firstSeen = new Map<string, number>();
  const repeats = new Set<number>();
  blocks.forEach((block, index) => {
    const first = firstSeen.get(block);
    if (first === undefined) firstSeen.set(block, index);
    else {
      repeats.add(first);
      repeats.add(index);
    }
  });
  return [...repeats].sort((a, b) => a - b);
}

export const BLOCK_MODES_EVE_FOOTNOTE =
  'Eve captures the ciphertext on the wire. Without the key she cannot read the message, but she can still study its shape.';

export function blockModeEveItems(steps: BlockModeStep[], currentStep: number): EveItem[] {
  const reached = reachedSteps(steps, currentStep);
  const input = reached.find((step) => step.type === 'input');
  if (!input) return [];
  const mode = input.mode;
  const output = reached.find((step) => step.type === 'output');

  const items: EveItem[] = [
    {
      label: 'Plaintext',
      value: String(input.values?.plaintext ?? ''),
      visibility: 'hidden',
      note: 'Eve only ever receives the ciphertext.',
    },
    { label: 'Key', value: 'key', visibility: 'hidden', note: 'Stays with the sender and receiver.' },
  ];
  if (!output) return items;

  const blocks = output.blocks ?? [];
  const repeats = repeatedBlockIndexes(blocks);
  const where = repeats.map((index) => index + 1).join(', ');
  const repeatValue = repeats.length > 0 ? `Blocks ${where} are identical` : 'No repeats in this message';

  items.push({
    label: 'Message length',
    value: `${blocks.length} ${blocks.length === 1 ? 'block' : 'blocks'}`,
    visibility: 'readable',
    note:
      mode === 'gcm'
        ? 'Ciphertext is as long as the plaintext, so Eve learns the length.'
        : 'Ciphertext length, rounded up to whole 16-byte blocks, shows how long the message is.',
  });

  if (mode === 'ecb') {
    items.push({
      label: 'Repeated blocks',
      value: repeatValue,
      visibility: 'readable',
      note: 'Equal plaintext blocks give equal ciphertext blocks, so Eve sees where your message repeats. ECB leaks this even when this message happens to have none.',
    });
  } else if (repeats.length > 0) {
    // The lab's XOR toy can repeat blocks; report what Eve would actually see here.
    items.push({
      label: 'Repeated blocks',
      value: repeatValue,
      visibility: 'readable',
      note: `Real ${mode.toUpperCase()} hides repeats. This lab's toy cipher is not a real block cipher, so it can still repeat.`,
    });
  } else {
    items.push({
      label: 'Repeated blocks',
      value: repeatValue,
      visibility: 'hidden',
      note:
        mode === 'cbc'
          ? 'Each block is mixed with the previous ciphertext first, so equal plaintext blocks look different.'
          : 'Each block uses a different counter value, so equal plaintext blocks look different.',
    });
  }

  if (output.iv) {
    items.push({
      label: mode === 'gcm' ? 'Nonce' : 'IV',
      value: output.iv,
      visibility: 'public-by-design',
      note: mode === 'gcm' ? 'Sent with the ciphertext. It must be unique, not secret.' : 'Sent with the ciphertext. It must be unpredictable, not secret.',
    });
  }
  if (output.authTag) {
    items.push({
      label: 'Authentication tag',
      value: output.authTag,
      visibility: 'public-by-design',
      note: 'Eve can see it but cannot forge a matching one without the key.',
    });
  }
  return items;
}
