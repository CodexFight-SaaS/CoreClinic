import React from "react";
import { cn } from "@/lib/utils";
import { PulseLine } from "@/components/ui/PulseLine";

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  /** Qué ocurrió, por qué está vacío y cuál es el siguiente paso. */
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

/**
 * Estado vacío con la línea de pulso en reposo: comunica "sin actividad" en el
 * lenguaje del propio dominio, en lugar de un icono genérico en un círculo.
 */
export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  action,
  className,
}) => (
  <div
    className={cn(
      "relative flex flex-col items-center justify-center rounded-card border border-border bg-surface px-6 py-10 text-center sm:py-12",
      className
    )}
  >
    <div className="relative flex w-full max-w-sm flex-col items-center">
      {icon ? (
        <span className="mb-3 grid size-10 place-items-center rounded-control border border-border bg-surface-muted text-text-tertiary">
          {icon}
        </span>
      ) : (
        <div className="mb-3.5 w-28 text-border-strong">
          <PulseLine height={18} still strokeWidth={1.5} />
        </div>
      )}

      <h3 className="font-display text-sm leading-snug font-semibold text-heading">
        {title}
      </h3>

      {description && (
        <p className="mt-1 text-xs leading-relaxed text-text-secondary">
          {description}
        </p>
      )}

      {action && <div className="mt-4">{action}</div>}
    </div>
  </div>
);
