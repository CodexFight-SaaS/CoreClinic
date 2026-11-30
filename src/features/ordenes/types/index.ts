export type OrderType = "Estudio" | "Imagen" | "Interconsulta";

export type OrderPriority = "Baja" | "Media" | "Alta" | "Urgente";

export type OrderStatus = "Pendiente" | "En proceso" | "Completada" | "Cancelada";

export interface ClinicalOrder {
  id: string;
  folio: string; // Ej: ORD-2026-001
  patientId: string;
  patientName: string;
  patientRecordNumber: string;
  consultationId?: string;
  doctorId: string;
  doctorName: string;
  specialty: string;
  type: OrderType;
  title: string;
  description: string;
  priority: OrderPriority;
  status: OrderStatus;
  createdAt: string; // ISO
  createdBy: string;
  updatedAt: string;
  updatedBy: string;
  resultAvailable?: boolean;
  resultSummary?: string;
}
