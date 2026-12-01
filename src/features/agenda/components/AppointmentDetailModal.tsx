"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Calendar,
  Clock,
  User,
  Building2,
  FileText,
  History,
  AlertCircle,
  CheckCircle2,
  CalendarCheck2,
  Stethoscope,
  XCircle,
  ExternalLink,
  ShieldCheck,
  RefreshCw,
} from "@/components/ui/Icons";
import { Modal } from "@/components/ui/Modal";
import { formatLongDate, formatRelativeDay } from "@/lib/clinicalDate";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { useToast } from "@/components/ui/Toast";
import { Textarea } from "@/components/ui/Textarea";
import { Appointment, AppointmentStatus } from "../types";
import { appointmentService } from "../services/appointmentService";
import { authService } from "@/features/auth/services/authService";
import { useSessionTransition } from "@/components/layout/SessionTransition";

export interface AppointmentDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  appointment: Appointment | null;
  onAppointmentUpdated: (updated: Appointment) => void;
}

interface AppointmentDetailContentProps {
  appointment: Appointment;
  onClose: () => void;
  onAppointmentUpdated: (updated: Appointment) => void;
}

const AppointmentDetailContent: React.FC<AppointmentDetailContentProps> = ({
  appointment,
  onClose,
  onAppointmentUpdated,
}) => {
  const { toast } = useToast();
  const { runAction } = useSessionTransition();
  const [activeTab, setActiveTab] = useState<"detail" | "reschedule" | "history">("detail");
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelError, setCancelError] = useState<string | null>(null);

  // Reschedule state initialized directly from appointment
  const [rescheduleDate, setRescheduleDate] = useState(appointment.date);
  const [rescheduleTime, setRescheduleTime] = useState(appointment.startTime);
  const [rescheduleDuration, setRescheduleDuration] = useState(String(appointment.durationMinutes));
  const [rescheduleReason, setRescheduleReason] = useState("");
  const [rescheduleError, setRescheduleError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isChangingStatus, setIsChangingStatus] = useState(false);

  // Editable notes state
  const [notes, setNotes] = useState(appointment.notes || "");
  const [notesSaved, setNotesSaved] = useState(false);

  const currentUser = authService.getCurrentUser();
  const responsibleName = `${currentUser.name} (${
    currentUser.role === "medico" ? "Médico" : currentUser.role === "recepcion" ? "Recepción" : "Administración"
  })`;

  const getStatusBadge = (status: AppointmentStatus) => {
    switch (status) {
      case "Programada":
        return <Badge variant="neutral">{status}</Badge>;
      case "Confirmada":
        return <Badge variant="primary" dot>{status}</Badge>;
      case "En espera":
        return <Badge variant="warning" dot>{status}</Badge>;
      case "En consulta":
        return <Badge variant="success" dot>{status}</Badge>;
      case "Completada":
        return <Badge variant="neutral">{status}</Badge>;
      case "Cancelada":
        return <Badge variant="danger">{status}</Badge>;
      default:
        return <Badge variant="neutral">{status}</Badge>;
    }
  };

  /* El cambio de estado se confirmaba en silencio: el control volvía solo y
     nada decía si había quedado registrado. Ahora bloquea mientras escribe y
     avisa del resultado. */
  const handleStatusChange = async (newStatus: AppointmentStatus) => {
    return runAction(async () => {
      const previousStatus = appointment.status;
      setIsChangingStatus(true);

      try {
        const success = await appointmentService.updateStatus(
          appointment.id,
          newStatus,
          responsibleName,
          `Cambio manual de estado a "${newStatus}".`
        );

        if (!success) {
          toast({
            tone: "error",
            title: "No se pudo cambiar el estado",
            description: `La cita sigue en "${previousStatus}".`,
          });
          return;
        }

        const refreshed = await appointmentService.getAppointmentById(
          appointment.id
        );
        if (refreshed) onAppointmentUpdated(refreshed);

        toast({
          tone: "success",
          title: `Cita en "${newStatus}"`,
          description: `${appointment.patientName} · ${appointment.startTime} hrs`,
        });
      } finally {
        setIsChangingStatus(false);
      }

    }, "Actualizando el estado…");
  };

  const handleSaveNotes = async () => {
    return runAction(async () => {
      setIsSubmitting(true);
      const result = await appointmentService.updateAppointmentDetails(
        appointment.id,
        { notes: notes.trim() },
        responsibleName
      );
      setIsSubmitting(false);
      if (result.success && result.appointment) {
        onAppointmentUpdated(result.appointment);
        setNotesSaved(true);
        setTimeout(() => setNotesSaved(false), 3000);
      }

    }, "Guardando las notas…");
  };

  const handleReschedule = async (e: React.FormEvent) => {
    return runAction(async () => {
      e.preventDefault();
      setRescheduleError(null);

      if (!rescheduleDate || !rescheduleTime) {
        setRescheduleError("Debe seleccionar una fecha y hora válidas.");
        return;
      }

      setIsSubmitting(true);
      const result = await appointmentService.rescheduleAppointment(
        appointment.id,
        rescheduleDate,
        rescheduleTime,
        Number(rescheduleDuration),
        responsibleName,
        rescheduleReason.trim() || undefined
      );
      setIsSubmitting(false);

      if (!result.success) {
        setRescheduleError(result.error || "Existe un conflicto de horario.");
        return;
      }

      if (result.appointment) {
        onAppointmentUpdated(result.appointment);
        setActiveTab("detail");
      }

    }, "Reprogramando la cita…");
  };

  const handleCancelAppointment = async () => {
    return runAction(async () => {
      if (!cancelReason.trim()) {
        setCancelError("Es obligatorio ingresar la justificación de la cancelación.");
        return;
      }

      setIsSubmitting(true);
      const result = await appointmentService.cancelAppointment(
        appointment.id,
        cancelReason.trim(),
        responsibleName
      );
      setIsSubmitting(false);

      if (!result.success) {
        setCancelError(result.error || "No se pudo cancelar la cita.");
        return;
      }

      if (result.appointment) {
        onAppointmentUpdated(result.appointment);
        setIsCancelling(false);
        setActiveTab("detail");
      }

    }, "Cancelando la cita…");
  };

  return (
    <div className="space-y-5">
      {/* Banner de Estado del Paciente y Cita */}
      <div className="p-4 rounded-card bg-surface-alt border border-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="font-bold text-base text-secondary">{appointment.patientName}</span>
            <span className="num text-xs text-text-secondary bg-surface px-2 py-0.5 rounded border border-border">
              {appointment.patientRecordNumber}
            </span>
          </div>
          <div className="flex items-center gap-3 text-xs text-text-secondary">
            <span className="flex items-center gap-1">
              <Building2 className="w-3.5 h-3.5 text-primary" />
              {appointment.office}
            </span>
            <span>•</span>
            <span className="font-medium text-text-primary">{appointment.specialty}</span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="flex flex-col items-end">
            <span className="text-[10px] text-text-secondary uppercase font-bold tracking-wider">
              Estado actual
            </span>
            <div className="mt-0.5">{getStatusBadge(appointment.status)}</div>
          </div>
          <Link
            href={`/pacientes/${appointment.patientId}`}
            className="p-2 rounded-lg bg-surface border border-border hover:bg-primary-soft text-text-secondary hover:text-primary transition-colors"
            title="Abrir expediente clínico completo"
          >
            <ExternalLink className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Alerta de Cita Cancelada */}
      {appointment.status === "Cancelada" && (
        <div className="bg-critical-tint border border-critical-line rounded-card p-3.5 flex items-start gap-3 text-xs text-critical-ink">
          <XCircle className="w-5 h-5 text-critical shrink-0 mt-0.5" />
          <div>
            <strong className="block font-semibold">Cita Cancelada</strong>
            <p className="mt-0.5 text-critical-ink leading-relaxed">
              {appointment.cancellationReason ||
                "Esta cita fue cancelada y el espacio fue liberado en la agenda del profesional."}
            </p>
          </div>
        </div>
      )}

      {/* Modal Tabs Navigation */}
      <div className="flex items-center gap-2 border-b border-border pb-1">
        <button
          type="button"
          onClick={() => {
            setActiveTab("detail");
            setIsCancelling(false);
          }}
          className={`px-3 py-1.5 text-xs font-semibold rounded-chip transition-colors cursor-pointer flex items-center gap-1.5 ${
            activeTab === "detail" && !isCancelling
              ? "bg-accent-solid text-on-accent"
              : "text-text-secondary hover:text-text-primary hover:bg-surface-alt"
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          Detalle General
        </button>

        {appointment.status !== "Cancelada" && appointment.status !== "Completada" && (
          <button
            type="button"
            onClick={() => {
              setActiveTab("reschedule");
              setIsCancelling(false);
            }}
            className={`px-3 py-1.5 text-xs font-semibold rounded-chip transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeTab === "reschedule" && !isCancelling
                ? "bg-accent-solid text-on-accent"
                : "text-text-secondary hover:text-text-primary hover:bg-surface-alt"
            }`}
          >
            <CalendarCheck2 className="w-3.5 h-3.5" />
            Reprogramar Cita
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            setActiveTab("history");
            setIsCancelling(false);
          }}
          className={`px-3 py-1.5 text-xs font-semibold rounded-chip transition-colors cursor-pointer flex items-center gap-1.5 ${
            activeTab === "history" && !isCancelling
              ? "bg-accent-solid text-on-accent"
              : "text-text-secondary hover:text-text-primary hover:bg-surface-alt"
          }`}
        >
          <History className="w-3.5 h-3.5" />
          Trazabilidad y Auditoría ({appointment.history?.length || 0})
        </button>
      </div>

      {/* TAB 1: DETALLE GENERAL */}
      {activeTab === "detail" && !isCancelling && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Información Horaria */}
            <div className="p-3.5 rounded-card border border-border bg-surface space-y-2">
              <span className="text-[11px] font-bold text-text-secondary uppercase tracking-wider block">
                Fecha y Horario Asignado
              </span>
              <div className="flex items-center gap-2 text-sm font-semibold text-secondary">
                <Calendar className="w-4 h-4 text-primary" />
                <span className="first-letter:uppercase">
                  {formatLongDate(appointment.date)}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-text-primary num">
                <Clock className="w-3.5 h-3.5 text-primary" />
                <span>
                  {appointment.startTime} - {appointment.endTime} ({appointment.durationMinutes} min)
                </span>
              </div>
            </div>

            {/* Información Profesional */}
            <div className="p-3.5 rounded-card border border-border bg-surface space-y-2">
              <span className="text-[11px] font-bold text-text-secondary uppercase tracking-wider block">
                Profesional de Salud
              </span>
              <div className="flex items-center gap-2 text-sm font-semibold text-secondary">
                <User className="w-4 h-4 text-primary" />
                <span>{appointment.doctorName}</span>
              </div>
              <div className="flex items-center justify-between text-xs text-text-secondary">
                <span>{appointment.specialty}</span>
                <span className="font-semibold text-text-primary">{appointment.office}</span>
              </div>
            </div>
          </div>

          {/* Motivo de la Cita */}
          <div>
            <span className="text-xs font-semibold text-text-secondary block mb-1">
              Motivo de Consulta
            </span>
            <div className="p-3 rounded-card bg-surface-alt border border-border text-xs text-text-primary leading-relaxed font-medium">
              {appointment.reason}
            </div>
          </div>

          {/* Notas del Personal / Recepción */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-semibold text-text-secondary">
                Notas de Recepción o Enfermería
              </label>
              {notesSaved && (
                <span className="text-xs text-stable font-medium flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Guardado
                </span>
              )}
            </div>
            <Textarea
              rows={3}
              placeholder="Observaciones de recepción, preparación previa o indicaciones de llegada..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              disabled={appointment.status === "Cancelada"}
            />
            {appointment.status !== "Cancelada" && (
              <div className="flex justify-end mt-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleSaveNotes}
                  disabled={isSubmitting || notes === (appointment.notes || "")}
                >
                  Guardar Notas
                </Button>
              </div>
            )}
          </div>

          {/* Selector Rápido de Estado y Botón de Cancelación */}
          {appointment.status !== "Cancelada" && appointment.status !== "Completada" && (
            <div className="pt-2 border-t border-border flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="text-xs text-text-secondary font-medium">Cambiar estado a:</span>
                <Select
                  aria-label="Cambiar estado de la cita"
                  name="appointment-status"
                  value={appointment.status}
                  onChange={(event) =>
                    handleStatusChange(event.target.value as AppointmentStatus)
                  }
                  options={[
                    { value: "Programada", label: "Programada" },
                    { value: "Confirmada", label: "Confirmada" },
                    { value: "En espera", label: "En espera" },
                    { value: "En consulta", label: "En consulta" },
                    { value: "Completada", label: "Completada" },
                  ]}
                  disabled={isChangingStatus}
                  containerClassName="w-44"
                  className="h-9 text-xs font-medium"
                />
              </div>

              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsCancelling(true)}
                className="text-critical hover:text-critical-ink hover:bg-critical-tint text-xs self-end sm:self-auto"
              >
                <XCircle className="w-3.5 h-3.5 mr-1" />
                Cancelar esta cita
              </Button>
            </div>
          )}
        </div>
      )}

      {/* FORMULARIO DE CANCELACIÓN JUSTIFICADA */}
      {isCancelling && (
        <div className="p-4 rounded-card bg-critical-tint/70 border border-critical-line space-y-4">
          <div className="flex items-center gap-2 text-critical-ink">
            <AlertCircle className="w-5 h-5 text-critical" />
            <h4 className="font-bold text-sm">Cancelación Justificada de Cita</h4>
          </div>

          <p className="text-xs text-critical-ink leading-relaxed">
            La cancelación liberará el horario del profesional en la agenda clínica y dejará un
            registro permanente en la auditoría del expediente. Debe justificar el motivo.
          </p>

          {cancelError && (
            <div className="text-xs font-semibold text-critical-ink bg-surface p-2.5 rounded-lg border border-critical-line">
              {cancelError}
            </div>
          )}

          <Textarea
            label="Motivo o Justificación Obligatoria *"
            placeholder="Ej: Paciente solicitó cancelación por imposibilidad laboral, o emergencia médica del profesional..."
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            rows={3}
          />

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setIsCancelling(false);
                setCancelError(null);
              }}
            >
              Volver
            </Button>
            <Button
              size="sm"
              variant="danger"
              onClick={handleCancelAppointment}
              disabled={isSubmitting || !cancelReason.trim()}
            >
              Confirmar Cancelación
            </Button>
          </div>
        </div>
      )}

      {/* TAB 2: REPROGRAMACIÓN */}
      {activeTab === "reschedule" && !isCancelling && (
        <form onSubmit={handleReschedule} className="space-y-4">
          <div className="p-3 bg-surface-alt rounded-card border border-border text-xs text-text-secondary leading-relaxed">
            Al reprogramar la cita se validará en tiempo real la disponibilidad del profesional y del
            consultorio para evitar conflictos de horario.
          </div>

          {rescheduleError && (
            <div className="bg-critical-tint border border-critical-line rounded-card p-3 flex items-start gap-2.5 text-xs text-critical-ink">
              <AlertCircle className="w-4 h-4 text-critical shrink-0 mt-0.5" />
              <div>
                <strong className="block font-semibold">Conflicto de Horario</strong>
                <span>{rescheduleError}</span>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Input
              label="Nueva Fecha *"
              type="date"
              value={rescheduleDate}
              onChange={(e) => setRescheduleDate(e.target.value)}
            />

            <Select
              label="Nueva Hora de Inicio *"
              value={rescheduleTime}
              onChange={(e) => setRescheduleTime(e.target.value)}
              options={[
                { value: "08:00", label: "08:00 hrs" },
                { value: "08:30", label: "08:30 hrs" },
                { value: "09:00", label: "09:00 hrs" },
                { value: "09:30", label: "09:30 hrs" },
                { value: "10:00", label: "10:00 hrs" },
                { value: "10:30", label: "10:30 hrs" },
                { value: "11:00", label: "11:00 hrs" },
                { value: "11:30", label: "11:30 hrs" },
                { value: "12:00", label: "12:00 hrs" },
                { value: "12:30", label: "12:30 hrs" },
                { value: "13:00", label: "13:00 hrs" },
                { value: "13:30", label: "13:30 hrs" },
                { value: "14:00", label: "14:00 hrs" },
              ]}
            />

            <Select
              label="Duración *"
              value={rescheduleDuration}
              onChange={(e) => setRescheduleDuration(e.target.value)}
              options={[
                { value: "15", label: "15 min (Rápida)" },
                { value: "30", label: "30 min (Estándar)" },
                { value: "45", label: "45 min (Especialidad)" },
                { value: "60", label: "60 min (Primera vez)" },
              ]}
            />
          </div>

          <Input
            label="Motivo de la Reprogramación"
            placeholder="Ej: Solicitud expresa del paciente por cambio de turno laboral"
            value={rescheduleReason}
            onChange={(e) => setRescheduleReason(e.target.value)}
          />

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setActiveTab("detail")}
            >
              Cancelar
            </Button>
            <Button type="submit" size="sm" disabled={isSubmitting}>
              <RefreshCw className="w-3.5 h-3.5 mr-1" />
              Guardar y Reprogramar
            </Button>
          </div>
        </form>
      )}

      {/* TAB 3: TRAZABILIDAD Y HISTORIAL DE MODIFICACIONES */}
      {activeTab === "history" && !isCancelling && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-text-secondary uppercase tracking-wider">
              Línea de Tiempo de Modificaciones
            </span>
            <span className="text-[11px] text-text-secondary flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-stable" /> Registro inmutable de auditoría
            </span>
          </div>

          {!appointment.history || appointment.history.length === 0 ? (
            <div className="p-6 text-center text-xs text-text-secondary bg-surface-alt rounded-card border border-border">
              No hay registros previos en el historial de esta cita.
            </div>
          ) : (
            <div className="relative pl-6 space-y-5 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-border">
              {appointment.history.map((hist) => {
                const getActionBadge = () => {
                  switch (hist.action) {
                    case "Creación":
                      return <Badge variant="primary">Creación</Badge>;
                    case "Reprogramación":
                      return <Badge variant="info">Reprogramación</Badge>;
                    case "Cambio de estado":
                      return <Badge variant="warning">Cambio de estado</Badge>;
                    case "Registro de llegada":
                      return <Badge variant="success">Llegada</Badge>;
                    case "Cancelación":
                      return <Badge variant="danger">Cancelación</Badge>;
                    default:
                      return <Badge variant="neutral">{hist.action}</Badge>;
                  }
                };

                return (
                  <div key={hist.id} className="relative group">
                    {/* Punto de la línea de tiempo */}
                    <div className="absolute -left-6 top-1 w-2.5 h-2.5 rounded-full bg-primary ring-4 ring-surface" />

                    <div className="p-3 rounded-card border border-border bg-surface shadow-e1 space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          {getActionBadge()}
                          <span className="text-xs font-semibold text-secondary">
                            {hist.responsible}
                          </span>
                        </div>
                        <span className="text-[11px] num text-text-secondary">
                          {hist.timestamp}
                        </span>
                      </div>

                      {hist.details && (
                        <p className="text-xs text-text-primary leading-relaxed bg-surface-alt/60 p-2 rounded-lg border border-border/60">
                          {hist.details}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Footer del Modal */}
      <div className="pt-3 border-t border-border flex flex-col-reverse sm:flex-row items-center justify-between w-full gap-3">
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Button variant="outline" size="sm" onClick={onClose} className="w-full sm:w-auto">
            Cerrar
          </Button>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          {appointment.status !== "Cancelada" && appointment.status !== "Completada" && (
            <>
              {appointment.status !== "En espera" && appointment.status !== "En consulta" && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleStatusChange("En espera")}
                  className="border-caution-line text-caution-ink hover:bg-caution-tint"
                >
                  Registrar Llegada
                </Button>
              )}

              {currentUser.role === "medico" && (
                <Link
                  href={`/consultas/nueva?patientId=${appointment.patientId}&appointmentId=${appointment.id}`}
                >
                  <Button size="sm" leftIcon={<Stethoscope className="w-4 h-4" />}>
                    Iniciar Consulta
                  </Button>
                </Link>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export const AppointmentDetailModal: React.FC<AppointmentDetailModalProps> = ({
  isOpen,
  onClose,
  appointment,
  onAppointmentUpdated,
}) => {
  if (!appointment) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="xl"
      title={`Gestión de Cita — ${appointment.patientRecordNumber}`}
      description={`Folio ${appointment.id} · ${formatRelativeDay(appointment.date)} a las ${appointment.startTime} hrs`}
    >
      <AppointmentDetailContent
        key={appointment.id}
        appointment={appointment}
        onClose={onClose}
        onAppointmentUpdated={onAppointmentUpdated}
      />
    </Modal>
  );
};
