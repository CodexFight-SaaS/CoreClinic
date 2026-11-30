"use client";

import React, { useMemo, useState } from "react";
import {
  CalendarDays,
  CalendarPlus,
  CalendarRange,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
} from "@/components/ui/Icons";
import type { Appointment } from "../types";
import {
  appointmentService,
  mockDoctors,
  mockSpecialties,
} from "../services/appointmentService";
import { patientService } from "@/features/pacientes/services/patientService";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Select } from "@/components/ui/Select";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Tooltip } from "@/components/ui/Tooltip";
import { useToast } from "@/components/ui/Toast";
import { EmptyState } from "@/components/shared";
import {
  DayTimeline,
  PatientIdentity,
  SectionHeading,
  StatusChip,
} from "@/components/clinical";
import { AppointmentModal } from "./AppointmentModal";
import { AppointmentDetailModal } from "./AppointmentDetailModal";
import { useAsyncData } from "@/lib/hooks";
import { usePreference } from "@/lib/preferences";
import {
  addDays,
  formatLongDate,
  formatRelativeDay,
  formatWeekday,
  getToday,
  getWeekDays,
  getWeekStart,
  isToday,
} from "@/lib/clinicalDate";
import { getAppointmentTone, TONE_RAIL, TONE_SURFACE } from "@/lib/theme";
import { cn, pluralize } from "@/lib/utils";

export const DailyScheduleView: React.FC = () => {
  const { toast } = useToast();

  const [view, setView] = usePreference("agendaView");
  const [currentDate, setCurrentDate] = useState(getToday);
  const [weekStart, setWeekStart] = useState(() => getWeekStart(getToday()));
  const [specialty, setSpecialty] = useState("Todas las especialidades");
  const [doctorId, setDoctorId] = useState("todos");

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createDate, setCreateDate] = useState(getToday);
  const [createTime, setCreateTime] = useState<string | undefined>();
  const [detail, setDetail] = useState<Appointment | null>(null);

  const { data: appointments, isLoading, reload } = useAsyncData(
    () =>
      view === "dia"
        ? appointmentService.getAppointments({
            date: currentDate,
            specialty,
            doctorId,
          })
        : appointmentService.getWeeklyAppointments(
            weekStart,
            specialty,
            doctorId
          ),
    [view, currentDate, weekStart, specialty, doctorId]
  );

  const { data: patients } = useAsyncData(() => patientService.getPatients(), []);

  const list = useMemo(() => appointments ?? [], [appointments]);
  const weekDays = useMemo(() => getWeekDays(weekStart), [weekStart]);

  const dayStats = useMemo(() => {
    const active = list.filter((a) => a.status !== "Cancelada");
    return {
      total: active.length,
      waiting: active.filter((a) => a.status === "En espera").length,
      inConsultation: active.filter((a) => a.status === "En consulta").length,
      completed: active.filter((a) => a.status === "Completada").length,
      cancelled: list.filter((a) => a.status === "Cancelada").length,
    };
  }, [list]);

  const openCreate = (date: string, time?: string) => {
    setCreateDate(date);
    setCreateTime(time);
    setIsCreateOpen(true);
  };

  const shiftDay = (delta: number) => setCurrentDate((date) => addDays(date, delta));
  const shiftWeek = (delta: number) =>
    setWeekStart((start) => addDays(start, delta * 7));

  const goToday = () => {
    setCurrentDate(getToday());
    setWeekStart(getWeekStart(getToday()));
  };

  return (
    <div className="space-y-5">
      {/* ------------------------------------------------- Barra operativa */}
      <div className="space-y-3 rounded-panel border border-border bg-surface p-4 shadow-e1">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Navegación temporal */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center rounded-control border border-border">
              <button
                type="button"
                onClick={() => (view === "dia" ? shiftDay(-1) : shiftWeek(-1))}
                aria-label={view === "dia" ? "Día anterior" : "Semana anterior"}
                className="grid size-9 cursor-pointer place-items-center rounded-l-control text-text-secondary transition-colors duration-150 hover:bg-surface-sunken hover:text-text-primary"
              >
                <ChevronLeft className="size-4" />
              </button>
              <span aria-hidden="true" className="h-5 w-px bg-border" />
              <button
                type="button"
                onClick={() => (view === "dia" ? shiftDay(1) : shiftWeek(1))}
                aria-label={view === "dia" ? "Día siguiente" : "Semana siguiente"}
                className="grid size-9 cursor-pointer place-items-center rounded-r-control text-text-secondary transition-colors duration-150 hover:bg-surface-sunken hover:text-text-primary"
              >
                <ChevronRight className="size-4" />
              </button>
            </div>

            <Button variant="outline" size="sm" onClick={goToday}>
              Hoy
            </Button>

            <div className="min-w-0">
              <p className="font-display truncate text-base leading-tight font-semibold text-heading first-letter:uppercase">
                {view === "dia"
                  ? formatLongDate(currentDate)
                  : `Semana del ${formatRelativeDay(weekStart)}`}
              </p>
              <p className="text-[0.6875rem] text-text-tertiary">
                {view === "dia"
                  ? `${dayStats.total} ${pluralize(dayStats.total, "cita")} activas`
                  : `${weekDays[0]} — ${weekDays[6]}`}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <SegmentedControl
              label="Vista de agenda"
              value={view}
              onChange={setView}
              options={[
                {
                  value: "dia",
                  label: "Día",
                  icon: <CalendarDays className="size-3.5" />,
                },
                {
                  value: "semana",
                  label: "Semana",
                  icon: <CalendarRange className="size-3.5" />,
                },
              ]}
            />
            <Button
              onClick={() => openCreate(view === "dia" ? currentDate : weekStart)}
              leftIcon={<CalendarPlus className="size-4" />}
            >
              Agendar cita
            </Button>
          </div>
        </div>

        {/* Filtros clínicos */}
        <div className="grid gap-3 border-t border-border-subtle pt-3 sm:grid-cols-2">
          <Select
            label="Especialidad"
            name="agenda-specialty"
            value={specialty}
            onChange={(event) => setSpecialty(event.target.value)}
            options={mockSpecialties.map((item) => ({
              value: item,
              label: item,
            }))}
          />
          <Select
            label="Profesional"
            name="agenda-doctor"
            value={doctorId}
            onChange={(event) => setDoctorId(event.target.value)}
            options={[
              { value: "todos", label: "Todos los profesionales" },
              ...mockDoctors.map((doctor) => ({
                value: doctor.id,
                label: `${doctor.name} · ${doctor.office}`,
              })),
            ]}
          />
        </div>
      </div>

      {/* --------------------------------------------------------- Vista día */}
      {view === "dia" ? (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          <section className="space-y-3 xl:col-span-8">
            <SectionHeading
              eyebrow="Ocupación"
              title="Riel horario"
              icon={<Clock className="size-4" />}
              description="Seleccione un horario disponible para agendar en ese bloque."
            />

            {isLoading ? (
              <div className="skeleton h-[32rem] rounded-card" />
            ) : (
              <DayTimeline
                date={currentDate}
                appointments={list}
                onSelect={setDetail}
                onSelectSlot={(time) => openCreate(currentDate, time)}
              />
            )}
          </section>

          <div className="space-y-5 xl:col-span-4">
            <section className="space-y-3">
              <SectionHeading eyebrow="Resumen" title="Estado del día" />
              <Card className="divide-y divide-border-subtle">
                {[
                  { label: "Citas activas", value: dayStats.total, tone: "primary" },
                  { label: "En sala de espera", value: dayStats.waiting, tone: "caution" },
                  { label: "En consulta", value: dayStats.inConsultation, tone: "primary" },
                  { label: "Completadas", value: dayStats.completed, tone: "stable" },
                  { label: "Canceladas", value: dayStats.cancelled, tone: "quiet" },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between px-4 py-2.5"
                  >
                    <span className="text-xs text-text-secondary">
                      {row.label}
                    </span>
                    <span
                      data-numeric
                      className="num text-sm font-semibold text-heading"
                    >
                      {row.value}
                    </span>
                  </div>
                ))}
              </Card>
            </section>

            <section className="space-y-3">
              <SectionHeading eyebrow="Detalle" title="Citas del día" />
              {isLoading ? (
                <div className="skeleton h-48 rounded-card" />
              ) : list.length === 0 ? (
                <EmptyState
                  title="Día sin citas"
                  description="No hay turnos registrados con los filtros actuales. Puede agendar directamente sobre el riel horario."
                  action={
                    <Button
                      size="sm"
                      onClick={() => openCreate(currentDate)}
                      leftIcon={<CalendarPlus className="size-4" />}
                    >
                      Agendar cita
                    </Button>
                  }
                />
              ) : (
                <ul className="space-y-2">
                  {list.map((appointment, index) => (
                    <li
                      key={appointment.id}
                      className="stagger"
                      style={{ "--i": index } as React.CSSProperties}
                    >
                      <Card
                        className={cn(
                          "rail rail-animated flex items-center justify-between gap-3 p-3 pl-4",
                          TONE_RAIL[getAppointmentTone(appointment.status)]
                        )}
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span className="num shrink-0 rounded-chip border border-border bg-surface-muted px-2 py-1 text-[0.6875rem] font-semibold text-heading">
                            {appointment.startTime}
                          </span>
                          <PatientIdentity
                            name={appointment.patientName}
                            recordNumber={appointment.patientRecordNumber}
                            meta={appointment.office}
                            size="sm"
                          />
                        </div>

                        <div className="flex shrink-0 items-center gap-1.5">
                          <StatusChip
                            domain="appointment"
                            status={appointment.status}
                          />
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setDetail(appointment)}
                            aria-label={`Detalle de la cita de ${appointment.patientName}`}
                          >
                            <Eye className="size-4" />
                          </Button>
                        </div>
                      </Card>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      ) : (
        /* ------------------------------------------------------ Vista semana */
        <section className="space-y-3">
          <SectionHeading
            eyebrow="Distribución semanal"
            title="Ocupación por día"
            icon={<CalendarRange className="size-4" />}
            description="Seleccione un día para abrirlo en el riel horario."
          />

          {isLoading ? (
            <div className="skeleton h-96 rounded-card" />
          ) : (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
              {weekDays.map((day, index) => {
                const dayAppointments = list
                  .filter((a) => a.date === day)
                  .sort((a, b) => a.startTime.localeCompare(b.startTime));
                const today = isToday(day);

                return (
                  <div
                    key={day}
                    className={cn(
                      "stagger flex flex-col overflow-hidden rounded-card border bg-surface",
                      today ? "border-primary shadow-e2" : "border-border"
                    )}
                    style={{ "--i": index } as React.CSSProperties}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setCurrentDate(day);
                        setView("dia");
                      }}
                      className={cn(
                        "flex cursor-pointer items-center justify-between border-b px-3 py-2 text-left transition-colors duration-150",
                        today
                          ? "border-primary-line bg-primary-light"
                          : "border-border-subtle bg-surface-muted hover:bg-surface-sunken"
                      )}
                    >
                      <span>
                        <span
                          className={cn(
                            "block text-[0.625rem] font-bold tracking-[0.08em] uppercase",
                            today ? "text-primary-deep" : "text-text-tertiary"
                          )}
                        >
                          {formatWeekday(day)}
                        </span>
                        <span className="num block text-sm font-semibold text-heading">
                          {day.slice(8)}
                        </span>
                      </span>

                      {dayAppointments.length > 0 && (
                        <Badge
                          variant={today ? "primary" : "neutral"}
                          size="sm"
                          pill
                        >
                          {dayAppointments.length}
                        </Badge>
                      )}
                    </button>

                    <div className="flex-1 space-y-1.5 p-2">
                      {dayAppointments.length === 0 ? (
                        <button
                          type="button"
                          onClick={() => openCreate(day)}
                          className="w-full cursor-pointer rounded-field border border-dashed border-border-strong px-2 py-4 text-[0.6875rem] text-text-tertiary transition-colors duration-150 hover:border-primary/50 hover:bg-primary-light/50 hover:text-primary"
                        >
                          Sin citas · agendar
                        </button>
                      ) : (
                        dayAppointments.map((appointment) => {
                          const tone = getAppointmentTone(appointment.status);
                          return (
                            <Tooltip
                              key={appointment.id}
                              content={`${appointment.startTime} · ${appointment.patientName} · ${appointment.doctorName}`}
                              className="w-full"
                            >
                              <button
                                type="button"
                                onClick={() => setDetail(appointment)}
                                className={cn(
                                  "w-full cursor-pointer rounded-field border px-2 py-1.5 text-left transition-transform duration-150 ease-out-quint hover:scale-[1.02]",
                                  TONE_SURFACE[tone],
                                  appointment.status === "Cancelada" &&
                                    "opacity-55 saturate-50"
                                )}
                              >
                                <span className="num block text-[0.625rem] font-semibold">
                                  {appointment.startTime}
                                </span>
                                <span
                                  className={cn(
                                    "block truncate text-[0.6875rem] font-semibold text-heading",
                                    appointment.status === "Cancelada" &&
                                      "line-through"
                                  )}
                                >
                                  {appointment.patientName}
                                </span>
                              </button>
                            </Tooltip>
                          );
                        })
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* ------------------------------------------------------------ Modales */}
      <AppointmentModal
        key={`${createDate}-${createTime ?? "libre"}`}
        isOpen={isCreateOpen}
        onClose={() => {
          setIsCreateOpen(false);
          setCreateTime(undefined);
        }}
        patients={patients ?? []}
        defaultDate={createDate}
        defaultTime={createTime}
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
