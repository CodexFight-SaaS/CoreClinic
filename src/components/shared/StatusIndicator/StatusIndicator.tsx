import React from "react";
import { cn } from "@/lib/utils";

export interface StatusIndicatorProps {
  status: "success" | "warning" | "danger" | "info" | "neutral";
  label?: string;
  pulse?: boolean;
  className?: string;
}

const DOT_STYLES = {
  success: "bg-stable",
  warning: "bg-caution",
  danger: "bg-critical",
  info: "bg-focus",
  neutral: "bg-quiet",
};

/**
 * Punto de estado operativo. El anillo expansivo sólo se usa cuando algo está
 * ocurriendo en vivo (consulta en curso, paciente llamado): si todo pulsara,
 * nada destacaría.
 */
export const StatusIndicator: React.FC<StatusIndicatorProps> = ({
  status,
  label,
  pulse = false,
  className,
}) => (
  <span className={cn("inline-flex items-center gap-2", className)}>
    <span className="relative flex size-2.5 shrink-0 items-center justify-center">
      {pulse && (
        <span
          aria-hidden="true"
          className={cn(
            "absolute inline-flex size-2.5 animate-pulse-ring rounded-full",
            DOT_STYLES[status]
          )}
        />
      )}
      <span
        aria-hidden="true"
        className={cn(
          "relative inline-flex size-2.5 rounded-full ring-2 ring-surface",
          DOT_STYLES[status]
        )}
      />
    </span>
    {label && (
      <span className="text-xs font-medium text-text-primary">{label}</span>
    )}
  </span>
);
