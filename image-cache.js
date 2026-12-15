// Only content-addressed, same-origin WebP files. Never intercept HTML, code or video.
const nameOfCache = 'guji-images-v1';
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin ||
      !/\/assets\/fast\/[a-f0-9]{16}\.webp$/.test(url.pathname) || url.search) return;
  const cache = caches.open(nameOfCache).catch(() => null);
  const hit = cache.then(store => store?.match(request)).catch(() => null);
  const result = hit.then(saved => saved || fetch(request));
  const copy = result.then(response => response.clone());
  event.waitUntil(Promise.all([cache, hit, copy]).then(async ([store, saved, response]) => {
    if (!store || saved || response.status !== 200 || !response.headers.get('content-type')?.startsWith('image/webp')) return;
    await store.put(request, response);
    const keys = await store.keys();
    for (const key of keys.slice(0, Math.max(0, keys.length - 40))) await store.delete(key);
  }).catch(() => {}));
  event.respondWith(result);
});
