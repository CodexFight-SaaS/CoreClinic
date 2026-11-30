import { ClinicalConsultation } from "../types";
import { createCollection, STORAGE_KEYS } from "@/lib/storage";

export const commonDiagnoses: { code: string; description: string }[] = [
  { code: "I10", description: "Hipertensión esencial (primaria)" },
  { code: "E11.9", description: "Diabetes mellitus tipo 2 sin mención de complicación" },
  { code: "J45.0", description: "Asma predominantemente alérgica" },
  { code: "G43.0", description: "Migraña sin aura [migraña común]" },
  { code: "K21.9", description: "Enfermedad por reflujo gastroesofágico sin esofagitis" },
  { code: "M54.5", description: "Lumbago no especificado" },
  { code: "J00", description: "Rinofaringitis aguda [resfriado común]" },
  { code: "E78.5", description: "Hiperlipidemia no especificada" },
  { code: "F41.1", description: "Trastorno de ansiedad generalizada" },
  { code: "M76.5", description: "Tendinitis rotuliana" },
];

const SEED_CONSULTATIONS: ClinicalConsultation[] = [
  {
    id: "cons-201",
    appointmentId: "app-102",
    patientId: "pat-002",
    patientName: "Elena García Morales",
    patientRecordNumber: "EXP-2026-002",
    doctorId: "doc-3",
    doctorName: "Dr. Fernando Galindo",
    specialty: "Neurología",
    office: "Consultorio 204",
    dateTime: "2026-11-16T09:30:00",
    status: "En progreso",
    reasonForVisit: "Revisión de estudio de resonancia magnética cerebral y cefalea recurrente",
    currentIllness: "Paciente femenina de 34 años con cuadro de cefaleas pulsátiles de 6 meses de evolución, con periodicidad de 2 a 3 episodios por semana. Presenta fotofobia y náuseas leves asociadas a estrés laboral.",
    vitalSigns: {
      bloodPressureSystolic: 118,
      bloodPressureDiastolic: 76,
      heartRate: 68,
      respiratoryRate: 16,
      temperature: 36.5,
      oxygenSaturation: 99,
      weightKg: 58,
      heightCm: 165,
      glucoseMgDl: 88,
    },
    physicalExamination: "Paciente consciente, orientada en tiempo, espacio y persona. Pares craneales íntegros y simétricos. Reflejos osteotendinosos normorrefléxicos (++). Marcha tándem normal. Sin signos meníngeos.",
    diagnoses: [
      {
        id: "diag-1",
        code: "G43.0",
        description: "Migraña sin aura [migraña común]",
        type: "Principal",
      },
    ],
    clinicalNotes: "Se analiza resonancia de encéfalo que descarta lesiones intracraneales orgánicas. Se concluye migraña episódica de moderada frecuencia con probable detonante tensional.",
    prescriptions: [
      {
        id: "pres-1",
        medication: "Zolmitriptán",
        dosage: "2.5 mg",
        frequency: "Al inicio del dolor agudo (máx 5mg/día)",
        duration: "Según sea necesario",
        instructions: "Tomar inmediatamente con abundante agua al detectar pródromos o dolor.",
      },
      {
        id: "pres-2",
        medication: "Magnesio quelado",
        dosage: "400 mg",
        frequency: "Cada 24 horas por las noches",
        duration: "30 días",
        instructions: "Tratamiento coadyuvante preventivo.",
      },
    ],
    recommendations: "Mantener diario de cefaleas para identificar detonantes dietéticos o de sueño. Higiene de sueño estricta (mínimo 7 horas).",
    followUpPlan: "Cita de control en 4 semanas para evaluar frecuencia de crisis y respuesta a triptanos.",
    nextAppointmentDate: "2026-12-14",
  },
];

/** Consultas clínicas persistidas (incluye borradores en progreso). */
const consultations = createCollection<ClinicalConsultation>(
  STORAGE_KEYS.consultations,
  () => SEED_CONSULTATIONS
);

const DEFAULT_VITALS = {
  bloodPressureSystolic: 120,
  bloodPressureDiastolic: 80,
  heartRate: 72,
  respiratoryRate: 16,
  temperature: 36.6,
  oxygenSaturation: 98,
  weightKg: 70,
  heightCm: 170,
};

export const consultationService = {
  /** Lista consultas, opcionalmente filtradas por estado. */
  async getConsultations(status?: string): Promise<ClinicalConsultation[]> {
    const all = consultations.all();
    if (status && status !== "todos") {
      return all.filter((c) => c.status === status);
    }
    return [...all];
  },

  /** Consultas de un paciente concreto, de la más reciente a la más antigua. */
  async getConsultationsByPatient(
    patientId: string
  ): Promise<ClinicalConsultation[]> {
    return consultations
      .all()
      .filter((c) => c.patientId === patientId)
      .sort(
        (a, b) =>
          new Date(b.dateTime).getTime() - new Date(a.dateTime).getTime()
      );
  },

  async getConsultationById(id: string): Promise<ClinicalConsultation | null> {
    const consultation = consultations.all().find((c) => c.id === id);
    return consultation ? { ...consultation } : null;
  },

  /**
   * Devuelve la consulta abierta del paciente o inicia una nueva.
   * Garantiza una sola consulta activa por paciente.
   */
  async getOrCreateActiveConsultation(patient: {
    id: string;
    name: string;
    recordNumber: string;
    appointmentId?: string;
    doctorId?: string;
    doctorName?: string;
    specialty?: string;
    office?: string;
  }): Promise<ClinicalConsultation> {
    const current = consultations.all();
    const existing = current.find(
      (c) =>
        c.patientId === patient.id &&
        (c.status === "En progreso" || c.status === "Borrador")
    );
    if (existing) return { ...existing };

    const newConsultation: ClinicalConsultation = {
      id: `cons-${Date.now()}`,
      appointmentId: patient.appointmentId,
      patientId: patient.id,
      patientName: patient.name,
      patientRecordNumber: patient.recordNumber,
      doctorId: patient.doctorId || "doc-1",
      doctorName: patient.doctorName || "Dra. Sofía Alarcón",
      specialty: patient.specialty || "Medicina Interna",
      office: patient.office || "Consultorio 101",
      dateTime: new Date().toISOString(),
      status: "En progreso",
      reasonForVisit: "",
      currentIllness: "",
      vitalSigns: { ...DEFAULT_VITALS },
      physicalExamination: "",
      diagnoses: [],
      clinicalNotes: "",
      prescriptions: [],
      recommendations: "",
      followUpPlan: "",
    };

    consultations.save([newConsultation, ...current]);
    return newConsultation;
  },

  /** Guarda el borrador de la consulta (autoguardado del expediente clínico). */
  async saveConsultation(
    consultation: ClinicalConsultation
  ): Promise<ClinicalConsultation> {
    const current = consultations.all();
    const index = current.findIndex((c) => c.id === consultation.id);

    if (index !== -1) {
      const next = [...current];
      next[index] = { ...consultation };
      consultations.save(next);
    } else {
      consultations.save([{ ...consultation }, ...current]);
    }

    return consultation;
  },

  /** Cierra formalmente la consulta y sella la fecha de cierre. */
  async finalizeConsultation(id: string): Promise<boolean> {
    const current = consultations.all();
    const index = current.findIndex((c) => c.id === id);
    if (index === -1) return false;

    const next = [...current];
    next[index] = {
      ...next[index],
      status: "Finalizada",
      closedAt: new Date().toISOString(),
    };
    consultations.save(next);
    return true;
  },

  /** Cancela una consulta abierta. */
  async cancelConsultation(id: string): Promise<boolean> {
    const current = consultations.all();
    const index = current.findIndex((c) => c.id === id);
    if (index === -1) return false;

    const next = [...current];
    next[index] = { ...next[index], status: "Cancelada" };
    consultations.save(next);
    return true;
  },

  resetDemo(): void {
    consultations.reset();
  },
};
