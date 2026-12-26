// Opens the app without internet. The newest version is used whenever the phone is online.
const CACHE = 'vehicles-v2', FILES = ['./', 'index.html', 'style.css', 'app.js', 'config.js', 'onest.woff2', 'manifest.json', 'icon-192.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith('vehicles-') && x !== CACHE).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const net = fetch(e.request).then((r) => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); } return r; });
  const saved = () => caches.match(e.request, { ignoreSearch: true });
  const slow = new Promise((ok) => setTimeout(ok, 4000)).then(saved);
  e.respondWith(Promise.race([net.catch(saved), slow.then((r) => r || net)]).then((r) => r || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error())));
});
