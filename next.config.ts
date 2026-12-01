import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    /**
     * Cache Components valida por defecto TODA página en desarrollo, y lo hace
     * de forma implícita: no hace falta declarar nada. Aquí esa validación no
     * puede cumplirse ni declararse:
     *
     *  - El espacio clínico se abre tras leer la sesión del navegador, así que
     *    `MainLayout` devuelve `<AppBoot />` y la página nunca llega a
     *    renderizarse («This segment was dropped from rendering»).
     *  - La salida que propone el aviso —`export const instant = false`— no es
     *    viable página a página: todas son Client Components, y ese export
     *    lanza un error en ellas.
     *
     * Con "manual-warning" sólo se valida lo que se declara explícitamente, de
     * modo que la declaración vive donde sí puede estar: el layout servidor de
     * cada grupo de rutas.
     */
    instantInsights: {
      validationLevel: "manual-warning",
    },
  },
  /**
   * Cabeceras. Las tres primeras son higiene para cualquier despliegue; el
   * bloque de `/sw.js` es el que importa aquí: un service worker cacheado
   * deja al usuario atrapado en una versión vieja de la aplicación sin forma
   * de salir, así que se sirve siempre fresco.
   */
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
      {
        source: "/sw.js",
        headers: [
          {
            key: "Content-Type",
            value: "application/javascript; charset=utf-8",
          },
          {
            key: "Cache-Control",
            value: "no-cache, no-store, must-revalidate",
          },
          {
            key: "Content-Security-Policy",
            value: "default-src 'self'; script-src 'self'",
          },
        ],
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
