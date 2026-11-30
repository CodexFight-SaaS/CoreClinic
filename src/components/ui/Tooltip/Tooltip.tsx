"use client";

import React from "react";
import {
  autoUpdate,
  flip,
  offset,
  shift,
  useDismiss,
  useFloating,
  useFocus,
  useHover,
  useInteractions,
  useRole,
  useTransitionStatus,
  FloatingPortal,
} from "@floating-ui/react";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface TooltipProps {
  content: React.ReactNode;
  children: React.ReactNode;
  side?: "top" | "bottom";
  className?: string;
}

/**
 * Pista contextual con Floating UI: se posiciona fuera del overflow del
 * sidebar, voltea si no cabe y responde a hover y a foco de teclado.
 */
export const Tooltip: React.FC<TooltipProps> = ({
  content,
  children,
  side = "top",
  className,
}) => {
  const reduce = useReducedMotion();
  const [open, setOpen] = React.useState(false);
  const duration = reduce ? 0 : 140;

  const { refs, floatingStyles, context } = useFloating({
    open,
    onOpenChange: setOpen,
    placement: side,
    strategy: "fixed",
    middleware: [offset(8), flip({ padding: 8 }), shift({ padding: 8 })],
    whileElementsMounted: autoUpdate,
  });

  const hover = useHover(context, {
    move: false,
    delay: { open: reduce ? 0 : 280, close: 60 },
  });
  const focus = useFocus(context);
  const dismiss = useDismiss(context);
  const role = useRole(context, { role: "tooltip" });
  const { getReferenceProps, getFloatingProps } = useInteractions([
    hover,
    focus,
    dismiss,
    role,
  ]);
  const { isMounted, status } = useTransitionStatus(context, { duration });

  return (
    <>
      <span
        ref={refs.setReference}
        className={cn("inline-flex", className)}
        {...getReferenceProps()}
      >
        {children}
      </span>

      {isMounted && (
        <FloatingPortal>
          <span
            // Callback ref de Floating UI: se asigna en el render a propósito.
            // eslint-disable-next-line react-hooks/refs
            ref={refs.setFloating}
            {...getFloatingProps({
              style: { ...floatingStyles, transitionDuration: `${duration}ms` },
            })}
            className={cn(
              // El panel de tinta es deliberado: sobre un lienzo blanco una
              // pista blanca no se despega del fondo. Lo que se alinea con el
              // resto del tema es la elevación (--overlay-shadow) y el canto,
              // un filo interior claro en vez del borde gris que antes dejaba
              // un halo alrededor del chip oscuro.
              "z-[70] w-max max-w-56 rounded-control bg-panel-ink px-2 py-1 text-[0.6875rem] leading-snug font-medium text-on-panel-ink",
              "shadow-[var(--overlay-shadow)] ring-1 ring-white/10 ring-inset",
              "transition-[opacity,transform] ease-out",
              status === "open"
                ? "scale-100 opacity-100"
                : "scale-95 opacity-0"
            )}
          >
            {content}
          </span>
        </FloatingPortal>
      )}
    </>
  );
};
