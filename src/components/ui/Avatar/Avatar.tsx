import React from "react";
import { cn } from "@/lib/utils";

export interface AvatarProps {
  name: string;
  size?: "xs" | "sm" | "md" | "lg";
  tone?: "brand" | "ink" | "quiet";
  className?: string;
}

const SIZE_STYLES = {
  xs: "size-6 text-[0.625rem]",
  sm: "size-8 text-xs",
  md: "size-10 text-sm",
  lg: "size-12 text-base",
};

const TONE_STYLES = {
  brand: "bg-primary-soft text-primary-deep ring-primary-line",
  ink: "bg-surface-sunken text-text-secondary ring-border",
  quiet: "bg-surface-muted text-text-tertiary ring-border-subtle",
};

/** Iniciales del profesional o paciente. Evita avatares de archivo genéricos. */
export function getInitials(name: string): string {
  return name
    .replace(/^(Dra?\.|Lic\.|Enf\.|Mtra?\.)\s*/i, "")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] ?? "")
    .join("")
    .toUpperCase();
}

export const Avatar: React.FC<AvatarProps> = ({
  name,
  size = "md",
  tone = "brand",
  className,
}) => (
  <span
    aria-hidden="true"
    title={name}
    className={cn(
      "grid shrink-0 place-items-center rounded-full font-semibold ring-1 select-none",
      SIZE_STYLES[size],
      TONE_STYLES[tone],
      className
    )}
  >
    {getInitials(name)}
  </span>
);
