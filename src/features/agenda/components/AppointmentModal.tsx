"use client";

import React, { useMemo, useState } from "react";
import { AlertCircle, CalendarCheck, CheckCircle2 } from "@/components/ui/Icons";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import type { Appointment } from "../types";
import { mockDoctors, appointmentService } from "../services/appointmentService";
import type { Patient } from "@/features/pacientes/types";
import { useSession } from "@/features/auth/context";
import { useSessionTransition } from "@/components/layout/SessionTransition";
import {
  addMinutesToTime,
  formatLongDate,
  getToday,
} from "@/lib/clinicalDate";

export interface AppointmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  patients: Patient[];
  defaultDate?: string;
  /** Franja preseleccionada al agendar desde un hueco del riel horario. */
  defaultTime?: string;
  onAppointmentCreated: (appointment: Appointment) => void;
}

const TIME_OPTIONS = Array.from({ length: 24 }, (_, index) =>
  addMinutesToTime("08:00", index * 30)
).map((time) => ({ value: time, label: `${time} hrs` }));

const DURATIONS = [
  { value: "15", label: "15 minutos · seguimiento rápido" },
  { value: "30", label: "30 minutos · consulta estándar" },
  { value: "45", label: "45 minutos · especialidad" },
  { value: "60", label: "60 minutos · primera vez" },
];

export const AppointmentModal: React.FC<AppointmentModalProps> = ({
  isOpen,
  onClose,
  patients,
  defaultDate,
  defaultTime,
  onAppointmentCreated,
}) => {
  const { user } = useSession();

  /* El estado se inicializa de las props: el padre remonta con `key` cuando
     cambia la franja de origen, en lugar de sincronizar con efectos. */
  const [patientId, setPatientId] = useState("");
  const { runAction } = useSessionTransition();
  const [doctorId, setDoctorId] = useState(mockDoctors[0]?.id ?? "");
  const [date, setDate] = useState(() => defaultDate ?? getToday());
  const [startTime, setStartTime] = useState(() => defaultTime ?? "09:00");
  const [duration, setDuration] = useState(30);
  const [reason, setReason] = useState("");
  const [notes, setNotes] = useState("");
  const [isFirstVisit, setIsFirstVisit] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  /* Mientras el directorio carga, se preselecciona el primer paciente sin
     necesidad de un efecto de sincronización. */
  const effectivePatientId = patientId || patients[0]?.id || "";

  const endTime = addMinutesToTime(startTime, duration);
  const doctor = mockDoctors.find((item) => item.id === doctorId);

  /* Verificación de conflicto en vivo: el error aparece antes de enviar. */
  const conflict = useMemo(() => {
    if (!doctor || !isOpen) return { hasConflict: false as const };
    return appointmentService.checkConflict(
      date,
      startTime,
      endTime,
      doctor.id,
      doctor.office
    );
  }, [doctor, date, startTime, endTime, isOpen]);

  const handleSubmit = async (event: React.FormEvent) => {
    return runAction(async () => {
      event.preventDefault();
      setError(null);

      const patient = patients.find((item) => item.id === effectivePatientId);
      if (!patient || !doctor) {
        setError("Seleccione un paciente y un profesional válidos.");
        return;
      }
      if (!reason.trim()) {
        setError("Indique el motivo clínico de la cita.");
        return;
      }

      setIsSaving(true);
      const result = await appointmentService.createAppointment(
        {
          patientId: patient.id,
          patientRecordNumber: patient.recordNumber,
          patientName: `${patient.firstName} ${patient.lastName}`,
          doctorId: doctor.id,
          doctorName: doctor.name,
          specialty: doctor.specialty,
          office: doctor.office,
          date,
          startTime,
          endTime,
          durationMinutes: duration,
          reason: reason.trim(),
          notes: notes.trim() || undefined,
          isFirstVisit,
          status: "Programada",
        },
        user ? `${user.name} (${user.role})` : "Recepción"
      );
      setIsSaving(false);

      if (!result.success || !result.appointment) {
        setError(result.error ?? "No fue posible agendar la cita.");
        return;
      }

      onAppointmentCreated(result.appointment);
      setReason("");
      setNotes("");
      setIsFirstVisit(false);
      onClose();
  
    }, "Agendando la cita…");
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      title="Agendar nueva cita"
      description="Se validará la disponibilidad del profesional y del consultorio antes de confirmar."
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isSaving}>
            Cancelar
          </Button>
          <Button
            onClick={handleSubmit}
            isLoading={isSaving}
            disabled={conflict.hasConflict}
            leftIcon={<CalendarCheck className="size-4" />}
          >
            Confirmar cita
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {error && (
          <div
            role="alert"
            className="animate-fade-in-down flex items-start gap-2.5 rounded-card border border-critical-line bg-critical-tint px-3.5 py-3 text-xs leading-relaxed text-critical-ink"
          >
            <AlertCircle className="mt-px size-4 shrink-0 text-critical" />
            <span>{error}</span>
          </div>
        )}

        <Select
          label="Paciente"
          name="appointment-patient"
          value={effectivePatientId}
          onChange={(event) => setPatientId(event.target.value)}
          options={patients.map((patient) => ({
            value: patient.id,
            label: `${patient.recordNumber} — ${patient.firstName} ${patient.lastName}`,
          }))}
          required
        />

        <Select
          label="Profesional y consultorio"
          name="appointment-doctor"
          value={doctorId}
          onChange={(event) => setDoctorId(event.target.value)}
          options={mockDoctors.map((item) => ({
            value: item.id,
            label: `${item.name} · ${item.specialty} (${item.office})`,
          }))}
          required
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Input
            label="Fecha"
            name="appointment-date"
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            required
          />
          <Select
            label="Hora de inicio"
            name="appointment-start"
            value={startTime}
            onChange={(event) => setStartTime(event.target.value)}
            options={TIME_OPTIONS}
            required
          />
          <Select
            label="Duración"
            name="appointment-duration"
            value={String(duration)}
            onChange={(event) => setDuration(Number(event.target.value))}
            options={DURATIONS}
            required
          />
        </div>

        {/* Verificación de disponibilidad en vivo */}
        <div
          aria-live="polite"
          className={`flex items-start gap-2.5 rounded-card border px-3.5 py-3 text-xs leading-relaxed ${
            conflict.hasConflict
              ? "border-critical-line bg-critical-tint text-critical-ink"
              : "border-stable-line bg-stable-tint text-stable-ink"
          }`}
        >
          {conflict.hasConflict ? (
            <AlertCircle className="mt-px size-4 shrink-0 text-critical" />
          ) : (
            <CheckCircle2 className="mt-px size-4 shrink-0 text-stable" />
          )}
          <div>
            <strong className="block font-semibold">
              {conflict.hasConflict
                ? "Conflicto de horario"
                : "Franja disponible"}
            </strong>
            <span>
              {conflict.hasConflict
                ? conflict.reason
                : `${formatLongDate(date)}, de ${startTime} a ${endTime} hrs en ${doctor?.office ?? "el consultorio"}.`}
            </span>
          </div>
        </div>

        <Input
          label="Motivo de la cita"
          name="appointment-reason"
          placeholder="Control de hipertensión arterial y ajuste de dosis"
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          required
        />

        <Textarea
          label="Notas para recepción o enfermería"
          name="appointment-notes"
          placeholder="Indicaciones preliminares, requisitos de ayuno, apoyo para traslado…"
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          rows={3}
        />

        <Checkbox
          label="Es primera consulta del paciente con este profesional"
          description="Permite reservar más tiempo y preparar el expediente inicial."
          name="appointment-first-visit"
          checked={isFirstVisit}
          onChange={(event) => setIsFirstVisit(event.target.checked)}
        />
      </form>
    </Modal>
  );
};
