"use client";

import React from "react";
import { cn } from "@/lib/utils";

export interface SegmentOption<T extends string> {
  value: T;
  label: string;
  icon?: React.ReactNode;
}

export interface SegmentedControlProps<T extends string> {
  options: SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  label?: string;
  size?: "sm" | "md";
  className?: string;
}

/** Conmutador compacto para cambios de vista (día/semana, lista/tarjetas). */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  label,
  size = "md",
  className,
}: SegmentedControlProps<T>) {
  const activeIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value)
  );

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn(
        "relative inline-grid shrink-0 rounded-control border border-border bg-surface-sunken p-1",
        className
      )}
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      <span
        aria-hidden="true"
        className="apple-pill-glide pointer-events-none absolute top-1 bottom-1 left-1 rounded-chip border border-border-subtle bg-surface shadow-e1"
        style={{
          width: `calc((100% - 0.5rem) / ${options.length})`,
          transform: `translate3d(${activeIndex * 100}%, 0, 0)`,
        }}
      />

      {options.map((option) => {
        const isActive = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={isActive}
            onClick={() => onChange(option.value)}
            className={cn(
              "apple-press relative z-10 inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-chip font-semibold whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/35",
              size === "sm" ? "h-7 px-2.5 text-xs" : "h-8 px-3.5 text-xs",
              isActive
                ? "text-primary-deep"
                : "text-text-secondary hover:text-text-primary"
            )}
          >
            {option.icon}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
