// Red primero (catálogo siempre al día) y caché si no hay conexión.
const CACHE = 'gatos-cartama';
const FICHEROS = ['./', 'index.html', 'style.css', 'legal.html', 'app.js', 'energia.js', 'comun.js', 'tres.js', 'sudoku.js', 'salto.js', 'teclas.js', 'canciones.js', 'ordena.js', 'gato.svg', 'logo.png', 'arriba.svg', 'abajo.svg', 'tres_bigotes.wasm', 'animales.json', 'manifest.json', 'icono.svg', 'icono.png'];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FICHEROS)));
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return; // los anuncios no se cachean
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' }) // pregunta siempre al servidor: no mezclar ficheros de dos versiones
      .then((r) => {
        const copia = r.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copia));
        return r;
      })
      .catch(() => caches.match(e.request))
  );
});
