// Anotador: funciona sin conexión.
// Al cambiar cualquier archivo, subí el número de VERSION para que los celulares bajen lo nuevo.
const VERSION = 'anotador-v11';
const FONTS = 'anotador-fuentes';
const ARCHIVOS = [
  './', 'index.html', 'juegos.html', 'truco.html', 'falso.html', 'bot.html',
  'uno.html', 'papa.html', 'conga.html', 'flipbot.html', 'orden.js',
  'manifest.webmanifest', 'icon.png', 'icon-192.png', 'icon-maskable.png', 'apple-touch-icon.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION && k !== FONTS).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Fuentes de Google: se guardan la primera vez que se abre con internet.
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open(FONTS).then(async c => {
      const guardada = await c.match(req);
      const red = fetch(req).then(r => { c.put(req, r.clone()); return r; }).catch(() => guardada);
      return guardada || red;
    }));
    return;
  }

  if (url.origin !== location.origin) return;

  // Archivos propios: primero la copia guardada (anda sin señal); en segundo plano se actualiza.
  e.respondWith(caches.open(VERSION).then(async c => {
    const guardada = await c.match(req, { ignoreSearch: true });
    const red = fetch(req).then(r => { if (r.ok) c.put(req, r.clone()); return r; })
      .catch(() => guardada || c.match('index.html'));
    return guardada || red;
  }));
});
