// Red primero (catálogo siempre al día) y caché si no hay conexión.
const CACHE = 'gatos-cartama';
const FICHEROS = ['./', 'index.html', 'style.css', 'app.js', 'tres_bigotes.wasm', 'animales.json', 'manifest.json', 'icono.svg'];

self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FICHEROS))));

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then((r) => {
        const copia = r.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copia));
        return r;
      })
      .catch(() => caches.match(e.request))
  );
});
