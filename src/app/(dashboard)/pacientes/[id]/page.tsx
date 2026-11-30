"use client";

import React from "react";
import { useParams } from "next/navigation";
import { FolderSearch } from "@/components/ui/Icons";
import { patientService } from "@/features/pacientes/services/patientService";
import {
  PatientRecordView,
  PatientRecordSkeleton,
} from "@/features/pacientes/components/PatientRecordView";
import { EmptyState } from "@/components/shared";
import { LinkButton } from "@/components/ui/Button";
import { useAsyncData } from "@/lib/hooks";

export default function PatientDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;

  /* El expediente vive en LocalStorage: se resuelve en cliente y se
     re-sincroniza ante cualquier escritura (estado, documentos, consulta). */
  const { data: patient, isLoading, reload } = useAsyncData(
    () => (id ? patientService.getPatientById(id) : Promise.resolve(null)),
    [id]
  );

  if (isLoading) return <PatientRecordSkeleton />;

  if (!patient) {
    return (
      <EmptyState
        icon={<FolderSearch className="size-5" />}
        title="Expediente no encontrado"
        description="El expediente solicitado no existe o fue retirado al restablecer los datos de la demostración."
        action={
          <LinkButton href="/pacientes" size="sm">
            Volver al directorio
          </LinkButton>
        }
      />
    );
  }

  return <PatientRecordView patient={patient} onRefresh={reload} />;
}
