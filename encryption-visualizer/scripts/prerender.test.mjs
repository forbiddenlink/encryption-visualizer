import { existsSync, mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROUTES } from '../src/router/routes';
import * as seo from '../src/lib/seo';
import { composeMeta, loadContent, prerender, renderPage } from './prerender.mjs';

const meta = composeMeta(loadContent(), seo);
const paths = meta.routes.map((r) => r.path);
const TEMPLATE = readFileSync(resolve(import.meta.dirname, '../index.html'), 'utf8');
const read = (...p) => readFileSync(resolve(import.meta.dirname, '..', ...p), 'utf8');

describe('route list and metadata', () => {
  it('covers every app route exactly once (17 routes)', () => {
    expect([...paths].sort()).toEqual(Object.values(ROUTES).sort());
    expect(paths).toHaveLength(17);
  });

  it('gives each route a unique title, description, canonical and heading', () => {
    for (const key of ['title', 'description', 'heading']) {
      const values = meta.routes.map((r) => r[key]);
      expect(new Set(values).size, key).toBe(values.length);
    }
    const canon = paths.map((p) => seo.getRouteSeo(p).canonical);
    expect(new Set(canon).size).toBe(17);
  });

  it.each(meta.routes.map((r) => [r.path, r]))('%s has body text and no em or en dashes in copy', (_p, r) => {
    expect(r.description.length).toBeGreaterThan(40);
    expect(r.body.join(' ').length).toBeGreaterThan(100);
    for (const text of [r.heading, ...r.body]) expect(text).not.toMatch(/[–—]/);
  });
});

describe('renderPage', () => {
  const aes = meta.routes.find((r) => r.path === '/aes');
  const html = renderPage(TEMPLATE, aes, meta);

  it('sets title, description, canonical and social tags', () => {
    expect(aes.title).toBe('AES Encryption | CryptoViz');
    expect(html).toContain('<title>AES Encryption | CryptoViz</title>');
    expect(html).toContain(`content="${aes.description}"`);
    expect(html).toContain(`<link rel="canonical" href="${meta.siteUrl}/aes" />`);
    expect(html).toContain(`<meta property="og:url" content="${meta.siteUrl}/aes" />`);
    expect(html).toContain('<meta property="og:title" content="AES Encryption | CryptoViz" />');
    expect(html).toContain('<meta property="twitter:title" content="AES Encryption | CryptoViz" />');
  });

  it('puts real body text inside the root before JS runs', () => {
    expect(html).toMatch(/<div id="root"><main[^>]*data-prerendered[^>]*>[\s\S]*SubBytes[\s\S]*<\/main><\/div>/);
    expect(html).toContain('<h1>AES encryption, step by step</h1>');
  });

  it('keeps the module script that boots the app', () => {
    expect(html).toContain('<script type="module" src="/src/main.tsx"></script>');
  });

  it('has exactly one title and one canonical', () => {
    expect(html.match(/<title>/g)).toHaveLength(1);
    expect(html.match(/rel="canonical"/g)).toHaveLength(1);
  });

  it('throws if the template lacks an expected tag', () => {
    expect(() => renderPage('<html></html>', aes, meta)).toThrow();
  });
});

describe('prerender output', () => {
  it('writes a distinct index.html per route', () => {
    const out = mkdtempSync(join(tmpdir(), 'prerender-'));
    prerender({ distDir: out, template: TEMPLATE, meta });
    const titles = meta.routes.map((r) => {
      const file = readFileSync(join(out, r.path === '/' ? '' : r.path, 'index.html'), 'utf8');
      expect(file).toContain(`<title>${r.title}</title>`);
      return r.title;
    });
    expect(new Set(titles).size).toBe(17);
  });
});

describe('crawler files', () => {
  it('sitemap lists every route and robots.txt points to it', () => {
    const xml = read('public/sitemap.xml');
    for (const p of paths) expect(xml).toContain(`<loc>${seo.SITE_URL}${p === '/' ? '/' : p}</loc>`);
    expect(read('public/robots.txt')).toContain(`Sitemap: ${seo.SITE_URL}/sitemap.xml`);
  });
});

// Runs against the real build output when dist/ exists (after `pnpm build`).
const dist = resolve(import.meta.dirname, '../dist');
describe.skipIf(!existsSync(join(dist, 'aes', 'index.html')))('built dist/', () => {
  it('serves the AES title and text from /aes/index.html', () => {
    const html = readFileSync(join(dist, 'aes', 'index.html'), 'utf8');
    expect(html).toContain('<title>AES Encryption | CryptoViz</title>');
    expect(html).toContain('SubBytes');
    expect(html).toContain('/assets/');
  });
});
