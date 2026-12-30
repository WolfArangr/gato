// Miyutarot sin conexión. Solo atiende las direcciones que empiezan por /miyutarot: el resto de la web ni pasa por aquí.
// La app se abre siempre con la copia guardada, al momento. Mientras tanto se mira si hay otra más nueva y se deja lista.
const CAJA = 'miyutarot-app', PAGINA = new URL('miyutarot', self.location).href, APP = new URL('miyutarot-app/', self.location).href, FICHAS = ['ficha.json', 'icono-192.png', 'icono-512.png', 'icono-mascara-512.png'];
const sello = r => (r.headers.get('etag') || r.headers.get('last-modified') || '').replace(/^W\//, '');
const esPagina = u => { const p = new URL(PAGINA).pathname; return u.origin === self.location.origin && (u.pathname === p || u.pathname === p + '.html'); };

async function guardar(r) { // solo si llega entera
  if (!r.ok || !/text\/html/.test(r.headers.get('content-type') || '')) throw new Error('no es la página'); const c = new Response(await r.blob(), { headers: r.headers }); await (await caches.open(CAJA)).put(PAGINA, c);
}
let mirando = null;
const mirar = () => mirando ||= (async () => {
  const antes = await caches.match(PAGINA, { cacheName: CAJA }), r = await fetch(PAGINA, { cache: 'no-cache' }); if (!antes || !sello(r) || sello(r) !== sello(antes)) await guardar(r); else r.body?.cancel();
  for (const c of await self.clients.matchAll()) c.postMessage({ miyutarot: 'mirado' });
})().catch(() => { /* sin conexión: ya se mirará */ }).finally(() => { mirando = null; });

self.addEventListener('install', e => e.waitUntil((async () => { await guardar(await fetch(PAGINA)); await (await caches.open(CAJA)).addAll(FICHAS.map(f => APP + f)).catch(() => {}); await self.skipWaiting(); })()));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('message', e => { if (e.data?.miyutarot === 'mira') e.waitUntil(mirar()); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET') return;
  if (e.request.mode === 'navigate' && esPagina(u)) e.respondWith((async () => (await caches.match(PAGINA, { cacheName: CAJA })) || fetch(e.request))());
  else if (u.href.startsWith(APP)) e.respondWith(fetch(e.request).catch(async () => (await caches.match(e.request, { cacheName: CAJA })) || Response.error()));
});
