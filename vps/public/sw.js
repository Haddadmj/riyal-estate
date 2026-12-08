// Riyal Estate service worker: lets the installed app open offline for pass-and-play.
// Same-origin files: network-first (updates arrive), cache fallback offline. Google Fonts: cache-first. /ws, /healthz and /admin: never touched.
const CACHE = 'riyal-estate-v2';   // v2: drops any /admin page an older worker cached
const PRECACHE = ['/', '/manifest.webmanifest', '/how_to_play.pdf', '/icon-192.png', '/icon-512.png', '/icon-maskable-512.png', '/apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(PRECACHE)).then(() => self.skipWaiting())) });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())) });
const put = (key, res) => { if (res.ok || res.type === 'opaque') { const c = res.clone(); caches.open(CACHE).then(x => x.put(key, c)) } return res };
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  if (u.host === 'fonts.googleapis.com' || u.host === 'fonts.gstatic.com')
    return e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => put(r, res))));
  if (u.origin !== location.origin || u.pathname.startsWith('/admin') || u.pathname === '/ws' || u.pathname === '/healthz' || u.pathname === '/sw.js') return;
  const key = u.pathname === '/index.html' ? '/' : u.pathname;  // ignore query strings; / and /index.html share one copy
  e.respondWith(fetch(r).then(res => put(key, res)).catch(() => caches.match(key).then(hit => hit || Response.error())));
});
