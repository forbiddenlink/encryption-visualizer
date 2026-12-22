import { useEffect, useId, useState } from 'react';
import { AnimatePresence, m, useAnimate } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import {
  countReadable,
  describeNewPackets,
  eveDisplayValue,
  formatScore,
  newItems,
  scorePrediction,
  type EveItem,
  type EveViewMode,
  type EveVisibility,
} from '@/lib/eve-view';

interface EveViewProps {
  items: EveItem[];
  title?: string;
  /** One line under the ledger, for example what Eve is assumed not to do. */
  footnote?: string;
  /** Names for the two ends of the wire. */
  endpoints?: { sender: string; receiver: string };
  className?: string;
}

const CHIP: Record<EveVisibility, string> = {
  readable: 'Readable',
  hidden: 'Hidden',
  'public-by-design': 'Public by design',
};

const CHURN_FRAMES = 6;
const CHURN_MS = 70;
const PACKET_SECONDS = 2.2;

/** Scrambled hex that churns through a few frames once on entry, then holds still. */
const Churn = ({ item, animate }: { item: EveItem; animate: boolean }) => {
  const [frame, setFrame] = useState(1);
  useEffect(() => {
    if (!animate) return;
    let current = 1;
    const id = window.setInterval(() => {
      current += 1;
      if (current > CHURN_FRAMES) {
        window.clearInterval(id);
        setFrame(0);
      } else {
        setFrame(current);
      }
    }, CHURN_MS);
    return () => window.clearInterval(id);
  }, [animate]);
  return <span aria-hidden="true">{eveDisplayValue(item, 'eve', animate ? frame : 0)}</span>;
};

const ValueText = ({ item, mode, animate, srText = true }: { item: EveItem; mode: EveViewMode; animate: boolean; srText?: boolean }) => {
  if (item.visibility === 'hidden' && mode === 'eve') {
    return (
      <>
        <Churn item={item} animate={animate} />
        {srText && <span className="sr-only">Redacted. Eve cannot read this.</span>}
      </>
    );
  }
  return <>{eveDisplayValue(item, mode) || '-'}</>;
};

const HeadphonesIcon = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
    <path d="M4 15v-3a8 8 0 0 1 16 0v3" />
    <rect x="3" y="14" width="4" height="6" rx="1.5" />
    <rect x="17" y="14" width="4" height="6" rx="1.5" />
  </svg>
);

export const EveView = ({
  items,
  title = 'What Eve can see',
  footnote,
  endpoints = { sender: 'Sender', receiver: 'Receiver' },
  className = '',
}: EveViewProps) => {
  const headingId = useId();
  const svgTitleId = useId();
  const svgDescId = useId();
  const reduceMotion = useReducedMotion();

  const [mode, setMode] = useState<EveViewMode>('eve');
  const [predict, setPredict] = useState(false);
  const [guessed, setGuessed] = useState<ReadonlySet<string>>(() => new Set());
  const [revealed, setRevealed] = useState<ReadonlySet<string>>(() => new Set());
  const [open, setOpen] = useState<ReadonlySet<string>>(() => new Set());
  const [score, setScore] = useState('');

  // Track which items we have already seen so a new one can ride the wire.
  const [seenLabels, setSeenLabels] = useState<string[]>(() => items.map((item) => item.label));
  const [added, setAdded] = useState<string[]>([]);
  const [pulse, setPulse] = useState(0);
  const [flying, setFlying] = useState(false);
  // The packet is driven imperatively: the page sits inside a presence boundary with
  // initial={false}, which would skip a declarative mount animation.
  const [packetRef, runPacket] = useAnimate<HTMLDivElement>();
  useEffect(() => {
    if (!flying || reduceMotion || !packetRef.current) return;
    const controls = runPacket(
      packetRef.current,
      { left: ['4%', '96%'], opacity: [0, 1, 1, 0] },
      { duration: PACKET_SECONDS, ease: 'linear', opacity: { duration: PACKET_SECONDS, times: [0, 0.1, 0.9, 1] } },
    );
    controls.then(() => setFlying(false), () => undefined);
    return () => controls.stop();
  }, [pulse, flying, reduceMotion, packetRef, runPacket]);
  const labelsKey = items.map((item) => item.label).join('\u0000');
  if (labelsKey !== seenLabels.join('\u0000')) {
    const fresh = newItems(seenLabels, items);
    setSeenLabels(items.map((item) => item.label));
    setAdded(fresh.map((item) => item.label));
    if (fresh.length > 0) {
      setPulse((value) => value + 1);
      setFlying(true);
    } else {
      setFlying(false);
    }
  }

  if (items.length === 0) return null;

  const allRevealed = predict && items.every((item) => revealed.has(item.label));
  // While you are guessing, nothing on screen may give the answer away.
  const guarding = predict && !allRevealed;
  const itemUnlocked = (item: EveItem) => !predict || revealed.has(item.label);
  const readable = countReadable(items);
  const animateChurn = !reduceMotion;

  const addedItems = items.filter((item) => added.includes(item.label));
  const lastAdded = addedItems[addedItems.length - 1];
  const spotlight = lastAdded ?? items[items.length - 1];
  const spotlightUnlocked = itemUnlocked(spotlight);
  const packetText = !spotlightUnlocked ? '?' : eveDisplayValue(spotlight, mode) || spotlight.label;
  const announcement = `${describeNewPackets(addedItems, !guarding)} ${score}`.trim();

  const switchPredict = () => {
    setPredict((value) => !value);
    setGuessed(new Set());
    setRevealed(new Set());
    setScore('');
  };
  const toggleIn = (setter: (fn: (prev: ReadonlySet<string>) => ReadonlySet<string>) => void, label: string) =>
    setter((prev) => {
      const next = new Set(prev);
      if (next.has(label)) next.delete(label);
      else next.add(label);
      return next;
    });
  const reveal = () => {
    setRevealed(new Set(items.map((item) => item.label)));
    setScore(formatScore(scorePrediction(items, guessed)));
  };
  const reset = () => {
    setGuessed(new Set());
    setRevealed(new Set());
    setScore('');
  };

  const result = allRevealed ? scorePrediction(items, guessed) : null;
  const missed = new Set(result?.missed ?? []);
  const fade = { duration: reduceMotion ? 0 : 0.18 };

  return (
    <section aria-labelledby={headingId} className={`glass-card eve-view ${className}`.trim()}>
      <header className="eve-header">
        <div>
          <p className="eyebrow">Eavesdropper&apos;s view</p>
          <h3 id={headingId} className="eve-title">
            {title}
          </h3>
        </div>
        <div className="eve-counter">
          <p role="status" aria-live="polite" aria-atomic="true" className="eve-count">
            Eve can read{' '}
            <m.strong key={guarding ? 'q' : readable} initial={{ opacity: reduceMotion ? 1 : 0.2 }} animate={{ opacity: 1 }} transition={fade}>
              {guarding ? '?' : readable}
            </m.strong>{' '}
            of {items.length}
          </p>
          <div className="eve-meter" aria-hidden="true">
            {items.map((item) => (
              <span key={item.label} data-seen={!guarding && item.visibility !== 'hidden'} />
            ))}
          </div>
        </div>
      </header>

      <div className="eve-controls">
        <div className="eve-segment" role="group" aria-label="Whose view">
          <button type="button" aria-pressed={mode === 'eve'} onClick={() => setMode('eve')}>
            Eve&apos;s view
          </button>
          <button type="button" aria-pressed={mode === 'sender'} onClick={() => setMode('sender')}>
            Sender&apos;s view
          </button>
        </div>
        <button type="button" className="eve-predict-toggle" aria-pressed={predict} onClick={switchPredict}>
          Predict first
        </button>
      </div>

      <div className="eve-wire" data-flying={flying}>
        <span className="eve-end">{endpoints.sender}</span>
        <div className="eve-track">
          <svg className="eve-track-svg" viewBox="0 0 100 92" preserveAspectRatio="none" role="img" aria-labelledby={`${svgTitleId} ${svgDescId}`}>
            <title id={svgTitleId}>{`Wire from ${endpoints.sender} to ${endpoints.receiver}`}</title>
            <desc id={svgDescId}>
              {`Eve is tapped into the middle of the wire. She sees everything that passes, but only the parts that are not encrypted make sense to her.`}
            </desc>
            <line x1="0" y1="14" x2="100" y2="14" className="eve-wire-line" vectorEffect="non-scaling-stroke" />
            <line x1="50" y1="14" x2="50" y2="58" className="eve-tap-line" vectorEffect="non-scaling-stroke" />
          </svg>
          <div className="eve-tap" aria-hidden="true">
            <HeadphonesIcon />
            <span>Eve</span>
          </div>
          {flying && !reduceMotion && (
            <m.div
              key={pulse}
              className="eve-packet"
              data-testid="eve-packet"
              data-visibility={spotlightUnlocked ? spotlight.visibility : 'unknown'}
              aria-hidden="true"
              ref={packetRef}
            >
              {packetText}
            </m.div>
          )}
        </div>
        <span className="eve-end eve-end-right">{endpoints.receiver}</span>
      </div>

      <p className="eve-readout" data-visibility={spotlightUnlocked ? spotlight.visibility : 'unknown'}>
        <span className="eve-readout-label">{mode === 'eve' ? 'Eve hears' : 'Sent'}: </span>
        <strong>{spotlight.label}</strong>
        {spotlightUnlocked ? (
          <>
            {' '}
            <span className="eve-value">
              <ValueText key={`${spotlight.label}-${mode}`} item={spotlight} mode={mode} animate={animateChurn} srText={false} />
            </span>
          </>
        ) : (
          <span className="eve-hint"> Guess below, then reveal.</span>
        )}
      </p>

      <div className="eve-live sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>

      {predict && (
        <div className="eve-predict-bar">
          {allRevealed ? (
            <>
              <p className="eve-score">{score}</p>
              <button type="button" className="eve-action" onClick={reset}>
                Try again
              </button>
            </>
          ) : (
            <>
              <p className="eve-hint">Tap each item you think Eve can read.</p>
              <button type="button" className="eve-action" data-primary="true" onClick={reveal}>
                Reveal
              </button>
            </>
          )}
        </div>
      )}

      <ul className="eve-ledger">
        <AnimatePresence initial={false}>
          {items.map((item) => {
            const unlocked = itemUnlocked(item);
            const guessing = predict && !unlocked;
            const isMiss = missed.has(item.label);
            const expanded = Boolean(item.note) && unlocked && (open.has(item.label) || isMiss);
            const noteId = `${headingId}-note-${items.indexOf(item)}`;
            const guess = guessed.has(item.label);
            return (
              <m.li
                key={item.label}
                className="eve-row"
                data-visibility={unlocked ? item.visibility : 'unknown'}
                data-miss={isMiss}
                initial={{ opacity: 0, y: reduceMotion ? 0 : 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={fade}
              >
                <button
                  type="button"
                  className="eve-row-btn"
                  {...(guessing
                    ? { 'aria-pressed': guess, onClick: () => toggleIn(setGuessed, item.label) }
                    : item.note
                      ? { 'aria-expanded': expanded, 'aria-controls': noteId, onClick: () => toggleIn(setOpen, item.label) }
                      : { onClick: undefined })}
                >
                  <span className="eve-label">{item.label}</span>
                  <span className="eve-chip">
                    {guessing ? (guess ? 'You say: readable' : 'You say: hidden') : CHIP[item.visibility]}
                  </span>
                  <span className={`eve-value${item.visibility === 'hidden' && mode === 'eve' && unlocked ? ' eve-redacted' : ''}`}>
                    {guessing ? (
                      <span className="eve-hint">Tap if Eve can read this</span>
                    ) : (
                      <ValueText key={mode} item={item} mode={mode} animate={animateChurn} />
                    )}
                  </span>
                  {result && <span className="eve-verdict" data-miss={isMiss}>{isMiss ? 'Missed' : 'Correct'}</span>}
                </button>
                {expanded && (
                  <p id={noteId} className="eve-note">
                    {item.note}
                  </p>
                )}
              </m.li>
            );
          })}
        </AnimatePresence>
      </ul>
      {footnote && <p className="eve-footnote">{footnote}</p>}
    </section>
  );
};
