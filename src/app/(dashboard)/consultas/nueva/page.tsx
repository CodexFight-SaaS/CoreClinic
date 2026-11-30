"use client";

import React, { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { UserSearch } from "@/components/ui/Icons";
import { patientService } from "@/features/pacientes/services/patientService";
import { consultationService } from "@/features/consultas/services/consultationService";
import { ConsultationWorkspace } from "@/features/consultas/components/ConsultationWorkspace";
import { EmptyState } from "@/components/shared";
import { LinkButton } from "@/components/ui/Button";
import { SkeletonRows } from "@/components/ui/Skeleton";
import { useSession } from "@/features/auth/context";
import type { Patient } from "@/features/pacientes/types";
import type { ClinicalConsultation } from "@/features/consultas/types";

type LoadState =
  | { phase: "loading" }
  | { phase: "ready"; patient: Patient; consultation: ClinicalConsultation }
  | { phase: "empty" };

export default function NuevaConsultaPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isReady } = useSession();

  const patientId = searchParams.get("patientId") ?? undefined;
  const appointmentId = searchParams.get("appointmentId") ?? undefined;

  const [state, setState] = useState<LoadState>({ phase: "loading" });

  /**
   * Resuelve el paciente, lo pasa a "En consulta" y abre (o retoma) su
   * consulta activa. Todo ocurre en cliente porque los datos del demo viven
   * en LocalStorage.
   */
  useEffect(() => {
    if (!isReady) return;
    let active = true;

    const open = async () => {
      const all = await patientService.getPatients();
      const target =
        (patientId && (await patientService.getPatientById(patientId))) ||
        all.find((item) => item.status === "En espera") ||
        all[0];

      if (!target) {
        if (active) setState({ phase: "empty" });
        return;
      }

      if (target.status === "En espera") {
        await patientService.updatePatientStatus(target.id, "En consulta");
      }

      const consultation =
        await consultationService.getOrCreateActiveConsultation({
          id: target.id,
          name: `${target.firstName} ${target.lastName}`,
          recordNumber: target.recordNumber,
          appointmentId,
          doctorName: user?.role === "medico" ? user.name : undefined,
          office: user?.branchName,
        });

      const fresh = (await patientService.getPatientById(target.id)) ?? target;
      if (active) setState({ phase: "ready", patient: fresh, consultation });
    };

    void open();
    return () => {
      active = false;
    };
  }, [patientId, appointmentId, isReady, user, router]);

  if (state.phase === "loading") {
    return (
      <div className="space-y-5">
        <div className="skeleton h-14 rounded-panel" />
        <div className="skeleton h-28 rounded-panel" />
        <SkeletonRows rows={4} />
      </div>
    );
  }

  if (state.phase === "empty") {
    return (
      <EmptyState
        icon={<UserSearch className="size-5" />}
        title="No hay pacientes disponibles"
        description="Registre un paciente en el directorio para poder iniciar una consulta clínica."
        action={
          <LinkButton href="/pacientes" size="sm">
            Ir al directorio
          </LinkButton>
        }
      />
    );
  }

  return (
    <ConsultationWorkspace
      key={state.consultation.id}
      initialConsultation={state.consultation}
      patient={state.patient}
    />
  );
}
