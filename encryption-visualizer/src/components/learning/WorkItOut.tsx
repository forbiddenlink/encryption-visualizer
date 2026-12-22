import { useId, useState, type FormEvent } from 'react';
import { useLocation } from 'react-router-dom';
import { Check } from 'lucide-react';
import { track } from '@/lib/analytics';
import type { WorkQuestion } from '@/lib/types';

interface WorkItOutProps {
  question: WorkQuestion;
  settled: boolean;
  /** Called once the learner answers correctly or asks to see the answer. */
  onSettle: () => void;
}

/** One question about the current step. Give it a key per question so its state resets. */
export function WorkItOut({ question, settled, onSettle }: WorkItOutProps) {
  const id = useId();
  const [typed, setTyped] = useState('');
  const [hintsShown, setHintsShown] = useState(0);
  const [outcome, setOutcome] = useState<'wrong' | 'right' | 'shown' | null>(null);

  const lesson = useLocation().pathname.replaceAll('/', '');

  const settleAs = (result: 'wrong' | 'right' | 'shown') => {
    setOutcome(result);
    track('practice_answered', { lesson, outcome: result, hints: hintsShown });
    if (result !== 'wrong') onSettle();
  };

  const check = (event: FormEvent) => {
    event.preventDefault();
    if (typed.trim()) settleAs(question.accepts(typed) ? 'right' : 'wrong');
    else setOutcome('wrong');
  };

  const message = {
    wrong: typed.trim() ? 'Not that one. Try again, or take a hint.' : 'Type an answer first.',
    right: typed.trim() && question.inputMode === 'numeric' && typed.trim() !== question.answer
      ? `Correct, ${typed.trim()} works too. This key uses ${question.answer}.`
      : 'Correct.',
    shown: `The answer is ${question.answer}.`,
  };

  return (
    <div className="work-it-out">
      <p id={`${id}-prompt`} className="work-prompt">{question.prompt}</p>
      {!settled && (
        <form onSubmit={check} className="work-form">
          <label htmlFor={id}>{question.label}</label>
          <input
            id={id}
            value={typed}
            onChange={(event) => { setTyped(event.target.value); setOutcome(null); }}
            inputMode={question.inputMode}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            aria-describedby={`${id}-prompt`}
            aria-invalid={outcome === 'wrong'}
          />
          <button type="submit" className="work-check">Check</button>
          <button type="button" className="work-quiet" onClick={() => setHintsShown((count) => count + 1)} disabled={hintsShown >= question.hints.length}>
            {hintsShown === 0 ? 'Hint' : 'Another hint'}
          </button>
          <button type="button" className="work-quiet" onClick={() => settleAs('shown')}>Show answer</button>
        </form>
      )}
      <div role="status">
        {hintsShown > 0 && !settled && (
          <ol className="work-hints">
            {question.hints.slice(0, hintsShown).map((hint) => <li key={hint}>{hint}</li>)}
          </ol>
        )}
        {outcome && (
          <p className="work-outcome" data-outcome={outcome}>
            {outcome === 'right' && <Check aria-hidden="true" className="w-4 h-4" />}
            {message[outcome]}
          </p>
        )}
      </div>
    </div>
  );
}

interface LessonModeProps {
  practising: boolean;
  onChange: (practising: boolean) => void;
}

export function LessonMode({ practising, onChange }: LessonModeProps) {
  return (
    <div role="group" aria-label="How to go through the steps" className="lesson-mode">
      <button type="button" aria-pressed={!practising} onClick={() => onChange(false)}>Watch</button>
      <button type="button" aria-pressed={practising} onClick={() => onChange(true)}>Work it out</button>
    </div>
  );
}
