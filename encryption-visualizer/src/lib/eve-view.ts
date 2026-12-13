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

/** Deterministic byte-looking filler so a hidden item never reveals its real value. */
export function scrambleBytes(seed: string): string {
  let state = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    state = Math.imul(state ^ seed.charCodeAt(i), 16777619) >>> 0;
  }
  const count = Math.min(12, Math.max(4, Math.ceil(seed.length / 2)));
  const bytes: string[] = [];
  for (let i = 0; i < count; i++) {
    state = Math.imul(state ^ (state >>> 15), 2246822519) >>> 0;
    bytes.push((state & 0xff).toString(16).padStart(2, '0'));
  }
  return bytes.join(' ');
}
