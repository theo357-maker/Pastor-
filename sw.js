// sw.js corrigé
const CACHE_NAME = 'theovet-cache-v1';
const urlsToCache = [
  './',
  './index.html',
  './manifest.json'
];

// Installation
self.addEventListener('install', (event) => {
  console.log('Service Worker: Installation');
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Mise en cache des ressources');
        return cache.addAll(urlsToCache);
      })
      .then(() => self.skipWaiting())
  );
});

// Activation
self.addEventListener('activate', (event) => {
  console.log('Service Worker: Activation');
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('Suppression ancien cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Interception des requêtes
self.addEventListener('fetch', (event) => {
  // Ne pas intercepter les requêtes Firebase
  if (event.request.url.includes('firebase') || 
      event.request.url.includes('googleapis') ||
      event.request.url.includes('gstatic')) {
    return;
  }

  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // Retourner le cache si disponible
        if (response) {
          return response;
        }

        // Sinon faire la requête réseau
        return fetch(event.request).catch(() => {
          // Si échec réseau, retourner la page d'accueil
          if (event.request.destination === 'document') {
            return caches.match('./index.html');
          }
          return new Response('Hors ligne');
        });
      })
  );
});