import { Building2, Clock, Layers, Users } from "@/components/ui/Icons";
import type { BranchSettingsStepMeta } from "./types";

/** Riel del asistente: una sola fuente de verdad para página y modal. */
export const BRANCH_SETTINGS_STEPS: BranchSettingsStepMeta[] = [
  {
    id: 1,
    label: "Sede principal",
    title: "Datos de la sede",
    description:
      "Dirección y contacto de la unidad donde se prestará la atención.",
    icon: Building2,
  },
  {
    id: 2,
    label: "Servicios",
    title: "Servicios clínicos activos",
    description:
      "Especialidades que podrán agendarse y asignarse a un consultorio.",
    icon: Layers,
  },
  {
    id: 3,
    label: "Consultorios",
    title: "Horario y consultorios físicos",
    description:
      "Franja de operación y espacios disponibles para la agenda clínica.",
    icon: Clock,
  },
  {
    id: 4,
    label: "Equipo",
    title: "Equipo de trabajo",
    description:
      "Personal que recibirá acceso al espacio clínico de la institución.",
    icon: Users,
  },
];

export const AVAILABLE_SERVICES = [
  "Medicina Interna",
  "Cardiología",
  "Neurología",
  "Endocrinología",
  "Neumología",
  "Traumatología",
  "Pediatría",
  "Ginecología y Obstetricia",
];
