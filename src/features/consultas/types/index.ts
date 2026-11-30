export type ConsultationStatus = "Borrador" | "En progreso" | "Finalizada" | "Cancelada";

export interface VitalSigns {
  bloodPressureSystolic: number; // mmHg
  bloodPressureDiastolic: number; // mmHg
  heartRate: number; // lpm
  respiratoryRate: number; // rpm
  temperature: number; // °C
  oxygenSaturation: number; // %
  weightKg: number;
  heightCm: number;
  glucoseMgDl?: number;
}

export interface DiagnosisEntry {
  id: string;
  code: string; // CIE-10 (ej: I10, E11.9)
  description: string;
  type: "Principal" | "Secundario" | "Presuntivo";
}

export interface PrescriptionItem {
  id: string;
  medication: string;
  dosage: string; // ej: 500 mg
  frequency: string; // ej: Cada 8 horas
  duration: string; // ej: 7 días
  instructions?: string;
}

export interface ClinicalConsultation {
  id: string;
  appointmentId?: string;
  patientId: string;
  patientName: string;
  patientRecordNumber: string;
  doctorId: string;
  doctorName: string;
  specialty: string;
  office: string;
  dateTime: string;
  status: ConsultationStatus;
  
  // Secciones clínicas
  reasonForVisit: string;
  currentIllness: string;
  vitalSigns: VitalSigns;
  physicalExamination: string;
  diagnoses: DiagnosisEntry[];
  clinicalNotes: string;
  prescriptions: PrescriptionItem[];
  recommendations: string;
  followUpPlan: string;
  nextAppointmentDate?: string;
  closedAt?: string;
}
