import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { ForgeryHunt } from './ForgeryHunt';
import { signMessage, verifySignature } from '@/lib/crypto/signatures';

const reduced = vi.hoisted(() => ({ value: false }));
vi.mock('@/hooks/useReducedMotion', () => ({ useReducedMotion: () => reduced.value }));

const keyPair = { publicKey: { n: 3233, e: 17 }, privateKey: { n: 3233, d: 2753 } };
const message = 'Pay Bob $100';
const signature = signMessage(message, keyPair.privateKey);

const renderHunt = () =>
  render(<ForgeryHunt message={message} signature={signature} publicKey={keyPair.publicKey} />);

describe('ForgeryHunt with reduced motion', () => {
  beforeEach(() => {
    reduced.value = true;
  });

  it('shows the result and counts without streaming', () => {
    renderHunt();
    fireEvent.click(screen.getByRole('button', { name: /start the race/i }));

    expect(screen.getByRole('status')).toHaveTextContent(/forgery found after/i);
    const forged = screen.getByTestId('forged-message').textContent!.replace(/[“”]/g, '');
    expect(forged).not.toBe(message);
    expect(verifySignature(forged, signature, keyPair.publicKey)).toBe(true);
    expect(screen.getByText(/about 1 in 3,233 edits matches/i)).toBeInTheDocument();
    expect(screen.getByTestId('time-estimate')).toHaveTextContent(/tries per second/i);
    expect(screen.getByRole('button', { name: /run again/i })).toBeInTheDocument();
  });

  it('shows both hashes identical', () => {
    renderHunt();
    fireEvent.click(screen.getByRole('button', { name: /start the race/i }));
    const values = screen.getAllByTestId('hash-value').map((el) => el.textContent);
    // target, original, forged
    expect(values).toHaveLength(3);
    expect(new Set(values).size).toBe(1);
  });
});

describe('ForgeryHunt animated race', () => {
  beforeEach(() => {
    reduced.value = false;
    vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame'] });
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('runs, can be stopped, and can run again to a result', () => {
    renderHunt();
    fireEvent.click(screen.getByRole('button', { name: /start the race/i }));
    expect(screen.getByRole('button', { name: /stop/i })).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(50);
    });
    expect(screen.queryByText(/forgery found/i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /stop/i }));
    expect(screen.getByRole('status')).toHaveTextContent(/stopped after/i);
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.getByRole('status')).toHaveTextContent(/stopped after/i);

    fireEvent.click(screen.getByRole('button', { name: /run again/i }));
    act(() => {
      vi.advanceTimersByTime(10_000);
    });
    expect(screen.getByRole('status')).toHaveTextContent(/forgery found after/i);
    expect(screen.getByTestId('forged-message')).toBeInTheDocument();
  });
});
