import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const posthog = vi.hoisted(() => ({ init: vi.fn(), register: vi.fn(), capture: vi.fn() }));
vi.mock('posthog-js', () => ({ default: posthog }));

describe('analytics', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
    vi.stubEnv('VITE_POSTHOG_KEY', 'test-key');
    vi.stubGlobal('location', { ...window.location, hostname: 'example.test' });
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('sends events raised before PostHog finished loading', async () => {
    const { track, initAnalytics } = await import('./analytics');
    track('lesson_started', { lesson: 'aes' });
    expect(posthog.capture).not.toHaveBeenCalled();
    await initAnalytics();
    expect(posthog.capture).toHaveBeenCalledExactlyOnceWith('lesson_started', { lesson: 'aes' });
  });

  it('names the app before sending any event', async () => {
    const { track, initAnalytics } = await import('./analytics');
    track('lesson_started', { lesson: 'aes' });
    await initAnalytics();
    expect(posthog.register).toHaveBeenCalledExactlyOnceWith({ app: 'encryption-visualizer' });
    expect(posthog.register.mock.invocationCallOrder[0]).toBeLessThan(posthog.capture.mock.invocationCallOrder[0]);
  });

  it('never records the screen or captures clicked text', async () => {
    const { initAnalytics } = await import('./analytics');
    await initAnalytics();
    expect(posthog.init).toHaveBeenCalledWith('test-key', expect.objectContaining({ autocapture: false, disable_session_recording: true }));
  });

  it('stays silent on localhost', async () => {
    vi.stubGlobal('location', { ...window.location, hostname: 'localhost' });
    const { track, initAnalytics } = await import('./analytics');
    track('lesson_started', { lesson: 'aes' });
    await initAnalytics();
    expect(posthog.init).not.toHaveBeenCalled();
    expect(posthog.capture).not.toHaveBeenCalled();
  });
});
