import { ClinicalOrder, OrderStatus, OrderType } from "../types";
import { createCollection, STORAGE_KEYS } from "@/lib/storage";

/**
 * SERVICIO DE ÓRDENES E INDICACIONES MÉDICAS · persistido en LocalStorage
 */
const SEED_ORDERS: ClinicalOrder[] = [
  {
    id: "ord-1",
    folio: "ORD-2026-001",
    patientId: "pat-001",
    patientName: "Carlos Mendoza Silva",
    patientRecordNumber: "EXP-2026-001",
    consultationId: "vis-1",
    doctorId: "doc-1",
    doctorName: "Dra. Sofía Alarcón",
    specialty: "Medicina Interna",
    type: "Estudio",
    title: "Química sanguínea 6 elementos y Perfil Lipídico completo",
    description: "Evaluación de cifras de colesterol y función renal por hipertensión.",
    priority: "Media",
    status: "Pendiente",
    createdAt: "2026-11-20T09:30:00",
    createdBy: "Dra. Sofía Alarcón",
    updatedAt: "2026-11-20T09:30:00",
    updatedBy: "Dra. Sofía Alarcón",
    resultAvailable: false,
  },
  {
    id: "ord-2",
    folio: "ORD-2026-002",
    patientId: "pat-002",
    patientName: "Elena García Morales",
    patientRecordNumber: "EXP-2026-002",
    consultationId: "cons-201",
    doctorId: "doc-3",
    doctorName: "Dr. Fernando Galindo",
    specialty: "Neurología",
    type: "Imagen",
    title: "Resonancia Magnética de Encéfalo con contraste",
    description: "Descartar lesiones vasculares o procesos expansivos por migraña atípica.",
    priority: "Alta",
    status: "Completada",
    createdAt: "2026-11-18T11:00:00",
    createdBy: "Dr. Fernando Galindo",
    updatedAt: "2026-11-22T14:20:00",
    updatedBy: "Dr. Radiólogo Valero",
    resultAvailable: true,
    resultSummary: "Estudio dentro de límites normales. Sin lesiones focales intracraneales.",
  },
  {
    id: "ord-3",
    folio: "ORD-2026-003",
    patientId: "pat-003",
    patientName: "Javier Herrera Pineda",
    patientRecordNumber: "EXP-2026-003",
    consultationId: "vis-4",
    doctorId: "doc-1",
    doctorName: "Dra. Sofía Alarcón",
    specialty: "Medicina Interna",
    type: "Interconsulta",
    title: "Valoración urgente por Nefrología",
    description: "Evaluación de microalbuminuria persistente en paciente con DM2 de larga evolución.",
    priority: "Alta",
    status: "En proceso",
    createdAt: "2026-11-21T08:15:00",
    createdBy: "Dra. Sofía Alarcón",
    updatedAt: "2026-11-22T10:00:00",
    updatedBy: "Dr. Gómez (Nefrología)",
    resultAvailable: false,
  },
  {
    id: "ord-4",
    folio: "ORD-2026-004",
    patientId: "pat-004",
    patientName: "Valentina Sánchez Cruz",
    patientRecordNumber: "EXP-2026-004",
    doctorId: "doc-1",
    doctorName: "Dra. Sofía Alarcón",
    specialty: "Medicina Interna",
    type: "Estudio",
    title: "Espirometría forzada con prueba broncodilatadora",
    description: "Control de hiperreactividad bronquial y ajuste de inhaladores.",
    priority: "Media",
    status: "Pendiente",
    createdAt: "2026-11-22T12:00:00",
    createdBy: "Dra. Sofía Alarcón",
    updatedAt: "2026-11-22T12:00:00",
    updatedBy: "Dra. Sofía Alarcón",
    resultAvailable: false,
  },
];


/** Órdenes clínicas persistidas. */
const orders = createCollection<ClinicalOrder>(
  STORAGE_KEYS.orders,
  () => SEED_ORDERS
);

function nextFolio(existing: ClinicalOrder[]): string {
  const highest = existing.reduce((max, order) => {
    const match = /ORD-\d{4}-(\d+)/.exec(order.folio);
    return match ? Math.max(max, Number(match[1])) : max;
  }, 0);
  return `ORD-${new Date().getFullYear()}-${String(highest + 1).padStart(3, "0")}`;
}

export const ordersService = {
  /** Lista órdenes con filtros combinables; ordena por fecha descendente. */
  async getOrders(filters?: {
    patientId?: string;
    doctorId?: string;
    type?: OrderType | "todos";
    status?: OrderStatus | "todos";
    search?: string;
  }): Promise<ClinicalOrder[]> {
    let result = [...orders.all()];

    if (filters?.patientId) {
      result = result.filter((o) => o.patientId === filters.patientId);
    }
    if (filters?.doctorId) {
      result = result.filter((o) => o.doctorId === filters.doctorId);
    }
    if (filters?.type && filters.type !== "todos") {
      result = result.filter((o) => o.type === filters.type);
    }
    if (filters?.status && filters.status !== "todos") {
      result = result.filter((o) => o.status === filters.status);
    }
    if (filters?.search && filters.search.trim() !== "") {
      const term = filters.search.toLowerCase().trim();
      result = result.filter(
        (o) =>
          o.folio.toLowerCase().includes(term) ||
          o.patientName.toLowerCase().includes(term) ||
          o.patientRecordNumber.toLowerCase().includes(term) ||
          o.title.toLowerCase().includes(term) ||
          o.specialty.toLowerCase().includes(term)
      );
    }

    return result.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },

  async getOrderById(id: string): Promise<ClinicalOrder | null> {
    const found = orders
      .all()
      .find((o) => o.id === id || o.folio.toLowerCase() === id.toLowerCase());
    return found ? { ...found } : null;
  },

  /** Emite una orden nueva con folio consecutivo y la persiste. */
  async createOrder(
    data: Omit<ClinicalOrder, "id" | "folio" | "createdAt" | "updatedAt">
  ): Promise<ClinicalOrder> {
    const current = orders.all();
    const now = new Date().toISOString();

    const newOrder: ClinicalOrder = {
      ...data,
      id: `ord-${Date.now()}`,
      folio: nextFolio(current),
      createdAt: now,
      updatedAt: now,
    };

    orders.save([newOrder, ...current]);
    return newOrder;
  },

  /** Cambia el estado de una orden dejando traza de quién la actualizó. */
  async updateOrderStatus(
    id: string,
    status: OrderStatus,
    updatedBy: string
  ): Promise<boolean> {
    const current = orders.all();
    const index = current.findIndex((o) => o.id === id);
    if (index === -1) return false;

    const next = [...current];
    next[index] = {
      ...next[index],
      status,
      updatedAt: new Date().toISOString(),
      updatedBy,
      resultAvailable:
        status === "Completada" ? true : next[index].resultAvailable,
    };
    orders.save(next);
    return true;
  },

  /** Registra el resultado disponible de un estudio. */
  async attachResult(
    id: string,
    resultSummary: string,
    updatedBy: string
  ): Promise<boolean> {
    const current = orders.all();
    const index = current.findIndex((o) => o.id === id);
    if (index === -1) return false;

    const next = [...current];
    next[index] = {
      ...next[index],
      resultAvailable: true,
      resultSummary,
      status: "Completada",
      updatedAt: new Date().toISOString(),
      updatedBy,
    };
    orders.save(next);
    return true;
  },

  resetDemo(): void {
    orders.reset();
  },
};
