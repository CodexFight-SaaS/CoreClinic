"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileCheck,
  FlaskConical,
  Play,
  Stethoscope,
} from "@/components/ui/Icons";
import { PageHeader, EmptyState } from "@/components/shared";
import { LinkButton } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { StatTile } from "@/components/ui/StatTile";
import { SkeletonRows, SkeletonStat } from "@/components/ui/Skeleton";
import { BorderBeam, ClinicalCarousel } from "@/components/motion";
import { DayLoadChart, buildDayLoad } from "@/components/charts/DayLoadChart";
import {
  DayTimeline,
  PatientIdentity,
  SectionHeading,
  StatusChip,
} from "@/components/clinical";
import { StatusIndicator } from "@/components/shared/StatusIndicator";
import { useSession } from "@/features/auth/context";
import type { Patient } from "@/features/pacientes/types";
import { appointmentService } from "@/features/agenda/services/appointmentService";
import { patientService } from "@/features/pacientes/services/patientService";
import { consultationService } from "@/features/consultas/services/consultationService";
import { ordersService } from "@/features/ordenes/services/ordersService";
import { useAsyncData } from "@/lib/hooks";
import { getToday } from "@/lib/clinicalDate";
import { getPriorityTone, TONE_SURFACE } from "@/lib/theme";
import { cn, pluralize } from "@/lib/utils";

export const MedicoDashboardView: React.FC = () => {
  const { user } = useSession();
  const today = getToday();

  const doctorId = useMemo(() => {
    const match = appointmentService
      .getDoctors()
      .find((doctor) => doctor.name === user?.name);
    return match?.id ?? "doc-1";
  }, [user?.name]);

  const { data, isLoading } = useAsyncData(
    async () => {
      const [appointments, patients, consultations, orders] = await Promise.all([
        appointmentService.getAppointments({ date: today, doctorId }),
        patientService.getPatients(),
        consultationService.getConsultations(),
        ordersService.getOrders({ doctorId }),
      ]);
      return { appointments, patients, consultations, orders };
    },
    [today, doctorId]
  );

  const appointments = data?.appointments ?? [];
  const patients = data?.patients ?? [];
  const consultations = data?.consultations ?? [];
  const orders = data?.orders ?? [];

  const waitingPatients = patients.filter((p) => p.status === "En espera");
  const inProgress = consultations.filter(
    (c) => c.status === "En progreso" || c.status === "Borrador"
  );
  const closedToday = consultations.filter(
    (c) => c.status === "Finalizada" && (c.closedAt ?? "").slice(0, 10) === today
  );
  const pendingOrders = orders.filter(
    (o) => o.status === "Pendiente" || o.status === "En proceso"
  );
  const availableResults = orders.filter((o) => o.resultAvailable);
  const nextPatient = waitingPatients[0];

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={`${user?.branchName ?? "Sede"} · Turno matutino`}
        title="Mi día"
        description="Prioridades clínicas de la jornada, pacientes en espera y resultados pendientes de revisión."
        badge={
          inProgress.length > 0 ? (
            <Badge variant="primary" size="sm" dot pill>
              {inProgress.length} {pluralize(inProgress.length, "consulta")} en
              curso
            </Badge>
          ) : undefined
        }
        actions={
          <LinkButton
            href="/agenda"
            variant="outline"
            leftIcon={<CalendarDays className="size-4" />}
          >
            Mi agenda
          </LinkButton>
        }
      />

      {/* --------------------- Jerarquía de 3 segundos: Siguiente paciente */}
      {isLoading ? (
        <div className="skeleton h-36 rounded-panel" />
      ) : waitingPatients.length > 1 ? (
        <section aria-labelledby="next-patient" className="space-y-3">
          <p
            id="next-patient"
            className="text-[0.6875rem] font-bold tracking-[0.08em] text-caution-ink uppercase"
          >
            Sala de espera
          </p>
          <ClinicalCarousel label="Pacientes en sala de espera">
            {waitingPatients.map((patient, index) => (
              <NextPatientCard
                key={patient.id}
                patient={patient}
                featured={index === 0}
              />
            ))}
          </ClinicalCarousel>
        </section>
      ) : nextPatient ? (
        <section aria-labelledby="next-patient">
          <NextPatientCard
            patient={nextPatient}
            featured
            headingId="next-patient"
            wide
          />
        </section>
      ) : (
        <EmptyState
          title="Sala de espera despejada"
          description="No hay pacientes aguardando atención en su consultorio. En cuanto recepción registre una llegada, aparecerá aquí."
          action={
            <LinkButton href="/agenda" variant="outline" size="sm">
              Revisar mi agenda
            </LinkButton>
          }
        />
      )}

      {/* ----------------------------------------------- Indicadores del día */}
      <section aria-label="Indicadores de la jornada">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {isLoading ? (
            Array.from({ length: 4 }).map((_, index) => (
              <SkeletonStat key={index} />
            ))
          ) : (
            <>
              <StatTile
                index={0}
                label="Citas de hoy"
                value={appointments.length}
                unit="citas"
                caption="Programadas en su consultorio"
                icon={<CalendarDays className="size-4" />}
                tone="quiet"
                href="/agenda"
              />
              <StatTile
                index={1}
                label="En sala de espera"
                value={waitingPatients.length}
                unit={pluralize(waitingPatients.length, "paciente")}
                caption="Aguardando llamado a consultorio"
                icon={<Clock className="size-4" />}
                tone={waitingPatients.length > 0 ? "caution" : "quiet"}
              />
              <StatTile
                index={2}
                label="Consultas cerradas"
                value={closedToday.length}
                unit="hoy"
                caption="Notas firmadas en la jornada"
                icon={<CheckCircle2 className="size-4" />}
                tone="quiet"
              />
              <StatTile
                index={3}
                label="Resultados listos"
                value={availableResults.length}
                unit="estudios"
                caption="Disponibles para interpretación"
                icon={<FileCheck className="size-4" />}
                tone="quiet"
                href="/ordenes"
              />
            </>
          )}
        </div>
      </section>

      {!isLoading && appointments.length > 0 && (
        <section
          aria-label="Carga horaria de la jornada"
          className="rounded-panel border border-border bg-surface p-5 shadow-xs"
        >
          <SectionHeading
            eyebrow="Distribución"
            title="Carga por hora"
            description="Citas programadas entre las 08:00 y las 19:00."
          />
          <div className="mt-4">
            <DayLoadChart data={buildDayLoad(appointments)} />
          </div>
        </section>
      )}

      {/* ------------------------------------------- Jornada y trabajo abierto */}
      <div className="grid grid-cols-1 gap-8 xl:grid-cols-12">
        {/* Riel temporal: cómo se distribuye realmente el día */}
        <section className="space-y-4 xl:col-span-7">
          <SectionHeading
            eyebrow="Jornada"
            title="Línea de tiempo clínica"
            icon={<Clock className="size-4" />}
            description="Bloques proporcionales a la duración real de cada cita."
            action={
              <Link
                href="/agenda"
                className="inline-flex items-center gap-1 rounded-chip text-xs font-semibold text-primary transition-colors duration-150 hover:text-primary-dark"
              >
                Agenda completa
                <ArrowRight className="size-3.5" />
              </Link>
            }
          />

          {isLoading ? (
            <div className="skeleton h-96 rounded-card" />
          ) : appointments.length === 0 ? (
            <EmptyState
              title="Sin citas registradas hoy"
              description="Su jornada no tiene turnos asignados en este consultorio. Puede agendar desde la agenda clínica."
              action={
                <LinkButton href="/agenda" variant="outline" size="sm">
                  Ir a la agenda
                </LinkButton>
              }
            />
          ) : (
            <DayTimeline date={today} appointments={appointments} />
          )}
        </section>

        {/* Trabajo abierto que depende del profesional */}
        <div className="space-y-7 xl:col-span-5">
          <section className="space-y-3">
            <SectionHeading
              eyebrow="Continuidad"
              title="Consultas abiertas"
              icon={<Stethoscope className="size-4" />}
              action={
                inProgress.length > 0 ? (
                  <StatusIndicator status="success" pulse label="En curso" />
                ) : undefined
              }
            />

            {isLoading ? (
              <SkeletonRows rows={2} />
            ) : inProgress.length === 0 ? (
              <div className="rounded-card border border-border bg-surface px-4 py-6 text-center text-xs text-text-secondary">
                No tiene consultas abiertas. Al llamar a un paciente se creará
                un borrador aquí.
              </div>
            ) : (
              <Card className="divide-y divide-border-subtle">
                {inProgress.map((consultation, index) => (
                  <div
                    key={consultation.id}
                    className="stagger flex items-center justify-between gap-4 p-4 transition-colors duration-150 hover:bg-surface-muted/60"
                    style={{ "--i": index } as React.CSSProperties}
                  >
                    <div className="min-w-0 space-y-1">
                      <PatientIdentity
                        name={consultation.patientName}
                        recordNumber={consultation.patientRecordNumber}
                        meta={consultation.specialty}
                        size="sm"
                        href={`/pacientes/${consultation.patientId}`}
                      />
                      {consultation.reasonForVisit && (
                        <p className="line-clamp-1 pl-11 text-xs text-text-secondary">
                          {consultation.reasonForVisit}
                        </p>
                      )}
                    </div>

                    <LinkButton
                      href={`/consultas/nueva?patientId=${consultation.patientId}`}
                      size="sm"
                      variant="outline"
                      leftIcon={<Play className="size-3.5" />}
                    >
                      Retomar
                    </LinkButton>
                  </div>
                ))}
              </Card>
            )}
          </section>

          <section className="space-y-3">
            <SectionHeading
              eyebrow="Seguimiento"
              title="Órdenes pendientes"
              icon={<ClipboardList className="size-4" />}
              action={
                <Link
                  href="/ordenes"
                  className="inline-flex items-center gap-1 rounded-chip text-xs font-semibold text-primary transition-colors duration-150 hover:text-primary-dark"
                >
                  Ver todas
                  <ArrowRight className="size-3.5" />
                </Link>
              }
            />

            {isLoading ? (
              <SkeletonRows rows={2} />
            ) : pendingOrders.length === 0 ? (
              <div className="rounded-card border border-border bg-surface px-4 py-6 text-center text-xs text-text-secondary">
                Sin órdenes pendientes de seguimiento.
              </div>
            ) : (
              <Card className="divide-y divide-border-subtle">
                {pendingOrders.slice(0, 4).map((order, index) => {
                  const priorityTone = getPriorityTone(order.priority);
                  const isUrgent =
                    priorityTone === "critical" || priorityTone === "caution";

                  return (
                    <div
                      key={order.id}
                      className="stagger flex items-start justify-between gap-3 p-4 transition-colors duration-150 hover:bg-surface-muted/60"
                      style={{ "--i": index } as React.CSSProperties}
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="num text-[0.6875rem] font-semibold text-text-tertiary">
                            {order.folio}
                          </span>
                          {isUrgent && (
                            <span
                              className={`rounded-chip border px-1.5 py-px text-[0.625rem] font-bold ${TONE_SURFACE[priorityTone]}`}
                            >
                              {order.priority}
                            </span>
                          )}
                        </div>
                        <p className="truncate text-xs font-semibold text-heading">
                          {order.title}
                        </p>
                        <p className="truncate text-[0.6875rem] text-text-tertiary">
                          {order.patientName}
                        </p>
                      </div>
                      <StatusChip domain="order" status={order.status} />
                    </div>
                  );
                })}
              </Card>
            )}
          </section>

          {availableResults.length > 0 && (
            <section className="space-y-3">
              <SectionHeading
                eyebrow="Interpretación"
                title="Resultados disponibles"
                icon={<FlaskConical className="size-4" />}
              />
              <Card className="divide-y divide-border-subtle">
                {availableResults.slice(0, 3).map((result, index) => (
                  <div
                    key={result.id}
                    className="stagger space-y-1 p-4"
                    style={{ "--i": index } as React.CSSProperties}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-xs font-semibold text-heading">
                        {result.title}
                      </p>
                      <span className="num text-[0.6875rem] text-text-tertiary">
                        {result.folio}
                      </span>
                    </div>
                    <p className="text-[0.6875rem] text-text-tertiary">
                      {result.patientName} · {result.specialty}
                    </p>
                    {result.resultSummary && (
                      <p className="num pt-1 text-xs leading-relaxed text-text-secondary">
                        {result.resultSummary}
                      </p>
                    )}
                  </div>
                ))}
              </Card>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};

function NextPatientCard({
  patient,
  featured,
  headingId,
  wide = false,
}: {
  patient: Patient;
  featured?: boolean;
  headingId?: string;
  wide?: boolean;
}) {
  return (
    <article className="relative h-full overflow-hidden rounded-panel border border-border bg-surface p-6 shadow-xs">
      {featured && <BorderBeam />}
      <div
        className={cn(
          "flex h-full flex-col gap-6",
          wide && "lg:flex-row lg:items-center lg:justify-between"
        )}
      >
        <div className="min-w-0 space-y-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <StatusIndicator status="warning" pulse />
            <p className="text-[0.6875rem] font-bold tracking-[0.08em] text-caution-ink uppercase">
              {featured ? "Siguiente en sala de espera" : "En sala de espera"}
            </p>
            <span aria-hidden="true" className="text-border-strong">
              ·
            </span>
            <span className="text-xs font-medium text-text-secondary">
              {patient.assignedService}
            </span>
          </div>

          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-2">
            <h2
              id={headingId}
              className="font-display text-2xl leading-tight font-semibold tracking-[-0.025em] text-heading"
            >
              {patient.firstName} {patient.lastName}
            </h2>
            <span className="num text-xs font-semibold text-text-tertiary">
              {patient.recordNumber}
            </span>
            <span className="num rounded-chip border border-border bg-surface-muted px-2 py-0.5 text-xs font-semibold text-heading">
              Grupo {patient.bloodType}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            {patient.allergies.length > 0 ? (
              <span className="inline-flex items-center gap-1.5 rounded-chip border border-critical-line bg-critical-tint px-2.5 py-1 text-xs font-semibold text-critical-ink">
                Alerta de alergias:{" "}
                {patient.allergies
                  .map((allergy) => `${allergy.substance} (${allergy.severity})`)
                  .join(", ")}
              </span>
            ) : (
              <span className="text-xs text-text-tertiary">
                Sin alergias medicamentosas registradas en expediente
              </span>
            )}
          </div>
        </div>

        <div className="flex shrink-0 flex-col gap-2.5 sm:flex-row lg:flex-col xl:flex-row">
          <LinkButton href={`/pacientes/${patient.id}`} variant="outline" size="md">
            Ver expediente
          </LinkButton>
          <LinkButton
            href={`/consultas/nueva?patientId=${patient.id}`}
            size="md"
            leftIcon={<Play className="size-4" />}
          >
            Llamar a consulta
          </LinkButton>
        </div>
      </div>
    </article>
  );
}
