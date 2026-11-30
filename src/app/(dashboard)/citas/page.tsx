"use client";

import React from "react";
import { PageHeader } from "@/components/shared";
import { AppointmentManagementView } from "@/features/agenda/components/AppointmentManagementView";

export default function CitasPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Control y trazabilidad"
        title="Gestión de citas"
        description="Registro de llegada, cambios de estado, reprogramación con detección de conflictos e historial de auditoría."
        breadcrumbs={[
          { label: "Agenda", href: "/agenda" },
          { label: "Citas", current: true },
        ]}
      />
      <AppointmentManagementView />
    </div>
  );
}
