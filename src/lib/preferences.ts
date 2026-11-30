"use client";

import { useCallback, useSyncExternalStore } from "react";
import {
  createSingleton,
  createSnapshotReader,
  subscribeToStore,
  STORAGE_KEYS,
} from "./storage";

export interface Preferences {
  /** Navegación lateral plegada a riel de iconos en escritorio. */
  sidebarCollapsed: boolean;
  /** Vista preferida de la agenda. */
  agendaView: "dia" | "semana";
}

const DEFAULTS: Preferences = {
  sidebarCollapsed: false,
  agendaView: "dia",
};

const preferences = createSingleton<Preferences>(
  STORAGE_KEYS.preferences,
  () => DEFAULTS
);

const readPreferences = createSnapshotReader<Preferences>(
  STORAGE_KEYS.preferences,
  () => DEFAULTS
);

const getServerPreferences = () => DEFAULTS;

/**
 * Preferencia de interfaz persistida.
 * El valor se lee como almacén externo: el render de hidratación usa el valor
 * por defecto y React re-sincroniza con el guardado inmediatamente después.
 */
export function usePreference<K extends keyof Preferences>(
  key: K
): [Preferences[K], (value: Preferences[K]) => void] {
  const stored = useSyncExternalStore(
    subscribeToStore,
    readPreferences,
    getServerPreferences
  );

  const value = stored[key] ?? DEFAULTS[key];

  const update = useCallback(
    (next: Preferences[K]) => {
      preferences.set({ ...DEFAULTS, ...preferences.get(), [key]: next });
    },
    [key]
  );

  return [value, update];
}
