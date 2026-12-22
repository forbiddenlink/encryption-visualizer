import { useRef, type CSSProperties, type KeyboardEvent } from 'react';
import { toHex } from '@/lib/crypto/aes-trace';

export interface Cell {
  row: number;
  col: number;
}

interface AESStateMatrixProps {
  state: number[][];
  title: string;
  /** Cells that feed the traced byte. */
  sources?: Cell[];
  /** When given, cells become buttons and this one is the traced byte. */
  selected?: Cell;
  onSelect?: (cell: Cell) => void;
  /** Hide the selected byte until the learner has worked it out. */
  hideSelected?: boolean;
  /** How the bytes arrive, so the motion shows the operation. */
  entrance?: 'shift' | 'columns' | 'bytes';
  className?: string;
}

const MOVES: Record<string, [number, number]> = {
  ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1],
};

export function AESStateMatrix({ state, title, sources = [], selected, onSelect, hideSelected = false, entrance, className = '' }: AESStateMatrixProps) {
  const grid = useRef<HTMLDivElement>(null);

  const move = (event: KeyboardEvent, { row, col }: Cell) => {
    const step = MOVES[event.key];
    if (!step || !onSelect) return;
    event.preventDefault();
    const next = { row: (row + step[0] + 4) % 4, col: (col + step[1] + 4) % 4 };
    onSelect(next);
    grid.current?.querySelector<HTMLElement>(`[data-cell="${next.row}-${next.col}"]`)?.focus();
  };

  return (
    <div className={`aes-matrix ${className}`}>
      <h4>{title}</h4>
      <div ref={grid} role="group" aria-label={title} className="aes-grid" data-entrance={entrance}>
        {state.flatMap((line, row) => line.map((byte, col) => {
          const cell = { row, col };
          const isSelected = selected?.row === row && selected.col === col;
          const isSource = sources.some((source) => source.row === row && source.col === col);
          const hidden = isSelected && hideSelected;
          const shared = {
            'data-cell': `${row}-${col}`,
            'data-source': isSource || undefined,
            'data-hidden': hidden || undefined,
            className: 'aes-cell',
            style: { '--row': row, '--col': col, '--from': (col + row) % 4 - col } as CSSProperties,
          };
          const label = `Row ${row}, column ${col}: ${hidden ? 'not worked out yet' : toHex(byte)}`;
          return onSelect ? (
            <button
              key={`${row}-${col}`}
              type="button"
              {...shared}
              aria-label={label}
              aria-pressed={isSelected}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => onSelect(cell)}
              onKeyDown={(event) => move(event, cell)}
            >
              {hidden ? '?' : toHex(byte)}
            </button>
          ) : (
            <span key={`${row}-${col}`} {...shared}>{toHex(byte)}</span>
          );
        }))}
      </div>
    </div>
  );
}
