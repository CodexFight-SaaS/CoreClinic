/** Gravedad clínica del aviso. Define el icono y el color del riel. */
export type NotificationTone = "critical" | "caution" | "info" | "stable";

export interface ClinicalNotification {
  id: string;
  tone: NotificationTone;
  title: string;
  description: string;
  /** Área que emitió el aviso (laboratorio, recepción, imagenología…). */
  source: string;
  /** Marca temporal relativa ya formateada para lectura rápida. */
  time: string;
  unread: boolean;
}
