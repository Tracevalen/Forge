// Chaque version est téléchargée en entier avant de servir : jamais de mélange entre deux versions.
const V = 6, CACHE = 'forge-v' + V;
const CODE = ['exos.js', 'programme.js', 'pacte.js', 'course.js', 'app.js', 'aventure.js', 'seance.js', 'style.css', 'musique/travail.mp3', 'musique/impact.mp3'].map(f => f + '?v=' + V);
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
    const r = await c.match(e.request.mode === 'navigate' ? './' : e.request.url), m = /^bytes=(\d+)-(\d*)$/.exec(e.request.headers.get('range') || '');
    if (!r) return fetch(e.request);
    if (!m) return r;
    // un lecteur audio demande des morceaux de fichier
    const b = await r.blob(), i = +m[1], j = m[2] ? Math.min(+m[2], b.size - 1) : b.size - 1;
    return new Response(b.slice(i, j + 1), { status: 206, headers: { 'Content-Type': 'audio/mpeg', 'Content-Length': j - i + 1, 'Content-Range': `bytes ${i}-${j}/${b.size}`, 'Accept-Ranges': 'bytes' } });
  })());
});
