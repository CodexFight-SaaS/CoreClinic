"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from "react";
import {
  createSnapshotReader,
  removeValue,
  subscribeToStore,
  writeValue,
} from "@/lib/storage";

export type ThemeMode = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

/**
 * Fuera del espacio de nombres del demo a propósito: restablecer los datos de
 * la demostración no debe deshacer una preferencia de interfaz del usuario.
 */
export const THEME_STORAGE_KEY = "clinicas.theme";

const DARK_QUERY = "(prefers-color-scheme: dark)";

/**
 * Se ejecuta antes del primer pintado y fija `data-theme` en <html> y el
 * contenido de <meta name="color-scheme">. Sin esto habría un destello del
 * tema contrario en cada carga.
 */
export const THEME_INIT_SCRIPT = `(function(){try{var r=localStorage.getItem(${JSON.stringify(
  THEME_STORAGE_KEY
)});var m=r?JSON.parse(r):"system";var d=m==="dark"||(m!=="light"&&window.matchMedia(${JSON.stringify(
  DARK_QUERY
)}).matches);document.documentElement.setAttribute("data-theme",d?"dark":"light");document.documentElement.classList.remove("light","dark");document.documentElement.classList.add(d?"dark":"light");var meta=document.querySelector('meta[name="color-scheme"]');if(meta)meta.setAttribute("content",m==="light"||m==="dark"?m:"light dark");}catch(e){document.documentElement.setAttribute("data-theme","light");}})();`;

interface ThemeContextValue {
  /** Preferencia elegida: puede ser "system". */
  mode: ThemeMode;
  /** Tema realmente aplicado. */
  resolved: ResolvedTheme;
  /** Esquema actual reportado por el sistema operativo. */
  systemTheme: ResolvedTheme;
  setMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

const readMode = createSnapshotReader<ThemeMode>(
  THEME_STORAGE_KEY,
  () => "system"
);
const getServerMode = (): ThemeMode => "system";

function subscribeSystemTheme(onChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const query = window.matchMedia(DARK_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function getSystemPrefersDark(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia(DARK_QUERY).matches;
}

const getServerPrefersDark = () => false;

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const mode = useSyncExternalStore(subscribeToStore, readMode, getServerMode);
  const systemPrefersDark = useSyncExternalStore(
    subscribeSystemTheme,
    getSystemPrefersDark,
    getServerPrefersDark
  );

  const systemTheme: ResolvedTheme = systemPrefersDark ? "dark" : "light";
  const resolved: ResolvedTheme = mode === "system" ? systemTheme : mode;

  /* Sincroniza el DOM y <meta name="color-scheme"> con la preferencia activa. */
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", resolved);
    document.documentElement.classList.remove("light", "dark");
    document.documentElement.classList.add(resolved);
    const meta = document.querySelector<HTMLMetaElement>(
      'meta[name="color-scheme"]'
    );
    if (meta) {
      meta.content = mode === "system" ? "light dark" : mode;
    }
  }, [mode, resolved]);

  const setMode = useCallback((next: ThemeMode) => {
    const applyChange = () => {
      if (next === "system") {
        removeValue(THEME_STORAGE_KEY);
      } else {
        writeValue(THEME_STORAGE_KEY, next);
      }
    };

    if (
      typeof document !== "undefined" &&
      "startViewTransition" in document &&
      window.matchMedia("(prefers-reduced-motion: no-preference)").matches
    ) {
      (
        document as Document & {
          startViewTransition: (cb: () => void) => unknown;
        }
      ).startViewTransition(applyChange);
    } else {
      applyChange();
    }
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({ mode, resolved, systemTheme, setMode }),
    [mode, resolved, systemTheme, setMode]
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme debe usarse dentro de <ThemeProvider>.");
  }
  return context;
}
