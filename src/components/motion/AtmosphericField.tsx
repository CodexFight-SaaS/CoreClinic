"use client";

import React from "react";
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useMounted, useReducedMotion } from "@/lib/hooks";
import { cn } from "@/lib/utils";

/**
 * Campo atmosférico: focos de luz desenfocados (bokeh) con paralaje de
 * profundidad al mover el puntero.
 *
 * Dos decisiones que sostienen el resto del componente:
 *
 * 1. Los focos son `radial-gradient` con parada transparente, no cajas con
 *    `filter: blur()`. El desenfoque real sobre superficies grandes obliga al
 *    navegador a rasterizar y volver a difuminar en cada fotograma; el
 *    degradado da el mismo borde suave y sólo cuesta una composición.
 * 2. Sólo se animan `transform` y `opacity`, de modo que todo el campo vive en
 *    la capa de composición y nunca provoca un reflow de la pantalla que
 *    cubre.
 *
 * Es decorativo: va oculto a tecnologías de asistencia y no intercepta el
 * puntero.
 */

export type AtmosphericTone = "ink" | "canvas";
export type AtmosphericIntensity = "full" | "subtle";

interface Orb {
  id: string;
  /** Centro en porcentaje del contenedor. */
  x: number;
  y: number;
  /** Diámetro en porcentaje del lado mayor del contenedor. */
  size: number;
  /**
   * Profundidad aparente: 0 queda al fondo y apenas reacciona, 1 va al frente
   * y acompaña al puntero. La diferencia entre capas es lo que produce la
   * sensación de volumen.
   */
  depth: number;
  color: string;
  /**
   * Porcentaje donde el degradado llega a transparente. Más bajo, borde más
   * definido: es lo que separa un punto de luz de un velo.
   */
  stop: number;
  /** Segundos del ciclo de deriva propia. */
  drift: number;
}

/**
 * El bokeh se construye en dos tamaños, y hacen falta los dos: los velos
 * grandes dan la atmósfera, pero lo que identifica al efecto son los puntos
 * pequeños y más brillantes —luces fuera de foco—. Sólo con velos, el fondo se
 * lee como un degradado cualquiera.
 *
 * `stop` es dónde muere el degradado: cuanto más bajo, más definido el borde
 * del disco. Los velos difuminan hasta el final; los puntos cortan antes para
 * que se perciban como luces y no como manchas.
 */
const INK_ORBS: Orb[] = [
  // Velos
  { id: "a", x: 16, y: 22, size: 72, depth: 1, color: "rgb(116 198 157 / 0.30)", stop: 70, drift: 26 },
  { id: "b", x: 78, y: 14, size: 56, depth: 0.6, color: "rgb(27 67 50 / 0.62)", stop: 72, drift: 34 },
  { id: "c", x: 60, y: 80, size: 88, depth: 0.36, color: "rgb(15 76 92 / 0.40)", stop: 74, drift: 30 },
  // Puntos de luz
  { id: "d", x: 34, y: 58, size: 13, depth: 0.92, color: "rgb(140 225 183 / 0.34)", stop: 54, drift: 18 },
  { id: "e", x: 70, y: 42, size: 8, depth: 1.15, color: "rgb(176 240 209 / 0.30)", stop: 50, drift: 21 },
  { id: "f", x: 22, y: 82, size: 17, depth: 0.7, color: "rgb(116 198 157 / 0.22)", stop: 56, drift: 24 },
  { id: "g", x: 88, y: 66, size: 6, depth: 1.3, color: "rgb(196 245 221 / 0.26)", stop: 48, drift: 16 },
];

/**
 * Sobre lienzo claro la luz baja mucho: aquí vive detrás de texto clínico y el
 * contraste del título manda. Los puntos se conservan —sin ellos no es bokeh—
 * pero apenas se insinúan.
 */
const CANVAS_ORBS: Orb[] = [
  { id: "a", x: 10, y: 26, size: 62, depth: 1, color: "rgb(27 67 50 / 0.11)", stop: 72, drift: 28 },
  { id: "b", x: 66, y: 6, size: 48, depth: 0.55, color: "rgb(15 76 92 / 0.09)", stop: 74, drift: 36 },
  { id: "c", x: 94, y: 70, size: 64, depth: 0.34, color: "rgb(116 198 157 / 0.14)", stop: 72, drift: 32 },
  { id: "d", x: 42, y: 30, size: 11, depth: 0.95, color: "rgb(27 67 50 / 0.09)", stop: 54, drift: 19 },
  { id: "e", x: 78, y: 44, size: 7, depth: 1.2, color: "rgb(15 76 92 / 0.08)", stop: 50, drift: 23 },
];

/** Desplazamiento máximo del puntero, en píxeles, para la capa más adelantada. */
const RANGE: Record<AtmosphericIntensity, number> = {
  full: 26,
  subtle: 12,
};

const FIELD_OPACITY: Record<AtmosphericIntensity, string> = {
  full: "opacity-100",
  subtle: "opacity-70",
};

function OrbLayer({
  orb,
  pointerX,
  pointerY,
  scroll,
  range,
  isStill,
}: {
  orb: Orb;
  pointerX: MotionValue<number>;
  pointerY: MotionValue<number>;
  scroll: MotionValue<number>;
  range: number;
  isStill: boolean;
}) {
  const shift = range * orb.depth;
  const x = useTransform(pointerX, (value) => value * shift);

  /* El eje vertical suma dos cosas: el puntero y el scroll. Las capas del
     fondo se quedan atrás respecto del contenido —se mueven una fracción de
     lo que se desplaza la página—, y es esa diferencia de velocidad, no el
     movimiento en sí, la que produce la profundidad. */
  const y = useTransform(
    [pointerY, scroll] as const,
    ([puntero, desplazamiento]: number[]) =>
      puntero * shift - desplazamiento * 0.12 * orb.depth
  );

  return (
    <motion.span
      className="absolute block rounded-full"
      style={{
        left: `${orb.x}%`,
        top: `${orb.y}%`,
        width: `${orb.size}%`,
        aspectRatio: "1",
        x,
        y,
        translateX: "-50%",
        translateY: "-50%",
        background: `radial-gradient(circle at 50% 50%, ${orb.color} 0%, transparent ${orb.stop}%)`,
        willChange: "transform",
      }}
      // La deriva propia mantiene el campo vivo cuando nadie mueve el puntero
      // —en una pantalla táctil, siempre—. La amplitud es menor que la del
      // paralaje para que no compita con él.
      animate={
        isStill
          ? undefined
          : {
              scale: [1, 1.06, 0.97, 1],
              opacity: [0.85, 1, 0.9, 0.85],
            }
      }
      transition={
        isStill
          ? undefined
          : {
              duration: orb.drift,
              repeat: Infinity,
              ease: "easeInOut",
            }
      }
    />
  );
}

export interface AtmosphericFieldProps {
  /** Superficie sobre la que se dibuja: define la paleta de la luz. */
  tone?: AtmosphericTone;
  /** `full` para pantallas de acceso; `subtle` detrás de contenido. */
  intensity?: AtmosphericIntensity;
  className?: string;
}

/**
 * El campo no participa del render del servidor. No es una optimización: es
 * una capa decorativa que sólo cobra sentido con un puntero delante, y
 * dejarla fuera del prerender mantiene idéntico el armazón estático de la
 * ruta —que es lo que Next sirve antes de hidratar—.
 */
export const AtmosphericField: React.FC<AtmosphericFieldProps> = (props) => {
  const isMounted = useMounted();
  if (!isMounted) return null;
  return <AtmosphericFieldLayers {...props} />;
};

const AtmosphericFieldLayers: React.FC<AtmosphericFieldProps> = ({
  tone = "ink",
  intensity = "full",
  className,
}) => {
  const reduce = useReducedMotion();
  const fieldRef = React.useRef<HTMLDivElement>(null);

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);

  /* Amortiguación larga y sin rebote: el campo sigue al puntero con inercia,
     nunca lo persigue. Es la diferencia entre profundidad y nerviosismo. */
  const springX = useSpring(pointerX, { stiffness: 42, damping: 22, mass: 0.9 });
  const springY = useSpring(pointerY, { stiffness: 42, damping: 22, mass: 0.9 });

  /* Paralaje de scroll. `useScroll` se alimenta del evento de desplazamiento,
     así que no hay un oyente propio compitiendo con el del puntero. */
  const { scrollY } = useScroll();
  const scrollSuave = useSpring(scrollY, {
    stiffness: 60,
    damping: 26,
    mass: 0.6,
  });
  /* Con movimiento reducido el campo no se desplaza con el scroll: se
     alimenta de un valor fijo en lugar del de desplazamiento. */
  const scrollQuieto = useMotionValue(0);

  React.useEffect(() => {
    if (reduce) return;
    // Sin puntero fino no hay paralaje que seguir: en táctil queda la deriva.
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    let frame = 0;

    const onPointerMove = (event: PointerEvent) => {
      if (frame) return;
      // Una sola lectura de geometría por fotograma, dentro del rAF.
      frame = requestAnimationFrame(() => {
        frame = 0;
        const node = fieldRef.current;
        if (!node) return;

        const rect = node.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;

        // Normalizado a -1..1 respecto del centro del propio campo.
        pointerX.set(((event.clientX - rect.left) / rect.width) * 2 - 1);
        pointerY.set(((event.clientY - rect.top) / rect.height) * 2 - 1);
      });
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [pointerX, pointerY, reduce]);

  const orbs = tone === "ink" ? INK_ORBS : CANVAS_ORBS;

  return (
    <div
      ref={fieldRef}
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden",
        FIELD_OPACITY[intensity],
        className
      )}
    >
      {orbs.map((orb) => (
        <OrbLayer
          key={orb.id}
          isStill={Boolean(reduce)}
          orb={orb}
          pointerX={springX}
          pointerY={springY}
          range={RANGE[intensity]}
          scroll={reduce ? scrollQuieto : scrollSuave}
        />
      ))}
    </div>
  );
};
