import type { PostHog } from 'posthog-js';

/** Everything this app reports. Nothing here may carry text a learner typed. */
interface AnalyticsEvents {
  lesson_started: { lesson: string };
  lesson_finished: { lesson: string; steps: number };
  practice_answered: { lesson: string; outcome: 'right' | 'wrong' | 'shown'; hints: number };
  quiz_started: { lesson: string; review: boolean };
  quiz_finished: { lesson: string; review: boolean; score: number; questions: number };
}

let client: PostHog | null = null;
let waiting: ((posthog: PostHog) => void)[] = [];

const enabled = (): boolean =>
  Boolean(import.meta.env.VITE_POSTHOG_KEY) && !['localhost', '127.0.0.1'].includes(window.location.hostname);

export function track<Name extends keyof AnalyticsEvents>(name: Name, properties: AnalyticsEvents[Name]): void {
  if (!enabled()) return;
  if (client) client.capture(name, properties);
  else waiting.push((posthog) => posthog.capture(name, properties));
}

/** Loads PostHog. Local previews and builds without a key stay silent. */
export async function initAnalytics(): Promise<void> {
  if (!enabled() || client) return;
  const { default: posthog } = await import('posthog-js');
  posthog.init(import.meta.env.VITE_POSTHOG_KEY, {
    api_host: import.meta.env.VITE_POSTHOG_HOST || 'https://us.posthog.com',
    capture_pageview: true,
    capture_pageleave: true,
    // Click capture and recordings would pick up messages and keys shown on the page.
    autocapture: false,
    capture_dead_clicks: false,
    capture_heatmaps: false,
    disable_session_recording: true,
    disable_surveys: true,
  });
  // Every app shares one PostHog project, so each event names its app.
  posthog.register({ app: 'encryption-visualizer' });
  client = posthog;
  waiting.forEach((send) => send(posthog));
  waiting = [];
}
