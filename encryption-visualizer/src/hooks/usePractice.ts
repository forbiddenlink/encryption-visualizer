import { useState } from 'react';
import type { AESStep, RSAStep } from '@/lib/types';
import { useVisualizationStore } from '@/store/visualizationStore';

interface Practice {
  practising: boolean;
  changeMode: (next: boolean) => void;
  isSettled: (step: AESStep | RSAStep, part?: string) => boolean;
  settle: (step: AESStep | RSAStep, part?: string) => void;
}

/** Watch or work-it-out mode for a lesson. Playback returns to Watch so it cannot replace a question mid-answer. */
export function usePractice(): Practice {
  const isPlaying = useVisualizationStore((state) => state.isPlaying);
  const pause = useVisualizationStore((state) => state.pause);
  const [practising, setPractising] = useState(false);
  // Holding the step object ties an answer to this run, even when the next run has the same values.
  const [settled, setSettled] = useState<{ step: AESStep | RSAStep; part: string } | null>(null);

  if (practising && isPlaying) {
    setPractising(false);
    setSettled(null);
  }

  return {
    practising,
    changeMode: (next) => {
      if (next === practising) return;
      if (next) pause();
      setPractising(next);
      setSettled(null);
    },
    isSettled: (step, part = '') => settled?.step === step && settled.part === part,
    settle: (step, part = '') => setSettled({ step, part }),
  };
}
