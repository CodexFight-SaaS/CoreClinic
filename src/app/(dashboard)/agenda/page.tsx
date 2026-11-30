"use client";

import React from "react";
import { PageHeader } from "@/components/shared";
import { DailyScheduleView } from "@/features/agenda/components/DailyScheduleView";

export default function AgendaPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Operación de consultorios"
        title="Agenda clínica"
        description="Distribución de turnos por profesional y consultorio, con detección de conflictos de horario."
        breadcrumbs={[{ label: "Agenda clínica", current: true }]}
      />
      <DailyScheduleView />
    </div>
  );
}
