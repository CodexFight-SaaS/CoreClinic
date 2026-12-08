/*
 * Retira el service worker de la versión anterior (Next.js) en los navegadores
 * que ya lo tenían instalado, junto con las páginas que guardó.
 * La aplicación actual no registra ninguno.
 */
self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(
        names.filter((n) => n.startsWith('coreclinic-')).map((n) => caches.delete(n)),
      );
      await self.registration.unregister();
    })(),
  );
});
