import React from "react";
import { Badge } from "@/components/ui/Badge";
import {
  TONE_TO_BADGE,
  getAppointmentTone,
  getConsultationTone,
  getOrderStatusTone,
  getPatientTone,
  getPriorityTone,
  type ClinicalTone,
} from "@/lib/theme";

export type StatusDomain =
  | "appointment"
  | "patient"
  | "consultation"
  | "order"
  | "priority";

const RESOLVERS: Record<StatusDomain, (value: string) => ClinicalTone> = {
  appointment: getAppointmentTone,
  patient: getPatientTone,
  consultation: getConsultationTone,
  order: getOrderStatusTone,
  priority: getPriorityTone,
};

export interface StatusChipProps {
  /** Dominio del estado: determina el mapa de color aplicado. */
  domain: StatusDomain;
  status: string;
  size?: "sm" | "md";
  /** Punto indicador. Útil cuando el estado es "en vivo". */
  dot?: boolean;
  className?: string;
}

/**
 * Insignia de estado del dominio. Siempre traduce el estado a color a través de
 * `lib/theme`, de modo que un mismo estado no cambie de color entre pantallas.
 */
export const StatusChip: React.FC<StatusChipProps> = ({
  domain,
  status,
  size = "sm",
  dot = false,
  className,
}) => (
  <Badge
    variant={TONE_TO_BADGE[RESOLVERS[domain](status)]}
    size={size}
    dot={dot}
    pill
    className={className}
  >
    {status}
  </Badge>
);
