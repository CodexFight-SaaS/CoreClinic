export type PriorityLevel = "baja" | "media" | "alta" | "urgente";

export interface PaginationParams {
  page: number;
  pageSize: number;
  total: number;
}

export interface BreadcrumbItem {
  label: string;
  href?: string;
  current?: boolean;
}

export interface UserSession {
  id: string;
  name: string;
  role: "Médico Especialista" | "Médico General" | "Enfermería" | "Recepción" | "Administrador";
  avatarUrl?: string;
  shift: "Matutino" | "Vespertino" | "Nocturno";
}
