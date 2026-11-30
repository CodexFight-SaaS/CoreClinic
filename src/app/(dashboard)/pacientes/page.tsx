"use client";

import React from "react";
import { PageHeader } from "@/components/shared";
import { PatientDirectory } from "@/features/pacientes/components/PatientDirectory";

export default function PacientesPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Expedientes clínicos"
        title="Directorio de pacientes"
        description="Búsqueda, alta y acceso al expediente completo: datos demográficos, antecedentes, alergias y estudios."
        breadcrumbs={[{ label: "Directorio de pacientes", current: true }]}
      />
      <PatientDirectory />
    </div>
  );
}
