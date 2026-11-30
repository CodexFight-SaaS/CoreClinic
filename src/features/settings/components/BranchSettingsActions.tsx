"use client";

import React from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Save,
} from "@/components/ui/Icons";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { BRANCH_SETTINGS_STEPS } from "../constants";
import type { BranchSettingsController } from "../hooks/useBranchSettings";

export interface BranchSettingsActionsProps {
  controller: BranchSettingsController;
  /** Se dispara sólo después de guardar y activar correctamente. */
  onActivated?: () => void;
  className?: string;
}

/**
 * Navegación inferior del asistente, compartida por la página y la modal.
 * En móvil ocupa dos filas: borrador arriba y Anterior/Continuar abajo, para
 * no robar altura útil al formulario dentro de la hoja inferior.
 */
export const BranchSettingsActions: React.FC<BranchSettingsActionsProps> = ({
  controller,
  onActivated,
  className,
}) => {
  const { step, isActivating, previous, next, saveDraft, activate } =
    controller;

  const handleActivate = async () => {
    const activated = await activate();
    if (activated) onActivated?.();
  };

  return (
    <div
      className={cn(
        "grid w-full grid-cols-2 gap-2.5 sm:flex sm:items-center sm:justify-between",
        className
      )}
    >
      <Button
        variant="ghost"
        onClick={previous}
        disabled={step === 1}
        leftIcon={<ArrowLeft className="size-4" />}
        className="order-2 h-11 w-full justify-self-start sm:order-none sm:mr-auto sm:h-10 sm:w-auto"
      >
        Anterior
      </Button>

      <Button
        variant="outline"
        onClick={saveDraft}
        leftIcon={<Save className="size-4" />}
        className="order-1 col-span-2 h-10 text-xs sm:order-none sm:col-span-1 sm:w-auto sm:text-sm"
      >
        Guardar borrador
      </Button>

      {step < BRANCH_SETTINGS_STEPS.length ? (
        <Button
          onClick={next}
          rightIcon={<ArrowRight className="size-4" />}
          className="order-3 h-11 w-full justify-self-end sm:order-none sm:h-10 sm:w-auto"
        >
          Continuar
        </Button>
      ) : (
        <Button
          onClick={handleActivate}
          isLoading={isActivating}
          leftIcon={<CheckCircle2 className="size-4" />}
          className="order-3 h-11 w-full justify-self-end sm:order-none sm:h-10 sm:w-auto"
        >
          <span className="sm:hidden">Activar</span>
          <span className="hidden sm:inline">Activar espacio clínico</span>
        </Button>
      )}
    </div>
  );
};
