"use client";

import React, { useMemo } from "react";
import {
  CheckCircle2,
  ClipboardList,
  FileText,
  Play,
  Stethoscope,
  Clock,
} from "@/components/ui/Icons";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { LinkButton } from "@/components/ui/Button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/Tabs";
import { SkeletonRows } from "@/components/ui/Skeleton";
import { EmptyState, PageHeader } from "@/components/shared";
import {
  PatientIdentity,
  SectionHeading,
  StatusChip,
} from "@/components/clinical";
import { consultationService } from "../services/consultationService";
import { patientService } from "@/features/pacientes/services/patientService";
import { useAsyncData } from "@/lib/hooks";
import { getToday } from "@/lib/clinicalDate";
import { formatDate, pluralize } from "@/lib/utils";

export const ConsultationStationView: React.FC = () => {
  const today = getToday();

  const { data, isLoading } = useAsyncData(async () => {
    const [consultations, patients] = await Promise.all([
      consultationService.getConsultations(),
      patientService.getPatients(),
    ]);
    return { consultations, patients };
  }, []);

  const consultations = useMemo(() => data?.consultations ?? [], [data]);
  const patients = useMemo(() => data?.patients ?? [], [data]);

  const waiting = patients.filter((p) => p.status === "En espera");
  const inProgress = consultations.filter(
    (c) => c.status === "En progreso" || c.status === "Borrador"
  );
  const finished = consultations
    .filter((c) => c.status === "Finalizada")
    .sort((a, b) => (b.closedAt ?? "").localeCompare(a.closedAt ?? ""));

  const nextPatient = waiting[0];

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Estación de atención"
        title="Consultas médicas"
        description="Inicio y continuidad de la atención: notas de evolución, constantes vitales, diagnósticos y prescripción."
        breadcrumbs={[{ label: "Consultas médicas", current: true }]}
        actions={
          nextPatient ? (
            <LinkButton
              href={`/consultas/nueva?patientId=${nextPatient.id}`}
              leftIcon={<Stethoscope className="size-4" />}
            >
              Atender a {nextPatient.firstName}
            </LinkButton>
          ) : (
            <LinkButton
              href="/pacientes"
              variant="outline"
              leftIcon={<ClipboardList className="size-4" />}
            >
              Elegir paciente
            </LinkButton>
          )
        }
      />

      {/* ------------------------------------- Sala de espera como fila viva */}
      <section className="space-y-3">
        <SectionHeading
          eyebrow="Cola de atención"
          title="Sala de espera"
          icon={<Clock className="size-4" />}
          description="Pacientes que ya registraron su llegada en recepción."
          action={
            waiting.length > 0 ? (
              <Badge variant="warning" size="sm" pill dot>
                {waiting.length} en espera
              </Badge>
            ) : undefined
          }
        />

        {isLoading ? (
          <div className="skeleton h-28 rounded-card" />
        ) : waiting.length === 0 ? (
          <div className="rounded-card border border-dashed border-border-strong bg-surface px-4 py-6 text-center text-xs text-text-secondary">
            No hay pacientes en sala de espera. La cola se llena cuando
            recepción registra una llegada.
          </div>
        ) : (
          /* Riel horizontal: la cola se lee en orden, como la sala real */
          <ul className="no-scrollbar -mx-1 flex gap-3 overflow-x-auto px-1 pb-1">
            {waiting.map((patient, index) => (
              <li
                key={patient.id}
                className="stagger w-[17rem] shrink-0"
                style={{ "--i": index } as React.CSSProperties}
              >
                <Card
                  rail={index === 0 ? "caution" : "quiet"}
                  className="flex h-full flex-col justify-between gap-3 p-4 pl-5"
                >
                  <div className="space-y-2.5">
                    {index === 0 && (
                      <p className="eyebrow text-caution-ink">Siguiente</p>
                    )}
                    <PatientIdentity
                      name={`${patient.firstName} ${patient.lastName}`}
                      recordNumber={patient.recordNumber}
                      meta={patient.assignedService}
                      href={`/pacientes/${patient.id}`}
                      allergyCount={patient.allergies.length}
                      allergySummary={patient.allergies
                        .map((a) => `${a.substance} (${a.severity})`)
                        .join(" · ")}
                      size="sm"
                    />
                  </div>

                  <LinkButton
                    href={`/consultas/nueva?patientId=${patient.id}`}
                    size="sm"
                    variant={index === 0 ? "primary" : "outline"}
                    className="w-full"
                    leftIcon={<Play className="size-3.5" />}
                  >
                    Pasar a consulta
                  </LinkButton>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* ------------------------------------------- Trabajo clínico abierto */}
      <Tabs defaultValue="curso" className="space-y-4">
        <TabsList>
          <TabsTrigger
            value="curso"
            icon={<Stethoscope className="size-3.5" />}
            badge={
              inProgress.length > 0 ? (
                <Badge variant="primary" size="sm" pill>
                  {inProgress.length}
                </Badge>
              ) : undefined
            }
          >
            En curso
          </TabsTrigger>
          <TabsTrigger
            value="finalizadas"
            icon={<CheckCircle2 className="size-3.5" />}
            badge={
              finished.length > 0 ? (
                <Badge variant="neutral" size="sm" pill>
                  {finished.length}
                </Badge>
              ) : undefined
            }
          >
            Finalizadas
          </TabsTrigger>
        </TabsList>

        <TabsContent value="curso" className="space-y-2.5">
          {isLoading ? (
            <SkeletonRows rows={3} />
          ) : inProgress.length === 0 ? (
            <EmptyState
              title="Ninguna consulta abierta"
              description="Al llamar a un paciente se crea un borrador de consulta que podrá retomar en cualquier momento sin perder lo capturado."
              action={
                nextPatient ? (
                  <LinkButton
                    href={`/consultas/nueva?patientId=${nextPatient.id}`}
                    size="sm"
                  >
                    Iniciar con {nextPatient.firstName}
                  </LinkButton>
                ) : undefined
              }
            />
          ) : (
            inProgress.map((consultation, index) => (
              <Card
                key={consultation.id}
                rail="primary"
                className="stagger p-4 pl-5"
                style={{ "--i": index } as React.CSSProperties}
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <PatientIdentity
                        name={consultation.patientName}
                        recordNumber={consultation.patientRecordNumber}
                        href={`/pacientes/${consultation.patientId}`}
                        meta={`${consultation.specialty} · ${consultation.office}`}
                      />
                      <StatusChip
                        domain="consultation"
                        status={consultation.status}
                        dot
                      />
                    </div>

                    {consultation.reasonForVisit ? (
                      <p className="line-clamp-2 border-l-2 border-primary-line pl-3 text-xs leading-relaxed text-text-secondary italic">
                        {consultation.reasonForVisit}
                      </p>
                    ) : (
                      <p className="text-xs text-text-tertiary">
                        Sin motivo de consulta capturado todavía.
                      </p>
                    )}

                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-[0.6875rem] text-text-tertiary">
                      <span>
                        Diagnósticos:{" "}
                        <strong className="text-text-secondary">
                          {consultation.diagnoses.length}
                        </strong>
                      </span>
                      <span>
                        Prescripciones:{" "}
                        <strong className="text-text-secondary">
                          {consultation.prescriptions.length}
                        </strong>
                      </span>
                      <span>
                        Atiende:{" "}
                        <strong className="text-text-secondary">
                          {consultation.doctorName}
                        </strong>
                      </span>
                    </div>
                  </div>

                  <LinkButton
                    href={`/consultas/nueva?patientId=${consultation.patientId}`}
                    leftIcon={<Play className="size-4" />}
                  >
                    Continuar atención
                  </LinkButton>
                </div>
              </Card>
            ))
          )}
        </TabsContent>

        <TabsContent value="finalizadas" className="space-y-2.5">
          {isLoading ? (
            <SkeletonRows rows={3} />
          ) : finished.length === 0 ? (
            <EmptyState
              title="Aún no hay consultas cerradas"
              description="Las consultas firmadas aparecerán aquí con su diagnóstico principal y quedarán incorporadas al expediente del paciente."
            />
          ) : (
            finished.map((consultation, index) => {
              const closedToday =
                (consultation.closedAt ?? "").slice(0, 10) === today;

              return (
                <Card
                  key={consultation.id}
                  rail="stable"
                  className="stagger p-4 pl-5"
                  style={{ "--i": index } as React.CSSProperties}
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <PatientIdentity
                          name={consultation.patientName}
                          recordNumber={consultation.patientRecordNumber}
                          href={`/pacientes/${consultation.patientId}`}
                          meta={consultation.doctorName}
                        />
                        {closedToday && (
                          <Badge variant="success" size="sm" pill>
                            Cerrada hoy
                          </Badge>
                        )}
                      </div>

                      <p className="flex items-center gap-1.5 text-xs text-text-secondary">
                        <FileText className="size-3.5 shrink-0 text-text-tertiary" />
                        {consultation.diagnoses[0]?.description ??
                          "Consulta concluida sin diagnóstico codificado"}
                        {consultation.diagnoses[0]?.code && (
                          <span className="num rounded-chip border border-border bg-surface-muted px-1.5 py-px text-[0.625rem] font-semibold">
                            {consultation.diagnoses[0].code}
                          </span>
                        )}
                      </p>

                      <p className="num text-[0.6875rem] text-text-tertiary">
                        Cerrada el {formatDate(consultation.closedAt ?? consultation.dateTime)}
                        {consultation.prescriptions.length > 0 &&
                          ` · ${consultation.prescriptions.length} ${pluralize(
                            consultation.prescriptions.length,
                            "prescripción",
                            "prescripciones"
                          )}`}
                      </p>
                    </div>

                    <LinkButton
                      href={`/pacientes/${consultation.patientId}`}
                      variant="outline"
                    >
                      Ver expediente
                    </LinkButton>
                  </div>
                </Card>
              );
            })
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};
