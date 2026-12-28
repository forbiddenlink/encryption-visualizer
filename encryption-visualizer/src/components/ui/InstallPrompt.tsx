import { useState, useEffect, useRef } from 'react';
import { Download, X } from 'lucide-react';
import { m, AnimatePresence } from 'framer-motion';
import { useLocation } from 'react-router-dom';

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export const InstallPrompt: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [available, setAvailable] = useState(false);
  const { pathname } = useLocation();
  const [landingPath] = useState(pathname);
  const [hasExplored, setHasExplored] = useState(false);
  // Wait for a second page, so the toast never covers the lab a visitor arrives on.
  if (!hasExplored && pathname !== landingPath) setHasExplored(true);
  const visible = available && hasExplored;
  const toastRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      if (localStorage.getItem('pwa-install-dismissed')) return;
    } catch {
      // Installation remains available when browser storage is blocked.
    }

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setAvailable(true);
    };

    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  // Layout only: reserve page space equal to the toast height while it is shown, so the
  // fixed toast never sits on top of the lower hero or lab text on short or narrow screens.
  useEffect(() => {
    const el = toastRef.current;
    if (!visible || !el) return;
    const root = document.documentElement;
    const sync = () => root.style.setProperty('--install-prompt-h', `${el.offsetHeight + 24}px`);
    sync();
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(sync);
    observer?.observe(el);
    return () => {
      observer?.disconnect();
      root.style.removeProperty('--install-prompt-h');
    };
  }, [visible]);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setAvailable(false);
    setDeferredPrompt(null);
  };

  const handleDismiss = () => {
    setAvailable(false);
    try {
      localStorage.setItem('pwa-install-dismissed', 'true');
    } catch {
      // The prompt is still dismissed for this visit when saving is unavailable.
    }
  };

  return (
    <AnimatePresence>
      {visible && (
        <m.div
          ref={toastRef}
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 60 }}
          className="fixed bottom-3 left-3 right-3 sm:bottom-6 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 z-50 glass-card px-3 py-2 sm:px-5 sm:py-3 flex items-center gap-3 sm:gap-4 shadow-xl border border-slate-200 dark:border-white/10 sm:max-w-md"
        >
          <div className="p-2 bg-[var(--surface-quiet)] dark:bg-[var(--accent)]/15 rounded-lg flex-shrink-0">
            <Download className="w-5 h-5 text-[var(--accent)]" />
          </div>
          <p className="text-sm text-slate-700 dark:text-slate-300">
            Install CryptoViz for offline learning
          </p>
          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              onClick={handleInstall}
              className="px-3 py-1.5 min-h-11 bg-[var(--action)] hover:bg-[var(--action-hover)] text-white text-xs font-semibold rounded-lg transition-colors"
            >
              Install
            </button>
            <button
              onClick={handleDismiss}
              className="inline-flex items-center justify-center min-h-11 min-w-11 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
              aria-label="Dismiss"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </m.div>
      )}
    </AnimatePresence>
  );
};
