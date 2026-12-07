// Service worker de la versión web: guarda la app para abrirla sin conexión.
// scripts/build-web.mjs rellena VERSION y ASSETS; al cambiar la versión, el
// navegador instala la nueva y borra la caché anterior.
// Solo toca los archivos de la propia app: las llamadas a la API de Anthropic
// van siempre directas a la red.

const VERSION = "0.1.0-aa148b8bcf";
const ASSETS = [
  "./",
  "./app.js",
  "./assets/fonts/archivo-latin-ext-standard-normal.woff2",
  "./assets/fonts/archivo-latin-standard-normal.woff2",
  "./chunks/chunk-6DHFEWGX.js",
  "./chunks/chunk-BAPCXTN3.js",
  "./chunks/chunk-QTS3MK7H.js",
  "./chunks/chunk-SBSI5A4P.js",
  "./chunks/chunk-V7TVC7KC.js",
  "./chunks/chunk-YPQHNMDU.js",
  "./chunks/claude-DIPE3T2I.js",
  "./chunks/node.browser-EGTFLZ7R.js",
  "./chunks/node.browser-RZQV3FM6.js",
  "./chunks/video-C2XSBBE3.js",
  "./icons/apple-touch-icon.png",
  "./icons/favicon-32.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./index.html",
  "./manifest.webmanifest",
  "./stories/stories.css",
  "./styles.css",
  "./worker.js"
];
const CACHE = `insta-wrapped-${VERSION}`;

self.addEventListener('install', (event) => {
  // cache: 'reload': siempre del servidor, no de la caché HTTP (GitHub Pages la
  // guarda 10 minutos y se mezclarían archivos de dos versiones).
  const fresh = ASSETS.map((url) => new Request(url, { cache: 'reload' }));
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(fresh)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('insta-wrapped-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(
    caches.match(request, { ignoreSearch: true }).then((hit) => hit || fetch(request)),
  );
});
