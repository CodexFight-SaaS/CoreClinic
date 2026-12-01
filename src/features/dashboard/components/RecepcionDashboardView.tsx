"use client";

import React, { useMemo, useState } from "react";
import {
  CalendarPlus,
  CheckCircle2,
  Clock,
  Eye,
  Phone,
  UserCheck,
  UserPlus,
  Users,
} from "@/components/ui/Icons";
import type { Appointment } from "@/features/agenda/types";
import { appointmentService } from "@/features/agenda/services/appointmentService";
import { patientService } from "@/features/pacientes/services/patientService";
import { Card } from "@/components/ui/Card";
import { Button, LinkButton } from "@/components/ui/Button";
import { StatTile } from "@/components/ui/StatTile";
import { SkeletonRows, SkeletonStat } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { EmptyState, PageHeader, SearchBar } from "@/components/shared";
import { ClinicalCarousel } from "@/components/motion";
import { DayLoadChart, buildDayLoad } from "@/components/charts/DayLoadChart";
import {
  PatientIdentity,
  SectionHeading,
  StatusChip,
} from "@/components/clinical";
import { PatientFormModal } from "@/features/pacientes/components/PatientFormModal";
import { AppointmentModal } from "@/features/agenda/components/AppointmentModal";
import { AppointmentDetailModal } from "@/features/agenda/components/AppointmentDetailModal";
import { useSession } from "@/features/auth/context";
import { useAsyncData, useDebouncedValue } from "@/lib/hooks";
import { getToday } from "@/lib/clinicalDate";
import { pluralize } from "@/lib/utils";
import { useSessionTransition } from "@/components/layout/SessionTransition";

const ARRIVED_STATUSES = ["En espera", "En consulta", "Completada"];

export const RecepcionDashboardView: React.FC = () => {
  const { user } = useSession();
  const { toast } = useToast();
  const { runAction } = useSessionTransition();
  const today = getToday();

  const [searchTerm, setSearchTerm] = useState("");
  const debouncedSearch = useDebouncedValue(searchTerm, 200);
  const [isPatientModalOpen, setIsPatientModalOpen] = useState(false);
  const [isAppointmentModalOpen, setIsAppointmentModalOpen] = useState(false);
  const [detailAppointment, setDetailAppointment] =
    useState<Appointment | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const { data, isLoading, reload } = useAsyncData(async () => {
    const [appointments, patients] = await Promise.all([
      appointmentService.getAppointments({ date: today }),
      patientService.getPatients(),
    ]);
    return { appointments, patients };
  }, [today]);

  const appointments = useMemo(() => data?.appointments ?? [], [data]);
  const patients = useMemo(() => data?.patients ?? [], [data]);

  const toConfirm = appointments.filter((a) => a.status === "Programada");
  const inWaitingRoom = appointments.filter((a) => a.status === "En espera");
  const arrived = appointments.filter((a) =>
    ARRIVED_STATUSES.includes(a.status)
  );
  const activeAppointments = appointments.filter(
    (a) => a.status !== "Cancelada"
  );

  const responsible = user ? `${user.name} (Recepción)` : "Recepción";

  const searchResults = useMemo(() => {
    const term = debouncedSearch.trim().toLowerCase();
    if (!term) return [];
    return patients
      .filter(
        (p) =>
          `${p.firstName} ${p.lastName}`.toLowerCase().includes(term) ||
          p.recordNumber.toLowerCase().includes(term) ||
          p.phone.includes(term) ||
          p.curp.toLowerCase().includes(term)
      )
      .slice(0, 6);
  }, [debouncedSearch, patients]);

  const handleRegisterArrival = async (appointment: Appointment) => {
    return runAction(async () => {
      setBusyId(appointment.id);
      await appointmentService.updateStatus(
        appointment.id,
        "En espera",
        responsible,
        "Registro de llegada presencial en mostrador."
      );
      await patientService.updatePatientStatus(appointment.patientId, "En espera");
      setBusyId(null);
      reload();

      toast({
        tone: "success",
        title: `${appointment.patientName} pasó a sala de espera`,
        description: `Cita de las ${appointment.startTime} hrs · ${appointment.office}`,
      });

    }, "Registrando la llegada…");
  };

  const handleConfirm = async (appointment: Appointment) => {
    return runAction(async () => {
      setBusyId(appointment.id);
      await appointmentService.updateStatus(
        appointment.id,
        "Confirmada",
        responsible,
        "Confirmación de cita por llamada o mensaje."
      );
      setBusyId(null);
      reload();

      toast({
        tone: "success",
        title: "Cita confirmada",
        description: `${appointment.patientName} · ${appointment.startTime} hrs`,
      });

    }, "Confirmando la cita…");
  };

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow={`${user?.branchName ?? "Sede"} · Turno matutino`}
        title="Inicio de turno"
        description="Control de llegadas, confirmaciones y sala de espera de la jornada."
        actions={
          <>
            <Button
              variant="outline"
              onClick={() => setIsPatientModalOpen(true)}
              leftIcon={<UserPlus className="size-4" />}
            >
              Nuevo paciente
            </Button>
            <Button
              onClick={() => setIsAppointmentModalOpen(true)}
              leftIcon={<CalendarPlus className="size-4" />}
            >
              Agendar cita
            </Button>
          </>
        }
      />

      {/* ----------------------------------- Búsqueda de mostrador (acción nº1) */}
      <section
        aria-label="Búsqueda rápida de pacientes"
        className="rounded-panel border border-border bg-surface p-4 shadow-e1"
      >
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
          <div className="min-w-0">
            <SearchBar
              value={searchTerm}
              onChange={setSearchTerm}
              resultCount={searchResults.length}
              label="Buscar paciente en mostrador"
              placeholder="Buscar por nombre, expediente, CURP o teléfono…"
            />
          </div>
          <LinkButton href="/citas" variant="outline" className="w-full sm:w-auto">
            Ver todas las citas
          </LinkButton>
        </div>

        {debouncedSearch.trim() !== "" && (
          <div className="animate-fade-in-down mt-3 overflow-hidden rounded-card border border-border">
            {searchResults.length === 0 ? (
              <p className="px-4 py-5 text-center text-xs text-text-secondary">
                Ningún paciente coincide con «{debouncedSearch}». Puede
                registrarlo como paciente nuevo.
              </p>
            ) : (
              <ul className="divide-y divide-border-subtle">
                {searchResults.map((patient, index) => (
                  <li
                    key={patient.id}
                    className="stagger flex flex-wrap items-center justify-between gap-3 bg-surface px-4 py-3 transition-colors duration-150 hover:bg-surface-muted"
                    style={{ "--i": index } as React.CSSProperties}
                  >
                    <PatientIdentity
                      name={`${patient.firstName} ${patient.lastName}`}
                      recordNumber={patient.recordNumber}
                      href={`/pacientes/${patient.id}`}
                      allergyCount={patient.allergies.length}
                      allergySummary={patient.allergies
                        .map((a) => `${a.substance} (${a.severity})`)
                        .join(" · ")}
                      meta={
                        <span className="inline-flex items-center gap-1">
                          <Phone className="size-3" />
                          {patient.phone}
                        </span>
                      }
                      size="sm"
                    />

                    <div className="flex items-center gap-2">
                      <StatusChip domain="patient" status={patient.status} />
                      <LinkButton
                        href={`/pacientes/${patient.id}`}
                        variant="outline"
                        size="sm"
                      >
                        Expediente
                      </LinkButton>
                      <Button
                        size="sm"
                        onClick={() => setIsAppointmentModalOpen(true)}
                      >
                        Agendar
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </section>

      {/* ------------------------------------------- Indicadores operativos */}
      <section aria-label="Indicadores del turno">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {isLoading ? (
            Array.from({ length: 4 }).map((_, index) => (
              <SkeletonStat key={index} />
            ))
          ) : (
            <>
              <StatTile
                index={0}
                label="Llegadas registradas"
                value={arrived.length}
                unit={`de ${activeAppointments.length}`}
                caption="Pacientes que ya pasaron por mostrador"
                icon={<UserCheck className="size-4" />}
                tone="primary"
              />
              <StatTile
                index={1}
                label="Por confirmar"
                value={toConfirm.length}
                unit={pluralize(toConfirm.length, "cita")}
                caption="Requieren contacto telefónico"
                icon={<Phone className="size-4" />}
                tone={toConfirm.length > 0 ? "caution" : "stable"}
              />
              <StatTile
                index={2}
                label="En sala de espera"
                value={inWaitingRoom.length}
                unit={pluralize(inWaitingRoom.length, "paciente")}
                caption="Esperando ser llamados a consulta"
                icon={<Clock className="size-4" />}
                tone="focus"
              />
              <StatTile
                index={3}
                label="Citas del día"
                value={activeAppointments.length}
                unit="activas"
                caption="Agenda completa de la sede"
                icon={<Users className="size-4" />}
                tone="stable"
                href="/agenda"
              />
            </>
          )}
        </div>
      </section>

      {!isLoading && activeAppointments.length > 0 && (
        <section
          aria-label="Llegadas por hora"
          className="rounded-panel border border-border bg-surface p-5 shadow-e1"
        >
          <SectionHeading
            eyebrow="Jornada"
            title="Llegadas frente a agenda"
            description="Citas programadas y pacientes que ya pasaron por mostrador, por hora."
          />
          <div className="mt-4">
            <DayLoadChart data={buildDayLoad(appointments)} showArrivals />
          </div>
        </section>
      )}

      {/* ------------------------------------ Llegadas y confirmaciones */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <section className="space-y-3 xl:col-span-7">
          <SectionHeading
            eyebrow="Mostrador"
            title="Llegadas del día"
            icon={<UserCheck className="size-4" />}
            description="Registre la llegada para mover al paciente a sala de espera."
          />

          {isLoading ? (
            <SkeletonRows rows={5} />
          ) : activeAppointments.length === 0 ? (
            <EmptyState
              title="Sin citas agendadas hoy"
              description="No hay turnos programados en esta sede para la jornada. Puede agendar una cita desde el botón superior."
              action={
                <Button
                  size="sm"
                  onClick={() => setIsAppointmentModalOpen(true)}
                  leftIcon={<CalendarPlus className="size-4" />}
                >
                  Agendar cita
                </Button>
              }
            />
          ) : (
            <Card className="divide-y divide-border-subtle">
              {activeAppointments.map((appointment, index) => {
                const hasArrived = ARRIVED_STATUSES.includes(
                  appointment.status
                );

                return (
                  <div
                    key={appointment.id}
                    className="stagger flex flex-wrap items-center justify-between gap-3 p-3.5 transition-colors duration-150 hover:bg-surface-muted"
                    style={{ "--i": index } as React.CSSProperties}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      {/* Bloque horario: dato de lectura rápida */}
                      <div className="shrink-0 rounded-field border border-border bg-surface-muted px-2.5 py-1 text-center">
                        <span className="num block text-xs leading-tight font-semibold text-heading">
                          {appointment.startTime}
                        </span>
                        <span className="num block text-[0.625rem] leading-tight text-text-tertiary">
                          {appointment.durationMinutes}m
                        </span>
                      </div>

                      <PatientIdentity
                        name={appointment.patientName}
                        recordNumber={appointment.patientRecordNumber}
                        meta={`${appointment.doctorName} · ${appointment.office}`}
                        size="sm"
                      />
                    </div>

                    <div className="flex items-center gap-2">
                      {hasArrived ? (
                        <StatusChip
                          domain="appointment"
                          status={appointment.status}
                          dot
                        />
                      ) : (
                        <Button
                          size="sm"
                          isLoading={busyId === appointment.id}
                          onClick={() => handleRegisterArrival(appointment)}
                          leftIcon={<UserCheck className="size-3.5" />}
                        >
                          Registrar llegada
                        </Button>
                      )}

                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => setDetailAppointment(appointment)}
                        aria-label={`Ver detalle de la cita de ${appointment.patientName}`}
                      >
                        <Eye className="size-4" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </Card>
          )}
        </section>

        <section className="space-y-3 xl:col-span-5">
          <SectionHeading
            eyebrow="Gestión telefónica"
            title="Pendientes de confirmación"
            icon={<Phone className="size-4" />}
            description="Citas programadas que aún no confirma el paciente."
          />

          {isLoading ? (
            <SkeletonRows rows={3} />
          ) : toConfirm.length === 0 ? (
            <div className="rounded-card border border-stable-line bg-stable-tint px-4 py-6 text-center">
              <CheckCircle2 className="mx-auto size-5 text-stable" />
              <p className="mt-2 text-xs font-semibold text-stable-ink">
                Todas las citas del día están confirmadas
              </p>
            </div>
          ) : toConfirm.length === 1 ? (
            <Card rail="caution" className="divide-y divide-border-subtle">
              {toConfirm.map((appointment) => (
                <ConfirmCard
                  key={appointment.id}
                  appointment={appointment}
                  busy={busyId === appointment.id}
                  onConfirm={() => handleConfirm(appointment)}
                  onDetail={() => setDetailAppointment(appointment)}
                />
              ))}
            </Card>
          ) : (
            <ClinicalCarousel label="Citas pendientes de confirmación">
              {toConfirm.map((appointment) => (
                <Card key={appointment.id} rail="caution" className="h-full">
                  <ConfirmCard
                    appointment={appointment}
                    busy={busyId === appointment.id}
                    onConfirm={() => handleConfirm(appointment)}
                    onDetail={() => setDetailAppointment(appointment)}
                  />
                </Card>
              ))}
            </ClinicalCarousel>
          )}
        </section>
      </div>

      {/* ------------------------------------------------------------ Modales */}
      <PatientFormModal
        isOpen={isPatientModalOpen}
        onClose={() => setIsPatientModalOpen(false)}
        onSubmit={(formData) =>
          runAction(async () => {
            const created = await patientService.createPatient(formData);
            reload();
            toast({
              tone: "success",
              title: "Expediente creado",
              description: `${created.firstName} ${created.lastName} · ${created.recordNumber}`,
            });
          }, "Creando el expediente…")
        }
      />

      <AppointmentModal
        isOpen={isAppointmentModalOpen}
        onClose={() => setIsAppointmentModalOpen(false)}
        patients={patients}
        onAppointmentCreated={(created) => {
          reload();
          toast({
            tone: "success",
            title: "Cita agendada",
            description: `${created.patientName} · ${created.date} a las ${created.startTime} hrs`,
          });
        }}
      />

      <AppointmentDetailModal
        isOpen={Boolean(detailAppointment)}
        onClose={() => setDetailAppointment(null)}
        appointment={detailAppointment}
        onAppointmentUpdated={(updated) => {
          setDetailAppointment(updated);
          reload();
        }}
      />
    </div>
  );
};

function ConfirmCard({
  appointment,
  busy,
  onConfirm,
  onDetail,
}: {
  appointment: Appointment;
  busy: boolean;
  onConfirm: () => void;
  onDetail: () => void;
}) {
  return (
    <div className="space-y-2.5 p-3.5 pl-4">
      <PatientIdentity
        name={appointment.patientName}
        recordNumber={appointment.patientRecordNumber}
        meta={`${appointment.startTime} hrs · ${appointment.specialty}`}
        size="sm"
      />
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          className="flex-1"
          isLoading={busy}
          onClick={onConfirm}
          leftIcon={<CheckCircle2 className="size-3.5 text-stable" />}
        >
          Confirmar
        </Button>
        <Button
          variant="outline"
          size="icon"
          onClick={onDetail}
          aria-label={`Ver detalle de la cita de ${appointment.patientName}`}
        >
          <Eye className="size-4" />
        </Button>
      </div>
    </div>
  );
}
