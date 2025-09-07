/*
 * Service worker for Toy Blocks Sorting Game
 *
 * This service worker caches the core assets of the game so that it can be
 * played offline once it has been loaded at least once. When the service
 * worker intercepts a fetch request, it first attempts to serve the cached
 * version of the resource, falling back to the network if the cache does not
 * contain a match.
 */

const CACHE_NAME = 'toy-blocks-cache-v1';
const URLS_TO_CACHE = [
  './',
  'index.html',
  'style.css',
  'game.js',
  'manifest.json',
  'sw.js',
  'icons/icon-192.png',
  'icons/icon-512.png'
];

self.addEventListener('install', function(event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function(cache) {
      return cache.addAll(URLS_TO_CACHE);
    })
  );
});

self.addEventListener('activate', function(event) {
  // Clean up any old caches if necessary
  event.waitUntil(
    caches.keys().then(function(cacheNames) {
      return Promise.all(
        cacheNames.map(function(cacheName) {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

self.addEventListener('fetch', function(event) {
  event.respondWith(
    caches.match(event.request).then(function(response) {
      // Cache hit - return the cached response
      if (response) {
        return response;
      }
      return fetch(event.request);
    })
  );
});