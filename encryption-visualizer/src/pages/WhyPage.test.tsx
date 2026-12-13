import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { WhyPage } from './WhyPage';
import { useVisualizationStore } from '@/store/visualizationStore';
import { useAccessibilityStore } from '@/store/accessibilityStore';
import { LOCK_FAILURES, SCENE_STEPS } from '@/data/whyScene';

beforeAll(() => {
  if (!window.matchMedia) {
    window.matchMedia = ((query: string) => ({
      matches: false, media: query, onchange: null,
      addEventListener: vi.fn(), removeEventListener: vi.fn(), addListener: vi.fn(), removeListener: vi.fn(), dispatchEvent: vi.fn(),
    })) as unknown as typeof window.matchMedia;
  }
});

afterEach(() => {
  cleanup();
  useAccessibilityStore.setState({ reduceMotion: null });
});

const renderPage = () => render(<MemoryRouter><WhyPage /></MemoryRouter>);
const goTo = (index: number) => act(() => { useVisualizationStore.getState().goToStep(index); });
const counter = () => screen.getByText(/Locks in this scene/).closest('p')!;

describe('WhyPage toggle phase', () => {
  it('keeps the lock chips switched off until the story ends', () => {
    renderPage();
    const chip = screen.getByRole('button', { name: 'Remove certificate check' });
    expect(chip).toBeDisabled();
    goTo(SCENE_STEPS.length - 1);
    expect(screen.getByRole('button', { name: 'Remove certificate check' })).toBeEnabled();
    expect(screen.getByText('Now break it')).toBeTruthy();
  });

  it('announces the consequence and updates the counter when a lock is removed', () => {
    renderPage();
    goTo(SCENE_STEPS.length - 1);
    expect(counter().textContent).toContain('5 of 5');
    fireEvent.click(screen.getByRole('button', { name: 'Remove certificate check' }));
    const live = screen.getByRole('status');
    expect(live.textContent).toContain(LOCK_FAILURES.certificate.text);
    expect(counter().textContent).toContain('4 of 5');
    expect(screen.getByRole('button', { name: 'Remove certificate check' }).getAttribute('aria-pressed')).toBe('true');
    const fix = screen.getAllByRole('link', { name: /TLS/ }).find((a) => a.getAttribute('href') === LOCK_FAILURES.certificate.fix.to);
    expect(fix).toBeTruthy();
  });

  it('allows several locks off at once and Restore all resets them', () => {
    renderPage();
    goTo(SCENE_STEPS.length - 1);
    fireEvent.click(screen.getByRole('button', { name: 'Remove encrypted data' }));
    fireEvent.click(screen.getByRole('button', { name: 'Remove signed update' }));
    expect(counter().textContent).toContain('3 of 5');
    fireEvent.click(screen.getByRole('button', { name: 'Restore all' }));
    expect(counter().textContent).toContain('5 of 5');
    expect(within(screen.getByRole('status')).queryByText(/Everything is back/)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Remove encrypted data' }).getAttribute('aria-pressed')).toBe('false');
  });

  it('puts a lock back when its chip is pressed again', () => {
    renderPage();
    goTo(SCENE_STEPS.length - 1);
    const chip = () => screen.getByRole('button', { name: 'Remove key exchange' });
    fireEvent.click(chip());
    fireEvent.click(chip());
    expect(counter().textContent).toContain('5 of 5');
  });

  it('renders the still scene under reduced motion', () => {
    useAccessibilityStore.setState({ reduceMotion: true });
    const { container } = renderPage();
    goTo(SCENE_STEPS.length - 1);
    expect(container.querySelector('figure')?.getAttribute('data-reduced-motion')).toBe('true');
    expect(screen.getByRole('img').textContent).toContain('Step 7 of 7');
  });
});
