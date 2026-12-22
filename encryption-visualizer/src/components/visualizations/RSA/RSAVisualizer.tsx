import { useState } from 'react';
import type { RSAStep } from '@/lib/types';
import { LessonMode, WorkItOut } from '@/components/learning/WorkItOut';
import { rsaQuestion } from '@/lib/crypto/rsa-trace';
import { useVisualizationStore } from '@/store/visualizationStore';

type ValueName = 'p' | 'q' | 'n' | 'phi' | 'e' | 'd';

const LEDGER: { name: ValueName; label: string }[] = [
  { name: 'p', label: 'p' }, { name: 'q', label: 'q' }, { name: 'n', label: 'n' },
  { name: 'phi', label: 'φ(n)' }, { name: 'e', label: 'e' }, { name: 'd', label: 'd' },
];

const USED: Partial<Record<RSAStep['type'], ValueName[]>> = {
  'modulus-calculation': ['p', 'q'],
  'phi-calculation': ['p', 'q'],
  'e-selection': ['phi'],
  'd-calculation': ['phi', 'e'],
};

const STATE_TEXT = { new: ', new in this step', used: ', used in this step', known: '', hidden: '', later: '' } as const;

interface RSAVisualizerProps {
  steps: RSAStep[];
  currentStep: number;
}

export function RSAVisualizer({ steps, currentStep }: RSAVisualizerProps) {
  const pause = useVisualizationStore((state) => state.pause);
  const [practising, setPractising] = useState(false);
  const [settledStep, setSettledStep] = useState<RSAStep | null>(null);

  if (steps.length === 0) {
    return (
      <div className="glass-card p-8 text-center">
        <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Ready to Generate Keys</h3>
        <p className="text-slate-600 dark:text-slate-400">
          Click "Generate RSA Key Pair" above to see how RSA encryption works step-by-step
        </p>
      </div>
    );
  }

  const step = steps[currentStep];
  const values = step.values ?? {};
  const before = steps[currentStep - 1]?.values ?? {};
  const question = practising ? rsaQuestion(step) : null;
  const showResult = !question || settledStep === step;

  const stateOf = (name: ValueName): keyof typeof STATE_TEXT => {
    if (values[name] === undefined) return 'later';
    if (before[name] === undefined) return showResult ? 'new' : 'hidden';
    return USED[step.type]?.includes(name) ? 'used' : 'known';
  };

  const changeMode = (next: boolean) => {
    if (next) pause();
    setPractising(next);
    setSettledStep(null);
  };

  return (
    <section aria-label="RSA step" className="glass-card step-card">
      <header className="step-card-head">
        <h3>{step.title}</h3>
        <LessonMode practising={practising} onChange={changeMode} />
      </header>

      <dl className="rsa-ledger">
        {LEDGER.map(({ name, label }) => {
          const state = stateOf(name);
          return (
            <div key={name} data-state={state}>
              <dt>{label}<span className="sr-only">{STATE_TEXT[state]}</span></dt>
              <dd>
                {state === 'later' ? <><span aria-hidden="true">·</span><span className="sr-only">not calculated yet</span></>
                  : state === 'hidden' ? <><span aria-hidden="true">?</span><span className="sr-only">not worked out yet</span></>
                    : values[name]}
              </dd>
            </div>
          );
        })}
      </dl>

      {question && (
        <WorkItOut key={`${currentStep}-${values.n}`} question={question} settled={showResult} onSettle={() => setSettledStep(step)} />
      )}
      {showResult && (
        <>
          <p className="step-card-text">{step.description}</p>
          {step.calculation && <p className="rsa-calculation">{step.calculation}</p>}
        </>
      )}

      {step.type === 'complete' && (
        <dl className="rsa-keys">
          <div><dt>Public key, share it</dt><dd>e = {values.e}, n = {values.n}</dd></div>
          <div><dt>Private key, keep it secret</dt><dd>d = {values.d}, n = {values.n}</dd></div>
        </dl>
      )}
    </section>
  );
}
