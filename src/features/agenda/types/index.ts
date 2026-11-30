export type AppointmentStatus =
  | "Programada"
  | "Confirmada"
  | "En espera"
  | "En consulta"
  | "Completada"
  | "Cancelada";

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  office: string; // Ej: Consultorio 104
  avatar?: string;
}

export interface AppointmentChangeHistory {
  id: string;
  timestamp: string; // YYYY-MM-DD HH:mm
  responsible: string; // Ej: Carlos Méndez (Recepción), Dra. Sofía Alarcón
  action:
    | "Creación"
    | "Reprogramación"
    | "Cambio de estado"
    | "Cancelación"
    | "Edición de notas"
    | "Registro de llegada";
  details?: string;
}

export interface Appointment {
  id: string;
  patientId: string;
  patientRecordNumber: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  specialty: string;
  office: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm (24h)
  endTime: string; // HH:mm (24h)
  durationMinutes: number;
  reason: string;
  status: AppointmentStatus;
  notes?: string;
  isFirstVisit?: boolean;
  cancellationReason?: string;
  history?: AppointmentChangeHistory[];
}

export interface TimeSlot {
  time: string; // HH:mm
  available: boolean;
  appointment?: Appointment;
  conflict?: boolean;
}

export interface WeekDaySummary {
  date: string; // YYYY-MM-DD
  dayName: string; // "Lunes", "Martes", etc.
  shortDayName: string; // "Lun", "Mar", etc.
  dayNumber: number; // 16
  isToday: boolean;
  appointmentsCount: number;
}
