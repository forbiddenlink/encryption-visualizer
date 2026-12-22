import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import { LazyMotion } from 'framer-motion'
import { registerSW } from 'virtual:pwa-register'
import { motionFeatures } from './lib/motionFeatures'
import { router } from './router'
import './index.css'
import { initAnalytics } from './lib/analytics'
import { initSentry } from './lib/sentry'

// Keep first paint ahead of the full offline precache download.
function enableOfflineCache(): void {
  window.setTimeout(() => { registerSW({ immediate: true }); }, 3000);
}
if (document.readyState === 'complete') enableOfflineCache();
else window.addEventListener('load', enableOfflineCache, { once: true });

// Analytics loads after the interface is ready.
window.setTimeout(() => { void initAnalytics(); }, 1500);

// Error reporting loads after startup and stays off unless VITE_SENTRY_DSN is set.
window.setTimeout(initSentry, 1500);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LazyMotion features={motionFeatures} strict>
      <RouterProvider router={router} />
    </LazyMotion>
  </StrictMode>,
)
