import type { ElementType } from "react";
import type { UserRole } from "@/features/auth/types";

/** Pasos del asistente de configuración institucional. */
export type BranchSettingsStep = 1 | 2 | 3 | 4;

export interface BranchSettingsStepMeta {
  id: BranchSettingsStep;
  label: string;
  title: string;
  description: string;
  icon: ElementType;
}

export interface BranchOffice {
  id: string;
  name: string;
  area: string;
  specialty: string;
}

export interface TeamMember {
  email: string;
  name: string;
  role: UserRole;
}

export interface BranchDraft {
  name: string;
  address: string;
  phone: string;
}

export interface OperatingHours {
  start: string;
  end: string;
}

export interface NewOfficeDraft {
  name: string;
  area: string;
  specialty: string;
}

export interface NewMemberDraft {
  email: string;
  name: string;
  role: UserRole;
}
