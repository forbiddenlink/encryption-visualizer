import '@/test/disableNativeAnimation';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { LazyMotion, domAnimation } from 'framer-motion';
import { AESVisualizer } from './AESVisualizer';
import { encryptAESWithSteps } from '@/lib/crypto/aes';
import { useVisualizationStore } from '@/store/visualizationStore';
import { useProgressStore } from '@/store/progressStore';
beforeEach(() => {
  useProgressStore.getState().resetProgress();
  useVisualizationStore.setState({ currentStep: 0, totalSteps: 0, isPlaying: false, speed: 4, steps: [] });
  vi.useFakeTimers();
});
afterEach(() => { cleanup(); vi.useRealTimers(); });
it('completing AES playback at 4x awards the existing Speed Demon achievement', () => {
  const steps = encryptAESWithSteps('Hello AES!', 'SecretKey123456!').slice(0, 2);
  render(<LazyMotion features={domAnimation}><AESVisualizer steps={steps} /></LazyMotion>);
  act(() => useVisualizationStore.getState().play());
  act(() => vi.advanceTimersByTime(500));
  expect(useVisualizationStore.getState().currentStep).toBe(1);
  expect(useVisualizationStore.getState().isPlaying).toBe(false);
  expect(useProgressStore.getState().achievements).toContain('speed-demon');
});

it('practice mode keeps the chosen byte hidden until it is answered', () => {
  const steps = encryptAESWithSteps('Hello AES!', 'SecretKey123456!');
  const index = steps.findIndex((step) => step.type === 'subBytes');
  const answer = steps[index].state[2][1].toString(16).padStart(2, '0');
  render(<MemoryRouter><LazyMotion features={domAnimation}><AESVisualizer steps={steps} /></LazyMotion></MemoryRouter>);
  act(() => useVisualizationStore.getState().setCurrentStep(index));
  fireEvent.click(screen.getByRole('button', { name: 'Work it out' }));
  const card = within(screen.getByRole('region', { name: 'AES step' }));
  const chosen = () => card.getAllByRole('button', { pressed: true }).find((button) => button.closest('.aes-after'))!;
  expect(chosen()).not.toHaveTextContent(new RegExp(`^${answer}$`, 'i'));

  fireEvent.change(card.getByLabelText('Your byte, in hex'), { target: { value: answer } });
  fireEvent.click(card.getByRole('button', { name: 'Check' }));
  expect(chosen()).toHaveTextContent(new RegExp(`^${answer}$`, 'i'));
});
