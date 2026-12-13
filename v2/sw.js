/**
 * Technion Hub v2 Offline Service Worker (iPad PWA Mode).
 * - Precaches app shell + core study packs (605+ questions, theorems, flashcards, Moodle snapshot) for full offline study.
 * - Uses Network-First for HTML navigation (always gets latest deploys when online; works offline on train/campus).
 * - Uses Stale-While-Revalidate for same-origin JS/CSS/data bundles.
 * - Never intercepts Supabase Auth/REST, Gemini API, or non-GET requests.
 */
const CACHE_NAME = 'technion-hub-v2-offline-v2.0.9';

const PRECACHE_URLS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './data/courses_2026_200.json',
  './data/study_packs/core_ie_pack.json',
  './data/moodle_snapshot.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        Promise.allSettled(
          PRECACHE_URLS.map((url) =>
            cache.add(new Request(url, { cache: 'reload' })).catch(() => {})
          )
        )
      )
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith('technion-hub-v2-') && k !== CACHE_NAME)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // Only cache same-origin assets & study data — never touch Supabase, Gemini, or Moodle APIs
  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith('.zip') || url.pathname.endsWith('.user.js')) return;

  // Navigation requests: Network-first bypassing stale HTTP cache, with offline fallback
  if (req.mode === 'navigate') {
    const isRootOrIndex =
      url.pathname.endsWith('/') ||
      url.pathname.endsWith('/index.html') ||
      !/\.[a-z0-9]+$/i.test(url.pathname);
    event.respondWith(
      fetch(new Request(req.url, { cache: 'no-store' }))
        .then((res) => {
          if (res && res.ok && isRootOrIndex) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put('./index.html', copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match('./index.html').then((cached) => cached || caches.match('./')))
    );
    return;
  }

  // Static assets & JSON bundles: Stale-While-Revalidate
  event.respondWith(
    caches.match(req).then((cached) => {
      const networkPromise = fetch(req)
        .then((res) => {
          if (res && res.ok && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => cached);
      return cached || networkPromise;
    })
  );
});
