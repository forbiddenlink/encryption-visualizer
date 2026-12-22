import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import type { WorkQuestion } from '@/lib/types';
import { WorkItOut } from './WorkItOut';

const question: WorkQuestion = {
  prompt: 'p is 3 and q is 11. What is n?',
  label: 'n',
  answer: '33',
  accepts: (typed) => typed.trim() === '33',
  inputMode: 'numeric',
  hints: ['Multiply the primes.', 'Work out 3 × 11.'],
};

function setup() {
  const onSettle = vi.fn();
  render(<MemoryRouter><WorkItOut question={question} settled={false} onSettle={onSettle} /></MemoryRouter>);
  return onSettle;
}
const answerWith = (value: string): void => {
  fireEvent.change(screen.getByLabelText('n'), { target: { value } });
  fireEvent.click(screen.getByRole('button', { name: 'Check' }));
};

describe('WorkItOut', () => {
  it('lets the learner try again after a wrong answer', () => {
    const onSettle = setup();
    answerWith('14');
    expect(screen.getByRole('status')).toHaveTextContent('Not that one');
    expect(onSettle).not.toHaveBeenCalled();
    answerWith('33');
    expect(screen.getByRole('status')).toHaveTextContent('Correct.');
    expect(onSettle).toHaveBeenCalledOnce();
  });

  it('gives one hint at a time, then stops offering them', () => {
    setup();
    fireEvent.click(screen.getByRole('button', { name: 'Hint' }));
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', { name: 'Another hint' }));
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByRole('button', { name: 'Another hint' })).toBeDisabled();
  });

  it('asks for an answer when the box is empty', () => {
    const onSettle = setup();
    fireEvent.click(screen.getByRole('button', { name: 'Check' }));
    expect(screen.getByRole('status')).toHaveTextContent('Type an answer first.');
    expect(onSettle).not.toHaveBeenCalled();
  });

  it('shows the answer on request', () => {
    const onSettle = setup();
    fireEvent.click(screen.getByRole('button', { name: 'Show answer' }));
    expect(screen.getByRole('status')).toHaveTextContent('The answer is 33.');
    expect(onSettle).toHaveBeenCalledOnce();
  });
});
