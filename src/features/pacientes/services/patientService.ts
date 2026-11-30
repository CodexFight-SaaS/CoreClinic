import { Patient, PatientDocument } from "../types";
import { createCollection, STORAGE_KEYS } from "@/lib/storage";

/**
 * SERVICIO CENTRALIZADO DE PACIENTES · persistido en LocalStorage
 */
const SEED_PATIENTS: Patient[] = [
  {
    id: "pat-001",
    recordNumber: "EXP-2026-001",
    firstName: "Carlos",
    lastName: "Mendoza Silva",
    birthDate: "1978-04-12",
    gender: "Masculino",
    bloodType: "O+",
    curp: "MESC780412HDFNR01",
    nss: "5198782341-2",
    phone: "55 4123 9812",
    email: "carlos.mendoza.demo@clinicas-saas.com",
    address: "Av. Insurgentes Sur 1420, Col. Del Valle, Benito Juárez, CDMX",
    emergencyContact: {
      name: "Mariana Silva Gómez",
      relationship: "Cónyuge",
      phone: "55 9832 1092",
    },
    status: "En espera",
    assignedService: "Medicina Interna",
    lastVisitDate: "2026-10-14",
    allergies: [
      {
        id: "all-1",
        substance: "Penicilina",
        severity: "Severa",
        reaction: "Shock anafiláctico / Urticaria generalizada",
      },
      {
        id: "all-2",
        substance: "AINEs (Ibuprofeno)",
        severity: "Moderada",
        reaction: "Broncoespasmo leve y edema palpebral",
      },
    ],
    history: {
      pathological: ["Hipertensión arterial sistémica (dx 2019)", "Dislipidemia mixta"],
      nonPathological: ["Exfumador (suspendió hace 4 años)", "Actividad física baja"],
      surgical: ["Apendicectomía laparoscópica (2015)"],
      familyHistory: ["Padre con Infarto Agudo de Miocardio (62 años)", "Madre con Diabetes tipo 2"],
    },
    recentVisits: [
      {
        id: "vis-1",
        date: "2026-10-14",
        specialty: "Medicina Interna",
        doctorName: "Dra. Sofía Alarcón",
        reason: "Control mensual de presión arterial y ajuste farmacológico",
        diagnosis: "Hipertensión esencial (I10) - Controlada",
        status: "Completada",
      },
      {
        id: "vis-2",
        date: "2026-08-02",
        specialty: "Cardiología",
        doctorName: "Dr. Roberto Valdés",
        reason: "Ecocardiograma transtorácico de control",
        diagnosis: "Hipertrofia concéntrica de ventrículo izquierdo grado I",
        status: "Completada",
      },
    ],
    recentStudies: [
      {
        id: "stu-1",
        date: "2026-11-02",
        type: "Laboratorio",
        title: "Química Sanguínea 6 elementos y Perfil Lipídico",
        resultSummary: "Glucosa 94 mg/dL, Colesterol total 215 mg/dL, Triglicéridos 160 mg/dL",
        status: "Normal",
      },
      {
        id: "stu-2",
        date: "2026-08-02",
        type: "Gabinete",
        title: "Electrocardiograma 12 derivaciones",
        resultSummary: "Ritmo sinusal normal, FC 72 lpm, sin alteraciones de la repolarización",
        status: "Normal",
      },
    ],
    documents: [
      {
        id: "doc-1",
        title: "Consentimiento Informado de Tratamiento Ambulatorio",
        type: "Consentimiento",
        uploadedAt: "2026-01-10",
        uploadedBy: "Carlos Méndez (Recepción)",
        fileName: "consentimiento_informado_firmado.pdf",
        fileSize: "1.2 MB",
        notes: "Firmado al ingreso del paciente.",
      },
      {
        id: "doc-2",
        title: "Identificación Oficial (INE) y Póliza de Gastos Médicos",
        type: "Identificación",
        uploadedAt: "2026-01-10",
        uploadedBy: "Carlos Méndez (Recepción)",
        fileName: "ine_poliza_seguro.pdf",
        fileSize: "850 KB",
      },
    ],
    followUpGoals: [
      {
        id: "fg-1",
        target: "Mantener Cifras Tensionales < 130/80 mmHg",
        targetDate: "2026-12-15",
        status: "En meta",
        notes: "Continuar esquema actual de antihipertensivo y bitácora matutina.",
      },
      {
        id: "fg-2",
        target: "Reducción de Colesterol LDL < 100 mg/dL",
        targetDate: "2027-02-01",
        status: "Requiere ajuste",
        notes: "Evaluar inicio de estatinas en próxima cita de control.",
      },
    ],
    registeredAt: "2024-03-10",
  },
  {
    id: "pat-002",
    recordNumber: "EXP-2026-002",
    firstName: "Elena",
    lastName: "García Morales",
    birthDate: "1992-09-24",
    gender: "Femenino",
    bloodType: "A+",
    curp: "GAME920924MDFRR09",
    nss: "6205923180-1",
    phone: "55 8712 3456",
    email: "elena.garcia.demo@clinicas-saas.com",
    address: "Cto. Bosques de Manzanos 45, Bosques de las Lomas, Miguel Hidalgo, CDMX",
    emergencyContact: {
      name: "Rodrigo Morales",
      relationship: "Hermano",
      phone: "55 6721 9087",
    },
    status: "En consulta",
    assignedService: "Neurología",
    lastVisitDate: "2026-09-20",
    currentConsultationId: "cons-201",
    allergies: [
      {
        id: "all-3",
        substance: "Sulfamidas",
        severity: "Moderada",
        reaction: "Exantema maculopapular",
      },
    ],
    history: {
      pathological: ["Migraña crónica sin aura"],
      nonPathological: ["Alimentación balanceada", "Ejercicio regular"],
      surgical: [],
      familyHistory: ["Línea materna con antecedentes de hipotiroidismo"],
    },
    recentVisits: [
      {
        id: "vis-3",
        date: "2026-09-20",
        specialty: "Neurología",
        doctorName: "Dr. Fernando Galindo",
        reason: "Cefalea pulsátil hemicraneana refractaria",
        diagnosis: "Migraña episódica de alta frecuencia (G43.0)",
        status: "Completada",
      },
    ],
    recentStudies: [
      {
        id: "stu-3",
        date: "2026-09-22",
        type: "Imagenología",
        title: "Resonancia Magnética de Encéfalo",
        resultSummary: "Estudio dentro de parámetros normales sin lesiones focales activas",
        status: "Normal",
      },
    ],
    documents: [
      {
        id: "doc-3",
        title: "Resumen Clínico Neurológico Previo",
        type: "Resumen Externo",
        uploadedAt: "2026-09-18",
        uploadedBy: "Dr. Fernando Galindo",
        fileName: "resumen_neurologia_externo.pdf",
        fileSize: "2.1 MB",
      },
    ],
    followUpGoals: [
      {
        id: "fg-3",
        target: "Reducción de crisis migrañosas a < 2 episodios al mes",
        targetDate: "2026-12-20",
        status: "En meta",
        notes: "Excelente respuesta clínica a triptanos de rescate.",
      },
    ],
    registeredAt: "2025-01-15",
  },
  {
    id: "pat-003",
    recordNumber: "EXP-2026-003",
    firstName: "Javier",
    lastName: "Herrera Pineda",
    birthDate: "1965-11-03",
    gender: "Masculino",
    bloodType: "B+",
    curp: "HEPJ651103HDFNZ04",
    nss: "4491651029-3",
    phone: "55 3344 5566",
    email: "javier.herrera.demo@clinicas-saas.com",
    address: "Calzada de Tlalpan 2890, Col. Espartaco, Coyoacán, CDMX",
    emergencyContact: {
      name: "Teresa Herrera",
      relationship: "Hija",
      phone: "55 4433 2211",
    },
    status: "Atendido",
    assignedService: "Endocrinología",
    lastVisitDate: "2026-11-10",
    allergies: [],
    history: {
      pathological: ["Diabetes Mellitus Tipo 2 (dx 2012)", "Retinopatía diabética no proliferativa"],
      nonPathological: ["Dieta hipoglúcida en seguimiento irregular"],
      surgical: ["Colecistectomía abierta (2009)"],
      familyHistory: ["Hermano con insuficiencia renal crónica"],
    },
    recentVisits: [
      {
        id: "vis-4",
        date: "2026-11-10",
        specialty: "Endocrinología",
        doctorName: "Dra. Patricia Reyes",
        reason: "Monitoreo trimestral de hemoglobina glucosilada",
        diagnosis: "Diabetes mellitus tipo 2 sin complicaciones agudas (E11.9)",
        status: "Completada",
      },
    ],
    recentStudies: [
      {
        id: "stu-4",
        date: "2026-11-05",
        type: "Laboratorio",
        title: "HbA1c y Microalbuminuria en orina de 24h",
        resultSummary: "HbA1c: 7.4%, Microalbuminuria: 45 mg/24h (Alerta de control)",
        status: "Alerta",
      },
    ],
    documents: [],
    followUpGoals: [
      {
        id: "fg-4",
        target: "HbA1c < 7.0%",
        targetDate: "2027-01-15",
        status: "Requiere ajuste",
        notes: "Reforzar adherencia a dieta y metformina 850mg.",
      },
    ],
    registeredAt: "2023-08-22",
  },
  {
    id: "pat-004",
    recordNumber: "EXP-2026-004",
    firstName: "Valentina",
    lastName: "Sánchez Cruz",
    birthDate: "2001-02-18",
    gender: "Femenino",
    bloodType: "O-",
    curp: "SACV010218MDFRN02",
    nss: "7319014521-8",
    phone: "55 9988 7766",
    email: "valentina.sanchez.demo@clinicas-saas.com",
    address: "Calle Orizaba 78, Col. Roma Norte, Cuauhtémoc, CDMX",
    emergencyContact: {
      name: "Guillermo Sánchez",
      relationship: "Padre",
      phone: "55 1122 3344",
    },
    status: "En espera",
    assignedService: "Neumología",
    lastVisitDate: "2026-10-01",
    allergies: [
      {
        id: "all-4",
        substance: "Polen y Ácaros",
        severity: "Leve",
        reaction: "Rinitis estacional y prurito conjuntival",
      },
    ],
    history: {
      pathological: ["Asma alérgica controlada con salbutamol PRN"],
      nonPathological: ["Estudiante universitaria", "Vegana"],
      surgical: [],
      familyHistory: ["Madre asmática"],
    },
    recentVisits: [
      {
        id: "vis-5",
        date: "2026-10-01",
        specialty: "Neumología",
        doctorName: "Dr. Mateo Lozano",
        reason: "Espirometría y revisión de inhaloterapia",
        diagnosis: "Asma bronquial predominantemente alérgica (J45.0)",
        status: "Completada",
      },
    ],
    recentStudies: [],
    documents: [],
    followUpGoals: [],
    registeredAt: "2025-06-11",
  },
  {
    id: "pat-005",
    recordNumber: "EXP-2026-005",
    firstName: "Arturo",
    lastName: "Benítez Ramos",
    birthDate: "1985-07-30",
    gender: "Masculino",
    bloodType: "A-",
    curp: "BERA850730HDFMT05",
    nss: "5802859943-0",
    phone: "55 2211 4433",
    email: "arturo.benitez.demo@clinicas-saas.com",
    address: "Paseo de la Reforma 222, Cuauhtémoc, CDMX",
    emergencyContact: {
      name: "Laura Benítez",
      relationship: "Hermana",
      phone: "55 8899 0011",
    },
    status: "Egresado",
    assignedService: "Traumatología",
    lastVisitDate: "2026-07-15",
    allergies: [],
    history: {
      pathological: [],
      nonPathological: ["Corredor recreativo", "Sin hábitos toxicológicos"],
      surgical: ["Meniscectomía medial rodilla derecha (2021)"],
      familyHistory: ["Sin antecedentes relevantes"],
    },
    recentVisits: [
      {
        id: "vis-6",
        date: "2026-07-15",
        specialty: "Traumatología",
        doctorName: "Dr. Andrés Morales",
        reason: "Dolor femororrotuliano tras entrenamiento",
        diagnosis: "Tendinopatía rotuliana leve (M76.5)",
        status: "Completada",
      },
    ],
    recentStudies: [
      {
        id: "stu-5",
        date: "2026-07-16",
        type: "Imagenología",
        title: "Ecografía de Rodilla Derecha",
        resultSummary: "Engrosamiento leve del tendón rotuliano proximal",
        status: "Normal",
      },
    ],
    documents: [],
    followUpGoals: [],
    registeredAt: "2024-11-20",
  },
];


/** Directorio de pacientes persistido. Se siembra en el primer arranque. */
const patients = createCollection<Patient>(
  STORAGE_KEYS.patients,
  () => SEED_PATIENTS
);

function nextRecordNumber(existing: Patient[]): string {
  const highest = existing.reduce((max, patient) => {
    const match = /EXP-\d{4}-(\d+)/.exec(patient.recordNumber);
    return match ? Math.max(max, Number(match[1])) : max;
  }, 0);
  return `EXP-${new Date().getFullYear()}-${String(highest + 1).padStart(3, "0")}`;
}

export const patientService = {
  /** Lista el directorio aplicando búsqueda libre y filtros de estado/servicio. */
  async getPatients(
    search?: string,
    status?: string,
    service?: string
  ): Promise<Patient[]> {
    let result = [...patients.all()];

    if (search && search.trim() !== "") {
      const term = search.toLowerCase().trim();
      result = result.filter(
        (p) =>
          p.firstName.toLowerCase().includes(term) ||
          p.lastName.toLowerCase().includes(term) ||
          `${p.firstName} ${p.lastName}`.toLowerCase().includes(term) ||
          p.recordNumber.toLowerCase().includes(term) ||
          p.curp.toLowerCase().includes(term) ||
          p.phone.includes(term) ||
          p.assignedService.toLowerCase().includes(term)
      );
    }
    if (status && status !== "todos") {
      result = result.filter((p) => p.status === status);
    }
    if (service && service !== "todos") {
      result = result.filter((p) => p.assignedService === service);
    }

    return result;
  },

  /** Recupera un expediente por id interno o por número de expediente. */
  async getPatientById(idOrRecordNumber: string): Promise<Patient | null> {
    const found = patients
      .all()
      .find(
        (p) =>
          p.id === idOrRecordNumber ||
          p.recordNumber.toLowerCase() === idOrRecordNumber.toLowerCase()
      );
    return found ? { ...found } : null;
  },

  /** Alta de paciente: genera expediente consecutivo y persiste. */
  async createPatient(
    patientData: Omit<
      Patient,
      | "id"
      | "recordNumber"
      | "registeredAt"
      | "recentVisits"
      | "recentStudies"
      | "documents"
      | "followUpGoals"
    >
  ): Promise<Patient> {
    const current = patients.all();
    const newPatient: Patient = {
      ...patientData,
      id: `pat-${Date.now()}`,
      recordNumber: nextRecordNumber(current),
      assignedService: patientData.assignedService || "Medicina Interna",
      registeredAt: new Date().toISOString().split("T")[0],
      recentVisits: [],
      recentStudies: [],
      documents: [],
      followUpGoals: [],
    };

    patients.save([newPatient, ...current]);
    return newPatient;
  },

  /** Actualiza datos demográficos y clínicos básicos del expediente. */
  async updatePatient(
    patientId: string,
    changes: Partial<Patient>
  ): Promise<Patient | null> {
    const current = patients.all();
    const index = current.findIndex((p) => p.id === patientId);
    if (index === -1) return null;

    const updated: Patient = { ...current[index], ...changes, id: current[index].id };
    const next = [...current];
    next[index] = updated;
    patients.save(next);
    return updated;
  },

  /** Cambia el estado operativo del paciente (sala de espera, consulta, egreso). */
  async updatePatientStatus(
    patientId: string,
    status: Patient["status"],
    consultationId?: string
  ): Promise<boolean> {
    const current = patients.all();
    const index = current.findIndex((p) => p.id === patientId);
    if (index === -1) return false;

    const next = [...current];
    next[index] = {
      ...next[index],
      status,
      currentConsultationId: consultationId ?? next[index].currentConsultationId,
      lastVisitDate:
        status === "Atendido" || status === "Egresado"
          ? new Date().toISOString().split("T")[0]
          : next[index].lastVisitDate,
    };
    patients.save(next);
    return true;
  },

  /** Adjunta un documento al expediente del paciente. */
  async addPatientDocument(
    patientId: string,
    docData: Omit<PatientDocument, "id" | "uploadedAt">
  ): Promise<PatientDocument | null> {
    const current = patients.all();
    const index = current.findIndex((p) => p.id === patientId);
    if (index === -1) return null;

    const newDoc: PatientDocument = {
      ...docData,
      id: `doc-${Date.now()}`,
      uploadedAt: new Date().toISOString().split("T")[0],
    };

    const next = [...current];
    next[index] = {
      ...next[index],
      documents: [newDoc, ...next[index].documents],
    };
    patients.save(next);
    return newDoc;
  },

  /** Registra una visita en el historial del expediente. */
  async addPatientVisit(
    patientId: string,
    visit: Patient["recentVisits"][number]
  ): Promise<boolean> {
    const current = patients.all();
    const index = current.findIndex((p) => p.id === patientId);
    if (index === -1) return false;

    const next = [...current];
    next[index] = {
      ...next[index],
      recentVisits: [visit, ...next[index].recentVisits].slice(0, 20),
      lastVisitDate: visit.date,
    };
    patients.save(next);
    return true;
  },

  /** Devuelve el catálogo de servicios clínicos presentes en el directorio. */
  async getServices(): Promise<string[]> {
    return Array.from(
      new Set(patients.all().map((p) => p.assignedService))
    ).sort();
  },

  /** Restablece el directorio a los datos semilla del demo. */
  resetDemo(): void {
    patients.reset();
  },
};
