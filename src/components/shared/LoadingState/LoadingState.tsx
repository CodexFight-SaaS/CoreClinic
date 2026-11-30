import React from "react";
import { cn } from "@/lib/utils";
import { PulseLine } from "@/components/ui/PulseLine";

export interface LoadingStateProps {
  message?: string;
  className?: string;
}

/**
 * Espera indeterminada con el latido en movimiento. Para contenido de forma
 * conocida se prefieren los esqueletos (`Skeleton*`), no este bloque.
 */
export const LoadingState: React.FC<LoadingStateProps> = ({
  message = "Cargando información clínica…",
  className,
}) => (
  <div
    role="status"
    aria-live="polite"
    className={cn(
      "flex flex-col items-center justify-center gap-3 p-10 text-center",
      className
    )}
  >
    <div className="w-40">
      <PulseLine height={24} />
    </div>
    <p className="text-xs font-medium text-text-secondary">{message}</p>
  </div>
);
