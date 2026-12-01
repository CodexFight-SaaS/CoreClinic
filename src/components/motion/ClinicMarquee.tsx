"use client";

import React from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * Cinta infinita de instalaciones clínicas.
 *
 * El bucle es una animación CSS, no un temporizador en JavaScript: la pista
 * lleva el listado dos veces y se desplaza exactamente un 50%, de modo que el
 * fotograma final es idéntico al inicial y el salto no se ve. Para que ese
 * 50% caiga justo donde debe, la separación entre piezas es un margen de cada
 * pieza y no un `gap` del contenedor —con `gap` habría una separación de menos
 * en el total y la costura aparecería en cada vuelta—.
 *
 * El criterio de las fotos es deliberado: espacios, no personas posando. Un
 * profesional sonriendo a cámara es el tópico que hace que un producto
 * parezca una plantilla; un pasillo o un mostrador reales leen como una
 * institución que existe.
 */

interface ClinicImage {
  src: string;
  alt: string;
}

const CLINIC_IMAGES: ClinicImage[] = [
  { src: "/clinic/recepcion-senaletica.jpg", alt: "Mostrador de recepción" },
  { src: "/clinic/sala-espera-ventanal.jpg", alt: "Sala de espera junto al ventanal" },
  { src: "/clinic/pasillo-consultorios.jpg", alt: "Pasillo de consultorios" },
  { src: "/clinic/recepcion-butacas.jpg", alt: "Área de recepción con butacas" },
  { src: "/clinic/sala-espera-moderna.jpg", alt: "Sala de espera" },
];

/** Proporción del archivo de origen; fija el hueco y evita saltos al cargar. */
const IMAGE_WIDTH = 800;
const IMAGE_HEIGHT = 520;

export interface ClinicMarqueeProps {
  /** `ink` sobre el panel institucional; `canvas` sobre lienzo claro. */
  tone?: "ink" | "canvas";
  /** Segundos de una vuelta completa. Más alto, más sereno. */
  duration?: number;
  className?: string;
}

export const ClinicMarquee: React.FC<ClinicMarqueeProps> = ({
  tone = "ink",
  duration = 48,
  className,
}) => {
  const isInk = tone === "ink";

  return (
    <div
      /* Una sola descripción para toda la cinta: son ambiente, y anunciar diez
         fotos —cinco de ellas duplicadas— sería ruido para un lector de
         pantalla. */
      role="img"
      aria-label="Instalaciones de clínicas privadas: recepción, sala de espera y pasillo de consultorios"
      className={cn(
        "group relative overflow-hidden",
        /* Los extremos se disuelven en el panel en lugar de cortarse en seco:
           es lo que separa una cinta integrada de una caja pegada encima. */
        "[mask-image:linear-gradient(to_right,transparent,black_7%,black_93%,transparent)]",
        /* Sin animación, la cinta sigue siendo útil: se puede recorrer a mano. */
        "motion-reduce:overflow-x-auto",
        className
      )}
    >
      <div
        aria-hidden="true"
        /* `marquee-track` lleva la animación, la pausa al pasar el puntero y
           el modo de movimiento reducido; está en globals.css junto a sus
           `@keyframes`. */
        className="marquee-track flex w-max"
        style={{ "--marquee-duration": `${duration}s` } as React.CSSProperties}
      >
        {/* El listado va dos veces: la segunda copia es la que entra por la
            derecha mientras la primera sale, y hace el bucle continuo. */}
        {[0, 1].map((pass) =>
          CLINIC_IMAGES.map((image) => (
            <figure
              key={`${pass}-${image.src}`}
              className={cn(
                "relative mr-3 shrink-0 overflow-hidden rounded-card sm:mr-4",
                "h-[4.75rem] w-[7.5rem] sm:h-24 sm:w-40 lg:h-[7.5rem] lg:w-[11.5rem]",
                isInk
                  ? "inset-ring inset-ring-white/10"
                  : "inset-ring inset-ring-black/10"
              )}
            >
              <Image
                alt={image.alt}
                className={cn(
                  "size-full object-cover",
                  /* Desaturadas, no apagadas. Sobre el panel de tinta la foto
                     tiene que ser MÁS clara que el fondo para leerse; bajarle
                     la opacidad la hundía hasta desaparecer. */
                  isInk
                    ? "opacity-90 grayscale-[0.3] contrast-[1.08] brightness-[1.04]"
                    : "opacity-90 grayscale-[0.25]"
                )}
                height={IMAGE_HEIGHT}
                /* Decorativas: el nombre accesible lo da el contenedor. */
                aria-hidden="true"
                loading="lazy"
                sizes="(max-width: 640px) 120px, (max-width: 1024px) 160px, 184px"
                src={image.src}
                width={IMAGE_WIDTH}
              />
              <span
                aria-hidden="true"
                /* Un tinte de marca, no un velo oscuro: liga la foto al verde
                   del panel sin restarle luz. */
                className={cn(
                  "pointer-events-none absolute inset-0",
                  isInk ? "bg-primary/18" : "bg-primary/8"
                )}
              />
            </figure>
          ))
        )}
      </div>
    </div>
  );
};
