"use client";

import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { usePathname } from "next/navigation";
import { EASE_FLUID } from "@/lib/motion";
import { cn } from "@/lib/utils";

type ZoomDirection = "in" | "out";

/** Profundidad lógica de cada vista de acceso para decidir zoom-in vs zoom-out. */
function getAuthRouteDepth(pathname: string): number {
  if (pathname.startsWith("/registro")) return 1;
  if (pathname.startsWith("/recuperar-acceso")) return 2;
  return 0;
}

const ZOOM_VARIANTS = {
  enter: (direction: ZoomDirection) => ({
    opacity: 0,
    scale: direction === "in" ? 0.92 : 1.06,
    y: direction === "in" ? 12 : -8,
  }),
  center: {
    opacity: 1,
    scale: 1,
    y: 0,
  },
  exit: (direction: ZoomDirection) => ({
    opacity: 0,
    scale: direction === "in" ? 1.05 : 0.93,
    y: direction === "in" ? -8 : 10,
  }),
};

const REDUCED_VARIANTS = {
  enter: { opacity: 0 },
  center: { opacity: 1 },
  exit: { opacity: 0 },
};

/**
 * Transición direccional con efecto zoom-in / zoom-out entre las pantallas de
 * acceso (`/login`, `/registro`, `/recuperar-acceso`).
 *
 * - Avanzar hacia Registro o Recuperación: zoom-in suave (la vista entra desde
 *   profundidad y la saliente se expande al desvanecerse).
 * - Volver a Iniciar sesión: zoom-out (regreso fluido al plano principal).
 * - Respeta `prefers-reduced-motion` sustituyendo la escala por fundido suave.
 */
export const AuthRouteTransition: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className }) => {
  const pathname = usePathname();
  const reduce = useReducedMotion();

  const [prevPath, setPrevPath] = useState(pathname);
  const [direction, setDirection] = useState<ZoomDirection>("in");

  if (pathname !== prevPath) {
    const nextDepth = getAuthRouteDepth(pathname);
    const prevDepth = getAuthRouteDepth(prevPath);
    setDirection(nextDepth >= prevDepth ? "in" : "out");
    setPrevPath(pathname);
  }

  return (
    <div className={cn("relative w-full", className)}>
      <AnimatePresence mode="wait" initial={false} custom={direction}>
        <motion.div
          key={pathname}
          custom={direction}
          variants={reduce ? REDUCED_VARIANTS : ZOOM_VARIANTS}
          initial="enter"
          animate="center"
          exit="exit"
          transition={
            reduce
              ? { duration: 0.16, ease: "easeOut" }
              : {
                  opacity: { duration: 0.24, ease: EASE_FLUID },
                  scale: { duration: 0.34, ease: EASE_FLUID },
                  y: { duration: 0.34, ease: EASE_FLUID },
                }
          }
          className="w-full will-change-transform"
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
