/**
 * SEMÁNTICA CLÍNICA CENTRALIZADA
 * ---------------------------------------------------------------------------
 * Un único lugar donde un estado del dominio se traduce a color y tono. Evita
 * que cada vista invente su propio código de colores: el verde significa lo
 * mismo en la agenda, en el expediente y en las órdenes.
 */

export type ClinicalTone =
  | "primary"
  | "critical"
  | "caution"
  | "stable"
  | "focus"
  | "quiet";

/** Variante de `Badge` equivalente a cada tono. */
export const TONE_TO_BADGE: Record<
  ClinicalTone,
  "primary" | "danger" | "warning" | "success" | "info" | "neutral"
> = {
  primary: "primary",
  critical: "danger",
  caution: "warning",
  stable: "success",
  focus: "info",
  quiet: "neutral",
};

/** Clases de superficie por tono, para bloques y rieles. */
export const TONE_SURFACE: Record<ClinicalTone, string> = {
  primary: "bg-primary-light text-primary-deep border-primary-line",
  critical: "bg-critical-tint text-critical-ink border-critical-line",
  caution: "bg-caution-tint text-caution-ink border-caution-line",
  stable: "bg-stable-tint text-stable-ink border-stable-line",
  focus: "bg-focus-tint text-focus-ink border-focus-line",
  quiet: "bg-quiet-tint text-quiet-ink border-quiet-line",
};

export const TONE_RAIL: Record<ClinicalTone, string> = {
  primary: "text-primary",
  critical: "text-critical",
  caution: "text-caution",
  stable: "text-stable",
  focus: "text-focus",
  quiet: "text-border-strong",
};

export const TONE_DOT: Record<ClinicalTone, string> = {
  primary: "bg-primary",
  critical: "bg-critical",
  caution: "bg-caution",
  stable: "bg-stable",
  focus: "bg-focus",
  quiet: "bg-quiet",
};

/* ------------------------------------------------- Estados de cita (agenda)
   Regla Impeccable (`quieter`): los colores semánticos fuertes (rojo, ámbar,
   verde) se reservan para estados que exigen acción o atención inmediata.
   Los estados rutinarios ("Programada", "Completada", "Cancelada") usan tonos
   sobrios para no saturar la interfaz. */

export function getAppointmentTone(status: string): ClinicalTone {
  switch (status) {
    case "En consulta":
      return "primary";
    case "En espera":
      return "caution";
    case "Confirmada":
      return "stable";
    case "Completada":
      return "quiet";
    case "Cancelada":
      return "quiet";
    case "Programada":
    default:
      return "quiet";
  }
}

/* ------------------------------------------------ Estados de paciente (flujo) */

export function getPatientTone(status: string): ClinicalTone {
  switch (status) {
    case "En consulta":
      return "primary";
    case "En espera":
      return "caution";
    case "Atendido":
      return "stable";
    case "Egresado":
    case "Inactivo":
    default:
      return "quiet";
  }
}

/* ----------------------------------------------------- Consultas y órdenes */

export function getConsultationTone(status: string): ClinicalTone {
  switch (status) {
    case "En progreso":
      return "primary";
    case "Borrador":
      return "caution";
    case "Finalizada":
      return "stable";
    case "Cancelada":
    default:
      return "quiet";
  }
}

export function getOrderStatusTone(status: string): ClinicalTone {
  switch (status) {
    case "Pendiente":
      return "caution";
    case "En proceso":
      return "primary";
    case "Completada":
      return "stable";
    case "Cancelada":
    default:
      return "quiet";
  }
}

export function getPriorityTone(priority: string): ClinicalTone {
  switch (priority) {
    case "Urgente":
      return "critical";
    case "Alta":
      return "caution";
    case "Media":
    case "Baja":
    default:
      return "quiet";
  }
}

export function getAllergySeverityTone(severity: string): ClinicalTone {
  switch (severity) {
    case "Severa":
      return "critical";
    case "Moderada":
      return "caution";
    case "Leve":
    default:
      return "quiet";
  }
}

export function getStudyStatusTone(status: string): ClinicalTone {
  switch (status) {
    case "Alerta":
      return "critical";
    case "Pendiente":
      return "caution";
    case "Normal":
    default:
      return "stable";
  }
}

/* -------------------------------------------- Rangos de referencia vitales */

export interface VitalRange {
  label: string;
  unit: string;
  min: number;
  max: number;
}

/** Rangos de referencia en adulto, para señalar valores fuera de norma. */
export const VITAL_RANGES: Record<string, VitalRange> = {
  bloodPressureSystolic: { label: "Sistólica", unit: "mmHg", min: 90, max: 129 },
  bloodPressureDiastolic: { label: "Diastólica", unit: "mmHg", min: 60, max: 84 },
  heartRate: { label: "Frecuencia cardiaca", unit: "lpm", min: 60, max: 100 },
  respiratoryRate: { label: "Frecuencia respiratoria", unit: "rpm", min: 12, max: 20 },
  temperature: { label: "Temperatura", unit: "°C", min: 36, max: 37.5 },
  oxygenSaturation: { label: "Saturación O₂", unit: "%", min: 95, max: 100 },
  glucoseMgDl: { label: "Glucosa capilar", unit: "mg/dL", min: 70, max: 140 },
};

/** Tono de un valor vital respecto a su rango de referencia. */
export function getVitalTone(key: string, value: number): ClinicalTone {
  const range = VITAL_RANGES[key];
  if (!range || !value) return "quiet";
  if (value < range.min || value > range.max) {
    // Desviación amplia → crítico; desviación leve → precaución.
    const span = range.max - range.min;
    const deviation = value < range.min ? range.min - value : value - range.max;
    return deviation > span * 0.3 ? "critical" : "caution";
  }
  return "stable";
}

/* ------------------------------------------------------ Compatibilidad previa */

export const THEME_COLORS = {
  primary: "#1b4332",
  primaryDark: "#163729",
  primarySoft: "#dfece5",
  sidebar: "#f8fafc",
  sidebarActive: "#ffffff",
  background: "#fafafa",
  surface: "#ffffff",
  surfaceMuted: "#f8fafc",
  border: "#e2e8f0",
  text: "#0f172a",
  textSecondary: "#475569",
  textInverse: "#ffffff",
} as const;

export type SemanticStatus =
  | "activo"
  | "en_espera"
  | "cancelado"
  | "prioridad_alta"
  | "en_curso"
  | "completado";

export const STATUS_STYLES: Record<
  SemanticStatus,
  { bg: string; text: string; border: string; label: string }
> = {
  activo: {
    bg: "bg-stable-tint",
    text: "text-stable-ink",
    border: "border-stable-line",
    label: "Activo / Confirmado",
  },
  en_espera: {
    bg: "bg-caution-tint",
    text: "text-caution-ink",
    border: "border-caution-line",
    label: "En espera / Pendiente",
  },
  cancelado: {
    bg: "bg-quiet-tint",
    text: "text-quiet-ink",
    border: "border-quiet-line",
    label: "Cancelado / Inactivo",
  },
  prioridad_alta: {
    bg: "bg-critical-tint",
    text: "text-critical-ink",
    border: "border-critical-line",
    label: "Prioridad alta",
  },
  en_curso: {
    bg: "bg-primary-light",
    text: "text-primary-deep",
    border: "border-primary-line",
    label: "En curso",
  },
  completado: {
    bg: "bg-stable-tint",
    text: "text-stable-ink",
    border: "border-stable-line",
    label: "Completado",
  },
};
