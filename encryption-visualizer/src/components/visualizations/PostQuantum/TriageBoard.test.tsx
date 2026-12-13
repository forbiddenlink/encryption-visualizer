import { beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { TriageBoard } from './TriageBoard';
import { HarvestTimeline } from './HarvestTimeline';
import { useAccessibilityStore } from '@/store/accessibilityStore';

const renderBoard = (step = 0) =>
  render(
    <MemoryRouter>
      <TriageBoard currentStep={step} />
    </MemoryRouter>,
  );

const card = (id: string) => screen.getByTestId(`pq-card-${id}`);

beforeEach(() => {
  // Reduced motion makes state changes land immediately, so assertions need no timers.
  useAccessibilityStore.setState({ reduceMotion: true });
});

describe('TriageBoard guided mode', () => {
  it('follows the stepper', () => {
    const { rerender } = renderBoard(0);
    expect(card('rsa')).toHaveAttribute('data-verdict', 'untested');
    rerender(
      <MemoryRouter>
        <TriageBoard currentStep={1} />
      </MemoryRouter>,
    );
    expect(card('rsa')).toHaveAttribute('data-verdict', 'broken');
    expect(card('aes128')).toHaveAttribute('data-verdict', 'untested');
  });

  it('slides replacements onto broken cards on the last step', () => {
    renderBoard(3);
    expect(screen.getByTestId('pq-replacement-rsa')).toHaveTextContent('ML-KEM');
    expect(screen.getByTestId('pq-replacement-signatures')).toHaveTextContent('ML-DSA or SLH-DSA');
    expect(screen.queryByTestId('pq-replacement-aes128')).toBeNull();
  });
});

describe('TriageBoard pick an attack', () => {
  const handsOn = () => {
    renderBoard(0);
    fireEvent.click(screen.getByRole('button', { name: 'Pick an attack' }));
  };

  it('marks the active mode with aria-pressed', () => {
    handsOn();
    expect(screen.getByRole('button', { name: 'Pick an attack' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Follow the steps' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('applies Shor and Grover independently', () => {
    handsOn();
    fireEvent.click(screen.getByRole('button', { name: /^Apply Grover/ }));
    expect(card('aes128')).toHaveAttribute('data-verdict', 'weakened');
    expect(card('aes256')).toHaveAttribute('data-verdict', 'holds');
    expect(card('rsa')).toHaveAttribute('data-verdict', 'untested');
    fireEvent.click(screen.getByRole('button', { name: /^Apply Shor/ }));
    expect(card('rsa')).toHaveAttribute('data-verdict', 'broken');
    expect(within(card('aes128')).getByRole('img', { name: '64 bits of security' })).toBeInTheDocument();
  });

  it('keeps replacements locked until Shor is applied, then reveals them', () => {
    handsOn();
    const bring = screen.getByRole('button', { name: /Bring in replacements/ });
    expect(bring).toHaveAttribute('aria-disabled', 'true');
    fireEvent.click(bring);
    expect(screen.queryByTestId('pq-replacement-rsa')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /^Apply Shor/ }));
    fireEvent.click(screen.getByRole('button', { name: /Bring in replacements/ }));
    expect(screen.getByTestId('pq-replacement-dh')).toBeInTheDocument();
  });

  it('resets the board', () => {
    handsOn();
    fireEvent.click(screen.getByRole('button', { name: /^Apply Shor/ }));
    fireEvent.click(screen.getByRole('button', { name: /Reset board/ }));
    expect(card('rsa')).toHaveAttribute('data-verdict', 'untested');
  });

  it('scores predictions once the attack lands', () => {
    handsOn();
    fireEvent.click(screen.getByRole('button', { name: 'Predict first' }));
    const guess = (algorithm: string, label: string) =>
      fireEvent.click(
        within(screen.getByRole('group', { name: `Predict the outcome for ${algorithm}` })).getByRole('button', { name: label }),
      );
    guess('RSA', 'Broken');
    guess('Elliptic curves', 'Holds');
    guess('AES-128', 'Weakened');
    expect(screen.queryByTestId('pq-score')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /^Apply Shor/ }));
    expect(screen.getByTestId('pq-score')).toHaveTextContent('Score: 1 of 2 correct');
    // A locked guess cannot be changed after the attack.
    guess('RSA', 'Holds');
    expect(screen.getByTestId('pq-score')).toHaveTextContent('1 of 2');
    fireEvent.click(screen.getByRole('button', { name: /^Apply Grover/ }));
    expect(screen.getByTestId('pq-score')).toHaveTextContent('Score: 2 of 3 correct');
  });
});

describe('HarvestTimeline', () => {
  const next = () => fireEvent.click(screen.getByRole('button', { name: /^Next:/ }));

  it('leaves a classical key exchange readable at the end', () => {
    render(<HarvestTimeline />);
    next();
    next();
    next();
    expect(screen.getByTestId('pq-harvest-outcome')).toHaveTextContent('Readable by the attacker');
  });

  it('keeps an ML-KEM recording unreadable', () => {
    render(<HarvestTimeline />);
    fireEvent.click(screen.getByRole('button', { name: /^ML-KEM key exchange/ }));
    expect(screen.getByRole('button', { name: /^ML-KEM key exchange/ })).toHaveAttribute('aria-pressed', 'true');
    next();
    next();
    next();
    expect(screen.getByTestId('pq-harvest-outcome')).toHaveTextContent('Still unreadable');
    fireEvent.click(screen.getByRole('button', { name: 'Replay' }));
    expect(screen.queryByTestId('pq-harvest-outcome')).toBeNull();
  });

  it('states the NIST dates as policy and never predicts a quantum computer', () => {
    render(<HarvestTimeline />);
    expect(screen.getByText(/after 2030/)).toBeInTheDocument();
    expect(screen.getByText(/not a forecast/)).toBeInTheDocument();
    expect(screen.getByTestId('pq-harvest-text').textContent).not.toMatch(/\u2014/);
  });
});
