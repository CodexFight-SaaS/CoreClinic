"use client";

import React, { useCallback, useState } from "react";
import { cn } from "@/lib/utils";
import { useDismissable, usePresence } from "@/lib/hooks";

export interface DropdownItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  danger?: boolean;
  disabled?: boolean;
  /** Separador antes de este elemento. */
  separated?: boolean;
  /** Encabezado de grupo no accionable. */
  heading?: boolean;
  onClick?: () => void;
}

export interface DropdownProps {
  trigger: React.ReactNode;
  items: DropdownItem[];
  align?: "left" | "right";
  className?: string;
  label?: string;
}

export const Dropdown: React.FC<DropdownProps> = ({
  trigger,
  items,
  align = "right",
  className,
  label = "Abrir menú",
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const close = useCallback(() => setIsOpen(false), []);
  const containerRef = useDismissable<HTMLDivElement>(isOpen, close);
  const { shouldRender, state } = usePresence(isOpen, 150);

  return (
    <div ref={containerRef} className="relative inline-block text-left">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label={label}
        onClick={() => setIsOpen((open) => !open)}
        className="cursor-pointer rounded-control"
      >
        {trigger}
      </button>

      {shouldRender && (
        <div
          role="menu"
          className={cn(
            "absolute z-50 mt-2 w-60 overflow-hidden rounded-card border border-border bg-surface/95 p-1 shadow-e3 backdrop-blur-xl",
            align === "right" ? "right-0 origin-top-right" : "left-0 origin-top-left",
            "transition-[opacity,transform] duration-240 ease-[var(--ease-apple-fluid)]",
            state === "open"
              ? "translate-y-0 scale-100 opacity-100"
              : "-translate-y-1 scale-[0.95] opacity-0",
            className
          )}
        >
          {items.map((item) =>
            item.heading ? (
              <p
                key={item.id}
                className="eyebrow px-2.5 pt-2.5 pb-1.5"
              >
                {item.label}
              </p>
            ) : (
              <React.Fragment key={item.id}>
                {item.separated && (
                  <div
                    role="separator"
                    className="my-1 h-px bg-border-subtle"
                  />
                )}
                <button
                  type="button"
                  role="menuitem"
                  disabled={item.disabled}
                  onClick={() => {
                    if (item.disabled) return;
                    item.onClick?.();
                    close();
                  }}
                  className={cn(
                    "flex w-full cursor-pointer items-center gap-2.5 rounded-chip px-2.5 py-2 text-left text-xs font-medium transition-colors duration-150",
                    item.danger
                      ? "text-critical-ink hover:bg-critical-tint"
                      : "text-text-primary hover:bg-surface-sunken",
                    item.disabled && "cursor-not-allowed opacity-45"
                  )}
                >
                  {item.icon && (
                    <span
                      className={cn(
                        "inline-flex size-4 shrink-0",
                        item.danger ? "text-critical" : "text-text-tertiary"
                      )}
                    >
                      {item.icon}
                    </span>
                  )}
                  <span className="truncate">{item.label}</span>
                </button>
              </React.Fragment>
            )
          )}
        </div>
      )}
    </div>
  );
};
