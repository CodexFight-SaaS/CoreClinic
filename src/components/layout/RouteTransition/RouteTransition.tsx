"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

/**
 * Barra de progreso de navegación.
 * Se dispara al cambiar de ruta y se completa al montar la nueva pantalla:
 * comunica causalidad ("tu clic está en curso") sin bloquear la interfaz.
 */
export const RouteProgress: React.FC = () => {
  const pathname = usePathname();
  const previous = useRef(pathname);
  const [phase, setPhase] = useState<"idle" | "loading" | "done">("idle");

  useEffect(() => {
    if (previous.current === pathname) return;
    previous.current = pathname;

    setPhase("loading");
    const toDone = setTimeout(() => setPhase("done"), 240);
    const toIdle = setTimeout(() => setPhase("idle"), 620);

    return () => {
      clearTimeout(toDone);
      clearTimeout(toIdle);
    };
  }, [pathname]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[100] h-0.5"
    >
      <div
        className={cn(
          "h-full origin-left bg-primary transition-[transform,opacity] ease-out-quint",
          phase === "idle" && "scale-x-0 opacity-0 duration-0",
          phase === "loading" && "scale-x-[0.35] opacity-100 duration-200",
          phase === "done" && "scale-x-100 opacity-0 duration-400"
        )}
      />
    </div>
  );
};

/**
 * Entrada de pantalla. La clave por ruta remonta el contenido para que cada
 * navegación se perciba como una transición y no como un salto.
 */
export const RouteTransition: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className }) => {
  const pathname = usePathname();

  return (
    <div key={pathname} className={cn("animate-fade-in-up", className)}>
      {children}
    </div>
  );
};
