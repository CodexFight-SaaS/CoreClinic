import React from "react";
import { cn } from "@/lib/utils";

export interface SectionHeadingProps {
  title: string;
  /** Etiqueta superior en versalitas: agrupa sin añadir otra tarjeta. */
  eyebrow?: string;
  description?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

/**
 * Encabezado de sección. Agrupa contenido mediante jerarquía tipográfica y
 * espacio en blanco en lugar de envolver todo en un contenedor más.
 */
export const SectionHeading: React.FC<SectionHeadingProps> = ({
  title,
  eyebrow,
  description,
  icon,
  action,
  className,
}) => (
  <div
    className={cn(
      "flex flex-wrap items-end justify-between gap-x-4 gap-y-2",
      className
    )}
  >
    <div className="min-w-0 space-y-1">
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h2 className="font-display flex items-center gap-2 text-base leading-tight font-semibold tracking-[-0.015em] text-heading">
        {icon && <span className="text-primary">{icon}</span>}
        {title}
      </h2>
      {description && (
        <p className="text-xs leading-relaxed text-text-secondary">
          {description}
        </p>
      )}
    </div>
    {action && <div className="shrink-0">{action}</div>}
  </div>
);
