import { useEffect, useState } from 'react';
import { AESStateMatrix, type Cell } from './AESStateMatrix';
import { ByteTracePanel } from './ByteTracePanel';
import { LessonMode, WorkItOut } from '@/components/learning/WorkItOut';
import type { AESStep } from '@/lib/types';
import { byteQuestion, toHex, traceByte, type ByteTrace } from '@/lib/crypto/aes-trace';
import { useVisualizationStore, type VisualizationSteps } from '@/store/visualizationStore';
import { useAutoAdvance } from '@/hooks/useAutoAdvance';

function isAESSteps(steps: VisualizationSteps): steps is AESStep[] {
  return steps.length === 0 || ('state' in steps[0] && 'type' in steps[0]);
}

const OPERATION: Record<AESStep['type'], string> = {
  initial: '', subBytes: 'S-box', shiftRows: 'Shift left', mixColumns: 'Mix', addRoundKey: '⊕', final: '⊕',
};
const ENTRANCE = { shiftRows: 'shift', mixColumns: 'columns' } as const;

function sourcesOf(trace: ByteTrace, { row, col }: Cell): Cell[] {
  if (trace.kind === 'load') return [];
  if (trace.kind === 'shift') return [{ row, col: trace.fromCol }];
  if (trace.kind === 'mix') return [0, 1, 2, 3].map((sourceRow) => ({ row: sourceRow, col }));
  return [{ row, col }];
}

function columnMajorHex(state: number[][]): string {
  return [0, 1, 2, 3].flatMap((col) => state.map((line) => toHex(line[col]))).join(' ');
}

interface AESVisualizerProps {
  steps?: AESStep[];
}

export function AESVisualizer({ steps: propSteps }: AESVisualizerProps) {
  const { currentStep, setTotalSteps, goToStep, pause, steps: storeSteps } = useVisualizationStore();
  const steps = propSteps || (isAESSteps(storeSteps) ? storeSteps : []);
  const [selected, setSelected] = useState<Cell>({ row: 2, col: 1 });
  const [practising, setPractising] = useState(false);
  const [settledKey, setSettledKey] = useState<string | null>(null);

  useEffect(() => {
    setTotalSteps(steps.length);
  }, [steps.length, setTotalSteps]);

  useAutoAdvance(steps.length);

  if (steps.length === 0 || currentStep >= steps.length) {
    return (
      <div className="glass-card p-12 text-center text-slate-500 dark:text-slate-400">
        <p>No visualization data available</p>
        <h2 className="section-title text-2xl mt-4 text-slate-900 dark:text-white">Watch a block become ciphertext.</h2>
        <p className="text-sm mt-4 max-w-md mx-auto">Use the example above, then start encryption. Pause at any round to inspect the state matrix and each transformation.</p>
      </div>
    );
  }

  const step = steps[currentStep];
  const previous = steps[currentStep - 1];
  const trace = traceByte(step, previous, selected.row, selected.col);
  const question = practising ? byteQuestion(trace, selected.row, selected.col) : null;
  const questionKey = `${currentStep}-${selected.row}-${selected.col}-${trace.result}`;
  const showResult = !question || settledKey === questionKey;
  // Pointing at the source cell would give the ShiftRows answer away.
  const sources = showResult || trace.kind !== 'shift' ? sourcesOf(trace, selected) : [];
  const round = step.roundNumber ?? 0;

  const changeMode = (next: boolean) => {
    if (next) pause();
    setPractising(next);
    setSettledKey(null);
  };

  return (
    <section aria-label="AES step" className="glass-card step-card">
      <header className="step-card-head">
        <h3>{step.title}</h3>
        <LessonMode practising={practising} onChange={changeMode} />
      </header>
      <p className="step-card-text">{step.description}</p>

      <div className="aes-flow" data-key={step.roundKey ? true : undefined}>
        {previous && <AESStateMatrix title="Before" state={previous.state} sources={sources} className="aes-before" />}
        {previous && <div className="aes-operator" aria-hidden="true">{OPERATION[step.type]}</div>}
        {step.roundKey && <AESStateMatrix title={`Round key ${round}`} state={step.roundKey} sources={sources} className="aes-key" />}
        {step.roundKey && <div className="aes-operator aes-equals" aria-hidden="true">=</div>}
        <AESStateMatrix
          key={currentStep}
          title={previous ? 'After' : 'Block'}
          state={step.state}
          selected={selected}
          onSelect={setSelected}
          hideSelected={!showResult}
          entrance={step.type in ENTRANCE ? ENTRANCE[step.type as keyof typeof ENTRANCE] : 'bytes'}
          className="aes-after"
        />
      </div>

      <div className="aes-trace">
        {question && (
          <WorkItOut key={questionKey} question={question} settled={showResult} onSettle={() => setSettledKey(questionKey)} />
        )}
        <ByteTracePanel trace={trace} row={selected.row} col={selected.col} showResult={showResult} />
        {!practising && <p className="aes-trace-help">Select any byte in the {previous ? 'After' : 'block'} grid to trace it.</p>}
      </div>

      {step.type === 'final' && showResult && (
        <p className="aes-ciphertext"><b>Ciphertext</b> <code>{columnMajorHex(step.state)}</code></p>
      )}

      <nav aria-label="Jump to a round" className="aes-rounds">
        <span aria-hidden="true">Round</span>
        {Array.from({ length: 11 }, (_, index) => {
          const first = steps.findIndex((candidate) => candidate.roundNumber === index);
          return first < 0 ? null : (
            <button key={index} type="button" aria-label={`Round ${index}`} aria-current={index === round ? 'step' : undefined} onClick={() => goToStep(first)}>
              {index}
            </button>
          );
        })}
      </nav>
    </section>
  );
}
