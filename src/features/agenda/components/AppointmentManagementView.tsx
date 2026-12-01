"use client";

import React, { useMemo, useState } from "react";
import {
  CalendarDays,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Clock3,
  Eye,
  History,
  Stethoscope,
  UserCheck,
  XCircle,
} from "@/components/ui/Icons";
import type { Appointment } from "../types";
import {
  appointmentService,
  mockSpecialties,
} from "../services/appointmentService";
import { patientService } from "@/features/pacientes/services/patientService";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Select } from "@/components/ui/Select";
import { StatTile } from "@/components/ui/StatTile";
import { SkeletonStat, SkeletonTable } from "@/components/ui/Skeleton";
import { Tooltip } from "@/components/ui/Tooltip";
import { useToast } from "@/components/ui/Toast";
import { EmptyState, SearchBar } from "@/components/shared";
import { PatientIdentity, StatusChip } from "@/components/clinical";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/Table";
import { AppointmentModal } from "./AppointmentModal";
import { AppointmentDetailModal } from "./AppointmentDetailModal";
import { useSession } from "@/features/auth/context";
import { useAsyncData, useDebouncedValue } from "@/lib/hooks";
import {
  addDays,
  formatMediumDate,
  formatRelativeDay,
  getToday,
  getWeekStart,
} from "@/lib/clinicalDate";
import { pluralize } from "@/lib/utils";
import { useSessionTransition } from "@/components/layout/SessionTransition";

const ROLE_LABEL: Record<string, string> = {
  medico: "Médico",
  recepcion: "Recepción",
  admin: "Administración",
};

export const AppointmentManagementView: React.FC = () => {
  const { user } = useSession();
  const { toast } = useToast();
  const { runAction } = useSessionTransition();

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 220);
  const [status, setStatus] = useState("todos");
  const [dateRange, setDateRange] = useState("todas");
  const [specialty, setSpecialty] = useState("Todas las especialidades");

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [detail, setDetail] = useState<Appointment | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const today = getToday();
  const weekStart = getWeekStart(today);
  const weekEnd = addDays(weekStart, 6);

  const { data, isLoading, reload } = useAsyncData(
    () => appointmentService.getAppointments(),
    []
  );
  const { data: patients } = useAsyncData(() => patientService.getPatients(), []);

  const appointments = useMemo(() => data ?? [], [data]);

  const responsible = user
    ? `${user.name} (${ROLE_LABEL[user.role] ?? user.role})`
    : "Equipo clínico";

  const metrics = useMemo(
    () => ({
      total: appointments.length,
      confirmed: appointments.filter((a) => a.status === "Confirmada").length,
      waiting: appointments.filter((a) => a.status === "En espera").length,
      inConsultation: appointments.filter((a) => a.status === "En consulta")
        .length,
      cancelled: appointments.filter((a) => a.status === "Cancelada").length,
    }),
    [appointments]
  );

  const filtered = useMemo(() => {
    const term = debouncedSearch.trim().toLowerCase();

    return appointments.filter((appointment) => {
      if (term) {
        const matches =
          appointment.patientName.toLowerCase().includes(term) ||
          appointment.patientRecordNumber.toLowerCase().includes(term) ||
          appointment.doctorName.toLowerCase().includes(term) ||
          appointment.office.toLowerCase().includes(term) ||
          appointment.reason.toLowerCase().includes(term);
        if (!matches) return false;
      }

      if (status !== "todos" && appointment.status !== status) return false;
      if (
        specialty !== "Todas las especialidades" &&
        appointment.specialty !== specialty
      )
        return false;

      if (dateRange === "hoy" && appointment.date !== today) return false;
      if (
        dateRange === "semana" &&
        (appointment.date < weekStart || appointment.date > weekEnd)
      )
        return false;
      if (dateRange === "proximas" && appointment.date < today) return false;

      return true;
    });
  }, [
    appointments,
    debouncedSearch,
    status,
    specialty,
    dateRange,
    today,
    weekStart,
    weekEnd,
  ]);

  const handleRegisterArrival = async (appointment: Appointment) => {
    return runAction(async () => {
      setBusyId(appointment.id);
      await appointmentService.updateStatus(
        appointment.id,
        "En espera",
        responsible,
        "Registro de llegada en mostrador de recepción."
      );
      await patientService.updatePatientStatus(appointment.patientId, "En espera");
      setBusyId(null);
      reload();

      toast({
        tone: "success",
        title: `Llegada registrada · ${appointment.patientName}`,
        description: `Pasa a sala de espera para ${appointment.office}.`,
      });

    }, "Registrando la llegada…");
  };

  const hasFilters =
    debouncedSearch.trim() !== "" ||
    status !== "todos" ||
    dateRange !== "todas" ||
    specialty !== "Todas las especialidades";

  return (
    <div className="space-y-5">
      {/* ------------------------------------------------------- Métricas */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {isLoading ? (
          Array.from({ length: 5 }).map((_, index) => (
            <SkeletonStat key={index} />
          ))
        ) : (
          <>
            <StatTile
              index={0}
              label="Citas registradas"
              value={metrics.total}
              unit="en total"
              caption="Historial completo de la agenda"
              icon={<CalendarDays className="size-4" />}
              tone="primary"
            />
            <StatTile
              index={1}
              label="Confirmadas"
              value={metrics.confirmed}
              unit="citas"
              caption="Asistencia validada con el paciente"
              icon={<CheckCircle2 className="size-4" />}
              tone="stable"
            />
            <StatTile
              index={2}
              label="En espera"
              value={metrics.waiting}
              unit="pacientes"
              caption="Ya en sala, pendientes de pasar"
              icon={<Clock3 className="size-4" />}
              tone="caution"
            />
            <StatTile
              index={3}
              label="En consulta"
              value={metrics.inConsultation}
              unit="activas"
              caption="Atención clínica en curso"
              icon={<Stethoscope className="size-4" />}
              tone="focus"
            />
            <StatTile
              index={4}
              label="Canceladas"
              value={metrics.cancelled}
              unit="citas"
              caption="Todas con justificación auditada"
              icon={<XCircle className="size-4" />}
              tone="quiet"
            />
          </>
        )}
      </div>

      {/* -------------------------------------------------------- Filtros */}
      <div className="space-y-3 rounded-panel border border-border bg-surface p-4 shadow-e1">
        <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
          <div className="min-w-0">
            <SearchBar
              value={search}
              onChange={setSearch}
              resultCount={filtered.length}
              label="Buscar citas"
              placeholder="Buscar por paciente, expediente, profesional o motivo…"
            />
          </div>
          <Button
            onClick={() => setIsCreateOpen(true)}
            leftIcon={<CalendarPlus className="size-4" />}
            className="w-full md:w-auto"
          >
            Nueva cita
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-3 border-t border-border-subtle pt-3 sm:grid-cols-3">
          <Select
            label="Rango de fecha"
            name="citas-range"
            value={dateRange}
            onChange={(event) => setDateRange(event.target.value)}
            options={[
              { value: "todas", label: "Todas las fechas" },
              { value: "hoy", label: `Hoy · ${formatMediumDate(today)}` },
              {
                value: "semana",
                label: `Esta semana · ${formatMediumDate(weekStart)} al ${formatMediumDate(weekEnd)}`,
              },
              { value: "proximas", label: "De hoy en adelante" },
            ]}
          />
          <Select
            label="Estado"
            name="citas-status"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            options={[
              { value: "todos", label: "Todos los estados" },
              { value: "Programada", label: "Programada" },
              { value: "Confirmada", label: "Confirmada" },
              { value: "En espera", label: "En espera" },
              { value: "En consulta", label: "En consulta" },
              { value: "Completada", label: "Completada" },
              { value: "Cancelada", label: "Cancelada" },
            ]}
          />
          <Select
            label="Especialidad"
            name="citas-specialty"
            value={specialty}
            onChange={(event) => setSpecialty(event.target.value)}
            options={mockSpecialties.map((item) => ({
              value: item,
              label: item,
            }))}
          />
        </div>
      </div>

      {!isLoading && filtered.length > 0 && (
        <p className="px-1 text-xs text-text-tertiary">
          <span className="num font-semibold text-text-secondary">
            {filtered.length}
          </span>{" "}
          {pluralize(filtered.length, "cita")}
          {hasFilters && " con los filtros aplicados"}
        </p>
      )}

      {/* ---------------------------------------------- Listado de citas */}
      {isLoading ? (
        <SkeletonTable rows={6} columns={6} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="Ninguna cita coincide"
          description="No hay citas que cumplan los criterios seleccionados. Ajuste los filtros o agende una nueva."
          action={
            hasFilters ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearch("");
                  setStatus("todos");
                  setDateRange("todas");
                  setSpecialty("Todas las especialidades");
                }}
              >
                Limpiar filtros
              </Button>
            ) : (
              <Button size="sm" onClick={() => setIsCreateOpen(true)}>
                Agendar nueva cita
              </Button>
            )
          }
        />
      ) : (
        <>
          {/* Tabla en escritorio */}
          <div className="hidden xl:block">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>Fecha y horario</TableHead>
                  <TableHead>Paciente</TableHead>
                  <TableHead>Profesional</TableHead>
                  <TableHead>Motivo</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Último cambio</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((appointment) => {
                  const lastAudit = appointment.history?.at(-1) ?? null;
                  const canCheckIn =
                    appointment.status === "Programada" ||
                    appointment.status === "Confirmada";

                  return (
                    <TableRow key={appointment.id}>
                      <TableCell>
                        <span className="num block text-xs font-semibold text-heading">
                          {formatRelativeDay(appointment.date)}
                        </span>
                        <span className="num mt-0.5 flex items-center gap-1 text-[0.6875rem] text-text-tertiary">
                          <Clock className="size-3 text-primary" />
                          {appointment.startTime}–{appointment.endTime}
                        </span>
                      </TableCell>

                      <TableCell>
                        <PatientIdentity
                          name={appointment.patientName}
                          recordNumber={appointment.patientRecordNumber}
                          href={`/pacientes/${appointment.patientId}`}
                          size="sm"
                        />
                      </TableCell>

                      <TableCell>
                        <span className="block text-xs font-medium text-text-primary">
                          {appointment.doctorName}
                        </span>
                        <span className="mt-0.5 block text-[0.6875rem] text-text-tertiary">
                          {appointment.specialty} ·{" "}
                          <strong className="text-text-secondary">
                            {appointment.office}
                          </strong>
                        </span>
                      </TableCell>

                      <TableCell className="max-w-56">
                        <p className="line-clamp-2 text-xs leading-relaxed text-text-secondary">
                          {appointment.reason}
                        </p>
                      </TableCell>

                      <TableCell>
                        <StatusChip
                          domain="appointment"
                          status={appointment.status}
                          dot
                        />
                      </TableCell>

                      <TableCell className="max-w-44">
                        {lastAudit ? (
                          <div className="space-y-0.5">
                            <span className="flex items-center gap-1 text-[0.6875rem] font-semibold text-text-primary">
                              <History className="size-3 shrink-0 text-primary" />
                              <span className="truncate">
                                {lastAudit.action}
                              </span>
                            </span>
                            <span className="block truncate text-[0.6875rem] text-text-tertiary">
                              {lastAudit.responsible}
                            </span>
                            <span className="num block text-[0.625rem] text-text-tertiary">
                              {lastAudit.timestamp}
                            </span>
                          </div>
                        ) : (
                          <span className="text-[0.6875rem] text-text-tertiary">
                            Sin registros
                          </span>
                        )}
                      </TableCell>

                      <TableCell>
                        <div className="flex items-center justify-end gap-1.5">
                          {canCheckIn && (
                            <Button
                              variant="outline"
                              size="sm"
                              isLoading={busyId === appointment.id}
                              onClick={() => handleRegisterArrival(appointment)}
                              leftIcon={<UserCheck className="size-3.5" />}
                            >
                              Llegada
                            </Button>
                          )}
                          <Tooltip content="Detalle y trazabilidad">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => setDetail(appointment)}
                              aria-label={`Detalle de la cita de ${appointment.patientName}`}
                            >
                              <Eye className="size-4" />
                            </Button>
                          </Tooltip>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>

          {/* Fichas apiladas en pantallas menores */}
          <ul className="space-y-2.5 xl:hidden">
            {filtered.map((appointment, index) => {
              const canCheckIn =
                appointment.status === "Programada" ||
                appointment.status === "Confirmada";

              return (
                <li
                  key={appointment.id}
                  className="stagger"
                  style={{ "--i": index } as React.CSSProperties}
                >
                  <Card className="space-y-3 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <PatientIdentity
                        name={appointment.patientName}
                        recordNumber={appointment.patientRecordNumber}
                        href={`/pacientes/${appointment.patientId}`}
                        meta={`${appointment.doctorName} · ${appointment.office}`}
                      />
                      <StatusChip
                        domain="appointment"
                        status={appointment.status}
                        dot
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-border-subtle pt-3 text-[0.6875rem]">
                      <span className="num font-semibold text-heading">
                        {formatRelativeDay(appointment.date)} ·{" "}
                        {appointment.startTime}–{appointment.endTime}
                      </span>
                      <span className="text-text-tertiary">
                        {appointment.specialty}
                      </span>
                    </div>

                    <p className="line-clamp-2 text-xs leading-relaxed text-text-secondary">
                      {appointment.reason}
                    </p>

                    <div className="flex gap-2">
                      {canCheckIn && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1"
                          isLoading={busyId === appointment.id}
                          onClick={() => handleRegisterArrival(appointment)}
                          leftIcon={<UserCheck className="size-3.5" />}
                        >
                          Registrar llegada
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => setDetail(appointment)}
                        leftIcon={<Eye className="size-3.5" />}
                      >
                        Ver detalle
                      </Button>
                    </div>
                  </Card>
                </li>
              );
            })}
          </ul>
        </>
      )}

      {/* ------------------------------------------------------------ Modales */}
      <AppointmentModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        patients={patients ?? []}
        defaultDate={today}
        onAppointmentCreated={(created) => {
          reload();
          toast({
            tone: "success",
            title: "Cita agendada",
            description: `${created.patientName} · ${formatRelativeDay(created.date)} a las ${created.startTime} hrs`,
          });
        }}
      />

      <AppointmentDetailModal
        isOpen={Boolean(detail)}
        onClose={() => setDetail(null)}
        appointment={detail}
        onAppointmentUpdated={(updated) => {
          setDetail(updated);
          reload();
        }}
      />
    </div>
  );
};
