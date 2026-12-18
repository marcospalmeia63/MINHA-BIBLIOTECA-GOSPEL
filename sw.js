const CACHE_NAME = 'biblioteca-gospel-v1';
const ARQUIVOS_APP = [
  '/',
  '/index.html',
  '/style.css',
  '/app.js',
  '/lista-musicas.js',
  '/manifest.json',
  '/icone-app.png'
];

// Instala e salva a estrutura do app para abrir sem internet
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ARQUIVOS_APP))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(clients.claim());
});

// Responde offline usando o cache salvo no aparelho
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((respostaCache) => {
      return respostaCache || fetch(event.request).then((respostaRede) => {
        return respostaRede;
      });
    }).catch(() => caches.match('/index.html'))
  );
});
