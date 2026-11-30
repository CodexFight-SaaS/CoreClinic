"use client";

import React from "react";
import { Modal } from "../Modal";
import { Button } from "../Button";
import { AlertTriangle, Info, ShieldAlert } from "@/components/ui/Icons";
import { cn } from "@/lib/utils";

export interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "danger" | "primary" | "warning";
  isLoading?: boolean;
  /** Consecuencia explícita de la acción, cuando no es reversible. */
  consequence?: string;
}

const VARIANT_CONFIG = {
  danger: {
    icon: ShieldAlert,
    box: "bg-critical-tint text-critical-ink border-critical-line",
    button: "danger" as const,
  },
  warning: {
    icon: AlertTriangle,
    box: "bg-caution-tint text-caution-ink border-caution-line",
    button: "primary" as const,
  },
  primary: {
    icon: Info,
    box: "bg-primary-light text-primary-deep border-primary-line",
    button: "primary" as const,
  },
};

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = "Confirmar",
  cancelLabel = "Cancelar",
  variant = "primary",
  isLoading = false,
  consequence,
}) => {
  const config = VARIANT_CONFIG[variant];
  const Icon = config.icon;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="sm"
      hideCloseButton
      /* El título vive dentro del cuerpo, junto al icono de variante, así que
         el diálogo necesita que se lo demos aparte como nombre accesible. */
      ariaLabel={title}
      footer={
        <>
          <Button
            variant="outline"
            onClick={onClose}
            disabled={isLoading}
            className="sm:w-auto"
          >
            {cancelLabel}
          </Button>
          <Button
            variant={config.button}
            onClick={onConfirm}
            isLoading={isLoading}
            className="sm:w-auto"
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="flex items-start gap-4">
        <span
          className={cn(
            "grid size-11 shrink-0 place-items-center rounded-card border",
            config.box
          )}
        >
          <Icon className="size-5" />
        </span>

        <div className="space-y-1.5 text-left">
          <h4 className="font-display text-base leading-snug font-semibold text-heading">
            {title}
          </h4>
          <p className="text-sm leading-relaxed text-text-secondary">{message}</p>
          {consequence && (
            <p className="mt-2 rounded-chip border border-caution-line bg-caution-tint px-2.5 py-1.5 text-xs leading-relaxed font-medium text-caution-ink">
              {consequence}
            </p>
          )}
        </div>
      </div>
    </Modal>
  );
};
