import React from "react";
import { Breadcrumbs } from "../Breadcrumbs";
import { BreadcrumbItem } from "@/types/common";
import { cn } from "@/lib/utils";

export interface PageHeaderProps {
  title: string;
  description?: string;
  breadcrumbs?: BreadcrumbItem[];
  actions?: React.ReactNode;
  badge?: React.ReactNode;
  /** Etiqueta de contexto sobre el título (servicio, sede, turno). */
  eyebrow?: string;
  className?: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  description,
  breadcrumbs,
  actions,
  badge,
  eyebrow,
  className,
}) => (
  <header className={cn("animate-fade-in-down space-y-3", className)}>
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
