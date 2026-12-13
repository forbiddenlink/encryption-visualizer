// Types and pure helpers for the Eve view panel (components/learning/EveView.tsx).

export type EveVisibility = 'readable' | 'hidden' | 'public-by-design';

export interface EveItem {
  /** Unique within one list; used as the React key. */
  label: string;
  /** Shown for readable and public-by-design items. Never rendered for hidden items. */
  value?: string;
  visibility: EveVisibility;
  note?: string;
}

/** Eve reads an item when it is visible on the wire, whether or not exposing it is safe. */
export function countReadable(items: EveItem[]): number {
  return items.filter((item) => item.visibility !== 'hidden').length;
}

/**
 * Deterministic byte-looking filler so a hidden item never reveals its real value.
 * `frame` 0 is the settled text. Other frames give different bytes of the same length,
 * used for a short churn when an item first appears.
 */
export function scrambleBytes(seed: string, frame = 0): string {
  const count = Math.min(12, Math.max(4, Math.ceil(seed.length / 2)));
  const text = frame === 0 ? seed : `${seed}#${frame}`;
  let state = 2166136261;
  for (let i = 0; i < text.length; i++) {
    state = Math.imul(state ^ text.charCodeAt(i), 16777619) >>> 0;
  }
  const bytes: string[] = [];
  for (let i = 0; i < count; i++) {
    state = Math.imul(state ^ (state >>> 15), 2246822519) >>> 0;
    bytes.push((state & 0xff).toString(16).padStart(2, '0'));
  }
  return bytes.join(' ');
}

export type EveViewMode = 'eve' | 'sender';

/**
 * What to print for an item's value. In the Eve view a hidden item only ever yields
 * scrambled hex, so the real value cannot reach the DOM through this function.
 */
export function eveDisplayValue(item: EveItem, mode: EveViewMode, frame = 0): string {
  if (item.visibility === 'hidden' && mode === 'eve') {
    return scrambleBytes(`${item.label}:${item.value ?? ''}`, frame);
  }
  return item.value ?? '';
}

export interface PredictionScore {
  correct: number;
  total: number;
  /** Labels you guessed wrong, in list order. */
  missed: string[];
}

/** `guessed` holds the labels you think Eve can read. Everything else counts as "hidden". */
export function scorePrediction(items: EveItem[], guessed: ReadonlySet<string>): PredictionScore {
  const missed = items
    .filter((item) => guessed.has(item.label) !== (item.visibility !== 'hidden'))
    .map((item) => item.label);
  return { correct: items.length - missed.length, total: items.length, missed };
}

export function formatScore(score: PredictionScore): string {
  const base = `You got ${score.correct} of ${score.total}.`;
  return score.total > 0 && score.missed.length === 0 ? `${base} Nothing got past you.` : base;
}

/** Items whose label was not in the previous list. */
export function newItems(previousLabels: readonly string[], items: EveItem[]): EveItem[] {
  const seen = new Set(previousLabels);
  return items.filter((item) => !seen.has(item.label));
}

/** Screen reader text for packets that just entered the wire. `reveal` false hides what Eve can read. */
export function describeNewPackets(added: EveItem[], reveal: boolean): string {
  if (added.length === 0) return '';
  if (added.length === 1) {
    const [item] = added;
    const base = `New packet: ${item.label}.`;
    if (!reveal) return base;
    return item.visibility === 'hidden' ? `${base} Eve only sees ciphertext.` : `${base} Eve can read it.`;
  }
  const base = `${added.length} new packets: ${added.map((item) => item.label).join(', ')}.`;
  return reveal ? `${base} Eve can read ${countReadable(added)} of them.` : base;
}
