import { User, Institution, InitialConfigData } from "../types";
import {
  createCollection,
  createSingleton,
  clearDemoData,
  clearTabSession,
  readTabSession,
  writeTabSession,
  STORAGE_KEYS,
} from "@/lib/storage";
import { getToday } from "@/lib/clinicalDate";

/**
 * SERVICIO DE AUTENTICACIÓN Y CONFIGURACIÓN INSTITUCIONAL
 * ---------------------------------------------------------------------------
 * Persistido en LocalStorage: la sesión sobrevive a recargas y el cambio de rol
 * es inmediato. La superficie pública está lista para sustituirse por
 * NextAuth / JWT sin tocar las vistas.
 */

const SEED_INSTITUTIONS: Institution[] = [
  {
    id: "inst-001",
    name: "Hospital Central Metropolitano",
    code: "HCM-01",
    rfc: "HCM840212AB9",
    phone: "55 5234 8900",
    email: "contacto@hospitalmetropolitano.com",
    status: "activa",
    registeredAt: "2024-01-15",
  },
  {
    id: "inst-002",
    name: "Clínica Médica Santa María",
    code: "CSM-02",
    phone: "55 6789 1234",
    email: "admin@clinicasantamaria.com",
    status: "pendiente_configuracion",
    registeredAt: "2026-11-20",
  },
];

const SEED_USERS: User[] = [
  {
    id: "usr-doc-1",
    email: "dra.alarcon@hospitalmetropolitano.com",
    name: "Dra. Sofía Alarcón",
    role: "medico",
    roleLabel: "Médico Especialista · Medicina Interna",
    institutionId: "inst-001",
    institutionName: "Hospital Central Metropolitano",
    branchId: "branch-001",
    branchName: "Torre Médica A · Piso 3",
    status: "activo",
  },
  {
    id: "usr-rec-1",
    email: "recepcion@hospitalmetropolitano.com",
    name: "Carlos Méndez",
    role: "recepcion",
    roleLabel: "Recepción y Control de Pacientes",
    institutionId: "inst-001",
    institutionName: "Hospital Central Metropolitano",
    branchId: "branch-001",
    branchName: "Torre Médica A · Módulo Central",
    status: "activo",
  },
  {
    id: "usr-adm-1",
    email: "admin@hospitalmetropolitano.com",
    name: "Lic. Roberto Garza",
    role: "admin",
    roleLabel: "Administrador Institucional",
    institutionId: "inst-001",
    institutionName: "Hospital Central Metropolitano",
    branchId: "branch-001",
    branchName: "Dirección Operativa",
    status: "activo",
  },
];

const institutions = createCollection<Institution>(
  STORAGE_KEYS.institutions,
  () => SEED_INSTITUTIONS
);

const users = createCollection<User>(STORAGE_KEYS.users, () => SEED_USERS);

/** Sesión activa. `null` cuando no hay nadie autenticado. */
const session = createSingleton<User | null>(STORAGE_KEYS.session, () => null);

/** Configuración de sede capturada en el asistente de arranque. */
/** Contraseña de las cuentas de demostración. */
export const DEMO_PASSWORD = "demo2026";

/** Resumen no reversible para no guardar la clave en claro. */
function digestPassword(password: string): string {
  let hash = 2166136261;
  const input = `coreclinic.demo:${password}`;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return `fnv1a.${(hash >>> 0).toString(16)}`;
}

const credentials = createSingleton<Record<string, string>>(
  STORAGE_KEYS.credentials,
  () => {
    const hash = digestPassword(DEMO_PASSWORD);
    return Object.fromEntries(
      SEED_USERS.map((user) => [user.email.toLowerCase(), hash])
    );
  }
);

/** Configuración de sede capturada en el asistente de arranque. */
const branchConfig = createSingleton<InitialConfigData | null>(
  STORAGE_KEYS.branchConfig,
  () => null
);

function credentialMap(): Record<string, string> {
  const current = credentials.get();
  if (
    typeof window !== "undefined" &&
    window.localStorage.getItem(STORAGE_KEYS.credentials) === null
  ) {
    credentials.set(current);
    return current;
  }
  return current;
}

function rememberCredential(email: string, password: string) {
  const next = {
    ...credentialMap(),
    [email.toLowerCase()]: digestPassword(password),
  };
  credentials.set(next);
}

function openSession(user: User, remember: boolean) {
  if (remember) {
    clearTabSession();
    session.set({ ...user });
    return;
  }
  writeTabSession({ ...user });
  session.clear();
}

function readOpenSession(): User | null {
  return readTabSession<User>() ?? session.get();
}

/** Ruta inicial según el rol del usuario. */
export function getHomeRouteForRole(role: User["role"]): string {
  if (role === "recepcion") return "/recepcion";
  if (role === "admin") return "/configuracion-inicial";
  return "/medico";
}

export const authService = {
  /** Usuarios preconfigurados para probar la plataforma por rol. */
  getDemoUsers(): User[] {
    return [...users.all()];
  },

  getInstitutions(): Institution[] {
    return [...institutions.all()];
  },

  /** Sesión activa, o `null` si no hay. Las vistas deben leerla tras montar. */
  getSession(): User | null {
    const stored = readOpenSession();
    if (!stored) return null;
    // Re-resolver contra el catálogo para reflejar cambios de sede o rol.
    const fresh = users.all().find((u) => u.id === stored.id);
    return fresh ? { ...fresh } : stored;
  },

  /**
   * Usuario activo con respaldo al médico demo.
   * Compatibilidad con las vistas que asumen sesión siempre presente.
   */
  getCurrentUser(): User {
    return this.getSession() ?? users.all()[0];
  },

  isAuthenticated(): boolean {
    return this.getSession() !== null;
  },

  /** Cambia el rol activo para recorrer la plataforma desde otra perspectiva. */
  switchUser(userId: string): User | null {
    const found = users.all().find((u) => u.id === userId);
    if (!found) return null;
    openSession(found, readTabSession<User>() === null);
    return found;
  },

  /** Valida credenciales y abre sesión persistente. */
  async login(
    email: string,
    password: string,
    remember = true
  ): Promise<{ success: boolean; user?: User; error?: string }> {
    const cleanEmail = email.trim().toLowerCase();
    const user = users.all().find((u) => u.email.toLowerCase() === cleanEmail);

    if (!user) {
      return {
        success: false,
        error: "No existe ninguna cuenta institucional asociada a este correo.",
      };
    }
    if (!password || password.length < 6) {
      return {
        success: false,
        error: "La contraseña debe tener al menos 6 caracteres.",
      };
    }
    if (user.status !== "activo") {
      return {
        success: false,
        error: "Esta cuenta se encuentra temporalmente inactiva o suspendida.",
      };
    }

    const storedHash = credentialMap()[cleanEmail];
    const incoming = digestPassword(password);
    if (!storedHash) {
      if (password !== DEMO_PASSWORD) {
        return {
          success: false,
          error: "La contraseña no coincide con la cuenta institucional.",
        };
      }
      rememberCredential(cleanEmail, password);
    } else if (storedHash !== incoming) {
      return {
        success: false,
        error: "La contraseña no coincide con la cuenta institucional.",
      };
    }

    openSession(user, remember);
    return { success: true, user };
  },

  logout(): void {
    clearTabSession();
    session.clear();
  },

  /** Registra una institución nueva junto a su cuenta administradora. */
  async registerInstitution(data: {
    hospitalName: string;
    responsibleName: string;
    responsibleEmail: string;
    phone: string;
    password: string;
  }): Promise<{
    success: boolean;
    error?: string;
    institution?: Institution;
    adminUser?: User;
  }> {
    const cleanEmail = data.responsibleEmail.trim().toLowerCase();
    if (users.all().some((user) => user.email.toLowerCase() === cleanEmail)) {
      return {
        success: false,
        error: "Ya existe una cuenta con este correo institucional.",
      };
    }

    const currentInstitutions = institutions.all();
    const newInstId = `inst-${Date.now()}`;

    const newInstitution: Institution = {
      id: newInstId,
      name: data.hospitalName,
      code: `INST-${currentInstitutions.length + 1}`,
      phone: data.phone,
      email: cleanEmail,
      status: "pendiente_configuracion",
      registeredAt: getToday(),
    };

    const newAdminUser: User = {
      id: `usr-${Date.now()}`,
      email: cleanEmail,
      name: data.responsibleName,
      role: "admin",
      roleLabel: "Administrador Inicial",
      institutionId: newInstId,
      institutionName: data.hospitalName,
      branchId: "branch-temp",
      branchName: "Sede Principal · por configurar",
      status: "activo",
    };

    institutions.save([...currentInstitutions, newInstitution]);
    users.save([...users.all(), newAdminUser]);
    rememberCredential(cleanEmail, data.password);
    openSession(newAdminUser, true);

    return { success: true, institution: newInstitution, adminUser: newAdminUser };
  },

  /** Solicitud de recuperación de acceso. */
  async requestPasswordRecovery(
    email: string
  ): Promise<{ success: boolean; message: string }> {
    const cleanEmail = email.trim().toLowerCase();
    const user = users.all().find((u) => u.email.toLowerCase() === cleanEmail);

    if (!user) {
      return {
        success: false,
        message: "No se encontró ninguna institución o usuario con este correo.",
      };
    }

    return {
      success: true,
      message:
        "Cuenta verificada en este navegador. Defina una nueva contraseña para continuar.",
    };
  },

  /** Actualiza la contraseña guardada en LocalStorage. */
  resetPassword(
    email: string,
    password: string
  ): { success: boolean; message: string } {
    const cleanEmail = email.trim().toLowerCase();
    const user = users.all().find((item) => item.email.toLowerCase() === cleanEmail);
    if (!user) {
      return {
        success: false,
        message: "No se encontró ninguna cuenta con este correo.",
      };
    }
    if (password.length < 6) {
      return {
        success: false,
        message: "La nueva contraseña debe tener al menos 6 caracteres.",
      };
    }
    rememberCredential(cleanEmail, password);
    return { success: true, message: "Contraseña actualizada en este navegador." };
  },

  getBranchConfig(): InitialConfigData | null {
    return branchConfig.get();
  },

  /** Guarda la configuración inicial y activa la institución. */
  async saveInitialConfig(
    institutionId: string,
    config: InitialConfigData
  ): Promise<{ success: boolean }> {
    const currentInstitutions = institutions.all();
    const index = currentInstitutions.findIndex((i) => i.id === institutionId);
    if (index !== -1) {
      const next = [...currentInstitutions];
      next[index] = { ...next[index], status: "activa" };
      institutions.save(next);
    }

    branchConfig.set(config);

    // Propagar la sede al usuario activo y al catálogo.
    const active = this.getSession();
    if (active) {
      const currentUsers = users.all();
      const userIndex = currentUsers.findIndex((u) => u.id === active.id);
      if (userIndex !== -1) {
        const nextUsers = [...currentUsers];
        nextUsers[userIndex] = {
          ...nextUsers[userIndex],
          branchName: config.branchName,
        };
        users.save(nextUsers);
        if (readTabSession<User>()) writeTabSession(nextUsers[userIndex]);
        else session.set(nextUsers[userIndex]);
      }
    }

    // Incorporar al equipo invitado como usuarios de la institución.
    if (config.teamInvites.length > 0) {
      const existing = users.all();
      const invited: User[] = config.teamInvites
        .filter(
          (invite) =>
            invite.email.trim() !== "" &&
            !existing.some(
              (u) => u.email.toLowerCase() === invite.email.trim().toLowerCase()
            )
        )
        .map((invite, offset) => ({
          id: `usr-${Date.now()}-${offset}`,
          email: invite.email.trim(),
          name: invite.name.trim() || invite.email.trim(),
          role: invite.role,
          roleLabel:
            invite.role === "medico"
              ? "Médico · invitación pendiente"
              : invite.role === "recepcion"
                ? "Recepción · invitación pendiente"
                : "Administrador · invitación pendiente",
          institutionId,
          institutionName: active?.institutionName ?? "Institución",
          branchId: "branch-001",
          branchName: config.branchName,
          status: "inactivo",
        }));

      if (invited.length > 0) users.save([...existing, ...invited]);
    }

    return { success: true };
  },

  /** Restablece por completo los datos del demo y cierra la sesión. */
  resetDemo(): void {
    clearDemoData();
  },
};
