import '@/test/disableNativeAnimation';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import { LazyMotion, domAnimation } from 'framer-motion';
import { EveView } from './EveView';
import { countReadable, scrambleBytes, type EveItem } from '@/lib/eve-view';

afterEach(cleanup);

const items: EveItem[] = [
  { label: 'Server name', value: 'example.com', visibility: 'readable', note: 'Sent before any key exists.' },
  { label: 'Prime p', value: '23', visibility: 'public-by-design', note: 'Agreed in the open.' },
  { label: 'Private key', value: 'SECRET-VALUE-123', visibility: 'hidden' },
];

const renderView = (list: EveItem[]) =>
  render(
    <LazyMotion features={domAnimation}>
      <EveView items={list} footnote="Eve only listens." />
    </LazyMotion>,
  );

describe('countReadable', () => {
  it('counts readable and public-by-design items, not hidden ones', () => {
    expect(countReadable(items)).toBe(2);
    expect(countReadable([])).toBe(0);
    expect(countReadable([{ label: 'a', visibility: 'hidden' }])).toBe(0);
  });
});

describe('scrambleBytes', () => {
  it('is deterministic, byte-shaped, and differs by seed', () => {
    expect(scrambleBytes('a')).toBe(scrambleBytes('a'));
    expect(scrambleBytes('a')).not.toBe(scrambleBytes('b'));
    expect(scrambleBytes('x'.repeat(40))).toMatch(/^([0-9a-f]{2} ){11}[0-9a-f]{2}$/);
  });
});

describe('EveView', () => {
  it('announces the live count in a polite status region', () => {
    renderView(items);
    const status = screen.getByRole('status');
    expect(status).toHaveAttribute('aria-live', 'polite');
    expect(status).toHaveTextContent('Eve can read 2 of 3');
  });

  it('updates the count when items change', () => {
    const { rerender } = renderView(items);
    rerender(
      <LazyMotion features={domAnimation}>
        <EveView items={items.map((item) => ({ ...item, visibility: 'hidden' as const }))} />
      </LazyMotion>,
    );
    expect(screen.getByRole('status')).toHaveTextContent('Eve can read 0 of 3');
  });

  it('renders a semantic list with one entry per item and a text badge for each state', () => {
    renderView(items);
    const rows = within(screen.getByRole('list')).getAllByRole('listitem');
    expect(rows).toHaveLength(3);
    expect(within(rows[0]).getByText('Readable')).toBeInTheDocument();
    expect(within(rows[1]).getByText('Public by design')).toBeInTheDocument();
    expect(within(rows[2]).getByText('Hidden')).toBeInTheDocument();
  });

  it('shows readable and public values with their notes', () => {
    renderView(items);
    expect(screen.getByText('example.com')).toBeInTheDocument();
    expect(screen.getByText('23')).toBeInTheDocument();
    expect(screen.getByText('Agreed in the open.')).toBeInTheDocument();
  });

  it('never puts a hidden value in the DOM and says it is redacted', () => {
    const { container } = renderView(items);
    expect(container.textContent).not.toContain('SECRET-VALUE-123');
    expect(screen.getByText('Redacted. Eve cannot read this.')).toBeInTheDocument();
  });

  it('renders nothing for an empty list', () => {
    const { container } = renderView([]);
    expect(container).toBeEmptyDOMElement();
  });

  it('names the region by its heading', () => {
    renderView(items);
    expect(screen.getByRole('region', { name: 'What Eve can see' })).toBeInTheDocument();
  });
});
