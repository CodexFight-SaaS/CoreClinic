export type ScreenId =
  | 'inicio-sesion'
  | 'registro-institucional'
  | 'dashboard-medico'
  | 'dashboard-recepcion'
  | 'agenda-clinica'
  | 'expediente-paciente'
  | 'consulta-clinica'
  | 'ordenes-prescripciones'
  | 'admision-triage'
  | 'hospitalizacion-camas'
  | 'reportes-operativos'
  | 'usuarios-permisos'
  | 'mapa-modulos';

export type StaffRole =
  | 'Médico'
  | 'Enfermería'
  | 'Recepción'
  | 'Dirección'
  | 'Administración';

export type StaffAvailability = 'En turno' | 'En procedimiento' | 'En pausa';

export interface ActiveSession {
  name: string;
  email: string;
  role: StaffRole;
  service: string;
  initials: string;
  avatarUrl?: string;
  fallbackAvatarUrl?: string;
  licenseId?: string;
  shift?: string;
  extension?: string;
  availability?: StaffAvailability;
}

export interface ClinicalActivity {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  category: 'estudio' | 'consulta' | 'receta';
}

export interface ConsultationRecord {
  id: string;
  date: string;
  time: string;
  physician: string;
  specialty: string;
  reason: string;
  bp: string;
  hr: string;
  temp: string;
  cie10: string;
  note: string;
  status: 'Cerrada' | 'En curso' | 'Borrador';
}

export interface StudyRecord {
  id: string;
  name: string;
  category: 'Laboratorio' | 'Imagenología' | 'Cardiología';
  date: string;
  status: 'Disponible' | 'En proceso' | 'Solicitado' | 'Revisado';
  summary: string;
  orderedBy: string;
  priority: 'Rutina' | 'Urgente';
  patientFolio: string;
  patientName: string;
}

export interface PrescriptionRecord {
  id: string;
  patientFolio: string;
  patientName: string;
  medication: string;
  dosage: string;
  schedule: string;
  duration: string;
  route: string;
  date: string;
  prescribedBy: string;
  status: 'Emitida' | 'Dispensada' | 'Suspendida';
}

export interface PatientRecord {
  folio: string;
  fullName: string;
  shortName: string;
  initials: string;
  age: number;
  sex: 'Femenino' | 'Masculino';
  curp: string;
  bloodType: string;
  phone: string;
  allergy?: string;
  allergyDetail?: string;
  personalHistory: string;
  lastVitalsTime: string;
  bp: string;
  hr: string;
  temp: string;
  spo2: string;
  avatarUrl?: string;
  fallbackAvatarUrl?: string;
  activities: ClinicalActivity[];
  consultations: ConsultationRecord[];
}

export type AppointmentStatus =
  | 'En espera'
  | 'Confirmado'
  | 'Seguimiento'
  | 'Cerrada'
  | 'En consulta'
  | 'Cancelada';

export interface AppointmentSlot {
  id: string;
  day: 'LUN 16' | 'MAR 17' | 'MIÉ 18' | 'JUE 19' | 'VIE 20';
  hourRow: '08:00' | '09:00' | '10:00' | '11:00';
  time: string;
  folio: string;
  patientName: string;
  shortLabel: string;
  service: 'Medicina Interna' | 'Cardiología' | 'Urgencias';
  physician: string;
  room: string;
  reason: string;
  status: AppointmentStatus;
  checkedIn?: boolean;
}

export type TriageStage = 'Llegada' | 'En triage' | 'Asignado';
export type TriagePriority = 'Rojo' | 'Amarillo' | 'Verde' | 'Valoración';

export interface TriageCard {
  id: string;
  folio: string;
  time: string;
  patientName: string;
  summary: string;
  stage: TriageStage;
  priority: TriagePriority;
  badgeText: string;
  assignedLocation?: string;
  vitals?: string;
}

export type BedStatus = 'Ocupada' | 'Disponible' | 'Limpieza' | 'Reservada';

export interface HospitalBed {
  id: string;
  code: string;
  floor: 'Piso 1 · Medicina Interna' | 'Piso 2 · Cirugía General' | 'UCI · Terapia Intensiva';
  status: BedStatus;
  folio?: string;
  patientName?: string;
  diagnosis?: string;
  physician?: string;
  admissionTime?: string;
  observation?: string;
}

export interface StaffAccount {
  id: string;
  name: string;
  email: string;
  role: StaffRole;
  service: string;
  status: 'Activo' | 'Invitado' | 'Inactivo';
  permissions: {
    expediente: boolean;
    agenda: boolean;
    ordenes: boolean;
    reportes: boolean;
  };
}
