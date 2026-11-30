import React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?:
    | "primary"
    | "secondary"
    | "success"
    | "warning"
    | "danger"
    | "info"
    | "neutral";
  size?: "sm" | "md";
  dot?: boolean;
  /** Insignia en forma de píldora. Reservada a estados, no por defecto. */
  pill?: boolean;
}

const VARIANT_STYLES: Record<NonNullable<BadgeProps["variant"]>, string> = {
  neutral: "bg-quiet-tint text-quiet-ink border-quiet-line",
  primary: "bg-primary-soft/70 text-primary-deep border-primary-line",
  secondary: "bg-ink-solid text-on-ink border-ink-solid",
  success: "bg-stable-tint text-stable-ink border-stable-line",
  warning: "bg-caution-tint text-caution-ink border-caution-line",
  danger: "bg-critical-tint text-critical-ink border-critical-line",
  info: "bg-focus-tint text-focus-ink border-focus-line",
};

const DOT_STYLES: Record<NonNullable<BadgeProps["variant"]>, string> = {
  neutral: "bg-quiet",
  primary: "bg-primary",
  secondary: "bg-on-ink",
  success: "bg-stable",
  warning: "bg-caution",
  danger: "bg-critical",
  info: "bg-focus",
};

export const Badge: React.FC<BadgeProps> = ({
  className,
  variant = "neutral",
  size = "md",
  dot = false,
  pill = false,
  children,
  ...props
}) => (
  <span
    className={cn(
      "inline-flex max-w-full items-center border font-semibold select-none",
      pill ? "rounded-full" : "rounded-chip",
      size === "sm"
        ? "gap-1.5 px-1.5 py-0.5 text-[0.6875rem] leading-4"
        : "gap-1.5 px-2 py-[0.1875rem] text-xs leading-5",
      VARIANT_STYLES[variant],
      className
    )}
    {...props}
  >
    {dot && (
      <span
        aria-hidden="true"
        className={cn("size-1.5 shrink-0 rounded-full", DOT_STYLES[variant])}
      />
    )}
    <span className="truncate">{children}</span>
  </span>
);
