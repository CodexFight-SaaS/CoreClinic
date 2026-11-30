export type UserRole = "admin" | "medico" | "recepcion";

export type InstitutionStatus = "activa" | "pendiente_configuracion" | "suspendida";

export interface Institution {
  id: string;
  name: string;
  code: string; // Ej: HCM-01
  rfc?: string;
  phone: string;
  email: string;
  status: InstitutionStatus;
  registeredAt: string;
}

export interface Branch {
  id: string;
  institutionId: string;
  name: string;
  code: string;
  address: string;
  phone: string;
  isMain: boolean;
  schedule: {
    start: string;
    end: string;
    days: string[];
  };
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  roleLabel: string;
  institutionId: string;
  institutionName: string;
  branchId: string;
  branchName: string;
  status: "activo" | "inactivo";
  avatarUrl?: string;
}

export interface InitialConfigData {
  branchName: string;
  branchAddress: string;
  branchPhone: string;
  operatingHoursStart: string;
  operatingHoursEnd: string;
  operatingDays: string[];
  services: string[];
  consultorios: Array<{
    id: string;
    name: string;
    area: string;
    specialty: string;
  }>;
  teamInvites: Array<{
    email: string;
    name: string;
    role: UserRole;
  }>;
}
