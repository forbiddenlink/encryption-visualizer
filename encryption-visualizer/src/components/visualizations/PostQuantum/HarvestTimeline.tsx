import { useState } from 'react';
import { m } from 'framer-motion';
import { Eye, EyeOff, Lock, RotateCcw } from 'lucide-react';
import { NIST_DATES, harvestReadable } from '@/lib/crypto/post-quantum';
import type { HarvestKeyExchange } from '@/lib/crypto/post-quantum';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface Stage {
  label: string;
  title: string;
  text: (kex: HarvestKeyExchange) => string;
}

const stages: Stage[] = [
  {
    label: 'Today',
    title: 'A message is recorded',
    text: (kex) =>
      kex === 'classical'
        ? 'Two people agree on a session key with RSA or elliptic curve key exchange, then encrypt a message. A passive attacker copies the ciphertext and the key exchange and stores them. Nothing is broken today.'
        : 'Two people agree on a session key with ML-KEM, then encrypt a message. A passive attacker copies the ciphertext and the key exchange and stores them. Nothing is broken today.',
  },
  {
    label: 'Years pass',
    title: 'The recording waits',
    text: () =>
      'The attacker keeps the copy. No cryptographically relevant quantum computer exists today, and this timeline does not say when one will. It asks what the recording is worth if one ever does.',
  },
  {
    label: 'If one is built',
    title: 'A large quantum computer appears (hypothetical)',
    text: (kex) =>
      kex === 'classical'
        ? "Shor's algorithm solves the factoring or discrete logarithm problem behind the recorded key exchange, so the attacker can recompute the session key."
        : "ML-KEM is not built on factoring or discrete logarithms, so Shor's algorithm does not apply to the recorded key exchange.",
  },
  {
    label: 'Much later',
    title: 'The old message is opened, or not',
    text: (kex) =>
      harvestReadable(kex)
        ? 'With the session key recovered, the stored ciphertext decrypts. A secret that had to stay private for years is now readable.'
        : 'Without the session key, the stored ciphertext is still unreadable. Key exchange is why migration starts there.',
  },
];

const options: { value: HarvestKeyExchange; label: string }[] = [
  { value: 'classical', label: 'RSA or elliptic curve key exchange' },
  { value: 'mlkem', label: 'ML-KEM key exchange' },
];

export const HarvestTimeline = () => {
  const reduceMotion = useReducedMotion();
  const [kex, setKex] = useState<HarvestKeyExchange>('classical');
  const [stage, setStage] = useState(0);
  const last = stages.length - 1;
  const current = stages[stage];
  const readable = harvestReadable(kex);
  const duration = reduceMotion ? 0 : 0.5;

  return (
    <section className="glass-card pq-board p-4 sm:p-6 space-y-5" aria-label="Harvest now, decrypt later timeline">
      <div className="space-y-1">
        <p className="eyebrow">Harvest now, decrypt later</p>
        <h3 className="text-lg font-bold text-[var(--ink)]">Is a recording made today still safe later?</h3>
        <p className="text-sm text-[var(--muted)] leading-relaxed">
          Pick how the session key was agreed, then step through what an attacker who only listens can do.
        </p>
      </div>

      <div className="pq-controls">
        <div className="pq-segment" role="group" aria-label="Key exchange used for the recorded message">
          {options.map((option) => (
            <button key={option.value} type="button" aria-pressed={kex === option.value} onClick={() => setKex(option.value)}>
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className="pq-timeline" data-kex={kex} data-stage={stage}>
        <div className="pq-timeline-rail" aria-hidden="true">
          <m.div
            className="pq-timeline-progress"
            initial={false}
            animate={{ scaleX: stage / last, scaleY: 1 }}
            transition={{ duration }}
          />
        </div>
        <ol className="pq-timeline-nodes">
          {stages.map((s, i) => (
            <li
              key={s.label}
              data-state={i < stage ? 'done' : i === stage ? 'current' : 'todo'}
              aria-current={i === stage ? 'step' : undefined}
            >
              <button type="button" onClick={() => setStage(i)} aria-label={`Show stage ${i + 1}: ${s.label}`}>
                <span className="pq-dot" aria-hidden="true">
                  {i === last ? readable ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" /> : i + 1}
                </span>
                <span className="pq-node-label">{s.label}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>

      <div className="pq-stage" role="status" aria-live="polite">
        <div className="flex items-center gap-2">
          <Lock className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
          <h4 className="font-bold text-[var(--ink)] text-sm">{current.title}</h4>
        </div>
        <p className="text-sm text-[var(--muted)] leading-relaxed" data-testid="pq-harvest-text">
          {current.text(kex)}
        </p>
        {stage === last && (
          <p className="pq-outcome" data-readable={readable} data-testid="pq-harvest-outcome">
            {readable ? <Eye className="w-4 h-4" aria-hidden="true" /> : <EyeOff className="w-4 h-4" aria-hidden="true" />}
            {readable ? 'Readable by the attacker' : 'Still unreadable'}
          </p>
        )}
      </div>

      <div className="pq-controls">
        {stage < last ? (
          <button type="button" className="btn-primary" onClick={() => setStage((s) => Math.min(s + 1, last))}>
            Next: {stages[stage + 1].label}
          </button>
        ) : (
          <button type="button" className="pq-chip-btn" onClick={() => setStage(0)}>
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Replay
          </button>
        )}
      </div>

      <p className="text-xs text-[var(--muted)] leading-relaxed max-w-prose">
        NIST IR 8547 plans to deprecate quantum-vulnerable public-key cryptography after {NIST_DATES.deprecatedAfter} and
        disallow it after {NIST_DATES.disallowedAfter}. Those are migration policy dates, not a forecast of when a quantum computer will exist.
      </p>
    </section>
  );
};
