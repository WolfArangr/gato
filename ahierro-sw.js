const NOMBRE = 'ahierro';
const CAJA = NOMBRE + '-app', PAGINA = new URL(NOMBRE, self.location).href, APP = new URL(NOMBRE + '-app/', self.location).href;
const FICHAS = ['ficha.json', 'icono-192.png', 'icono-512.png', 'icono-mascara-512.png'];
const sello = r => (r.headers.get('etag') || r.headers.get('last-modified') || '').replace(/^W\//, '');
const guardada = () => caches.match(PAGINA, { cacheName: CAJA });
async function guardar(r) {
  if (!r.ok || !/text\/html/.test(r.headers.get('content-type') || '')) throw new Error('no es la página');
  const c = new Response(await r.blob(), { headers: r.headers });
  await (await caches.open(CAJA)).put(PAGINA, c);
}
async function mirar() {
  try {
    const antes = await guardada(), r = await fetch(PAGINA, { cache: 'no-cache' });
    if (!antes || !sello(r) || sello(r) !== sello(antes)) await guardar(r); else r.body?.cancel();
  } catch { /* sin conexión */ }
}
self.addEventListener('install', e => e.waitUntil((async () => {
  await guardar(await fetch(PAGINA));
  await (await caches.open(CAJA)).addAll(FICHAS.map(f => APP + f)).catch(() => {});
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url), p = new URL(PAGINA).pathname;
  if (e.request.mode === 'navigate' && u.origin === self.location.origin && (u.pathname === p || u.pathname === p + '.html')) {
    e.respondWith((async () => (await guardada()) || fetch(e.request))());
    e.waitUntil(new Promise(ok => setTimeout(ok, 4000)).then(mirar));
  } else if (u.href.startsWith(APP)) {
    e.respondWith(fetch(e.request).catch(async () => (await caches.match(e.request, { cacheName: CAJA })) || Response.error()));
  }
});
