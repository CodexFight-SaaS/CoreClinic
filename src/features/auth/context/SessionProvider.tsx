"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";
import { useRouter } from "next/navigation";
import type { User } from "../types";
import { authService, getHomeRouteForRole } from "../services/authService";
import {
  createSnapshotReader,
  createActiveSessionReader,
  subscribeToStore,
  STORAGE_KEYS,
} from "@/lib/storage";
import { useMounted } from "@/lib/hooks";
import { getFirstName } from "@/lib/utils";
import { useSessionTransition } from "@/components/layout/SessionTransition";

interface SessionContextValue {
  /** Usuario activo, o `null` si no hay sesión. */
  user: User | null;
  /** `false` durante el render de hidratación: la sesión vive en LocalStorage. */
  isReady: boolean;
  demoUsers: User[];
  switchUser: (userId: string) => void;
  logout: () => void;
  refresh: () => void;
  resetDemo: () => void;
}

const SessionContext = createContext<SessionContextValue | null>(null);

/* Lectura memoizada: `useSyncExternalStore` exige referencias estables. */
const readSession = createActiveSessionReader<User | null>(() => null);
const readUsers = createSnapshotReader<User[]>(STORAGE_KEYS.users, () => []);

const noSession = () => null;
const noUsers: User[] = [];
const getNoUsers = () => noUsers;

/**
 * Resuelve la sesión persistida como almacén externo. El HTML prerenderizado y
 * el primer render del cliente coinciden siempre; React re-sincroniza con el
 * valor guardado justo después de hidratar.
 */
export function SessionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { begin: beginTransition } = useSessionTransition();
  const isReady = useMounted();

  const storedSession = useSyncExternalStore(
    subscribeToStore,
    readSession,
    noSession
  );
  const storedUsers = useSyncExternalStore(
    subscribeToStore,
    readUsers,
    getNoUsers
  );

  /* La sesión se re-resuelve contra el catálogo para reflejar cambios de sede. */
  const user = useMemo(() => {
    if (!storedSession) return null;
    const fresh = storedUsers.find((item) => item.id === storedSession.id);
    return fresh ?? storedSession;
  }, [storedSession, storedUsers]);

  /* `getDemoUsers` siembra el catálogo la primera vez; `storedUsers` mantiene
     la lista al día ante altas o invitaciones. */
  const demoUsers = useMemo(
    () => (isReady ? authService.getDemoUsers() : noUsers),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [isReady, storedUsers]
  );

  /* El telón se levanta ANTES de tocar la sesión: al limpiarla, MainLayout
     pasa a su pantalla de arranque, y eso es justo el destello que queremos
     cubrir con una transición deliberada. */
  const switchUser = useCallback(
    (userId: string) => {
      const next = authService.switchUser(userId);
      if (!next) return;
      beginTransition({
        direction: "in",
        message: `Entrando como ${getFirstName(next.name)}…`,
      });
      router.push(getHomeRouteForRole(next.role));
    },
    [beginTransition, router]
  );

  const logout = useCallback(() => {
    beginTransition({ direction: "out" });
    authService.logout();
    router.push("/login");
  }, [beginTransition, router]);

  const resetDemo = useCallback(() => {
    beginTransition({
      direction: "out",
      message: "Restableciendo los datos del demo…",
    });
    authService.resetDemo();
    router.push("/login");
  }, [beginTransition, router]);

  const refresh = useCallback(() => {
    // Las escrituras emiten su propio evento; no hace falta releer a mano.
  }, []);

  const value = useMemo<SessionContextValue>(
    () => ({
      user,
      isReady,
      demoUsers,
      switchUser,
      logout,
      refresh,
      resetDemo,
    }),
    [user, isReady, demoUsers, switchUser, logout, refresh, resetDemo]
  );

  return (
    <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
  );
}

export function useSession(): SessionContextValue {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error("useSession debe usarse dentro de <SessionProvider>.");
  }
  return context;
}
