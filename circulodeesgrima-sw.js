/* Círculo de esgrima: funciona sin conexión y se actualiza sola en la siguiente apertura.
   Solo toca su propia caché; el resto de webs y apps de gato.red no se ven afectadas. */
const C='circulodeesgrima-app';
const F=['./circulodeesgrima','./circulodeesgrima-app/ficha.json','./circulodeesgrima-app/icono-192.png','./circulodeesgrima-app/icono-512.png'];
const pagina=u=>/\/circulodeesgrima(\.html)?$/.test(u.pathname);
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.all(F.map(f=>fetch(f,{cache:'no-cache'}).then(r=>r.ok&&c.put(f,r)).catch(()=>{})))));});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||!/\/circulodeesgrima/.test(u.pathname))return;
 const k=pagina(u)?new URL('./circulodeesgrima',location.href).href:u.origin+u.pathname;
 e.respondWith(caches.open(C).then(async c=>{const g=await c.match(k);const red=fetch(e.request.mode==='navigate'?u.origin+u.pathname:e.request,{cache:'no-cache'}).then(r=>{if(r.ok&&r.status===200)c.put(k,r.clone());return r;});if(g){e.waitUntil(red.catch(()=>{}));return g;}return red;}));});
