import { describe, expect, it } from 'vitest';
import {
  describeNewPackets,
  eveDisplayValue,
  formatScore,
  newItems,
  scorePrediction,
  scrambleBytes,
  type EveItem,
} from './eve-view';

const items: EveItem[] = [
  { label: 'Name', value: 'example.com', visibility: 'readable' },
  { label: 'Prime p', value: '23', visibility: 'public-by-design' },
  { label: 'Secret', value: 'TOP-SECRET', visibility: 'hidden' },
  { label: 'Key', value: 'KEY-1', visibility: 'hidden' },
];

describe('scorePrediction', () => {
  it('scores a perfect guess', () => {
    const score = scorePrediction(items, new Set(['Name', 'Prime p']));
    expect(score).toEqual({ correct: 4, total: 4, missed: [] });
  });

  it('counts wrong guesses in both directions as misses', () => {
    const score = scorePrediction(items, new Set(['Name', 'Secret']));
    expect(score.correct).toBe(2);
    expect(score.total).toBe(4);
    expect(score.missed).toEqual(['Prime p', 'Secret']);
  });

  it('ignores guesses for labels that are not in the list and handles empty', () => {
    expect(scorePrediction(items, new Set(['Ghost'])).correct).toBe(2);
    expect(scorePrediction([], new Set())).toEqual({ correct: 0, total: 0, missed: [] });
  });
});

describe('formatScore', () => {
  it('uses plain second person wording', () => {
    expect(formatScore({ correct: 5, total: 6, missed: ['x'] })).toBe('You got 5 of 6.');
    expect(formatScore({ correct: 6, total: 6, missed: [] })).toBe('You got 6 of 6. Nothing got past you.');
  });
});

describe('newItems', () => {
  it('returns only items whose label was not seen before', () => {
    expect(newItems(['Name'], items).map((item) => item.label)).toEqual(['Prime p', 'Secret', 'Key']);
    expect(newItems(items.map((item) => item.label), items)).toEqual([]);
  });
});

describe('eveDisplayValue', () => {
  it('shows real values in the sender view', () => {
    expect(eveDisplayValue(items[2], 'sender')).toBe('TOP-SECRET');
  });
  it('shows readable and public values plainly in the Eve view', () => {
    expect(eveDisplayValue(items[0], 'eve')).toBe('example.com');
    expect(eveDisplayValue(items[1], 'eve')).toBe('23');
  });
  it('never returns the real hidden value in the Eve view', () => {
    const shown = eveDisplayValue(items[2], 'eve');
    expect(shown).not.toContain('TOP-SECRET');
    expect(shown).toMatch(/^([0-9a-f]{2} ?)+$/);
  });
  it('can show an animation frame that differs from the settled text', () => {
    expect(eveDisplayValue(items[2], 'eve', 3)).not.toBe(eveDisplayValue(items[2], 'eve'));
  });
});

describe('scrambleBytes frames', () => {
  it('keeps the same length for every frame and frame 0 is the settled text', () => {
    const settled = scrambleBytes('seed value');
    expect(scrambleBytes('seed value', 0)).toBe(settled);
    expect(scrambleBytes('seed value', 2)).not.toBe(settled);
    expect(scrambleBytes('seed value', 2).length).toBe(settled.length);
  });
});

describe('describeNewPackets', () => {
  it('says nothing for no packets', () => {
    expect(describeNewPackets([], true)).toBe('');
  });
  it('tells what Eve gets when the answer may be shown', () => {
    expect(describeNewPackets([items[0]], true)).toBe('New packet: Name. Eve can read it.');
    expect(describeNewPackets([items[2]], true)).toBe('New packet: Secret. Eve only sees ciphertext.');
  });
  it('does not give the answer away while you are predicting', () => {
    expect(describeNewPackets([items[0]], false)).toBe('New packet: Name.');
  });
  it('summarises several packets', () => {
    expect(describeNewPackets([items[0], items[2]], true)).toBe('2 new packets: Name, Secret. Eve can read 1 of them.');
    expect(describeNewPackets([items[0], items[2]], false)).toBe('2 new packets: Name, Secret.');
  });
});
