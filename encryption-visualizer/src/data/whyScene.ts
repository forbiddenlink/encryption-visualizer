import { ROUTES } from '@/router/routes';

/** Study 00 is an orientation page, not a numbered lesson, so it stays out of lessonCatalog. */

export type SceneNodeId = 'phone' | 'wifi' | 'internet' | 'bank' | 'passwords' | 'updates' | 'eavesdropper';
export type SceneEdgeId = 'phone-wifi' | 'wifi-internet' | 'internet-bank' | 'bank-passwords' | 'updates-internet' | 'eavesdropper-wifi';
export type LockId = 'key-exchange' | 'certificate' | 'encrypted-data' | 'salted-hash' | 'signed-update';

export interface SceneLock {
  id: LockId;
  label: string;
}

export interface SceneLink {
  label: string;
  to: string;
}

export interface SceneStep {
  id: string;
  title: string;
  /** One or two plain sentences, shown as real DOM text. */
  text: string;
  nodes: SceneNodeId[];
  edges: SceneEdgeId[];
  /** Protections that first appear on this step. */
  locks: LockId[];
  links: SceneLink[];
  /** Only the eavesdropper step carries this. */
  observer?: { sees: string[]; cannotSee: string[] };
}

export const SCENE_LOCKS: SceneLock[] = [
  { id: 'key-exchange', label: 'Key exchange' },
  { id: 'certificate', label: 'Certificate check' },
  { id: 'encrypted-data', label: 'Encrypted data' },
  { id: 'salted-hash', label: 'Salted password hash' },
  { id: 'signed-update', label: 'Signed update' },
];

export const SCENE_STEPS: SceneStep[] = [
  {
    id: 'request',
    title: 'The request leaves your phone',
    text: 'You open your banking app and tap Balance. The request crosses the café Wi-Fi and the internet before it reaches the bank, and many machines can see it on the way.',
    nodes: ['phone', 'wifi'],
    edges: ['phone-wifi'],
    locks: [],
    links: [{ label: 'Follow a full connection in the TLS lesson', to: ROUTES.TLS }],
  },
  {
    id: 'handshake',
    title: 'The connection is set up',
    text: 'Your phone and the bank run a TLS 1.3 handshake. They use an elliptic-curve Diffie-Hellman exchange to agree on a secret without sending it, and your phone checks the bank’s certificate to confirm it is talking to the real bank.',
    nodes: ['phone', 'bank'],
    edges: ['phone-wifi', 'wifi-internet', 'internet-bank'],
    locks: ['key-exchange', 'certificate'],
    links: [
      { label: 'Key exchange: Diffie-Hellman', to: ROUTES.DIFFIE_HELLMAN },
      { label: 'The curves behind it: ECC', to: ROUTES.ECC },
      { label: 'The whole handshake: TLS', to: ROUTES.TLS },
    ],
  },
  {
    id: 'encrypted',
    title: 'Your data flows encrypted',
    text: 'Both sides turn the shared secret into session keys. Every message is encrypted with AES in GCM mode, which also adds a tag that fails if even one bit changes on the way.',
    nodes: ['phone', 'wifi', 'internet', 'bank'],
    edges: ['phone-wifi', 'wifi-internet', 'internet-bank'],
    locks: ['encrypted-data'],
    links: [
      { label: 'The cipher: AES', to: ROUTES.AES },
      { label: 'The mode: block cipher modes', to: ROUTES.BLOCK_MODES },
    ],
  },
  {
    id: 'password',
    title: 'The bank checks your password',
    text: 'Your password travels inside the encrypted connection. The bank never stores it. It stores a salted hash made with a deliberately slow function such as Argon2 or bcrypt, and compares hashes.',
    nodes: ['bank', 'passwords'],
    edges: ['bank-passwords'],
    locks: ['salted-hash'],
    links: [
      { label: 'Salts and slow hashes: password hashing', to: ROUTES.PASSWORD_HASHING },
      { label: 'What a hash is: hash functions', to: ROUTES.HASHING },
    ],
  },
  {
    id: 'update',
    title: 'The app update is verified',
    text: 'The bank signs each app update with a private key. Your phone checks the signature with the matching public key and refuses an update that was changed or did not come from the bank.',
    nodes: ['updates', 'phone'],
    edges: ['updates-internet', 'wifi-internet', 'phone-wifi'],
    locks: ['signed-update'],
    links: [{ label: 'Sign and verify: digital signatures', to: ROUTES.SIGNATURES }],
  },
  {
    id: 'eavesdropper',
    title: 'What the café Wi-Fi sees',
    text: 'Someone on the same Wi-Fi can watch your traffic but only sees scrambled bytes. They learn that your phone talks to the bank, and roughly when and how much, not what you said.',
    nodes: ['eavesdropper', 'wifi'],
    edges: ['eavesdropper-wifi'],
    locks: [],
    links: [{ label: 'Why the mode matters: block cipher modes', to: ROUTES.BLOCK_MODES }],
    observer: {
      sees: [
        'That your phone is talking to the bank’s servers',
        'When you connect and roughly how much data moves',
        'The bank’s server name, unless the connection hides it',
      ],
      cannotSee: [
        'Your password',
        'Your balance or any page you open',
        'The keys, which were never sent',
      ],
    },
  },
  {
    id: 'recap',
    title: 'Five locks, none of them visible',
    text: 'One balance check used five protections: key exchange, a certificate check, encrypted data, a salted password hash and a signed update. Each has a lesson that opens it up.',
    nodes: ['phone', 'wifi', 'internet', 'bank', 'passwords', 'updates'],
    edges: ['phone-wifi', 'wifi-internet', 'internet-bank', 'bank-passwords', 'updates-internet'],
    locks: [],
    links: [
      { label: 'Start with the fundamentals path', to: ROUTES.LEARNING_PATHS },
      { label: 'Or open the TLS lesson', to: ROUTES.TLS },
    ],
  },
];

/** Protections visible once `stepIndex` has been reached, in the order they appeared. */
export function locksThroughStep(stepIndex: number): LockId[] {
  return SCENE_STEPS.slice(0, stepIndex + 1).flatMap((step) => step.locks);
}

export interface LockFailure {
  headline: string;
  /** One or two plain sentences about what goes wrong without this lock. */
  text: string;
  /** The lesson that explains the fix. */
  fix: SceneLink;
}

export const LOCK_FAILURES: Record<LockId, LockFailure> = {
  'key-exchange': {
    headline: 'No shared key',
    text: 'Your phone and the bank never agree on a secret, so there is no key to encrypt with. Everything crosses the café Wi-Fi as readable text, and the eavesdropper reads all of it.',
    fix: { label: 'See how a secret is agreed: Diffie-Hellman', to: ROUTES.DIFFIE_HELLMAN },
  },
  certificate: {
    headline: 'A fake bank answers',
    text: 'Your phone cannot tell the real bank from a copy. A fake “bank” on the café network answers instead, and you hand it your password.',
    fix: { label: 'See how a certificate proves who you are: TLS', to: ROUTES.TLS },
  },
  'encrypted-data': {
    headline: 'The eavesdropper reads your balance',
    text: 'The connection is set up, but messages travel as plain text. Anyone on the café Wi-Fi reads your balance and the session cookie that keeps you signed in.',
    fix: { label: 'See how messages are scrambled: AES', to: ROUTES.AES },
  },
  'salted-hash': {
    headline: 'A leaked database gives up passwords',
    text: 'Without a salt and a slow hash, a leaked password store can be matched against a lookup table of common passwords in moments, and yours is readable in it.',
    fix: { label: 'See how salts and slow hashes help: password hashing', to: ROUTES.PASSWORD_HASHING },
  },
  'signed-update': {
    headline: 'A tampered update installs',
    text: 'Your phone cannot check who built the update, so one that was changed on the way installs like a real one.',
    fix: { label: 'See how a signature is checked: digital signatures', to: ROUTES.SIGNATURES },
  },
};

export function removalAnnouncement(lock: LockId): string {
  const label = SCENE_LOCKS.find((l) => l.id === lock)?.label ?? lock;
  return `${label} removed. ${LOCK_FAILURES[lock].text}`;
}

export type WireMode = 'plain' | 'handshake' | 'cipher' | 'impostor';

export interface SceneState {
  /** Locks that are on, in scene order, after removals. */
  on: LockId[];
  /** What the café Wi-Fi shows. */
  wire: WireMode;
  passwordsLeak: boolean;
  updateTampered: boolean;
}

/** Derives the scene from the guided step plus any locks the learner removed after the last step. */
export function sceneState(stepIndex: number, removed: readonly LockId[]): SceneState {
  const earned = locksThroughStep(stepIndex);
  const on = earned.filter((id) => !removed.includes(id));
  const has = (id: LockId) => on.includes(id);
  const handshakeStep = SCENE_STEPS[stepIndex]?.id === 'handshake';
  let wire: WireMode;
  if (earned.includes('certificate') && !has('certificate')) wire = 'impostor';
  else if (handshakeStep && removed.length === 0) wire = 'handshake';
  else if (has('encrypted-data') && has('key-exchange')) wire = 'cipher';
  else wire = 'plain';
  return {
    on,
    wire,
    passwordsLeak: earned.includes('salted-hash') && !has('salted-hash'),
    updateTampered: earned.includes('signed-update') && !has('signed-update'),
  };
}
