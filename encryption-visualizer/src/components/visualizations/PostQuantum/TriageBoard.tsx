import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { animate, m, useMotionValue, useTransform } from 'framer-motion';
import { AlertTriangle, ArrowRight, Check, CheckCircle, Circle, RotateCcw, X, XCircle, Zap } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { PQVerdict } from '@/lib/types/post-quantum';
import {
  NOTHING_APPLIED,
  appliedAt,
  bitsFor,
  finalVerdict,
  pqAlgorithms,
  pqReplacements,
  pqSteps,
  replacementFor,
  scorePredictions,
  verdictFor,
} from '@/lib/crypto/post-quantum';
import type { PQApplied, PQGuess } from '@/lib/crypto/post-quantum';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface TriageBoardProps {
  currentStep: number;
}

type Mode = 'guided' | 'hands-on';

const MAX_BITS = 256;
const BAR_SECONDS = 0.9;
const STAGGER_SECONDS = 0.08;

const verdictStyle: Record<PQVerdict, { label: string; Icon: LucideIcon }> = {
  untested: { label: 'Not attacked yet', Icon: Circle },
  broken: { label: 'Broken', Icon: XCircle },
  weakened: { label: 'Weakened', Icon: AlertTriangle },
  holds: { label: 'Holds', Icon: CheckCircle },
};

const guessOptions: { value: PQGuess; label: string }[] = [
  { value: 'broken', label: 'Broken' },
  { value: 'weakened', label: 'Weakened' },
  { value: 'holds', label: 'Holds' },
];

/** Counts the bit figure down (or up) in step with the bar; jumps when motion is reduced. */
const BitsReadout = ({ bits, delay, reduceMotion }: { bits: number; delay: number; reduceMotion: boolean }) => {
  const value = useMotionValue(bits);
  const rounded = useTransform(value, (v) => Math.round(v));
  useEffect(() => {
    if (reduceMotion) {
      value.set(bits);
      return;
    }
    const controls = animate(value, bits, { duration: BAR_SECONDS, delay, ease: 'easeOut' });
    return () => controls.stop();
  }, [bits, delay, reduceMotion, value]);
  return <m.span>{rounded}</m.span>;
};

export const TriageBoard = ({ currentStep }: TriageBoardProps) => {
  const reduceMotion = useReducedMotion();
  const index = Math.min(Math.max(currentStep, 0), pqSteps.length - 1);
  const step = pqSteps[index];

  const [mode, setMode] = useState<Mode>('guided');
  const [mine, setMine] = useState<PQApplied>(NOTHING_APPLIED);
  const [predicting, setPredicting] = useState(false);
  const [guesses, setGuesses] = useState<Record<string, PQGuess | undefined>>({});

  const applied = mode === 'guided' ? appliedAt(index) : mine;
  const handsOn = mode === 'hands-on';
  const score = useMemo(() => scorePredictions(guesses, applied), [guesses, applied]);
  const guessCount = Object.values(guesses).filter(Boolean).length;

  const apply = (key: keyof PQApplied) => {
    if (key === 'replaced' && !mine.shor) return;
    setMine((prev) => (prev[key] ? prev : { ...prev, [key]: true }));
  };
  const resetMine = () => {
    setMine(NOTHING_APPLIED);
    setGuesses({});
  };
  const choose = (next: Mode) => {
    setMode(next);
    if (next === 'guided') setPredicting(false);
  };

  const counts = { broken: 0, weakened: 0, holds: 0 };
  for (const a of pqAlgorithms) {
    const v = verdictFor(a, applied);
    if (v !== 'untested') counts[v] += 1;
  }
  const status = handsOn
    ? !applied.shor && !applied.grover
      ? 'No attack applied yet.'
      : `${counts.broken} broken, ${counts.weakened} weakened, ${counts.holds} hold.${
          predicting && score.guessed > 0 ? ` You predicted ${score.correct} of ${score.guessed} correctly.` : ''
        }`
    : `Step ${step.stepNumber} of ${pqSteps.length}: ${step.title}.`;

  return (
    <section className="glass-card pq-board p-4 sm:p-6 space-y-5" aria-label="Algorithm triage board">
      <div className="pq-controls">
        <div className="pq-segment" role="group" aria-label="How to run the board">
          <button type="button" aria-pressed={!handsOn} onClick={() => choose('guided')}>
            Follow the steps
          </button>
          <button type="button" aria-pressed={handsOn} onClick={() => choose('hands-on')}>
            Pick an attack
          </button>
        </div>

        {handsOn && (
          <>
            <button
              type="button"
              className="pq-chip-btn"
              aria-pressed={predicting}
              onClick={() => setPredicting((p) => !p)}
            >
              Predict first
            </button>
            <button type="button" className="pq-chip-btn" onClick={resetMine}>
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Reset board
            </button>
          </>
        )}
      </div>

      {handsOn && (
        <div className="pq-attacks" role="group" aria-label="Quantum attacks">
          <button
            type="button"
            className="pq-attack"
            data-done={mine.shor}
            aria-disabled={mine.shor}
            onClick={() => apply('shor')}
          >
            <Zap className="w-4 h-4" aria-hidden="true" />
            <span>
              <strong>{mine.shor ? "Shor's applied" : "Apply Shor's algorithm"}</strong>
              <small>Factoring and discrete logs</small>
            </span>
          </button>
          <button
            type="button"
            className="pq-attack"
            data-done={mine.grover}
            aria-disabled={mine.grover}
            onClick={() => apply('grover')}
          >
            <Zap className="w-4 h-4" aria-hidden="true" />
            <span>
              <strong>{mine.grover ? "Grover's applied" : "Apply Grover's algorithm"}</strong>
              <small>Brute-force search</small>
            </span>
          </button>
          <button
            type="button"
            className="pq-attack"
            data-done={mine.replaced}
            aria-disabled={mine.replaced || !mine.shor}
            onClick={() => apply('replaced')}
          >
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
            <span>
              <strong>{mine.replaced ? 'Replacements shown' : 'Bring in replacements'}</strong>
              <small>{mine.shor ? 'NIST post-quantum standards' : 'Apply Shor first'}</small>
            </span>
          </button>
        </div>
      )}

      <p className="sr-only" role="status" aria-live="polite">
        {status}
      </p>

      <div className="space-y-1">
        {handsOn ? (
          <>
            <p className="eyebrow">Your turn</p>
            <h3 className="text-lg font-bold text-[var(--ink)]">
              {predicting && !applied.shor && !applied.grover ? 'Guess each card, then pick an attack' : 'Apply an attack and watch the cards'}
            </h3>
            <p className="text-sm text-[var(--muted)] leading-relaxed">
              {predicting
                ? `Choose Broken, Weakened, or Holds on each card (${guessCount} of ${pqAlgorithms.length} guessed). Cards are scored when their attack lands.`
                : 'Shor and Grover each target different cards. Try them in either order.'}
            </p>
            {predicting && score.guessed > 0 && (
              <p className="pq-score" data-testid="pq-score">
                Score: {score.correct} of {score.guessed} correct
              </p>
            )}
          </>
        ) : (
          <>
            <p className="eyebrow">
              Step {step.stepNumber} of {pqSteps.length}
            </p>
            <h3 className="text-lg font-bold text-[var(--ink)]">{step.title}</h3>
            <p className="text-sm text-[var(--muted)] leading-relaxed">{step.description}</p>
          </>
        )}
      </div>

      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {pqAlgorithms.map((algorithm, cardIndex) => {
          const verdict = verdictFor(algorithm, applied);
          const bits = bitsFor(algorithm, applied);
          const style = verdictStyle[verdict];
          const attacked = verdict !== 'untested';
          const attackName = algorithm.attack === 'shor' ? "Shor's algorithm" : "Grover's algorithm";
          const broken = verdict === 'broken';
          const replacement = applied.replaced ? replacementFor(algorithm) : null;
          const guess = guesses[algorithm.id];
          const groupIndex = pqAlgorithms.filter((a) => a.attack === algorithm.attack).indexOf(algorithm);
          const delay = reduceMotion ? 0 : groupIndex * STAGGER_SECONDS;
          const lostStart = (bits / MAX_BITS) * 100;
          const lostWidth = ((algorithm.classicalBits - bits) / MAX_BITS) * 100;
          return (
            <li key={algorithm.id} className="min-w-0">
              <m.article
                key={`${algorithm.id}-${verdict}`}
                initial={false}
                animate={
                  reduceMotion || !broken
                    ? { x: 0 }
                    : { x: [0, -7, 7, -5, 5, -2, 0] }
                }
                transition={{ duration: reduceMotion ? 0 : 0.5, delay: reduceMotion ? 0 : 0.15 + delay }}
                className="pq-card h-full p-3 space-y-3"
                data-verdict={verdict}
                data-testid={`pq-card-${algorithm.id}`}
              >
                {attacked && !reduceMotion && (
                  <m.span
                    aria-hidden="true"
                    className="pq-flash"
                    data-kind={broken ? 'hit' : 'cut'}
                    initial={{ opacity: 0.55 }}
                    animate={{ opacity: 0 }}
                    transition={{ duration: 0.7, delay: 0.15 + delay }}
                  />
                )}
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h4 className="font-bold text-[var(--ink)] text-sm">{algorithm.name}</h4>
                    <p className="text-xs text-[var(--muted)]">{algorithm.parameters}</p>
                  </div>
                  <span className="pq-badge" data-verdict={verdict}>
                    <style.Icon className="w-3.5 h-3.5" aria-hidden="true" />
                    {style.label}
                  </span>
                </div>

                <div className="space-y-1">
                  <div className="flex items-baseline justify-between text-xs font-mono text-[var(--muted)]">
                    <span>security</span>
                    <span>
                      {attacked && <>{algorithm.classicalBits} &rarr; </>}
                      <BitsReadout bits={bits} delay={delay} reduceMotion={reduceMotion} /> bits
                    </span>
                  </div>
                  <div className="pq-track" role="img" aria-label={`${bits} bits of security`}>
                    <m.div
                      className="pq-lost"
                      aria-hidden="true"
                      initial={false}
                      animate={{ left: `${lostStart}%`, width: `${attacked ? lostWidth : 0}%`, opacity: attacked ? 1 : 0 }}
                      transition={{ duration: reduceMotion ? 0 : BAR_SECONDS, delay, ease: 'easeOut' }}
                    />
                    <m.div
                      className="pq-fill"
                      initial={false}
                      animate={{ width: `${(bits / MAX_BITS) * 100}%` }}
                      transition={{ duration: reduceMotion ? 0 : BAR_SECONDS, delay, ease: 'easeOut' }}
                    />
                  </div>
                </div>

                {handsOn && predicting && (
                  <div className="pq-guess" role="group" aria-label={`Predict the outcome for ${algorithm.name}`}>
                    {guessOptions.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        aria-pressed={guess === option.value}
                        aria-disabled={attacked}
                        data-result={
                          attacked && guess === option.value
                            ? guess === finalVerdict(algorithm)
                              ? 'right'
                              : 'wrong'
                            : undefined
                        }
                        onClick={() => {
                          if (attacked) return;
                          setGuesses((prev) => ({ ...prev, [algorithm.id]: option.value }));
                        }}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                )}
                {handsOn && predicting && attacked && guess && (
                  <p className="pq-verdict-line" data-right={guess === finalVerdict(algorithm)}>
                    {guess === finalVerdict(algorithm) ? (
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    {guess === finalVerdict(algorithm) ? 'You called it.' : `You guessed ${guess}. Actual: ${verdictStyle[verdict].label.toLowerCase()}.`}
                  </p>
                )}

                <div className="text-xs leading-relaxed">
                  {attacked ? (
                    <>
                      <p className="text-[var(--muted)]">
                        <span className="font-semibold text-[var(--ink)]">{attackName}. </span>
                        {algorithm.why}
                      </p>
                      <Link to={algorithm.lesson} className="pq-link mt-1">
                        Open the {algorithm.name} lesson
                        <ArrowRight className="w-3 h-3" aria-hidden="true" />
                      </Link>
                    </>
                  ) : (
                    <p className="text-[var(--muted)]">
                      {handsOn
                        ? `${algorithm.attack === 'shor' ? "Shor's" : "Grover's"} algorithm applies here. Apply it to see.`
                        : 'Step forward to see which attack applies to this algorithm.'}
                    </p>
                  )}
                </div>

                {replacement && (
                  <m.div
                    className="pq-replacement"
                    initial={reduceMotion ? false : { opacity: 0, x: -24 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: reduceMotion ? 0 : 0.45, delay: reduceMotion ? 0 : 0.2 + cardIndex * 0.04 }}
                    data-testid={`pq-replacement-${algorithm.id}`}
                  >
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      Replace with <strong>{replacement}</strong>
                    </span>
                  </m.div>
                )}
              </m.article>
            </li>
          );
        })}
      </ul>

      {applied.replaced && (
        <div className="space-y-3 border-t border-[var(--line)] pt-4">
          <h4 className="font-bold text-[var(--ink)] text-sm">Replacements</h4>
          <ul className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {pqReplacements.map((item) => (
              <li key={item.role} className="border border-[var(--line)] rounded-lg p-3 space-y-1">
                <p className="eyebrow">{item.role}</p>
                <p className="text-sm font-bold text-[var(--ink)]">{item.use}</p>
                <p className="text-xs text-[var(--muted)]">Replaces {item.replaces}</p>
                <p className="text-xs text-[var(--muted)] leading-relaxed">{item.note}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
};
