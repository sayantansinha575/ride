// serviceWorkerRegistration.js
// Place at: C:\vegam\vegam\website\src\serviceWorkerRegistration.js

const isLocalhost = Boolean(
  window.location.hostname === 'localhost' ||
  window.location.hostname === '127.0.0.1'
);

export function register() {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      const swUrl = `${process.env.PUBLIC_URL}/service-worker.js`;
      navigator.serviceWorker.register(swUrl)
        .then((reg) => console.log('[PWA] Service worker registered:', reg.scope))
        .catch((err) => console.log('[PWA] Service worker registration failed:', err));
    });
  }
}

export function unregister() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.ready.then((registration) => {
      registration.unregister();
    });
  }
}

// ============================================================
// SETUP INSTRUCTIONS:
// ============================================================
//
// 1. This file already created at correct location.
//
// 2. Open: C:\vegam\vegam\website\src\index.js
//
// 3. At the TOP, add:
//    import * as serviceWorkerRegistration from './serviceWorkerRegistration';
//
// 4. At the BOTTOM, add:
//    serviceWorkerRegistration.register();
//
// 5. Open: C:\vegam\vegam\website\public\index.html
//
// 6. In <head>, make sure these exist:
//    <link rel="manifest" href="%PUBLIC_URL%/manifest.json" />
//    <meta name="theme-color" content="#FF6B00" />
//    <link rel="apple-touch-icon" href="%PUBLIC_URL%/logo192.png" />
//
// 7. Restart website (npm start)
//
// 8. Test: Open Chrome DevTools → Application tab → Manifest
//    Should show "Vegam" app details
//
// 9. On mobile Chrome: visit site → menu (⋮) → "Add to Home Screen"
//    App installs like a native app!
//
// ============================================================
