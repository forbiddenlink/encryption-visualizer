import React, { useCallback, useEffect, useRef, useState } from 'react';
import { m } from 'framer-motion';
import { Play, RotateCcw, Square, Skull } from 'lucide-react';
import {
  forgeryCandidate,
  toyHash,
  verifySignature,
  type ForgeryResult,
} from '@/lib/crypto/signatures';
import {
  describeDuration,
  diffSpan,
  expectedTries,
  log10OfPowerOfTwo,
  log10Seconds,
  universeAgesExponent,
} from '@/lib/crypto/forgery-math';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface ForgeryHuntProps {
  message: string;
  signature: number;
  publicKey: { n: number; e: number };
}

type Phase = 'idle' | 'running' | 'found' | 'stopped' | 'exhausted';

interface StreamRow {
  attempt: number;
  text: string;
  value: number;
  hit: boolean;
}

const MAX_ATTEMPTS = 200_000;
const STREAM_ROWS = 6;
const BENCH_ITERATIONS = 20_000;

/** Time a burst of real verify calls to get tries per second in this browser. */
function measureRate(message: string, signature: number, publicKey: { n: number; e: number }) {
  const t0 = performance.now();
  for (let i = 1; i <= BENCH_ITERATIONS; i++) {
    verifySignature(forgeryCandidate(message, i), signature, publicKey);
  }
  const ms = Math.max(performance.now() - t0, 0.05);
  return Math.round((BENCH_ITERATIONS / ms) * 1000);
}

const HashChip: React.FC<{ hex: string; value: number; label: string }> = ({
  hex,
  value,
  label,
}) => (
  <div className="rounded-sm border border-[var(--line)] bg-[var(--canvas)] px-3 py-2">
    <p className="text-xs text-[var(--muted)]">{label}</p>
    <p className="font-mono text-base text-[var(--ink)]">
      <span className="font-semibold text-[var(--accent)]" data-testid="hash-value">
        {value}
      </span>
      <span className="text-xs text-[var(--muted)]"> (16-bit hash {hex} mod n)</span>
    </p>
  </div>
);

export const ForgeryHunt: React.FC<ForgeryHuntProps> = ({ message, signature, publicKey }) => {
  const reduceMotion = useReducedMotion();
  const [phase, setPhase] = useState<Phase>('idle');
  const [attempts, setAttempts] = useState(0);
  const [rows, setRows] = useState<StreamRow[]>([]);
  const [result, setResult] = useState<ForgeryResult | null>(null);
  const [rate, setRate] = useState<number | null>(null);
  const frameRef = useRef<number | null>(null);
  const runIdRef = useRef(0);

  const odds = expectedTries(publicKey.n);
  const target = toyHash(message, publicKey.n);
  const chunk = Math.min(2000, Math.max(1, Math.ceil(odds / 150)));

  const cancelFrame = useCallback(() => {
    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
  }, []);

  // The parent remounts this component (via key) when the message or signature changes.
  useEffect(() => cancelFrame, [cancelFrame]);

  const finish = useCallback(
    (found: ForgeryResult | null, count: number) => {
      setAttempts(count);
      setResult(found);
      setRate(measureRate(message, signature, publicKey));
      setPhase(found ? 'found' : 'exhausted');
    },
    [message, signature, publicKey]
  );

  const start = () => {
    const runId = ++runIdRef.current;
    cancelFrame();
    setResult(null);
    setRate(null);
    setRows([]);
    setAttempts(0);
    let recent: StreamRow[] = [];

    if (reduceMotion) {
      // No streaming: run to completion in one go, then show the result and counts.
      for (let a = 1; a <= MAX_ATTEMPTS; a++) {
        const text = forgeryCandidate(message, a);
        if (text !== message && verifySignature(text, signature, publicKey)) {
          finish({ forgedMessage: text, attempts: a }, a);
          return;
        }
      }
      finish(null, MAX_ATTEMPTS);
      return;
    }

    setPhase('running');
    let next = 1;
    const step = () => {
      if (runId !== runIdRef.current) return;
      const end = Math.min(next + chunk - 1, MAX_ATTEMPTS);
      const batch: StreamRow[] = [];
      for (let a = next; a <= end; a++) {
        const text = forgeryCandidate(message, a);
        const hit = text !== message && verifySignature(text, signature, publicKey);
        if (a > end - STREAM_ROWS || hit) {
          batch.push({ attempt: a, text, value: toyHash(text, publicKey.n).value, hit });
        }
        if (hit) {
          recent = [...recent, ...batch].slice(-STREAM_ROWS);
          setRows(recent);
          finish({ forgedMessage: text, attempts: a }, a);
          frameRef.current = null;
          return;
        }
      }
      next = end + 1;
      setAttempts(end);
      recent = [...recent, ...batch].slice(-STREAM_ROWS);
      setRows(recent);
      if (end >= MAX_ATTEMPTS) {
        finish(null, end);
        frameRef.current = null;
        return;
      }
      frameRef.current = requestAnimationFrame(step);
    };
    frameRef.current = requestAnimationFrame(step);
  };

  const stop = () => {
    runIdRef.current++;
    cancelFrame();
    setPhase('stopped');
  };

  const running = phase === 'running';
  const forgedHash = result ? toyHash(result.forgedMessage, publicKey.n) : null;
  const diff = result ? diffSpan(message, result.forgedMessage) : null;

  const log10Toy = Math.log10(odds);
  const log10Sha = log10OfPowerOfTwo(256);
  const toyBits = Math.log2(odds);
  const toyWidth = Math.max((toyBits / 256) * 100, 1.5);
  const shaSeconds = rate ? log10Seconds(log10Sha, rate) : null;

  let status = '';
  if (phase === 'running') status = 'Hunting for a forgery.';
  else if (phase === 'stopped')
    status = `Stopped after ${attempts.toLocaleString()} tries. No forgery yet.`;
  else if (phase === 'exhausted')
    status = `No forgery in ${attempts.toLocaleString()} tries. Try a different message.`;
  else if (phase === 'found' && result)
    status = `Forgery found after ${result.attempts.toLocaleString()} ${result.attempts === 1 ? 'try' : 'tries'}. The old signature verifies the forged message.`;

  return (
    <section
      aria-labelledby="forgery-hunt-heading"
      className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4 sm:p-6 space-y-4 text-[var(--ink)]"
    >
      <div>
        <h4 id="forgery-hunt-heading" className="text-lg font-bold flex items-center gap-2">
          <Skull className="w-5 h-5 text-[var(--accent)]" aria-hidden="true" />
          Now attack it: the forgery race
        </h4>
        <p className="text-sm text-[var(--muted)] mt-1">
          An attacker keeps your signature and edits the message, hoping the new message has the
          same toy hash, because then the old signature still verifies.
          {/\d/.test(message)
            ? ' This run changes the number in your message, like editing an amount.'
            : ' This run adds a number to the end of your message.'}{' '}
          It tries 1, 2, 3, and so on until one matches your signed hash. That is a search for one
          specific hash value (a second preimage search), not a birthday collision search.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
        <HashChip
          label="Target: hash of the message you signed"
          hex={target.hex}
          value={target.value}
        />
        <div className="flex gap-2">
          {running ? (
            <button
              type="button"
              onClick={stop}
              className="btn-secondary justify-center py-2 text-sm flex-1 sm:flex-none"
            >
              <Square className="w-4 h-4" aria-hidden="true" />
              Stop
            </button>
          ) : (
            <button
              type="button"
              onClick={start}
              className="btn-primary justify-center py-2 text-sm flex-1 sm:flex-none"
            >
              {phase === 'idle' ? (
                <Play className="w-4 h-4" aria-hidden="true" />
              ) : (
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
              )}
              {phase === 'idle' ? 'Start the race' : 'Run again'}
            </button>
          )}
        </div>
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {status}
      </p>

      {phase !== 'idle' && (
        <div className="space-y-3">
          <div className="flex items-baseline justify-between gap-3" aria-hidden="true">
            <span className="text-sm text-[var(--muted)]">Tries so far</span>
            <span className="font-mono text-3xl font-bold tabular-nums text-[var(--ink)]">
              {attempts.toLocaleString()}
            </span>
          </div>

          {!reduceMotion && (
            <ul
              aria-hidden="true"
              className="rounded-sm border border-[var(--line)] bg-[var(--canvas)] divide-y divide-[var(--line)] font-mono text-xs sm:text-sm overflow-hidden"
            >
              {rows.map((row) => (
                <li
                  key={row.attempt}
                  className={`flex flex-wrap items-center justify-between gap-x-3 px-3 py-1.5 ${
                    row.hit ? 'bg-[var(--accent)]/15 font-semibold' : ''
                  }`}
                >
                  <span className="min-w-0 break-words">&ldquo;{row.text}&rdquo;</span>
                  <span
                    className={`shrink-0 tabular-nums ${row.hit ? 'text-[var(--accent)]' : 'text-[var(--muted)]'}`}
                  >
                    {row.value}
                    {row.hit ? ` = ${target.value}` : ` vs ${target.value}`}
                  </span>
                </li>
              ))}
              {rows.length === 0 && <li className="px-3 py-1.5 text-[var(--muted)]">Starting.</li>}
            </ul>
          )}
        </div>
      )}

      {phase === 'found' && result && forgedHash && diff && (
        <m.div
          initial={reduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <div className="grid gap-3 md:grid-cols-2">
            <div className="rounded-sm border border-[var(--line)] bg-[var(--canvas)] p-3 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
                Original (you signed this)
              </p>
              <p className="font-mono text-sm break-words" data-testid="original-message">
                &ldquo;{diff.prefix}
                {diff.aMid && <span className="underline decoration-2">{diff.aMid}</span>}
                {diff.suffix}&rdquo;
              </p>
              <HashChip label="Toy hash" hex={target.hex} value={target.value} />
            </div>
            <div className="rounded-sm border-2 border-[var(--accent)] bg-[var(--canvas)] p-3 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--accent)]">
                Forged (you never signed this)
              </p>
              <p className="font-mono text-sm break-words" data-testid="forged-message">
                &ldquo;{diff.prefix}
                {diff.bMid && (
                  <mark className="bg-[var(--accent)] text-[var(--surface)] px-0.5 rounded-sm">
                    {diff.bMid}
                  </mark>
                )}
                {diff.suffix}&rdquo;
              </p>
              <HashChip label="Toy hash" hex={forgedHash.hex} value={forgedHash.value} />
            </div>
          </div>
          <p className="text-sm">
            <span className="font-semibold">Both messages reduce to {target.value}.</span> Your
            signature <span className="font-mono">{signature}</span> verifies the forged one too.
            The hash is 16 bits, then reduced mod n = {publicKey.n.toLocaleString()}, so about 1 in{' '}
            {odds.toLocaleString()} edits matches.
          </p>

          <div className="rounded-sm border border-[var(--line)] bg-[var(--canvas)] p-4 space-y-3">
            <p className="text-sm font-semibold">Scale: tries needed (log scale, in bits)</p>
            <div
              className="space-y-2"
              role="img"
              aria-label={`Toy hash needs about 2 to the ${toyBits.toFixed(1)} tries. SHA-256 needs about 2 to the 256.`}
            >
              <div>
                <div className="flex justify-between text-xs text-[var(--muted)] mb-1">
                  <span>This demo: about {odds.toLocaleString()} tries</span>
                  <span>2^{toyBits.toFixed(1)}</span>
                </div>
                <div className="h-3 rounded-sm bg-[var(--surface-quiet)]">
                  <div
                    className="h-3 rounded-sm bg-[var(--accent)]"
                    style={{ width: `${toyWidth}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs text-[var(--muted)] mb-1">
                  <span>SHA-256 second preimage: about 10^{Math.round(log10Sha)} tries</span>
                  <span>2^256</span>
                </div>
                <div className="h-3 rounded-sm bg-[var(--surface-quiet)]">
                  <div className="h-3 rounded-sm bg-[var(--ink)]" style={{ width: '100%' }} />
                </div>
              </div>
            </div>
            <p className="text-xs text-[var(--muted)]">
              Bar length is proportional to the number of bits, so it is a log scale: the real hash
              is {Math.round(256 - toyBits)} bits longer here, which is 2^
              {Math.round(256 - toyBits)} times more work, not {(256 / toyBits).toFixed(0)} times.
            </p>
            {rate && shaSeconds !== null && (
              <p className="text-sm" data-testid="time-estimate">
                Your browser just ran about{' '}
                <span className="font-semibold">{rate.toLocaleString()}</span> tries per second
                (measured on a {BENCH_ITERATIONS.toLocaleString()}-try burst, with no per-try
                animation). At that speed this demo needs about{' '}
                <span className="font-semibold">
                  {describeDuration(log10Seconds(log10Toy, rate))}
                </span>{' '}
                on average. 2^256 tries would need{' '}
                <span className="font-semibold">{describeDuration(shaSeconds)}</span>, around 10^
                {universeAgesExponent(shaSeconds)} times the age of the universe.
              </p>
            )}
          </div>
          <p className="text-xs text-[var(--muted)]">
            Real RSA and ECDSA are not broken by this. They sign a SHA-256 or stronger hash, so an
            attacker needs a second preimage, which no known method finds faster than about 2^256
            work. The signing math here is the same; the tiny hash is what makes this forgery easy.
          </p>
        </m.div>
      )}

      {phase === 'stopped' && (
        <p className="text-sm text-[var(--muted)]" aria-hidden="true">
          Stopped. Press Run again to start over.
        </p>
      )}
      {phase === 'exhausted' && (
        <p className="text-sm text-[var(--muted)]" aria-hidden="true">
          No forgery in {attempts.toLocaleString()} tries. Try a different message.
        </p>
      )}
    </section>
  );
};
