export type PatientStatus = "En espera" | "En consulta" | "Atendido" | "Egresado" | "Inactivo";

export type Gender = "Masculino" | "Femenino" | "Otro";

export interface Allergy {
  id: string;
  substance: string;
  severity: "Leve" | "Moderada" | "Severa";
  reaction: string;
}

export interface MedicalHistory {
  pathological: string[]; // Ej: Hipertensión arterial, Diabetes mellitus tipo 2
  nonPathological: string[]; // Ej: Tabaquismo ocasional, Sedentarismo
  surgical: string[]; // Ej: Apendicectomía (2018)
  familyHistory: string[]; // Ej: Padre con infarto agudo al miocardio a los 55 años
}

export interface PatientVisit {
  id: string;
  date: string;
  specialty: string;
  doctorName: string;
  reason: string;
  diagnosis: string;
  status: "Completada" | "Cancelada" | "En proceso";
}

export interface PatientStudy {
  id: string;
  date: string;
  type: "Laboratorio" | "Imagenología" | "Gabinete";
  title: string;
  resultSummary: string;
  status: "Normal" | "Alerta" | "Pendiente";
}

export interface PatientDocument {
  id: string;
  title: string;
  type: "Consentimiento" | "Identificación" | "Resumen Externo" | "Póliza / Seguro" | "Estudio Externo";
  uploadedAt: string;
  uploadedBy: string;
  fileName: string;
  fileSize: string;
  notes?: string;
}

export interface FollowUpGoal {
  id: string;
  target: string;
  targetDate?: string;
  status: "En meta" | "Requiere ajuste" | "Pendiente";
  notes: string;
}

export interface Patient {
  id: string;
  recordNumber: string; // Ej: EXP-2026-001
  firstName: string;
  lastName: string;
  birthDate: string; // YYYY-MM-DD
  gender: Gender;
  bloodType: string;
  curp: string;
  nss: string;
  phone: string;
  email: string;
  address: string;
  emergencyContact: {
    name: string;
    relationship: string;
    phone: string;
  };
  status: PatientStatus;
  currentConsultationId?: string;
  assignedService: string; // Servicio clínico principal o última especialidad de atención
  lastVisitDate?: string;
  allergies: Allergy[];
  history: MedicalHistory;
  recentVisits: PatientVisit[];
  recentStudies: PatientStudy[];
  documents: PatientDocument[];
  followUpGoals: FollowUpGoal[];
  registeredAt: string;
}
