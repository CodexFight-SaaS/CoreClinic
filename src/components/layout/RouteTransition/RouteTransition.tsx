"use client";

import React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { EASE_FLUID } from "@/lib/motion";

/**
 * Barra de progreso de navegación.
 * Se dispara al cambiar de ruta y se completa al montar la nueva pantalla:
 * comunica causalidad ("tu clic está en curso") sin bloquear la interfaz.
 */
export const RouteProgress: React.FC = () => {
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const previous = React.useRef(pathname);
  const [phase, setPhase] = React.useState<"idle" | "loading" | "done">("idle");

  React.useEffect(() => {
    if (previous.current === pathname) return;
    previous.current = pathname;

    setPhase("loading");
    const toDone = setTimeout(() => setPhase("done"), reduce ? 0 : 240);
    const toIdle = setTimeout(() => setPhase("idle"), reduce ? 0 : 620);

    return () => {
      clearTimeout(toDone);
      clearTimeout(toIdle);
    };
  }, [pathname, reduce]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[100] h-0.5"
    >
      <motion.div
        className="h-full origin-left bg-primary"
        initial={false}
        animate={{
          scaleX: phase === "idle" ? 0 : phase === "loading" ? 0.38 : 1,
          opacity: phase === "done" || phase === "idle" ? 0 : 1,
        }}
        transition={{
          duration: reduce ? 0.01 : phase === "loading" ? 0.22 : 0.34,
          ease: EASE_FLUID,
        }}
      />
    </div>
  );
};

/**
 * Entrada de pantalla. Cada ruta aparece con un desplazamiento corto;
 * el contenido no espera a una salida larga para seguir siendo usable.
 */
export const RouteTransition: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className }) => {
  const pathname = usePathname();
  const reduce = useReducedMotion();

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={pathname}
        className={cn(className)}
        initial={reduce ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={reduce ? { opacity: 0 } : { opacity: 0, y: -4 }}
        transition={{ duration: reduce ? 0.01 : 0.28, ease: EASE_FLUID }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
};
