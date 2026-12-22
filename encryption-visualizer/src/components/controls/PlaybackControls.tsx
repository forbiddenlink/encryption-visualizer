import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Play, Pause, SkipBack, SkipForward, RotateCcw, Keyboard } from 'lucide-react';
import { track } from '@/lib/analytics';
import { useVisualizationStore } from '@/store/visualizationStore';
import { useKeyboardShortcuts, KEYBOARD_SHORTCUTS } from '@/hooks/useKeyboardShortcuts';

export const PlaybackControls: React.FC = () => {
  const [showShortcuts, setShowShortcuts] = useState(false);

  const {
    isPlaying,
    currentStep,
    steps,
    totalSteps,
    speed,
    play,
    pause,
    reset,
    nextStep,
    previousStep,
    setSpeed,
  } = useVisualizationStore();

  useKeyboardShortcuts();

  const bar = useRef<HTMLDivElement>(null);
  const lesson = useLocation().pathname.replaceAll('/', '');
  const reported = useRef<{ steps: typeof steps; started: boolean; finished: boolean }>({ steps, started: false, finished: false });

  useEffect(() => {
    if (reported.current.steps !== steps) reported.current = { steps, started: false, finished: false };
    const run = reported.current;
    if (!run.started && (isPlaying || currentStep > 0)) {
      run.started = true;
      track('lesson_started', { lesson });
    }
    if (!run.finished && totalSteps > 1 && currentStep === totalSteps - 1) {
      run.finished = true;
      track('lesson_finished', { lesson, steps: totalSteps });
    }
  }, [steps, isPlaying, currentStep, totalSteps, lesson]);

  // Starting a lesson from the form above can leave the result below the fold.
  useEffect(() => {
    const element = bar.current;
    if (isPlaying && element && element.getBoundingClientRect().bottom > window.innerHeight / 2) {
      element.scrollIntoView({ block: 'start' });
    }
  }, [isPlaying]);

  const progress = totalSteps > 0 ? ((currentStep + 1) / totalSteps) * 100 : 0;

  return (
    <div ref={bar} className="playback" data-playback>
      <div className="playback-row">
        <button type="button" onClick={reset} title="Reset (R)" aria-label="Reset visualization">
          <RotateCcw aria-hidden="true" className="w-5 h-5" />
        </button>
        <button type="button" onClick={previousStep} disabled={currentStep === 0} title="Previous Step (←)" aria-label="Go to previous step">
          <SkipBack aria-hidden="true" className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={isPlaying ? pause : play}
          className="playback-main"
          title={isPlaying ? 'Pause (Space)' : 'Play (Space)'}
          aria-label={isPlaying ? 'Pause visualization' : 'Play visualization'}
        >
          {isPlaying ? <Pause aria-hidden="true" className="w-5 h-5 fill-current" /> : <Play aria-hidden="true" className="w-5 h-5 fill-current" />}
          <span>{isPlaying ? 'Pause' : 'Play'}</span>
        </button>
        <button type="button" onClick={nextStep} disabled={currentStep >= totalSteps - 1} title="Next Step (→)" aria-label="Go to next step">
          <SkipForward aria-hidden="true" className="w-5 h-5" />
        </button>

        <span className="playback-step">Step {currentStep + 1} of {totalSteps || 1}</span>

        <select className="playback-speed" aria-label="Playback speed" value={speed} onChange={(event) => setSpeed(Number(event.target.value))}>
          {[0.5, 1, 2, 4].map((s) => <option key={s} value={s}>{s}x</option>)}
        </select>
        <button
          type="button"
          className="playback-keys"
          onClick={() => setShowShortcuts(!showShortcuts)}
          title="Keyboard Shortcuts (?)"
          aria-label="Show keyboard shortcuts"
          aria-expanded={showShortcuts}
        >
          <Keyboard aria-hidden="true" className="w-4 h-4" />
        </button>
      </div>

      {showShortcuts && (
        <dl className="playback-shortcuts">
          {KEYBOARD_SHORTCUTS.map(({ key, action }) => (
            <div key={key}>
              <dt><kbd>{key}</kbd></dt>
              <dd>{action}</dd>
            </div>
          ))}
        </dl>
      )}

      <div className="playback-progress" aria-hidden="true"><span style={{ width: `${progress}%` }} /></div>
    </div>
  );
};
