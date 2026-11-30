"use client";

import React from "react";
import { Modal as HeroModal } from "@heroui/react";
import { cn } from "@/lib/utils";
import { X } from "@/components/ui/Icons";
import { toFieldId } from "@/lib/fieldId";

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: "sm" | "md" | "lg" | "xl" | "2xl" | "full";
  className?: string;
  /** Oculta la X de cierre (flujos que exigen una decisión explícita). */
  hideCloseButton?: boolean;
  /** Nombre accesible cuando el diálogo no muestra un título propio. */
  ariaLabel?: string;
}

const SIZE_STYLES: Record<NonNullable<ModalProps["size"]>, string> = {
  sm: "sm:max-w-md",
  md: "sm:max-w-lg",
  lg: "sm:max-w-2xl",
  xl: "sm:max-w-4xl",
  "2xl": "sm:max-w-[min(95vw,68rem)]",
  full: "sm:max-w-[min(95vw,80rem)]",
};

/* -------------------------------------------------------------------------- */
/* Estilos · tema HeroUI "Blanco Premium"                                     */
/* -------------------------------------------------------------------------- */

/**
 * z-80 conserva el orden del sistema: menús flotantes por encima del diálogo
 * (un Select dentro del modal debe abrirse sobre él) y avisos por encima de
 * todo. HeroUI traería 100000 por defecto y hundiría los toasts.
 */
const BACKDROP = "z-[80] bg-scrim backdrop-blur-xs";

/** En móvil el diálogo se ancla abajo —hoja inferior—; en sm se centra. */
const CONTAINER = "w-full p-0 sm:w-full sm:p-6";

/**
 * `max-w-none` desactiva el tope de ancho que HeroUI pone en el diálogo según
 * su propia escala de tamaños: aquí el ancho lo fija el contenedor, con la
 * escala del producto (sm…full).
 */
const DIALOG =
  "flex max-h-[92vh] min-h-0 w-full max-w-none flex-col overflow-hidden border border-border bg-surface p-0 shadow-e3 outline-none " +
  "rounded-t-dialog sm:rounded-dialog";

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
  ariaLabel,
}) => {
  const titleId =
    typeof title === "string" ? toFieldId(title, "dialogo") : undefined;

  const handleOpenChange = React.useCallback(
    (open: boolean) => {
      if (!open) onClose();
    },
    [onClose]
  );

  return (
    <HeroModal.Backdrop
      className={BACKDROP}
      isDismissable
      isOpen={isOpen}
      variant="transparent"
      onOpenChange={handleOpenChange}
    >
      <HeroModal.Container
        className={cn(CONTAINER, size === "full" && "sm:h-[90vh]", SIZE_STYLES[size])}
        placement="auto"
      >
        <HeroModal.Dialog
          aria-label={titleId ? undefined : (ariaLabel ?? "Diálogo")}
          aria-labelledby={titleId}
          className={cn(DIALOG, size === "full" && "sm:h-full", className)}
        >
          {/* Asa de arrastre en móvil: señala que es una hoja inferior */}
          <div
            aria-hidden="true"
            className="mx-auto mt-2.5 h-1 w-10 shrink-0 rounded-full bg-border-strong sm:hidden"
          />

          {(title || description || !hideCloseButton) && (
            <header className="flex shrink-0 items-start justify-between gap-4 border-b border-border-subtle px-5 py-4 sm:px-6">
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
                <HeroModal.CloseTrigger
                  aria-label="Cerrar"
                  className="-mt-1 -mr-1.5 grid size-9 shrink-0 cursor-pointer place-items-center rounded-control text-text-tertiary outline-none transition-colors duration-150 hover:bg-surface-sunken hover:text-text-primary data-[focus-visible=true]:ring-[3px] data-[focus-visible=true]:ring-primary/15"
                >
                  <X className="size-4.5" />
                </HeroModal.CloseTrigger>
              )}
            </header>
          )}

          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-5 sm:px-6">
            {children}
          </div>

          {footer && (
            <footer className="flex shrink-0 flex-col-reverse items-stretch gap-2.5 border-t border-border-subtle bg-surface-muted/70 px-5 pt-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))] sm:flex-row sm:items-center sm:justify-end sm:px-6 sm:pb-3.5">
              {footer}
            </footer>
          )}
        </HeroModal.Dialog>
      </HeroModal.Container>
    </HeroModal.Backdrop>
  );
};
