// Post-build prerender step. Vite emits one SPA shell (dist/index.html). This
// script writes a copy per route (dist/<route>/index.html) with route-specific
// head tags and plain body text inside #root.
// The app still boots from the same module script; React's createRoot replaces
// the static text on load, so behaviour after JS runs is unchanged.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));

// Body copy lives in src/seo/routeContent.json. Titles, descriptions and
// canonicals come from src/lib/seo.ts, the same source the client uses at
// runtime, so prerendered head tags and hydrated head tags always agree.
export function loadContent() {
  return JSON.parse(readFileSync(resolve(here, '../src/seo/routeContent.json'), 'utf8')).routes;
}

export function composeMeta(content, seo) {
  const { getRouteSeo, formatTitle, SITE_URL } = seo;
  return {
    siteUrl: SITE_URL,
    routes: content.map((c) => {
      const s = getRouteSeo(c.path);
      return { ...c, title: formatTitle(s.title), description: s.description };
    }),
  };
}

// Load seo.ts through Vite so TypeScript and the "@" alias resolve on any Node version.
async function loadSeo() {
  const { createServer } = await import('vite');
  const server = await createServer({
    root: resolve(here, '..'),
    appType: 'custom',
    server: { middlewareMode: true },
    logLevel: 'error',
    configFile: resolve(here, '../vite.config.ts'),
  });
  try {
    return await server.ssrLoadModule('/src/lib/seo.ts');
  } finally {
    await server.close();
  }
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function must(html, re, replacement, what) {
  if (!re.test(html)) throw new Error(`prerender: template is missing ${what}`);
  return html.replace(re, () => replacement);
}

function setMeta(html, attr, key, value) {
  const re = new RegExp(`<meta\\s+${attr}="${key}"\\s+content="[^"]*"\\s*/?>`);
  return must(html, re, `<meta ${attr}="${key}" content="${esc(value)}" />`, `<meta ${attr}="${key}">`);
}

export function renderPage(template, route, meta) {
  const url = `${meta.siteUrl}${route.path}`;
  const ogT = route.title;
  let html = template;
  html = must(html, /<title>[\s\S]*?<\/title>/, `<title>${esc(route.title)}</title>`, '<title>');
  html = setMeta(html, 'name', 'title', route.title);
  html = setMeta(html, 'name', 'description', route.description);
  html = must(html, /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${url}" />`, 'canonical link');
  html = setMeta(html, 'property', 'og:url', url);
  html = setMeta(html, 'property', 'og:title', ogT);
  html = setMeta(html, 'property', 'og:description', route.description);
  html = setMeta(html, 'property', 'twitter:url', url);
  html = setMeta(html, 'property', 'twitter:title', ogT);
  html = setMeta(html, 'property', 'twitter:description', route.description);

  const nav = meta.routes
    .filter((r) => r.path !== route.path)
    .map((r) => `<li><a href="${r.path}">${esc(r.heading)}</a></li>`)
    .join('');
  const body =
    `<main data-prerendered><h1>${esc(route.heading)}</h1>` +
    route.body.map((p) => `<p>${esc(p)}</p>`).join('') +
    `<nav aria-label="Lessons"><ul>${nav}</ul></nav></main>`;
  return must(html, /<div id="root"><\/div>/, `<div id="root">${body}</div>`, '<div id="root"></div>');
}

export function prerender({ distDir, template, meta }) {
  for (const route of meta.routes) {
    const dir = route.path === '/' ? distDir : join(distDir, route.path);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, 'index.html'), renderPage(template, route, meta));
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const distDir = resolve(here, '../dist');
  const template = readFileSync(join(distDir, 'index.html'), 'utf8');
  const meta = composeMeta(loadContent(), await loadSeo());
  prerender({ distDir, template, meta });
  console.log(`prerendered ${meta.routes.length} routes`);
}
