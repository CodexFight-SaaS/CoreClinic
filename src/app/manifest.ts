import type { MetadataRoute } from "next";

/**
 * Manifiesto de la aplicación instalable.
 *
 * Dos pares de iconos y no uno: `any` conserva el escudo con sus esquinas
 * redondeadas, que es como la marca debe verse en escritorio; `maskable` va a
 * sangre y con el glifo encogido al 66%, porque Android recorta el icono con
 * la forma que elija el lanzador y con el escudo original se comería las
 * esquinas. Declarar sólo uno deja mal uno de los dos sistemas.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "CoreClinic · Plataforma de Gestión Hospitalaria",
    short_name: "CoreClinic",
    description:
      "Gestión de pacientes, agenda médica, expediente clínico electrónico y consulta para clínicas y hospitales.",
    lang: "es",
    dir: "ltr",
    start_url: "/",
    scope: "/",
    display: "standalone",
    /* Si el sistema no soporta `standalone`, una barra mínima es mejor que
       caer directamente al navegador completo. */
    display_override: ["standalone", "minimal-ui"],
    /* La agenda se consulta de pie y el expediente apaisado: no forzamos. */
    orientation: "any",
    background_color: "#fafafa",
    theme_color: "#fafafa",
    categories: ["medical", "health", "productivity", "business"],
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-maskable-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    /* Accesos directos desde el icono instalado: los tres destinos a los que
       se entra con una intención concreta ya formada. */
    shortcuts: [
      {
        name: "Agenda médica",
        short_name: "Agenda",
        description: "Turnos del día por profesional y consultorio",
        url: "/agenda",
      },
      {
        name: "Directorio de pacientes",
        short_name: "Pacientes",
        description: "Buscar un expediente clínico",
        url: "/pacientes",
      },
      {
        name: "Estación de consulta",
        short_name: "Consulta",
        description: "Abrir la consulta en curso",
        url: "/consultas",
      },
    ],
  };
}
