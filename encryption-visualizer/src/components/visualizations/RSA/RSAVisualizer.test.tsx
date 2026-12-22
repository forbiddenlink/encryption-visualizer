import { expect, it } from 'vitest';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { generateRSAKeyPairWithSteps } from '@/lib/crypto/rsa';
import { useVisualizationStore } from '@/store/visualizationStore';
import { RSAVisualizer } from './RSAVisualizer';

it('hides n in practice mode until the learner works it out', () => {
  const { steps } = generateRSAKeyPairWithSteps('small');
  const index = steps.findIndex((step) => step.type === 'modulus-calculation');
  const n = String(steps[index].values?.n);
  render(<MemoryRouter><RSAVisualizer steps={steps} currentStep={index} /></MemoryRouter>);
  const card = within(screen.getByRole('region', { name: 'RSA step' }));
  expect(card.getByText(n)).toBeInTheDocument();

  fireEvent.click(card.getByRole('button', { name: 'Work it out' }));
  expect(card.queryByText(n)).not.toBeInTheDocument();

  fireEvent.change(card.getByRole('textbox', { name: 'n' }), { target: { value: n } });
  fireEvent.click(card.getByRole('button', { name: 'Check' }));
  expect(card.getByText(n)).toBeInTheDocument();
});

it('returns to Watch when playback starts', () => {
  const { steps } = generateRSAKeyPairWithSteps('small');
  useVisualizationStore.getState().setSteps(steps);
  render(<MemoryRouter><RSAVisualizer steps={steps} currentStep={2} /></MemoryRouter>);
  fireEvent.click(screen.getByRole('button', { name: 'Work it out' }));
  act(() => useVisualizationStore.getState().play());
  expect(screen.getByRole('button', { name: 'Work it out' })).toHaveAttribute('aria-pressed', 'false');
  expect(screen.queryByRole('button', { name: 'Check' })).not.toBeInTheDocument();
  act(() => useVisualizationStore.getState().pause());
});
