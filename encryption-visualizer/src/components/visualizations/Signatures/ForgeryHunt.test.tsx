import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ForgeryHunt } from './ForgeryHunt';
import { signMessage, verifySignature } from '@/lib/crypto/signatures';

const keyPair = { publicKey: { n: 3233, e: 17 }, privateKey: { n: 3233, d: 2753 } };

describe('ForgeryHunt', () => {
  it('finds a forged message the original signature still verifies', () => {
    const message = 'Pay Bob $100';
    const signature = signMessage(message, keyPair.privateKey);
    render(<ForgeryHunt message={message} signature={signature} publicKey={keyPair.publicKey} />);

    fireEvent.click(screen.getByRole('button', { name: /hunt for a forgery/i }));

    expect(screen.getByText(/forgery found after/i)).toBeInTheDocument();
    const forged = screen.getByText(/^“Pay Bob \$\d+”$/).textContent!.slice(1, -1);
    expect(forged).not.toBe(message);
    expect(verifySignature(forged, signature, keyPair.publicKey)).toBe(true);
    expect(screen.getByText(/about 1 in 3,233 edited messages passes/i)).toBeInTheDocument();
  });
});
