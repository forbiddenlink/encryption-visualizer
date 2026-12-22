import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useReducedMotion } from '@/hooks/useReducedMotion';

export const ScrollToTop: React.FC = () => {
  const { pathname, hash, key } = useLocation();
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const behavior = reduceMotion ? 'instant' : 'smooth';
    if (!hash) {
      window.scrollTo({ top: 0, behavior });
      return;
    }
    let id: string;
    try { id = decodeURIComponent(hash.slice(1)); }
    catch { return; }
    const scrollToTarget = (): boolean => {
      const target = document.getElementById(id);
      if (!target) return false;
      const headerHeight = document.querySelector('header.site-header')?.getBoundingClientRect().height ?? 0;
      window.scrollTo({ top: Math.max(0, target.getBoundingClientRect().top + window.scrollY - headerHeight - 16), behavior });
      return true;
    };
    // Lazy lessons can mount the target late, and the page above it can still change height.
    // Keep aligning until the page settles or the reader takes over.
    const observer = new ResizeObserver(() => { scrollToTarget(); });
    const stop = (): void => observer.disconnect();
    const mounts = new MutationObserver(() => {
      if (scrollToTarget()) mounts.disconnect();
    });
    if (!scrollToTarget()) mounts.observe(document.body, { childList: true, subtree: true });
    observer.observe(document.body);
    const settled = window.setTimeout(stop, 1500);
    const takeovers = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const;
    takeovers.forEach((name) => window.addEventListener(name, stop, { once: true, passive: true }));
    return () => {
      stop();
      mounts.disconnect();
      window.clearTimeout(settled);
      takeovers.forEach((name) => window.removeEventListener(name, stop));
    };
  }, [pathname, hash, key, reduceMotion]);

  return null;
};
