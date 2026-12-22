import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROUTES } from './routes';

// vercel.json rewrites are an allow-list of the real routes. Unknown paths
// then fall through to Vercel's 404 instead of serving the app shell with
// HTTP 200 (a soft 404 that search engines can index).
const config = JSON.parse(readFileSync(resolve(__dirname, '../../../vercel.json'), 'utf8')) as {
  rewrites: { source: string; destination: string }[];
  headers: { headers: { key: string; value: string }[] }[];
};

// Each real route is rewritten to its own prerendered file (dist/<route>/index.html).
// "/" is served by dist/index.html directly, so it needs no rewrite.
function rewriteTarget(url: string): string | null {
  for (const r of config.rewrites) {
    const m = new RegExp(`^${r.source.replace(/:route/, '')}/?$`).exec(url);
    if (m) return r.destination.replace(':route', m[1]);
  }
  return null;
}

function isRewritten(url: string): boolean {
  return url === '/' || rewriteTarget(url) !== null;
}

describe('vercel.json SPA rewrites', () => {
  it.each(Object.values(ROUTES))('serves the app shell for %s', (route) => {
    expect(isRewritten(route)).toBe(true);
  });

  it.each(Object.values(ROUTES).filter((r) => r !== '/'))('serves the prerendered file for %s', (route) => {
    expect(rewriteTarget(route)).toBe(`${route}/index.html`);
  });

  it.each(['/zzz', '/zzz-nope', '/aes/extra', '/Aes'])('does not rewrite %s (real 404)', (url) => {
    expect(isRewritten(url)).toBe(false);
  });
});

describe('vercel.json security policy', () => {
  it('is enforced and lets PostHog and Sentry through', () => {
    const headers = config.headers.flatMap((rule) => rule.headers);
    const policy = headers.find((header) => header.key === 'Content-Security-Policy')?.value ?? '';
    const directive = (name: string) => policy.split('; ').find((part) => part.startsWith(`${name} `));
    expect(directive('script-src')).toContain('https://us-assets.i.posthog.com');
    expect(directive('connect-src')).toContain('https://us-assets.i.posthog.com');
    expect(directive('connect-src')).toContain('https://us.i.posthog.com');
    expect(directive('connect-src')).toContain('https://*.ingest.us.sentry.io');
  });
});
