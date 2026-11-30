"use client";

import React, { useCallback, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { X } from "@/components/ui/Icons";
import { usePresence } from "@/lib/hooks";
import { toFieldId } from "@/lib/fieldId";

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: "sm" | "md" | "lg" | "xl" | "full";
  className?: string;
  /** Oculta la X de cierre (flujos que exigen una decisión explícita). */
  hideCloseButton?: boolean;
}

const SIZE_STYLES: Record<NonNullable<ModalProps["size"]>, string> = {
  sm: "sm:max-w-md",
  md: "sm:max-w-lg",
  lg: "sm:max-w-2xl",
  xl: "sm:max-w-4xl",
  full: "sm:max-w-[min(95vw,80rem)] sm:h-[90vh]",
};

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

const EXIT_MS = 180;

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  description,
  children,
  footer,
  size = "md",
  className,
  hideCloseButton = false,
}) => {
  const { shouldRender, state } = usePresence(isOpen, EXIT_MS);
  const dialogRef = useRef<HTMLDivElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);

  const titleId = typeof title === "string" ? toFieldId(title, "dialogo") : undefined;

  /* Cierre con Escape + ciclo de foco contenido en el diálogo (WCAG 2.2). */
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        onClose();
        return;
      }

      if (event.key !== "Tab" || !dialogRef.current) return;

      const focusables = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)
      ).filter((element) => element.offsetParent !== null);

      if (focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    },
    [onClose]
  );

  useEffect(() => {
    if (!isOpen) return;

    restoreFocusRef.current = document.activeElement as HTMLElement | null;

    const { overflow, paddingRight } = document.body.style;
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    if (scrollbar > 0) document.body.style.paddingRight = `${scrollbar}px`;

    window.addEventListener("keydown", handleKeyDown, true);

    // Enfoca el primer control útil del diálogo tras la animación de entrada.
    const focusTimer = setTimeout(() => {
      const target = dialogRef.current?.querySelector<HTMLElement>(FOCUSABLE);
      (target ?? dialogRef.current)?.focus();
    }, 60);

    return () => {
      document.body.style.overflow = overflow;
      document.body.style.paddingRight = paddingRight;
      window.removeEventListener("keydown", handleKeyDown, true);
      clearTimeout(focusTimer);
      restoreFocusRef.current?.focus?.();
    };
  }, [isOpen, handleKeyDown]);

  if (!shouldRender) return null;

  const isLeaving = state === "leaving";

  return (
    <div
      className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-6"
      role="presentation"
    >
      {/* Velo: oscurece y desenfoca con vibrancia tipo macOS / iPadOS */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className={cn(
          "fixed inset-0 bg-scrim backdrop-blur-xs transition-opacity duration-300 ease-[var(--ease-apple-fluid)]",
          isLeaving ? "opacity-0" : "opacity-100"
        )}
        style={{ opacity: state === "entering" ? 0 : undefined }}
      />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={cn(
          "relative z-10 flex max-h-[92vh] w-full flex-col overflow-hidden border border-border bg-surface shadow-e3 focus:outline-none",
          "rounded-t-dialog sm:rounded-dialog",
          "transition-[opacity,transform] duration-320 ease-[var(--ease-apple-fluid)]",
          isLeaving
            ? "translate-y-4 scale-[0.96] opacity-0"
            : state === "entering"
              ? "translate-y-4 scale-[0.96] opacity-0"
              : "translate-y-0 scale-100 opacity-100",
          SIZE_STYLES[size],
          className
        )}
      >
        {/* Asa de arrastre en móvil: señala que es una hoja inferior */}
        <div
          aria-hidden="true"
          className="mx-auto mt-2.5 h-1 w-10 shrink-0 rounded-full bg-border-strong sm:hidden"
        />

        {(title || description || !hideCloseButton) && (
          <header className="flex items-start justify-between gap-4 border-b border-border-subtle px-5 py-4 sm:px-6">
            <div className="min-w-0 space-y-1">
              {title && (
                <h2
                  id={titleId}
                  className="font-display text-lg leading-tight font-semibold tracking-[-0.018em] text-heading"
                >
                  {title}
                </h2>
              )}
              {description && (
                <p className="text-xs leading-relaxed text-text-secondary">
                  {description}
                </p>
              )}
            </div>

            {!hideCloseButton && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar"
                className="-mt-1 -mr-1.5 grid size-9 shrink-0 cursor-pointer place-items-center rounded-control text-text-tertiary transition-colors duration-150 hover:bg-surface-sunken hover:text-text-primary"
              >
                <X className="size-4.5" />
              </button>
            )}
          </header>
        )}

        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5 sm:px-6">
          {children}
        </div>

        {footer && (
          <footer className="flex shrink-0 flex-col-reverse items-stretch gap-2.5 border-t border-border-subtle bg-surface-muted/70 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-end sm:px-6">
            {footer}
          </footer>
        )}
      </div>
    </div>
  );
};
