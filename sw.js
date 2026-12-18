const CACHE_NAME = 'biblioteca-gospel-v2';

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((nomes) => {
      return Promise.all(
        nomes.filter((nome) => nome !== CACHE_NAME).map((nome) => caches.delete(nome))
      );
    }).then(() => clients.claim())
  );
});

// Busca sempre a versão mais atualizada na internet e usa o cache se estiver sem sinal
self.addEventListener('fetch', (event) => {
  event.respondWith(
    fetch(event.request)
      .then((respostaRede) => {
        return respostaRede;
      })
      .catch(() => caches.match(event.request))
  );
});
