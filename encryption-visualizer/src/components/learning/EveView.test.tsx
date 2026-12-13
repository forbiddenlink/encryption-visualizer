import '@/test/disableNativeAnimation';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { useAccessibilityStore } from '@/store/accessibilityStore';
import { LazyMotion, domAnimation } from 'framer-motion';
import { EveView } from './EveView';
import { countReadable, scrambleBytes, type EveItem } from '@/lib/eve-view';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  useAccessibilityStore.setState({ reduceMotion: null });
});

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

  it('shows readable and public values, and a note when you open the row', () => {
    renderView(items);
    expect(screen.getAllByText('example.com').length).toBeGreaterThan(0);
    expect(screen.getByText('23')).toBeInTheDocument();
    expect(screen.queryByText('Agreed in the open.')).not.toBeInTheDocument();
    const row = screen.getByRole('button', { name: /Prime p/ });
    expect(row).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(row);
    expect(row).toHaveAttribute('aria-expanded', 'true');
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

const sendersWire = { sender: 'Your browser', receiver: 'Server' };
const grown: EveItem[] = [...items, { label: 'Cert', value: 'CERT-REAL', visibility: 'hidden', note: 'Encrypted.' }];

describe('EveView wiretap', () => {
  it('labels both ends of the wire and gives the SVG a title and description', () => {
    render(
      <LazyMotion features={domAnimation}>
        <EveView items={items} endpoints={sendersWire} />
      </LazyMotion>,
    );
    expect(screen.getByText('Your browser')).toBeInTheDocument();
    expect(screen.getByText('Server')).toBeInTheDocument();
    const svg = screen.getByRole('img', { name: /Wire from Your browser to Server/ });
    expect(svg.querySelector('title')).not.toBeNull();
    expect(svg.querySelector('desc')).not.toBeNull();
  });

  describe('view toggle', () => {
    it('starts in Eve view and never renders a hidden value there', () => {
      const { container } = renderView(items);
      expect(screen.getByRole('button', { name: "Eve's view" })).toHaveAttribute('aria-pressed', 'true');
      expect(screen.getByRole('button', { name: "Sender's view" })).toHaveAttribute('aria-pressed', 'false');
      expect(container.textContent).not.toContain('SECRET-VALUE-123');
    });

    it("shows the real hidden value in Sender's view and removes it again", () => {
      const { container } = renderView(items);
      fireEvent.click(screen.getByRole('button', { name: "Sender's view" }));
      expect(screen.getByRole('button', { name: "Sender's view" })).toHaveAttribute('aria-pressed', 'true');
      expect(container.textContent).toContain('SECRET-VALUE-123');
      fireEvent.click(screen.getByRole('button', { name: "Eve's view" }));
      expect(container.textContent).not.toContain('SECRET-VALUE-123');
    });

    it('marks public values with their chip in Eve view', () => {
      renderView(items);
      expect(screen.getByText('Public by design')).toBeInTheDocument();
    });
  });

  describe('packets', () => {
    it('sends a packet and announces it when a new item appears', () => {
      const { rerender, container } = renderView(items);
      expect(screen.queryByTestId('eve-packet')).not.toBeInTheDocument();
      rerender(
        <LazyMotion features={domAnimation}>
          <EveView items={grown} />
        </LazyMotion>,
      );
      expect(screen.getByTestId('eve-packet')).toHaveAttribute('data-visibility', 'hidden');
      expect(container.querySelector('.eve-live')).toHaveTextContent('New packet: Cert. Eve only sees ciphertext.');
      expect(container.textContent).not.toContain('CERT-REAL');
    });

    it('skips the travel animation but still announces and updates state under reduced motion', () => {
      useAccessibilityStore.setState({ reduceMotion: true });
      const { rerender, container } = renderView(items);
      rerender(
        <LazyMotion features={domAnimation}>
          <EveView items={grown} />
        </LazyMotion>,
      );
      expect(screen.queryByTestId('eve-packet')).not.toBeInTheDocument();
      expect(container.querySelector('.eve-live')).toHaveTextContent('New packet: Cert.');
      expect(screen.getByRole('status')).toHaveTextContent('Eve can read 2 of 4');
    });
  });

  describe('hidden value churn', () => {
    it('churns through changing hex once, then holds the settled text', () => {
      vi.useFakeTimers();
      renderView(items);
      const row = screen.getByRole('button', { name: /Private key/ });
      const hex = () => row.querySelector('.eve-value span[aria-hidden="true"]')?.textContent ?? '';
      const first = hex();
      expect(first).toMatch(/^([0-9a-f]{2} ?)+$/);
      act(() => void vi.advanceTimersByTime(70));
      expect(hex()).not.toBe(first);
      act(() => void vi.advanceTimersByTime(2000));
      const settled = hex();
      expect(settled).toBe(scrambleBytes('Private key:SECRET-VALUE-123'));
      act(() => void vi.advanceTimersByTime(2000));
      expect(hex()).toBe(settled);
      expect(vi.getTimerCount()).toBe(0);
    });

    it('is settled immediately under reduced motion', () => {
      useAccessibilityStore.setState({ reduceMotion: true });
      renderView(items);
      const row = screen.getByRole('button', { name: /Private key/ });
      expect(row.querySelector('.eve-value span[aria-hidden="true"]')?.textContent).toBe(scrambleBytes('Private key:SECRET-VALUE-123'));
    });
  });

  describe('predict first', () => {
    const start = () => {
      const view = renderView(items);
      fireEvent.click(screen.getByRole('button', { name: 'Predict first' }));
      return view;
    };

    it('hides statuses and values until you reveal', () => {
      const { container } = start();
      expect(screen.getByRole('button', { name: 'Predict first' })).toHaveAttribute('aria-pressed', 'true');
      expect(screen.queryByText('Readable')).not.toBeInTheDocument();
      expect(container.textContent).not.toContain('example.com');
      expect(screen.getByRole('status')).toHaveTextContent('Eve can read ? of 3');
    });

    it('scores your guesses, announces the score and explains the misses', () => {
      const { container } = start();
      // Right: Server name. Wrong: Prime p left unmarked, Private key marked.
      fireEvent.click(screen.getByRole('button', { name: /Server name/ }));
      fireEvent.click(screen.getByRole('button', { name: /Private key/ }));
      expect(screen.getByRole('button', { name: /Server name/ })).toHaveAttribute('aria-pressed', 'true');
      fireEvent.click(screen.getByRole('button', { name: 'Reveal' }));
      expect(container.querySelector('.eve-score')).toHaveTextContent('You got 1 of 3.');
      expect(container.querySelector('.eve-live')).toHaveTextContent('You got 1 of 3.');
      expect(screen.getByText('Agreed in the open.')).toBeInTheDocument();
      expect(screen.getAllByText('Missed')).toHaveLength(2);
      expect(screen.getAllByText('Correct')).toHaveLength(1);
      expect(screen.getByRole('status')).toHaveTextContent('Eve can read 2 of 3');
    });

    it('lets you try again, and leaving predict mode clears it', () => {
      start();
      fireEvent.click(screen.getByRole('button', { name: 'Reveal' }));
      fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
      expect(screen.getByRole('button', { name: 'Reveal' })).toBeInTheDocument();
      fireEvent.click(screen.getByRole('button', { name: 'Predict first' }));
      expect(screen.getByText('Readable')).toBeInTheDocument();
    });

    it('keeps a newly arrived item unrevealed until the next reveal', () => {
      const { rerender } = start();
      fireEvent.click(screen.getByRole('button', { name: 'Reveal' }));
      rerender(
        <LazyMotion features={domAnimation}>
          <EveView items={grown} />
        </LazyMotion>,
      );
      expect(screen.getByRole('button', { name: 'Reveal' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Cert/ })).toHaveAttribute('aria-pressed', 'false');
    });
  });
});
