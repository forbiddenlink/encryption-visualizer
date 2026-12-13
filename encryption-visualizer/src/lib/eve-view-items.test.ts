import { describe, expect, it } from 'vitest';
import { simulateTLSHandshake } from '@/lib/crypto/tls';
import { generateDHKeyExchangeWithSteps } from '@/lib/crypto/diffie-hellman';
import { encryptCBCWithSteps, encryptECBWithSteps, encryptGCMWithSteps } from '@/lib/crypto/block-modes';
import { countReadable } from '@/lib/eve-view';
import { blockModeEveItems, dhEveItems, tlsEveItems } from './eve-view-items';

const vis = (items: { label: string; visibility: string }[], label: string) => items.find((i) => i.label === label)?.visibility;

describe('tlsEveItems', () => {
  const { steps } = simulateTLSHandshake();

  it('shows only plaintext handshake data at ClientHello', () => {
    const items = tlsEveItems(steps, 0);
    expect(items.map((i) => i.label)).toEqual(['Server name (SNI)', 'Cipher suites and version', 'Key shares', 'Traffic metadata']);
    expect(countReadable(items)).toBe(4);
    expect(vis(items, 'Key shares')).toBe('public-by-design');
  });

  it('hides keys and the certificate once they exist, and keeps SNI and metadata readable', () => {
    const items = tlsEveItems(steps, steps.findIndex((s) => s.type === 'certificate'));
    expect(vis(items, 'Shared secret and traffic keys')).toBe('hidden');
    expect(vis(items, 'Server certificate')).toBe('hidden');
    expect(vis(items, 'Server name (SNI)')).toBe('readable');
    expect(vis(items, 'Traffic metadata')).toBe('readable');
  });

  it('hides application data at the last step while 4 items stay visible', () => {
    const items = tlsEveItems(steps, steps.length - 1);
    expect(vis(items, 'Application data')).toBe('hidden');
    expect(countReadable(items)).toBe(4);
    expect(items).toHaveLength(8);
  });

  it('clamps a bad cursor and returns nothing for no steps', () => {
    expect(tlsEveItems(steps, 999)).toHaveLength(8);
    expect(tlsEveItems(steps, -3)).toHaveLength(4);
    expect(tlsEveItems([], 0)).toEqual([]);
  });
});

describe('dhEveItems', () => {
  const { steps } = generateDHKeyExchangeWithSteps('small');

  it('lists p and g as public from the first step', () => {
    const items = dhEveItems(steps, 0);
    expect(items.map((i) => [i.label, i.visibility])).toEqual([
      ['Prime p', 'public-by-design'],
      ['Generator g', 'public-by-design'],
    ]);
  });

  it('keeps private values and the shared secret hidden and A and B public at the end', () => {
    const items = dhEveItems(steps, steps.length - 1);
    expect(vis(items, "Alice's private a")).toBe('hidden');
    expect(vis(items, "Bob's private b")).toBe('hidden');
    expect(vis(items, 'Shared secret s')).toBe('hidden');
    expect(vis(items, "Alice's public A")).toBe('public-by-design');
    expect(vis(items, "Bob's public B")).toBe('public-by-design');
    expect(countReadable(items)).toBe(4);
    expect(items).toHaveLength(7);
  });
});

describe('blockModeEveItems', () => {
  const repeating = 'A'.repeat(48);

  it('leaks repeated blocks under ECB', () => {
    const steps = encryptECBWithSteps(repeating, 'mysecretkey12345');
    const items = blockModeEveItems(steps, steps.length - 1);
    const repeats = items.find((i) => i.label === 'Repeated blocks');
    expect(repeats?.visibility).toBe('readable');
    expect(repeats?.value).toBe('Blocks 1, 2, 3 are identical');
    expect(vis(items, 'Plaintext')).toBe('hidden');
    expect(vis(items, 'Key')).toBe('hidden');
  });

  it('stays readable under ECB even when this message has no repeats', () => {
    const steps = encryptECBWithSteps('Hello World! This is a test message for block cipher modes.', 'mysecretkey12345');
    const repeats = blockModeEveItems(steps, steps.length - 1).find((i) => i.label === 'Repeated blocks');
    expect(repeats?.visibility).toBe('readable');
    expect(repeats?.value).toBe('No repeats in this message');
  });

  it.each([
    ['cbc', encryptCBCWithSteps],
    ['gcm', encryptGCMWithSteps],
  ] as const)('does not claim a pattern leak under %s unless the toy output shows one', (_mode, encrypt) => {
    const steps = encrypt('Hello World! This is a test message for block cipher modes.', 'mysecretkey12345');
    const items = blockModeEveItems(steps, steps.length - 1);
    expect(vis(items, 'Repeated blocks')).toBe('hidden');
  });

  it('reports the toy cipher honestly when CBC or GCM output actually repeats', () => {
    const steps = encryptGCMWithSteps(repeating, 'mysecretkey12345');
    const outputBlocks = steps[steps.length - 1].blocks ?? [];
    const repeated = new Set(outputBlocks).size < outputBlocks.length;
    const item = blockModeEveItems(steps, steps.length - 1).find((i) => i.label === 'Repeated blocks');
    expect(item?.visibility).toBe(repeated ? 'readable' : 'hidden');
  });

  it('lists IV and tag as public by design, and nothing is sent before the output step', () => {
    const cbc = encryptCBCWithSteps('Hello World! 1234567', 'k');
    expect(vis(blockModeEveItems(cbc, cbc.length - 1), 'IV')).toBe('public-by-design');
    const gcm = encryptGCMWithSteps('Hello World! 1234567', 'k');
    const gcmItems = blockModeEveItems(gcm, gcm.length - 1);
    expect(vis(gcmItems, 'Nonce')).toBe('public-by-design');
    expect(vis(gcmItems, 'Authentication tag')).toBe('public-by-design');
    expect(blockModeEveItems(gcm, 0).map((i) => i.label)).toEqual(['Plaintext', 'Key']);
  });
});
