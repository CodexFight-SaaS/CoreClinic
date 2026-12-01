import React from "react";
import { Breadcrumbs } from "../Breadcrumbs";
import { BreadcrumbItem } from "@/types/common";
import { AtmosphericField } from "@/components/motion";
import { cn } from "@/lib/utils";

export interface PageHeaderProps {
  title: string;
  description?: string;
  breadcrumbs?: BreadcrumbItem[];
  actions?: React.ReactNode;
  badge?: React.ReactNode;
  /** Etiqueta de contexto sobre el título (servicio, sede, turno). */
  eyebrow?: string;
  /**
   * Retira la luz de fondo. Para encabezados embebidos en una tarjeta o en
   * cualquier sitio donde ya haya una superficie propia.
   */
  plain?: boolean;
  className?: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  description,
  breadcrumbs,
  actions,
  badge,
  eyebrow,
  plain = false,
  className,
}) => (
  <header
    className={cn("animate-fade-in-down relative isolate space-y-3", className)}
  >
    {/* La luz se desborda del encabezado para que no se lea como una caja.
        El contenedor lleva las negativas y el campo vive a `inset-0` dentro:
        así no hay dos reglas de posición compitiendo por el mismo lado. */}
    {!plain && (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-14 -right-8 -bottom-6 -left-8 -z-10 overflow-hidden sm:-right-12 sm:-left-12"
      >
        <AtmosphericField intensity="subtle" tone="canvas" />
      </div>
    )}

    {breadcrumbs && <Breadcrumbs items={breadcrumbs} />}

    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0 space-y-1.5">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}

        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <h1 className="font-display text-[1.75rem] leading-[1.1] font-semibold tracking-[-0.025em] text-heading sm:text-[2rem]">
            {title}
          </h1>
          {badge}
        </div>

        {description && (
          <p className="max-w-2xl text-sm leading-relaxed text-text-secondary">
            {description}
          </p>
        )}
      </div>

      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>
      )}
    </div>
  </header>
);
