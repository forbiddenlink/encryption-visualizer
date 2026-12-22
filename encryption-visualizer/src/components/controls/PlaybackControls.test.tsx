import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { PlaybackControls } from './PlaybackControls';
import { track } from '@/lib/analytics';
import { generateRSAKeyPairWithSteps } from '@/lib/crypto/rsa';
import { useVisualizationStore } from '@/store/visualizationStore';

vi.mock('@/lib/analytics', () => ({ track: vi.fn() }));

const { steps } = generateRSAKeyPairWithSteps('small');
const next = (): HTMLElement => screen.getByRole('button', { name: 'Go to next step' });

beforeEach(() => {
  vi.mocked(track).mockClear();
  useVisualizationStore.setState({ speed: 1 });
  useVisualizationStore.getState().setSteps(steps);
  render(<MemoryRouter initialEntries={['/rsa']}><PlaybackControls /></MemoryRouter>);
});
afterEach(cleanup);

it('steps to the end, then reset returns to the first step', () => {
  expect(screen.getByRole('button', { name: 'Go to previous step' })).toBeDisabled();
  for (let i = 1; i < steps.length; i++) fireEvent.click(next());
  expect(screen.getByText(`Step ${steps.length} of ${steps.length}`)).toBeInTheDocument();
  expect(next()).toBeDisabled();
  fireEvent.click(screen.getByRole('button', { name: 'Reset visualization' }));
  expect(screen.getByText(`Step 1 of ${steps.length}`)).toBeInTheDocument();
});

it('changes speed from the menu', () => {
  fireEvent.change(screen.getByRole('combobox', { name: 'Playback speed' }), { target: { value: '4' } });
  expect(useVisualizationStore.getState().speed).toBe(4);
});

it('reports a lesson started and finished once, even when replayed', () => {
  expect(track).not.toHaveBeenCalled();
  for (let run = 0; run < 2; run++) {
    for (let i = 1; i < steps.length; i++) fireEvent.click(next());
    fireEvent.click(screen.getByRole('button', { name: 'Reset visualization' }));
  }
  expect(vi.mocked(track).mock.calls).toEqual([
    ['lesson_started', { lesson: 'rsa' }],
    ['lesson_finished', { lesson: 'rsa', steps: steps.length }],
  ]);
});
