import { Appointment, AppointmentStatus, AppointmentChangeHistory, Doctor } from "../types";
import { createCollection, STORAGE_KEYS } from "@/lib/storage";
import {
  addMinutesToTime,
  getAuditTimestamp,
  getSeedShift,
  getWeekStart,
  shiftSeedDate,
  toIso,
  fromIso,
} from "@/lib/clinicalDate";

export const mockDoctors: Doctor[] = [
  { id: "doc-1", name: "Dra. Sofía Alarcón", specialty: "Medicina Interna", office: "Consultorio 101" },
  { id: "doc-2", name: "Dr. Roberto Valdés", specialty: "Cardiología", office: "Consultorio 102" },
  { id: "doc-3", name: "Dr. Fernando Galindo", specialty: "Neurología", office: "Consultorio 204" },
  { id: "doc-4", name: "Dra. Patricia Reyes", specialty: "Endocrinología", office: "Consultorio 105" },
  { id: "doc-5", name: "Dr. Mateo Lozano", specialty: "Neumología", office: "Consultorio 208" },
  { id: "doc-6", name: "Dr. Andrés Morales", specialty: "Traumatología", office: "Consultorio 301" },
];

export const mockSpecialties = [
  "Todas las especialidades",
  "Medicina Interna",
  "Cardiología",
  "Neurología",
  "Endocrinología",
  "Neumología",
  "Traumatología",
];

// Lunes de referencia de la semilla. Al sembrar, todas las fechas se desplazan
// a la semana en curso (ver `getSeedShift`), de modo que "Hoy" nunca esté vacío.
const TODAY = "2026-11-16";

const SEED_APPOINTMENTS: Appointment[] = [
  {
    id: "app-101",
    patientId: "pat-001",
    patientRecordNumber: "EXP-2026-001",
    patientName: "Carlos Mendoza Silva",
    doctorId: "doc-1",
    doctorName: "Dra. Sofía Alarcón",
    specialty: "Medicina Interna",
    office: "Consultorio 101",
    date: TODAY,
    startTime: "09:00",
    endTime: "09:30",
    durationMinutes: 30,
    reason: "Seguimiento de cifras tensionales y fatiga leve",
    status: "En espera",
    notes: "Paciente llegó 15 minutos antes. Alergia documentada a penicilina.",
    history: [
      {
        id: "hist-101-1",
        timestamp: "2026-11-10 10:15",
        responsible: "Carlos Méndez (Recepción)",
        action: "Creación",
        details: "Cita agendada vía telefónica a solicitud del paciente.",
      },
      {
        id: "hist-101-2",
        timestamp: "2026-11-16 08:45",
        responsible: "Carlos Méndez (Recepción)",
        action: "Registro de llegada",
        details: "Paciente se presenta en mostrador y pasa a sala de espera.",
      },
    ],
  },
  {
    id: "app-102",
    patientId: "pat-002",
    patientRecordNumber: "EXP-2026-002",
    patientName: "Elena García Morales",
    doctorId: "doc-3",
    doctorName: "Dr. Fernando Galindo",
    specialty: "Neurología",
    office: "Consultorio 204",
    date: TODAY,
    startTime: "09:30",
    endTime: "10:15",
    durationMinutes: 45,
    reason: "Revisión de estudio de resonancia magnética cerebral",
    status: "En consulta",
    history: [
      {
        id: "hist-102-1",
        timestamp: "2026-11-12 11:20",
        responsible: "Carlos Méndez (Recepción)",
        action: "Creación",
        details: "Cita agendada para entrega de resultados de imagenología.",
      },
      {
        id: "hist-102-2",
        timestamp: "2026-11-16 09:10",
        responsible: "Carlos Méndez (Recepción)",
        action: "Cambio de estado",
        details: "Cambio a 'Confirmada' tras verificación de asistencia.",
      },
      {
        id: "hist-102-3",
        timestamp: "2026-11-16 09:30",
        responsible: "Dr. Fernando Galindo (Neurología)",
        action: "Cambio de estado",
        details: "Inicio de atención médica en consultorio 204.",
      },
    ],
  },
  {
    id: "app-103",
    patientId: "pat-004",
    patientRecordNumber: "EXP-2026-004",
    patientName: "Valentina Sánchez Cruz",
    doctorId: "doc-5",
    doctorName: "Dr. Mateo Lozano",
    specialty: "Neumología",
    office: "Consultorio 208",
    date: TODAY,
    startTime: "10:30",
    endTime: "11:00",
    durationMinutes: 30,
    reason: "Evaluación de respuesta a tratamiento con inhalador",
    status: "Confirmada",
    history: [
      {
        id: "hist-103-1",
        timestamp: "2026-11-14 16:40",
        responsible: "Carlos Méndez (Recepción)",
        action: "Creación",
        details: "Agendada tras alta de internamiento para control ambulatorio.",
      },
      {
        id: "hist-103-2",
        timestamp: "2026-11-16 08:00",
        responsible: "Carlos Méndez (Recepción)",
        action: "Cambio de estado",
        details: "Confirmación telefónica recibida por parte del tutor.",
      },
    ],
  },
  {
    id: "app-104",
    patientId: "pat-003",
    patientRecordNumber: "EXP-2026-003",
    patientName: "Javier Herrera Pineda",
    doctorId: "doc-4",
    doctorName: "Dra. Patricia Reyes",
    specialty: "Endocrinología",
    office: "Consultorio 105",
    date: TODAY,
    startTime: "11:00",
    endTime: "11:45",
    durationMinutes: 45,
    reason: "Ajuste de dosis de metformina tras laboratorio alterado",
    status: "Programada",
    history: [
      {
        id: "hist-104-1",
        timestamp: "2026-11-13 09:00",
        responsible: "Carlos Méndez (Recepción)",
        action: "Creación",
        details: "Cita programada de control trimestral.",
      },
    ],
  },
  {
    id: "app-105",
    patientId: "pat-005",
    patientRecordNumber: "EXP-2026-005",
    patientName: "Arturo Benítez Ramos",
    doctorId: "doc-6",
    doctorName: "Dr. Andrés Morales",
    specialty: "Traumatología",
    office: "Consultorio 301",
    date: TODAY,
    startTime: "12:00",
    endTime: "12:30",
    durationMinutes: 30,
    reason: "Alta clínica post-rehabilitación de rodilla",
    status: "Programada",
    history: [
      {
        id: "hist-105-1",
        timestamp: "2026-11-09 12:00",
        responsible: "Carlos Méndez (Recepción)",
        action: "Creación",
        details: "Cita agendada para valoración final de fisioterapia.",
      },
    ],
  },
  // Martes 17 de noviembre
  {
    id: "app-106",
    patientId: "pat-001",
    patientRecordNumber: "EXP-2026-001",
    patientName: "Carlos Mendoza Silva",
    doctorId: "doc-2",
    doctorName: "Dr. Roberto Valdés",
    specialty: "Cardiología",
    office: "Consultorio 102",
    date: "2026-11-17",
    startTime: "09:00",
    endTime: "09:45",
    durationMinutes: 45,
    reason: "Ecocardiograma transtorácico de control",
    status: "Confirmada",
    history: [
      {
        id: "hist-106-1",
        timestamp: "2026-11-11 14:10",
        responsible: "Carlos Méndez (Recepción)",
        action: "Creación",
        details: "Interconsulta solicitada por Medicina Interna.",
      },
    ],
  },
  {
    id: "app-107",
    patientId: "pat-002",
    patientRecordNumber: "EXP-2026-002",
    patientName: "Elena García Morales",
    doctorId: "doc-1",
    doctorName: "Dra. Sofía Alarcón",
    specialty: "Medicina Interna",
    office: "Consultorio 101",
    date: "2026-11-17",
    startTime: "11:00",
    endTime: "11:30",
    durationMinutes: 30,
    reason: "Revisión general y control de analgésicos",
    status: "Programada",
    history: [
      {
        id: "hist-107-1",
        timestamp: "2026-11-13 15:30",
        responsible: "Carlos Méndez (Recepción)",
        action: "Creación",
        details: "Programada en mostrador de recepción.",
      },
    ],
  },
  // Miércoles 18 de noviembre
  {
    id: "app-108",
    patientId: "pat-003",
    patientRecordNumber: "EXP-2026-003",
    patientName: "Javier Herrera Pineda",
    doctorId: "doc-1",
    doctorName: "Dra. Sofía Alarcón",
    specialty: "Medicina Interna",
    office: "Consultorio 101",
    date: "2026-11-18",
    startTime: "10:00",
    endTime: "10:30",
    durationMinutes: 30,
    reason: "Chequeo metabólico y evaluación de perfil lipídico",
    status: "Programada",
    history: [
      {
        id: "hist-108-1",
        timestamp: "2026-11-12 09:45",
        responsible: "Carlos Méndez (Recepción)",
        action: "Creación",
        details: "Cita periódica agendada.",
      },
    ],
  },
  {
    id: "app-109",
    patientId: "pat-004",
    patientRecordNumber: "EXP-2026-004",
    patientName: "Valentina Sánchez Cruz",
    doctorId: "doc-3",
    doctorName: "Dr. Fernando Galindo",
    specialty: "Neurología",
    office: "Consultorio 204",
    date: "2026-11-18",
    startTime: "11:30",
    endTime: "12:15",
    durationMinutes: 45,
    reason: "Valoración de cefaleas recurrentes asociadas al sueño",
    status: "Programada",
    history: [
      {
        id: "hist-109-1",
        timestamp: "2026-11-14 11:00",
        responsible: "Carlos Méndez (Recepción)",
        action: "Creación",
        details: "Derivación interna recibida.",
      },
    ],
  },
  // Jueves 19 de noviembre
  {
    id: "app-110",
    patientId: "pat-005",
    patientRecordNumber: "EXP-2026-005",
    patientName: "Arturo Benítez Ramos",
    doctorId: "doc-1",
    doctorName: "Dra. Sofía Alarcón",
    specialty: "Medicina Interna",
    office: "Consultorio 101",
    date: "2026-11-19",
    startTime: "09:30",
    endTime: "10:00",
    durationMinutes: 30,
    reason: "Control postoperatorio clínico general",
    status: "Programada",
    history: [
      {
        id: "hist-110-1",
        timestamp: "2026-11-15 13:20",
        responsible: "Carlos Méndez (Recepción)",
        action: "Creación",
        details: "Cita agendada para control integral.",
      },
    ],
  },
  // Viernes 20 de noviembre
  {
    id: "app-111",
    patientId: "pat-001",
    patientRecordNumber: "EXP-2026-001",
    patientName: "Carlos Mendoza Silva",
    doctorId: "doc-4",
    doctorName: "Dra. Patricia Reyes",
    specialty: "Endocrinología",
    office: "Consultorio 105",
    date: "2026-11-20",
    startTime: "10:00",
    endTime: "10:45",
    durationMinutes: 45,
    reason: "Evaluación de tiroides y ecografía cervical",
    status: "Confirmada",
    history: [
      {
        id: "hist-111-1",
        timestamp: "2026-11-10 17:00",
        responsible: "Carlos Méndez (Recepción)",
        action: "Creación",
        details: "Agendado previo estudio de imagen.",
      },
      {
        id: "hist-111-2",
        timestamp: "2026-11-15 10:00",
        responsible: "Carlos Méndez (Recepción)",
        action: "Cambio de estado",
        details: "Confirmado recordatorio vía WhatsApp institucional.",
      },
    ],
  },
  // Cita cancelada como ejemplo de trazabilidad
  {
    id: "app-112",
    patientId: "pat-002",
    patientRecordNumber: "EXP-2026-002",
    patientName: "Elena García Morales",
    doctorId: "doc-6",
    doctorName: "Dr. Andrés Morales",
    specialty: "Traumatología",
    office: "Consultorio 301",
    date: TODAY,
    startTime: "13:00",
    endTime: "13:30",
    durationMinutes: 30,
    reason: "Revisión preventiva de columna lumbar",
    status: "Cancelada",
    cancellationReason: "Paciente notifica imposibilidad laboral de asistir en este turno.",
    history: [
      {
        id: "hist-112-1",
        timestamp: "2026-11-08 11:30",
        responsible: "Carlos Méndez (Recepción)",
        action: "Creación",
        details: "Agendado en ventanilla.",
      },
      {
        id: "hist-112-2",
        timestamp: "2026-11-16 08:15",
        responsible: "Carlos Méndez (Recepción)",
        action: "Cancelación",
        details: "Motivo: Paciente notifica imposibilidad laboral de asistir en este turno.",
      },
    ],
  },
];


/**
 * Jornada complementaria de la Dra. Alarcón (doc-1). La semilla original deja
 * su día casi vacío; estas citas dan al demo una consulta con carga realista,
 * con huecos libres entre bloques para poder agendar.
 */
const SEED_DOCTOR_DAY: Array<
  Pick<
    Appointment,
    | "patientId"
    | "patientRecordNumber"
    | "patientName"
    | "startTime"
    | "endTime"
    | "durationMinutes"
    | "reason"
    | "status"
  > & { isFirstVisit?: boolean }
> = [
  {
    patientId: "pat-004",
    patientRecordNumber: "EXP-2026-004",
    patientName: "Valentina Sánchez Cruz",
    startTime: "08:00",
    endTime: "08:30",
    durationMinutes: 30,
    reason: "Control de asma persistente y ajuste de inhalador",
    status: "Completada",
  },
  {
    patientId: "pat-003",
    patientRecordNumber: "EXP-2026-003",
    patientName: "Javier Herrera Pineda",
    startTime: "08:30",
    endTime: "09:00",
    durationMinutes: 30,
    reason: "Revisión de perfil tiroideo y control metabólico",
    status: "Completada",
  },
  {
    patientId: "pat-002",
    patientRecordNumber: "EXP-2026-002",
    patientName: "Elena García Morales",
    startTime: "10:00",
    endTime: "10:40",
    durationMinutes: 40,
    reason: "Seguimiento de cefalea migrañosa y respuesta a triptanos",
    status: "Confirmada",
  },
  {
    patientId: "pat-005",
    patientRecordNumber: "EXP-2026-005",
    patientName: "Arturo Benítez Ramos",
    startTime: "11:30",
    endTime: "12:00",
    durationMinutes: 30,
    reason: "Valoración de dolor lumbar mecánico",
    status: "Programada",
  },
  {
    patientId: "pat-001",
    patientRecordNumber: "EXP-2026-001",
    patientName: "Carlos Mendoza Silva",
    startTime: "13:00",
    endTime: "13:30",
    durationMinutes: 30,
    reason: "Primera valoración de hipertensión de reciente diagnóstico",
    status: "Programada",
    isFirstVisit: true,
  },
];

function buildDoctorDay(date: string): Appointment[] {
  return SEED_DOCTOR_DAY.map((slot, index) => ({
    ...slot,
    id: `app-doc1-${index + 1}`,
    doctorId: "doc-1",
    doctorName: "Dra. Sofía Alarcón",
    specialty: "Medicina Interna",
    office: "Consultorio 101",
    date,
    history: [
      {
        id: `hist-doc1-${index + 1}`,
        timestamp: `${date} 07:45`,
        responsible: "Carlos Méndez (Recepción)",
        action: "Creación" as const,
        details: `Cita programada para ${date} a las ${slot.startTime} hrs.`,
      },
    ],
  }));
}

/**
 * Agenda persistida. Al sembrar, desplaza las fechas de la semilla a la semana
 * vigente para que el demo siempre muestre actividad real "hoy".
 */
const appointments = createCollection<Appointment>(
  STORAGE_KEYS.appointments,
  () => {
    const shift = getSeedShift();
    const shifted =
      shift === 0
        ? SEED_APPOINTMENTS
        : SEED_APPOINTMENTS.map((appointment) => ({
            ...appointment,
            date: shiftSeedDate(appointment.date, shift),
          }));

    return [...shifted, ...buildDoctorDay(shiftSeedDate(TODAY, shift))];
  }
);

export const appointmentService = {
  /** Catálogo de profesionales disponibles para agendar. */
  getDoctors(): Doctor[] {
    return [...mockDoctors];
  },

  /**
   * Lista citas aplicando filtros combinables; devuelve orden cronológico.
   */
  async getAppointments(filters?: {
    date?: string;
    specialty?: string;
    doctorId?: string;
    status?: string;
    search?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<Appointment[]> {
    let result = [...appointments.all()];

    if (filters?.date) {
      result = result.filter((a) => a.date === filters.date);
    }
    if (filters?.startDate && filters?.endDate) {
      result = result.filter(
        (a) => a.date >= filters.startDate! && a.date <= filters.endDate!
      );
    }
    if (filters?.specialty && filters.specialty !== "Todas las especialidades") {
      result = result.filter((a) => a.specialty === filters.specialty);
    }
    if (filters?.doctorId && filters.doctorId !== "todos") {
      result = result.filter((a) => a.doctorId === filters.doctorId);
    }
    if (filters?.status && filters.status !== "todos") {
      result = result.filter((a) => a.status === filters.status);
    }
    if (filters?.search && filters.search.trim() !== "") {
      const term = filters.search.toLowerCase().trim();
      result = result.filter(
        (a) =>
          a.patientName.toLowerCase().includes(term) ||
          a.patientRecordNumber.toLowerCase().includes(term) ||
          a.doctorName.toLowerCase().includes(term) ||
          a.office.toLowerCase().includes(term) ||
          a.reason.toLowerCase().includes(term)
      );
    }

    return result.sort((a, b) => {
      const dateCmp = a.date.localeCompare(b.date);
      if (dateCmp !== 0) return dateCmp;
      return a.startTime.localeCompare(b.startTime);
    });
  },

  /** Citas de la semana completa que arranca en `startDate`. */
  async getWeeklyAppointments(
    startDate: string,
    specialty?: string,
    doctorId?: string
  ): Promise<Appointment[]> {
    const end = fromIso(startDate);
    end.setDate(end.getDate() + 6);

    return this.getAppointments({
      startDate,
      endDate: toIso(end),
      specialty,
      doctorId,
    });
  },

  async getAppointmentById(id: string): Promise<Appointment | null> {
    const found = appointments.all().find((a) => a.id === id);
    return found ? { ...found } : null;
  },

  /**
   * Detecta solapamiento de horario para el profesional o el consultorio.
   * Es sincrónica a propósito: la usan los formularios en tiempo real.
   */
  checkConflict(
    date: string,
    startTime: string,
    endTime: string,
    doctorId: string,
    office: string,
    excludeAppointmentId?: string
  ): { hasConflict: boolean; reason?: string } {
    const overlapping = appointments.all().filter((a) => {
      if (excludeAppointmentId && a.id === excludeAppointmentId) return false;
      if (a.date !== date || a.status === "Cancelada") return false;

      const isOverlap = a.startTime < endTime && a.endTime > startTime;
      return isOverlap && (a.doctorId === doctorId || a.office === office);
    });

    if (overlapping.length === 0) return { hasConflict: false };

    const conflict = overlapping[0];
    const reason =
      conflict.doctorId === doctorId
        ? `El profesional ${conflict.doctorName} ya tiene una cita agendada de ${conflict.startTime} a ${conflict.endTime}.`
        : `El ${conflict.office} ya está asignado en ese horario por ${conflict.doctorName}.`;

    return { hasConflict: true, reason };
  },

  /** Horarios libres de un profesional en un día, en bloques de `step` minutos. */
  async getAvailableSlots(
    date: string,
    doctorId: string,
    durationMinutes = 30,
    dayStart = "08:00",
    dayEnd = "19:00",
    step = 30
  ): Promise<string[]> {
    const dayAppointments = (await this.getAppointments({ date, doctorId })).filter(
      (a) => a.status !== "Cancelada"
    );

    const slots: string[] = [];
    let cursor = dayStart;

    while (addMinutesToTime(cursor, durationMinutes) <= dayEnd) {
      const slotEnd = addMinutesToTime(cursor, durationMinutes);
      const busy = dayAppointments.some(
        (a) => a.startTime < slotEnd && a.endTime > cursor
      );
      if (!busy) slots.push(cursor);
      cursor = addMinutesToTime(cursor, step);
    }

    return slots;
  },

  /** Registra una cita nueva validando conflictos y abriendo su auditoría. */
  async createAppointment(
    data: Omit<Appointment, "id" | "history">,
    responsible = "Carlos Méndez (Recepción)"
  ): Promise<{ success: boolean; appointment?: Appointment; error?: string }> {
    const conflict = this.checkConflict(
      data.date,
      data.startTime,
      data.endTime,
      data.doctorId,
      data.office
    );
    if (conflict.hasConflict) {
      return { success: false, error: conflict.reason };
    }

    const historyItem: AppointmentChangeHistory = {
      id: `hist-${Date.now()}-1`,
      timestamp: getAuditTimestamp(),
      responsible,
      action: "Creación",
      details: `Cita creada para ${data.date} a las ${data.startTime} hrs.`,
    };

    const newAppointment: Appointment = {
      ...data,
      id: `app-${Date.now()}`,
      history: [historyItem],
    };

    appointments.save([...appointments.all(), newAppointment]);
    return { success: true, appointment: newAppointment };
  },

  /** Reprograma validando conflictos y dejando traza del cambio. */
  async rescheduleAppointment(
    id: string,
    newDate: string,
    newStartTime: string,
    newDurationMinutes: number,
    responsible = "Carlos Méndez (Recepción)",
    note?: string
  ): Promise<{ success: boolean; appointment?: Appointment; error?: string }> {
    const current = appointments.all();
    const index = current.findIndex((a) => a.id === id);
    if (index === -1) return { success: false, error: "Cita no encontrada." };

    const target = current[index];
    const newEndTime = addMinutesToTime(newStartTime, newDurationMinutes);

    const conflict = this.checkConflict(
      newDate,
      newStartTime,
      newEndTime,
      target.doctorId,
      target.office,
      id
    );
    if (conflict.hasConflict) {
      return { success: false, error: conflict.reason };
    }

    const historyItem: AppointmentChangeHistory = {
      id: `hist-${Date.now()}`,
      timestamp: getAuditTimestamp(),
      responsible,
      action: "Reprogramación",
      details: `Reprogramada de [${target.date} ${target.startTime} - ${target.endTime}] a [${newDate} ${newStartTime} - ${newEndTime}].${
        note ? ` Motivo: ${note}` : ""
      }`,
    };

    const updated: Appointment = {
      ...target,
      date: newDate,
      startTime: newStartTime,
      endTime: newEndTime,
      durationMinutes: newDurationMinutes,
      status: "Programada",
      history: [...(target.history || []), historyItem],
    };

    const next = [...current];
    next[index] = updated;
    appointments.save(next);
    return { success: true, appointment: updated };
  },

  /** Cancela una cita exigiendo justificación. */
  async cancelAppointment(
    id: string,
    reason: string,
    responsible = "Carlos Méndez (Recepción)"
  ): Promise<{ success: boolean; appointment?: Appointment; error?: string }> {
    if (!reason || reason.trim() === "") {
      return {
        success: false,
        error: "Debe proporcionar el motivo justificado de cancelación.",
      };
    }

    const current = appointments.all();
    const index = current.findIndex((a) => a.id === id);
    if (index === -1) return { success: false, error: "Cita no encontrada." };

    const target = current[index];
    const historyItem: AppointmentChangeHistory = {
      id: `hist-${Date.now()}`,
      timestamp: getAuditTimestamp(),
      responsible,
      action: "Cancelación",
      details: `Cita cancelada. Justificación: ${reason.trim()}`,
    };

    const updated: Appointment = {
      ...target,
      status: "Cancelada",
      cancellationReason: reason.trim(),
      history: [...(target.history || []), historyItem],
    };

    const next = [...current];
    next[index] = updated;
    appointments.save(next);
    return { success: true, appointment: updated };
  },

  /** Cambia el estado de la cita dejando trazabilidad. */
  async updateStatus(
    id: string,
    status: AppointmentStatus,
    responsible = "Carlos Méndez (Recepción)",
    note?: string
  ): Promise<boolean> {
    const current = appointments.all();
    const index = current.findIndex((a) => a.id === id);
    if (index === -1) return false;

    const target = current[index];
    const historyItem: AppointmentChangeHistory = {
      id: `hist-${Date.now()}`,
      timestamp: getAuditTimestamp(),
      responsible,
      action: status === "En espera" ? "Registro de llegada" : "Cambio de estado",
      details: `Estado actualizado a "${status}".${note ? ` Nota: ${note}` : ""}`,
    };

    const next = [...current];
    next[index] = {
      ...target,
      status,
      history: [...(target.history || []), historyItem],
    };
    appointments.save(next);
    return true;
  },

  /** Actualiza motivo y notas clínicas de la cita. */
  async updateAppointmentDetails(
    id: string,
    updates: { reason?: string; notes?: string },
    responsible = "Carlos Méndez (Recepción)"
  ): Promise<{ success: boolean; appointment?: Appointment; error?: string }> {
    const current = appointments.all();
    const index = current.findIndex((a) => a.id === id);
    if (index === -1) return { success: false, error: "Cita no encontrada." };

    const target = current[index];
    const historyItem: AppointmentChangeHistory = {
      id: `hist-${Date.now()}`,
      timestamp: getAuditTimestamp(),
      responsible,
      action: "Edición de notas",
      details: "Actualización de notas o motivo clínico de la cita.",
    };

    const updated: Appointment = {
      ...target,
      ...updates,
      history: [...(target.history || []), historyItem],
    };

    const next = [...current];
    next[index] = updated;
    appointments.save(next);
    return { success: true, appointment: updated };
  },

  resetDemo(): void {
    appointments.reset();
  },
};

/** Lunes de la semana en curso: punto de partida por defecto de la agenda. */
export const getAgendaWeekStart = getWeekStart;
