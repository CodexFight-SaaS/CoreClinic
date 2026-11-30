import type { ClinicalNotification } from "../types";

/**
 * Bandeja de avisos de la demostración.
 * Sin marcas de tiempo reales: el orden es estable para evitar desfases de
 * hidratación entre el HTML estático y el primer render del cliente.
 */
export const INITIAL_NOTIFICATIONS: ClinicalNotification[] = [
  {
    id: "not-001",
    tone: "critical",
    title: "Resultado crítico de laboratorio",
    description:
      "Mariana Ortega · Potasio sérico 6.4 mEq/L. Requiere revisión médica inmediata.",
    source: "Laboratorio clínico",
    time: "Hace 3 min",
    unread: true,
  },
  {
    id: "not-002",
    tone: "caution",
    title: "Cita reprogramada en Consultorio 3",
    description:
      "Jorge Salinas movió su consulta de las 11:30 a las 16:00. Recepción ya notificó al paciente.",
    source: "Agenda médica",
    time: "Hace 22 min",
    unread: true,
  },
  {
    id: "not-003",
    tone: "info",
    title: "Nueva orden diagnóstica disponible",
    description:
      "Se cargó la tomografía solicitada para revisión en la estación clínica.",
    source: "Imagenología",
    time: "Hace 1 h",
    unread: true,
  },
  {
    id: "not-004",
    tone: "stable",
    title: "Consulta firmada y sellada",
    description:
      "La nota de evolución de Lucía Domínguez quedó integrada al expediente clínico.",
    source: "Expediente clínico",
    time: "Hace 2 h",
    unread: false,
  },
  {
    id: "not-005",
    tone: "info",
    title: "Recordatorio de cierre de turno",
    description:
      "Quedan 2 notas pendientes de firma antes de las 20:00 hrs.",
    source: "Operación clínica",
    time: "Hace 4 h",
    unread: false,
  },
];
