import { test, expect, type Page } from '@playwright/test';

// Mobile readability gate at 390x844: font-size floor, no horizontal overflow,
// no clipped text, and tap targets >= 24px (primary controls 44px).
test.use({ viewport: { width: 390, height: 844 } });

const ROUTES = ['/', '/aes', '/hashing'];
const BODY_MIN = 16; // proportional text
const MONO_MIN = 14; // bytes / hex
const LABEL_MIN = 12; // uppercase tracked microtype (eyebrows, tags)
const CAPTION_MIN = 13; // hex captions directly under byte tiles
const TAP_MIN = 24;

async function audit(page: Page) {
  return page.evaluate(
    ({ BODY_MIN, MONO_MIN, LABEL_MIN, CAPTION_MIN, TAP_MIN }) => {
      const name = (el: Element) =>
        `${el.tagName.toLowerCase()}${el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : ''} "${(el.textContent || '').trim().slice(0, 24)}"`;
      const visible = (el: Element) => {
        const r = el.getBoundingClientRect();
        const cs = getComputedStyle(el);
        // visually-hidden helpers (sr-only, skip link) are not on-screen text
        if (r.width <= 1 && r.height <= 1) return false;
        return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && cs.opacity !== '0';
      };
      const inScrollX = (el: Element) => {
        for (let p = el.parentElement; p; p = p.parentElement) {
          const ox = getComputedStyle(p).overflowX;
          if ((ox === 'auto' || ox === 'scroll') && p.scrollWidth > p.clientWidth) return true;
        }
        return false;
      };
      const fonts: string[] = [];
      const clipped: string[] = [];
      const taps: string[] = [];
      for (const el of Array.from(document.body.querySelectorAll('*'))) {
        // hover-only byte tooltips are transient overlays, not page text
        if (!visible(el) || el.closest('svg, .byte-tooltip')) continue;
        const cs = getComputedStyle(el);
        const hasText = Array.from(el.childNodes).some((n) => n.nodeType === 3 && (n.textContent || '').trim());
        if (hasText) {
          const px = parseFloat(cs.fontSize);
          const mono = /mono|courier|menlo/i.test(cs.fontFamily);
          const isCaption = el.classList.contains('cipher-byte-hex');
          const label = cs.textTransform === 'uppercase';
          const min = isCaption ? CAPTION_MIN : mono ? MONO_MIN : label ? LABEL_MIN : BODY_MIN;
          if (px < min) fonts.push(`${px}px<${min} ${name(el)}`);
          // clipped text: hidden overflow with content wider than box, not a deliberate ellipsis/scroller
          if (
            (cs.overflowX === 'hidden' || cs.overflow === 'hidden') &&
            cs.textOverflow !== 'ellipsis' &&
            el.scrollWidth > el.clientWidth + 1
          )
            clipped.push(name(el));
        }
        const interactive = el.matches('a[href], button, summary, input:not([type=hidden]), select, textarea, [role=button], [role=tab]');
        if (interactive) {
          const r = el.getBoundingClientRect();
          if (r.top < document.documentElement.scrollHeight && !inScrollX(el) && (r.width < TAP_MIN || r.height < TAP_MIN))
            taps.push(`${Math.round(r.width)}x${Math.round(r.height)} ${name(el)}`);
        }
      }
      // hex captions must sit fully inside their byte tile (bounding-box pass)
      for (const cap of Array.from(document.querySelectorAll('.cipher-byte-hex'))) {
        const tile = cap.closest('.cipher-byte');
        if (!tile) continue;
        const c = cap.getBoundingClientRect();
        const t = tile.getBoundingClientRect();
        if (c.left < t.left - 0.5 || c.right > t.right + 0.5 || c.top < t.top - 0.5 || c.bottom > t.bottom + 0.5 || cap.scrollWidth > cap.clientWidth + 1)
          clipped.push(`caption outside tile ${name(cap)}`);
      }
      const overflow = document.documentElement.scrollWidth - document.documentElement.clientWidth;
      return { fonts, clipped, taps, overflow };
    },
    { BODY_MIN, MONO_MIN, LABEL_MIN, CAPTION_MIN, TAP_MIN },
  );
}

for (const route of ROUTES) {
  test(`mobile readability ${route}`, async ({ page }) => {
    await page.goto(route);
    await page.waitForLoadState('networkidle');
    const r = await audit(page);
    expect.soft(r.overflow, 'horizontal overflow px').toBeLessThanOrEqual(0);
    expect.soft(r.fonts, 'font-size below floor').toEqual([]);
    expect.soft(r.clipped, 'clipped text').toEqual([]);
    expect.soft(r.taps, 'tap targets under 24px').toEqual([]);
  });
}

test('mobile readability /aes after running a step', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/aes');
  await page.getByRole('button', { name: 'Start Encryption Visualization', exact: true }).first().click();
  const pause = page.getByRole('button', { name: /^Pause/ });
  if (await pause.count()) await pause.first().click();
  await page.getByRole('button', { name: /^(?:Go to )?Next step$/i }).first().click();
  await page.waitForTimeout(400);
  const r = await audit(page);
  // hover tooltips are absolutely positioned and can add page width even while hidden
  const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  expect.soft(wide, 'horizontal overflow px incl. hidden tooltips').toBeLessThanOrEqual(0);
  expect.soft(r.fonts, 'font-size below floor').toEqual([]);
  expect.soft(r.clipped, 'clipped text').toEqual([]);
  expect.soft(r.taps, 'tap targets under 24px').toEqual([]);
});
