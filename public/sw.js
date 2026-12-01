/*
 * Service worker de CoreClinic.
 *
 * Los datos de la plataforma viven en el almacenamiento del navegador, así que
 * sin red la aplicación sigue siendo útil de verdad: lo único que falta es el
 * armazón. Esto lo guarda.
 *
 * No se precarga una lista fija de recursos: los paquetes de Next llevan un
 * hash en el nombre y cambian en cada despliegue, de modo que cualquier lista
 * escrita a mano nace caducada. Se cachea sobre la marcha, con una estrategia
 * por tipo de petición.
 */

const VERSION = "v1";
const SHELL = `coreclinic-shell-${VERSION}`;
const ASSETS = `coreclinic-assets-${VERSION}`;
const RUTA_SIN_CONEXION = "/sin-conexion";

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(SHELL);
      await cache.add(new Request(RUTA_SIN_CONEXION, { cache: "reload" }));
      // Releva de inmediato al worker anterior: sin esto el usuario arrastra
      // la versión vieja hasta cerrar todas las pestañas.
      await self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const nombres = await caches.keys();
      await Promise.all(
        nombres
          .filter((n) => n.startsWith("coreclinic-") && !n.endsWith(VERSION))
          .map((n) => caches.delete(n))
      );
      await self.clients.claim();
    })()
  );
});

/** Inmutables: los paquetes y fuentes de Next llevan hash en la URL. */
function esInmutable(url) {
  return (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/icons/")
  );
}

/** Imágenes propias servidas desde `public`. */
function esImagen(url, request) {
  return (
    request.destination === "image" ||
    url.pathname.startsWith("/clinic/") ||
    url.pathname.startsWith("/_next/image")
  );
}

async function cachePrimero(request, nombreCache) {
  const cache = await caches.open(nombreCache);
  const guardado = await cache.match(request);
  if (guardado) return guardado;

  const respuesta = await fetch(request);
  if (respuesta.ok) cache.put(request, respuesta.clone());
  return respuesta;
}

/** Devuelve lo guardado al instante y refresca por detrás para la próxima. */
async function revalidando(request, nombreCache) {
  const cache = await caches.open(nombreCache);
  const guardado = await cache.match(request);

  const red = fetch(request)
    .then((respuesta) => {
      if (respuesta.ok) cache.put(request, respuesta.clone());
      return respuesta;
    })
    .catch(() => null);

  return guardado ?? (await red) ?? Response.error();
}

/**
 * Navegaciones: primero la red, porque un expediente desactualizado es peor
 * que una espera. Si no hay red, la última copia de esa pantalla; y si nunca
 * se visitó, la página de sin conexión.
 */
async function redPrimero(request) {
  const cache = await caches.open(SHELL);

  try {
    const respuesta = await fetch(request);
    if (respuesta.ok) cache.put(request, respuesta.clone());
    return respuesta;
  } catch {
    const guardado = await cache.match(request);
    if (guardado) return guardado;

    const sinConexion = await cache.match(RUTA_SIN_CONEXION);
    if (sinConexion) return sinConexion;

    return new Response("Sin conexión", {
      status: 503,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;

  // Sólo GET: un POST cacheado sería un error de datos, no una optimización.
  if (request.method !== "GET") return;

  const url = new URL(request.url);

  // Nada de otros orígenes ni del canal de desarrollo de Next.
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/_next/hmr")) return;
  if (url.pathname.startsWith("/api/")) return;

  if (request.mode === "navigate") {
    event.respondWith(redPrimero(request));
    return;
  }

  if (esInmutable(url)) {
    event.respondWith(cachePrimero(request, ASSETS));
    return;
  }

  if (esImagen(url, request)) {
    event.respondWith(revalidando(request, ASSETS));
  }
});
