// Guarda la interfaz para abrir rápido y sin conexión. Los datos los maneja Firestore (con su propia caché).
const CACHE = 'noz-v7';
const SHELL = ['./', 'index.html', 'styles.css', 'app.js', 'firebase-config.js', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-180.png', 'img/casa-coral.jpg', 'img/formma.jpg', 'img/bigboy.jpg', 'img/terraza-pb.jpg', 'img/intiwarma-mf.jpg', 'img/casa-terra.jpg'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // Red primero (para recibir actualizaciones), caché si no hay conexión.
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
});

// Notificaciones al celular: el enviador manda {titulo, texto, aviso}.
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch { d = { texto: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.titulo || 'NOZ arquitectos', { body: d.texto || 'Tienes un aviso nuevo', icon: 'icon-192.png', badge: 'icon-192.png', tag: d.aviso || undefined, data: { aviso: d.aviso } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const aviso = e.notification.data && e.notification.data.aviso;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    const w = list.find(c => c.url.startsWith(self.registration.scope));
    if (w) { w.postMessage({ aviso }); return w.focus(); }
    return self.clients.openWindow(self.registration.scope + (aviso ? '?aviso=' + aviso : ''));
  }));
});
