// Service Worker: macht den Handy-Führerschein offline nutzbar.
// Strategie: sofort aus dem Speicher antworten, im Hintergrund aktualisieren (stale-while-revalidate).
// Beim nächsten Öffnen ist dann die neue Version da. Keine Daten werden irgendwohin geschickt.

const VERSION = 'hfs-v5';
const SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/app.css',
  './css/phone.css',
  './js/main.js',
  './js/store.js',
  './js/sync.js',
  './js/config.js',
  './js/views/progress.js',
  './js/leitner.js',
  './js/dom.js',
  './js/icons.js',
  './js/views/home.js',
  './js/views/module.js',
  './js/views/pages.js',
  './js/views/quiz.js',
  './js/views/scenario.js',
  './js/views/visuals.js',
  './js/views/exam.js',
  './js/phone/engine.js',
  './js/phone/device.js',
  './js/phone/ui.js',
  './js/phone/apps.js',
  './js/phone/apps-comm.js',
  './js/phone/apps-media.js',
  './js/phone/apps-more.js',
  './js/phone/pages.js',
  './js/phone/pages-m7.js',
  './js/phone/pages-m8.js',
  './content/modules.js',
  './content/world.js',
  './content/m1.js',
  './content/m2.js',
  './content/m3.js',
  './content/m4.js',
  './content/m5.js',
  './content/m6.js',
  './content/m7.js',
  './content/m8.js',
  './content/exam.js',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const sameOrigin = url.origin === self.location.origin;
  const fonts = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (!sameOrigin && !fonts) return;

  e.respondWith(
    caches.open(VERSION).then(async (cache) => {
      const cached = await cache.match(req, { ignoreSearch: sameOrigin });
      const network = fetch(req)
        .then((res) => {
          if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone());
          return res;
        })
        .catch(() => cached);
      return cached || network;
    }),
  );
});
