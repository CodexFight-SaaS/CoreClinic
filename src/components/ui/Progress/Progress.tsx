import React from "react";
import { cn } from "@/lib/utils";

export interface ProgressProps {
  /** 0–100. Omitirlo produce una barra indeterminada. */
  value?: number;
  label?: string;
  tone?: "primary" | "stable" | "caution" | "critical";
  size?: "sm" | "md";
  className?: string;
}

const TONE_STYLES = {
  primary: "bg-primary",
  stable: "bg-stable",
  caution: "bg-caution",
  critical: "bg-critical",
};

export const Progress: React.FC<ProgressProps> = ({
  value,
  label,
  tone = "primary",
  size = "md",
  className,
}) => {
  const isIndeterminate = value === undefined;
  const clamped = Math.max(0, Math.min(100, value ?? 0));

  return (
    <div className={cn("w-full space-y-1.5", className)}>
      {label && (
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-xs font-medium text-text-secondary">{label}</span>
          {!isIndeterminate && (
            <span className="num text-xs font-semibold text-text-primary">
              {clamped.toFixed(0)}%
            </span>
          )}
        </div>
      )}

      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={isIndeterminate ? undefined : clamped}
        aria-label={label}
        className={cn(
          "w-full overflow-hidden rounded-full bg-surface-sunken",
          size === "sm" ? "h-1" : "h-1.5",
          isIndeterminate && "sweep-bar"
        )}
      >
        {!isIndeterminate && (
          <div
            className={cn(
              "h-full rounded-full transition-[width] duration-500 ease-out-quint",
              TONE_STYLES[tone]
            )}
            style={{ width: `${clamped}%` }}
          />
        )}
      </div>
    </div>
  );
};
