"use client";

import { useCallback, useMemo, useState } from "react";
import { useToast } from "@/components/ui/Toast";
import { useSession } from "@/features/auth/context";
import { authService } from "@/features/auth/services/authService";
import type { InitialConfigData } from "@/features/auth/types";
import { readValue, removeValue, writeValue, STORAGE_KEYS } from "@/lib/storage";
import { useSessionTransition } from "@/components/layout/SessionTransition";
import { BRANCH_SETTINGS_STEPS } from "../constants";
import type {
  BranchDraft,
  BranchOffice,
  BranchSettingsStep,
  NewMemberDraft,
  NewOfficeDraft,
  OperatingHours,
  TeamMember,
} from "../types";

const DEFAULT_BRANCH: BranchDraft = {
  name: "Torre Médica A · Sede Central",
  address: "Av. Insurgentes Sur 1420, Benito Juárez, CDMX",
  phone: "55 5234 8900",
};

const DEFAULT_SERVICES = [
  "Medicina Interna",
  "Cardiología",
  "Neurología",
  "Endocrinología",
];

const DEFAULT_HOURS: OperatingHours = {
  start: "07:00",
  end: "20:00",
};

const DEFAULT_OFFICES: BranchOffice[] = [
  {
    id: "c-101",
    name: "Consultorio 101",
    area: "Piso 1 · Consulta externa",
    specialty: "Medicina Interna",
  },
  {
    id: "c-102",
    name: "Consultorio 102",
    area: "Piso 1 · Consulta externa",
    specialty: "Cardiología",
  },
  {
    id: "c-204",
    name: "Consultorio 204",
    area: "Piso 2 · Especialidades",
    specialty: "Neurología",
  },
];

const DEFAULT_TEAM: TeamMember[] = [
  {
    email: "dra.alarcon@hospitalmetropolitano.com",
    name: "Dra. Sofía Alarcón",
    role: "medico",
  },
  {
    email: "recepcion@hospitalmetropolitano.com",
    name: "Carlos Méndez",
    role: "recepcion",
  },
];

export interface UseBranchSettingsOptions {
  /**
   * Recupera al montar el último borrador guardado (o, si no hay, la
   * configuración activa). La modal lo activa porque se abre cerrada y así
   * evita cualquier desajuste de hidratación.
   */
  hydrateFromSaved?: boolean;
}

/**
 * Estado y acciones del asistente de configuración institucional.
 * Lo comparten la página completa y la modal para que ambas experiencias
 * guarden exactamente el mismo tipo de datos.
 */
export function useBranchSettings({
  hydrateFromSaved = false,
}: UseBranchSettingsOptions = {}) {
  const { user } = useSession();
  const { toast } = useToast();
  const { runAction } = useSessionTransition();
  const institutionId = user?.institutionId ?? "inst-001";

  const [savedConfig] = useState<InitialConfigData | null>(() => {
    if (!hydrateFromSaved) return null;
    const draft = readValue<InitialConfigData | null>(
      STORAGE_KEYS.branchDraft,
      null
    );
    return draft ?? authService.getBranchConfig();
  });

  const [step, setStep] = useState<BranchSettingsStep>(1);
  const [error, setError] = useState<string | null>(null);
  const [isActivating, setIsActivating] = useState(false);

  // Paso 1
  const [branch, setBranch] = useState<BranchDraft>(() =>
    savedConfig
      ? {
          name: savedConfig.branchName,
          address: savedConfig.branchAddress,
          phone: savedConfig.branchPhone,
        }
      : DEFAULT_BRANCH
  );

  // Paso 2
  const [services, setServices] = useState<string[]>(
    () => savedConfig?.services ?? DEFAULT_SERVICES
  );
  const [newService, setNewService] = useState("");

  // Paso 3
  const [hours, setHours] = useState<OperatingHours>(() =>
    savedConfig
      ? {
          start: savedConfig.operatingHoursStart,
          end: savedConfig.operatingHoursEnd,
        }
      : DEFAULT_HOURS
  );
  const [offices, setOffices] = useState<BranchOffice[]>(
    () => savedConfig?.consultorios ?? DEFAULT_OFFICES
  );
  const [newOffice, setNewOffice] = useState<NewOfficeDraft>({
    name: "",
    area: "",
    specialty: "Medicina Interna",
  });

  // Paso 4
  const [team, setTeam] = useState<TeamMember[]>(
    () => savedConfig?.teamInvites ?? DEFAULT_TEAM
  );
  const [newMember, setNewMember] = useState<NewMemberDraft>({
    email: "",
    name: "",
    role: "medico",
  });

  const current = BRANCH_SETTINGS_STEPS[step - 1];
  const progress = (step / BRANCH_SETTINGS_STEPS.length) * 100;

  const goTo = useCallback((next: BranchSettingsStep) => {
    setError(null);
    setStep(next);
  }, []);

  const next = useCallback(() => {
    setError(null);
    setStep((value) =>
      Math.min(BRANCH_SETTINGS_STEPS.length, value + 1) as BranchSettingsStep
    );
  }, []);

  const previous = useCallback(() => {
    setError(null);
    setStep((value) => Math.max(1, value - 1) as BranchSettingsStep);
  }, []);

  const toggleService = useCallback((service: string) => {
    setServices((current) =>
      current.includes(service)
        ? current.filter((item) => item !== service)
        : [...current, service]
    );
  }, []);

  const addService = useCallback(() => {
    const value = newService.trim();
    if (!value) return;
    setServices((current) =>
      current.includes(value) ? current : [...current, value]
    );
    setNewService("");
  }, [newService]);

  const addOffice = useCallback(() => {
    const name = newOffice.name.trim();
    if (!name) return;

    setOffices((current) => [
      ...current,
      {
        id: `c-${Date.now()}`,
        name,
        area: newOffice.area.trim() || "Piso general",
        specialty: newOffice.specialty,
      },
    ]);
    setNewOffice({
      name: "",
      area: "",
      specialty: services[0] ?? "Medicina Interna",
    });
  }, [newOffice, services]);

  const removeOffice = useCallback((id: string) => {
    setOffices((current) => current.filter((office) => office.id !== id));
  }, []);

  const addMember = useCallback(() => {
    const name = newMember.name.trim();
    const email = newMember.email.trim();
    if (!name || !email) return;

    setTeam((current) =>
      current.some(
        (member) => member.email.toLowerCase() === email.toLowerCase()
      )
        ? current
        : [...current, { name, email, role: newMember.role }]
    );
    setNewMember({ email: "", name: "", role: "medico" });
  }, [newMember]);

  const removeMember = useCallback((email: string) => {
    setTeam((current) => current.filter((member) => member.email !== email));
  }, []);

  const buildConfig = useCallback(
    (): InitialConfigData => ({
      branchName: branch.name,
      branchAddress: branch.address,
      branchPhone: branch.phone,
      operatingHoursStart: hours.start,
      operatingHoursEnd: hours.end,
      operatingDays: ["Lunes a viernes", "Sábados matutino"],
      services,
      consultorios: offices,
      teamInvites: team,
    }),
    [branch, hours, offices, services, team]
  );

  const saveDraft = useCallback(() => {
    writeValue(STORAGE_KEYS.branchDraft, buildConfig());
    toast({
      tone: "info",
      title: "Borrador guardado",
      description:
        "La configuración se conserva en este navegador hasta que la active.",
    });
  }, [buildConfig, toast]);

  const activate = useCallback(async (): Promise<boolean> => {
    if (services.length === 0 || offices.length === 0) {
      setError(
        "Debe configurar al menos un servicio clínico y un consultorio físico."
      );
      setStep(services.length === 0 ? 2 : 3);
      return false;
    }

    setError(null);
    setIsActivating(true);

    try {
      await runAction(
        () => authService.saveInitialConfig(institutionId, buildConfig()),
        "Activando el espacio clínico…"
      );
      removeValue(STORAGE_KEYS.branchDraft);

      toast({
        tone: "success",
        title: "Espacio clínico activado",
        description: `${branch.name} · ${services.length} servicios y ${offices.length} consultorios`,
      });
      return true;
    } catch {
      toast({
        tone: "error",
        title: "No se pudo activar el espacio",
        description:
          "Revisa la configuración e inténtalo de nuevo. Tus cambios no se perdieron.",
      });
      return false;
    } finally {
      setIsActivating(false);
    }
  }, [
    branch.name,
    buildConfig,
    institutionId,
    offices.length,
    runAction,
    services.length,
    toast,
  ]);

  const summary = useMemo(
    () => ({
      branch: branch.name,
      services: services.length,
      offices: offices.length,
      team: team.length,
    }),
    [branch.name, offices.length, services.length, team.length]
  );

  return {
    user,
    step,
    current,
    progress,
    error,
    isActivating,
    branch,
    setBranch,
    services,
    newService,
    setNewService,
    hours,
    setHours,
    offices,
    newOffice,
    setNewOffice,
    team,
    newMember,
    setNewMember,
    goTo,
    next,
    previous,
    toggleService,
    addService,
    addOffice,
    removeOffice,
    addMember,
    removeMember,
    saveDraft,
    activate,
    summary,
  };
}

export type BranchSettingsController = ReturnType<typeof useBranchSettings>;
