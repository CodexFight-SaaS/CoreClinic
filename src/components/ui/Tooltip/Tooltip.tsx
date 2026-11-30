import React from "react";
import { cn } from "@/lib/utils";

export interface TooltipProps {
  content: React.ReactNode;
  children: React.ReactNode;
  side?: "top" | "bottom";
  className?: string;
}

/**
 * Pista contextual sólo CSS: aparece con hover y con foco de teclado, de modo
 * que no depende del puntero.
 */
export const Tooltip: React.FC<TooltipProps> = ({
  content,
  children,
  side = "top",
  className,
}) => (
  <span className={cn("group/tip relative inline-flex", className)}>
    {children}
    <span
      role="tooltip"
      className={cn(
        "pointer-events-none absolute left-1/2 z-60 w-max max-w-56 -translate-x-1/2 rounded-chip border border-border bg-panel-ink px-2 py-1 text-[0.6875rem] leading-snug font-medium text-on-panel-ink shadow-e2",
        "scale-95 opacity-0 transition-[opacity,transform] duration-150 ease-out-quint",
        "group-hover/tip:scale-100 group-hover/tip:opacity-100",
        "group-focus-within/tip:scale-100 group-focus-within/tip:opacity-100",
        side === "top" ? "bottom-full mb-1.5" : "top-full mt-1.5"
      )}
    >
      {content}
    </span>
  </span>
);
