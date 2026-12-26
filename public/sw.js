// La versión se sella sola en cada compilación (ver vite.config.js): así cada publicación cambia este archivo
// y los dispositivos siempre detectan que hay una versión nueva.
const CACHE_NAME = 'entrenamiento-personal-shell-__BUILD_ID__';
const NETWORK_FIRST_TIMEOUT_MS = 4000;
const APP_SHELL = [
  './',
  './index.html',
  './styles.css',
  './foxlab-d1.css',
  './foxlab-cardio-scene.html',
  './app.js',
  './maplibre-gl-worker.mjs',
  './manifest.webmanifest',
  './icon.svg',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './silbato-inicio.mp3',
];

self.addEventListener('install', (event) => {
  // cache: 'reload' evita que el navegador arme la copia nueva con archivos viejos de su caché HTTP.
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL.map((url) => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith('entrenamiento-personal-shell-') && key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

// El código de la app (páginas, scripts, estilos) va "primero la red": con conexión siempre se ve la versión
// más nueva desde la primera apertura. Sin conexión, o si la red tarda más de unos segundos, se usa la copia guardada.
function isAppCode(request, url) {
  return request.mode === 'navigate' || /\.(?:html|js|css|webmanifest)$/.test(url.pathname) || url.pathname.endsWith('/');
}

function fromCache(request) {
  return caches.match(request).then((cached) => cached || (request.mode === 'navigate' ? caches.match('./index.html') : undefined));
}

function networkFirst(request) {
  return new Promise((resolve, reject) => {
    let answered = false;
    const answer = (response) => {
      if (answered) return;
      answered = true;
      resolve(response);
    };
    const timer = setTimeout(() => fromCache(request).then((cached) => { if (cached) answer(cached); }), NETWORK_FIRST_TIMEOUT_MS);
    fetch(request).then((response) => {
      clearTimeout(timer);
      if (response && response.ok) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
      }
      answer(response);
    }).catch(() => {
      clearTimeout(timer);
      fromCache(request).then((cached) => {
        if (cached) answer(cached);
        else if (!answered) { answered = true; reject(new Error('Recurso no disponible sin conexión.')); }
      });
    });
  });
}

function cacheFirst(request) {
  return caches.match(request).then((cached) => cached || fetch(request).then((response) => {
    if (!response || !response.ok) return response;
    const copy = response.clone();
    caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
    return response;
  }));
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  event.respondWith(isAppCode(request, url) ? networkFirst(request) : cacheFirst(request));
});
