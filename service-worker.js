const CACHE_NAME = "travilia-v1";


const STATIC_ASSETS = [
  "/",
  "/index.html",
  "/manifest.json",

  // CSS
  "/css/custom.css",

  // JS
  "/js/main.js",
  "/js/priceSlider.js",
  "/js/chatbot.js",

  // Images
  "/assets/images/carImg.jpg",
  "/assets/images/mailbox.png",

  // Icons
  "/assets/icons/logo1.svg"
];

// INSTALL
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      const uniqueAssets = [...new Set(STATIC_ASSETS)];
      return cache.addAll(uniqueAssets);
    })
  );
  self.skipWaiting();
});

// ACTIVATE
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;

  if (request.destination === "script") {
    event.respondWith(fetch(request));
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => cached || fetch(request))
  );
});