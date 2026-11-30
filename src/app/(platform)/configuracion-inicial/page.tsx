"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { SectionHeading } from "@/components/clinical";
import {
  BRANCH_SETTINGS_STEPS,
  BranchSettingsActions,
  BranchSettingsPanel,
  BranchSettingsStepper,
  useBranchSettings,
} from "@/features/settings";

export default function ConfiguracionInicialPage() {
  const router = useRouter();
  const controller = useBranchSettings();

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <p className="eyebrow">Configuración institucional</p>
        <h1 className="font-display text-[1.75rem] leading-tight font-semibold tracking-[-0.028em] text-heading sm:text-[2rem]">
          Prepare su espacio clínico
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-text-secondary">
          Cuatro pasos para habilitar la agenda: sede, servicios, consultorios y
          equipo de trabajo.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* ---------------------------------------------- Riel de pasos */}
        <nav aria-label="Pasos de configuración" className="lg:col-span-4">
          <div className="lg:sticky lg:top-24">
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
        </nav>

        {/* ------------------------------------------------- Panel del paso */}
        <div className="lg:col-span-8">
          <Card className="overflow-visible">
            <div className="border-b border-border-subtle px-5 py-4">
              <SectionHeading
                eyebrow={`Paso ${controller.step} de ${BRANCH_SETTINGS_STEPS.length}`}
                title={controller.current.title}
                description={controller.current.description}
              />
            </div>

            <div className="p-5">
              <BranchSettingsPanel controller={controller} />
            </div>

            {/* ------------------------------------------------- Navegación */}
            <div className="border-t border-border-subtle bg-surface-muted/70 px-5 py-4">
              <BranchSettingsActions
                controller={controller}
                onActivated={() =>
                  router.push(
                    controller.user?.role === "recepcion"
                      ? "/recepcion"
                      : "/medico"
                  )
                }
              />
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
