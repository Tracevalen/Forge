// Chaque version est téléchargée en entier avant de servir : jamais de mélange entre deux versions.
const V = 2, CACHE = 'forge-v' + V;
const CODE = ['exos.js', 'programme.js', 'pacte.js', 'app.js', 'aventure.js', 'seance.js', 'style.css'].map(f => f + '?v=' + V);
const FILES = [...CODE, 'manifest.webmanifest', 'fonts/shoulders.woff2', 'fonts/onest.woff2', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple.png'];
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  const p = await fetch('./?v=' + V, { cache: 'reload' });
  // la page doit être celle de cette version, sinon on réessaiera plus tard
  if (!p.ok || !(await p.clone().text()).includes('app.js?v=' + V)) throw new Error('page pas encore à jour');
  await c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })));
  await c.put('./', p);
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('forge-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('.apk')) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    return (await c.match(e.request.mode === 'navigate' ? './' : e.request)) || fetch(e.request);
  })());
});
