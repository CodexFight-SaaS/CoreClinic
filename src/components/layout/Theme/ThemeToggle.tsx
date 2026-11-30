"use client";

import React from "react";
import { Monitor, Moon, Sun } from "@/components/ui/Icons";
import { cn } from "@/lib/utils";
import { useMounted } from "@/lib/hooks";
import { useTheme, type ThemeMode } from "./ThemeProvider";

const OPTIONS: Array<{
  value: ThemeMode;
  label: string;
  icon: React.ElementType;
}> = [
  { value: "light", label: "Tema claro", icon: Sun },
  { value: "system", label: "Seguir al sistema", icon: Monitor },
  { value: "dark", label: "Tema oscuro", icon: Moon },
];

export interface ThemeToggleProps {
  size?: "sm" | "md";
  className?: string;
}

/**
 * Conmutador de tema de tres estados. "Auto" sigue al sistema, que es lo que
 * espera quien ya tiene su equipo en modo oscuro por turno nocturno.
 * Hasta montar se renderiza el mismo marcado en servidor y cliente: la
 * preferencia vive en LocalStorage y sólo se conoce tras hidratar.
 */
export const ThemeToggle: React.FC<ThemeToggleProps> = ({
  size = "md",
  className,
}) => {
  const { mode, systemTheme, setMode } = useTheme();
  const mounted = useMounted();
  const activeIndex = Math.max(
    0,
    OPTIONS.findIndex((option) => option.value === mode)
  );

  return (
    <div
      role="radiogroup"
      aria-label="Tema de la interfaz"
      className={cn(
        "relative inline-grid shrink-0 grid-cols-3 rounded-control border border-border bg-surface-sunken p-0.5",
        className
      )}
    >
      {/* La pastilla sólo aparece una vez conocida la preferencia real. */}
      <span
        aria-hidden="true"
        className={cn(
          "apple-pill-glide pointer-events-none absolute top-0.5 bottom-0.5 left-0.5 rounded-chip border border-border-subtle bg-surface shadow-e1",
          mounted ? "opacity-100" : "opacity-0"
        )}
        style={{
          width: "calc((100% - 0.25rem) / 3)",
          transform: `translate3d(${activeIndex * 100}%, 0, 0)`,
        }}
      />

      {OPTIONS.map((option) => {
        const Icon = option.icon;
        const isActive = mounted && option.value === mode;
        const optionLabel =
          mounted && option.value === "system"
            ? `${option.label} (actualmente ${
                systemTheme === "dark" ? "oscuro" : "claro"
              })`
            : option.label;

        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={isActive}
            aria-label={optionLabel}
            title={optionLabel}
            onClick={() => setMode(option.value)}
            className={cn(
              "apple-press relative z-10 grid cursor-pointer place-items-center rounded-chip focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/35",
              size === "sm" ? "size-6" : "size-7",
              isActive
                ? "text-primary-deep"
                : "text-text-tertiary hover:text-text-primary"
            )}
          >
            <Icon className={size === "sm" ? "size-3.5" : "size-4"} />
          </button>
        );
      })}
    </div>
  );
};
