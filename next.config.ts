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
