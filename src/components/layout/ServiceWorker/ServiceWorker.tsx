"use client";

import { useEffect } from "react";

/**
 * Registra el service worker que hace instalable y utilizable sin conexión a
 * la plataforma.
 *
 * Sólo en producción, y es deliberado: en desarrollo los paquetes de Next
 * cambian sin cambiar de nombre, así que una caché los serviría rancios y
 * perseguiríamos fantasmas en cada recarga. Para probarlo de verdad hay que
 * levantar un build (`next build && next start`), que además es el único
 * escenario donde el navegador considera la aplicación instalable.
 */
export function ServiceWorkerRegistrar() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;

    const registrar = () => {
      navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {
        // Sin service worker la aplicación funciona igual: pierde el modo sin
        // conexión, no una función de la que dependa nadie.
      });
    };

    // Después de `load`: registrarlo durante el arranque compite por ancho de
    // banda con los recursos que el usuario sí está esperando.
    if (document.readyState === "complete") {
      registrar();
      return;
    }

    window.addEventListener("load", registrar);
    return () => window.removeEventListener("load", registrar);
  }, []);

  return null;
}
