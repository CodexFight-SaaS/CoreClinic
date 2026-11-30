import React from "react";
import Link from "next/link";
import { ChevronRight, Home } from "@/components/ui/Icons";
import { BreadcrumbItem } from "@/types/common";
import { cn } from "@/lib/utils";

export interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
}

export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({
  items,
  className,
}) => (
  <nav
    aria-label="Ruta de navegación"
    className={cn("flex items-center text-xs text-text-tertiary", className)}
  >
    <ol className="flex flex-wrap items-center gap-x-1 gap-y-0.5">
      <li className="flex items-center">
        <Link
          href="/dashboard"
          className="inline-flex size-6 items-center justify-center rounded-chip transition-colors duration-150 hover:bg-surface-sunken hover:text-primary"
        >
          <Home className="size-3.5" />
          <span className="sr-only">Inicio</span>
        </Link>
      </li>

      {items.map((item, index) => (
        <li key={`${item.label}-${index}`} className="flex items-center gap-1">
          <ChevronRight
            aria-hidden="true"
            className="size-3 shrink-0 text-border-strong"
          />
          {item.href && !item.current ? (
            <Link
              href={item.href}
              className="max-w-44 truncate rounded-chip px-1 py-0.5 transition-colors duration-150 hover:text-primary"
            >
              {item.label}
            </Link>
          ) : (
            <span
              aria-current="page"
              className="max-w-52 truncate px-1 font-semibold text-text-secondary"
            >
              {item.label}
            </span>
          )}
        </li>
      ))}
    </ol>
  </nav>
);
