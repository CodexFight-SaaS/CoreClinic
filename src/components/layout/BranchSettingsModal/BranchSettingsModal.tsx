"use client";

import React, { useCallback } from "react";
import { Modal } from "@/components/ui/Modal";
import {
  BranchSettingsActions,
  BranchSettingsPanel,
  BranchSettingsStepper,
  useBranchSettings,
} from "@/features/settings";

export interface BranchSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

/**
 * Configuración de sede en contexto: abre sobre la pantalla actual para no
 * perder la jornada clínica. En móvil se presenta como hoja inferior y en
 * escritorio como diálogo de dos columnas con riel de pasos.
 */
export const BranchSettingsModal: React.FC<BranchSettingsModalProps> = ({
  isOpen,
  onClose,
}) => {
  const controller = useBranchSettings({ hydrateFromSaved: true });

  const handleClose = useCallback(() => {
    if (controller.isActivating) return;
    onClose();
  }, [controller.isActivating, onClose]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      size="2xl"
      title="Sede y consultorios"
      description="Ajuste la sede, los servicios, los consultorios y el equipo sin salir de su jornada."
      footer={
        <BranchSettingsActions controller={controller} onActivated={onClose} />
      }
    >
      <div className="space-y-5 lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:items-start lg:gap-6 lg:space-y-0">
        <div className="lg:sticky lg:top-0">
          <div className="lg:hidden">
            <BranchSettingsStepper
              variant="compact"
              step={controller.step}
              progress={controller.progress}
              onStepChange={controller.goTo}
            />
          </div>
          <div className="hidden lg:block">
            <BranchSettingsStepper
              variant="rail"
              step={controller.step}
              progress={controller.progress}
              onStepChange={controller.goTo}
            />
          </div>
        </div>

        <div className="min-w-0 lg:min-h-[26rem]">
          <BranchSettingsPanel controller={controller} showStepHeading />
        </div>
      </div>
    </Modal>
  );
};
