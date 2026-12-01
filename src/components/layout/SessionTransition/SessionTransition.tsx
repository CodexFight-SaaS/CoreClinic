"use client";

import React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { usePathname } from "next/navigation";
import { BrandMark, BrandWordmark } from "@/components/ui/PulseLine";
import { AtmosphericField } from "@/components/motion";
import { EASE_FLUID } from "@/lib/motion";

export type SessionDirection = "in" | "out";

interface SessionTransitionState {
  direction: SessionDirection;
  message: string;
}

interface SessionTransitionValue {
  /** Levanta el telón antes de una navegación de sesión. */
  begin: (state: Partial<SessionTransitionState> & { direction: SessionDirection }) => void;
  /** Lo baja a mano; normalmente no hace falta. */
  end: () => void;
  isActive: boolean;
}

const SessionTransitionContext =
  React.createContext<SessionTransitionValue | null>(null);

const DEFAULT_MESSAGE: Record<SessionDirection, string> = {
  in: "Abriendo su espacio de trabajo…",
  out: "Cerrando la sesión…",
};

/**
 * Tiempo mínimo en pantalla. Entrar y salir resuelven contra almacenamiento
 * local, así que sin este mínimo el telón sería un parpadeo —peor que no
 * ponerlo—. No se alarga la espera: es el suelo de una transición que de todos
 * modos ocurre, no un retardo fabricado.
 */
const MIN_VISIBLE_MS = 620;

/**
 * Lee la ruta activa y la reporta hacia arriba. Vive aparte, y bajo su propio
 * `Suspense`, porque `usePathname` obliga a renderizar en el navegador: en una
 * ruta dinámica la URL no se conoce al prerenderizar. Aislado aquí, ese coste
 * recae sobre un componente que no pinta nada, y el resto del árbol —toda la
 * aplicación— conserva su armazón estático.
 */
function PathnameWatcher({ onChange }: { onChange: (path: string) => void }) {
  const pathname = usePathname();

  React.useEffect(() => {
    onChange(pathname);
  }, [pathname, onChange]);

  return null;
}

export function SessionTransitionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [state, setState] = React.useState<SessionTransitionState | null>(null);
  /* Cambia en cada navegación para re-evaluar si toca bajar el telón. */
  const [navigationTick, setNavigationTick] = React.useState(0);

  const currentPath = React.useRef<string | null>(null);
  const openedAt = React.useRef(0);
  const startPath = React.useRef<string | null>(null);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const handlePathChange = React.useCallback((path: string) => {
    currentPath.current = path;
    setNavigationTick((tick) => tick + 1);
  }, []);

  const clearTimer = React.useCallback(() => {
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
  }, []);

  const end = React.useCallback(() => {
    clearTimer();
    startPath.current = null;
    setState(null);
  }, [clearTimer]);

  const begin = React.useCallback<SessionTransitionValue["begin"]>(
    ({ direction, message }) => {
      clearTimer();
      openedAt.current = Date.now();
      startPath.current = currentPath.current;
      setState({ direction, message: message ?? DEFAULT_MESSAGE[direction] });
    },
    [clearTimer]
  );

  /* El telón baja cuando la ruta ya cambió y se cumplió el mínimo visible. */
  React.useEffect(() => {
    if (!state) return;
    if (
      startPath.current === null ||
      currentPath.current === startPath.current
    ) {
      return;
    }

    const elapsed = Date.now() - openedAt.current;
    const remaining = Math.max(0, MIN_VISIBLE_MS - elapsed);

    timer.current = setTimeout(end, remaining);
    return clearTimer;
  }, [navigationTick, state, end, clearTimer]);

  /* Red de seguridad: si la navegación no llega, el telón no se queda puesto. */
  React.useEffect(() => {
    if (!state) return;
    const bail = setTimeout(end, 6000);
    return () => clearTimeout(bail);
  }, [state, end]);

  React.useEffect(() => clearTimer, [clearTimer]);

  const value = React.useMemo<SessionTransitionValue>(
    () => ({ begin, end, isActive: state !== null }),
    [begin, end, state]
  );

  return (
    <SessionTransitionContext.Provider value={value}>
      {children}
      <React.Suspense fallback={null}>
        <PathnameWatcher onChange={handlePathChange} />
      </React.Suspense>
      <SessionCurtain state={state} />
    </SessionTransitionContext.Provider>
  );
}

export function useSessionTransition(): SessionTransitionValue {
  const context = React.useContext(SessionTransitionContext);
  if (!context) {
    throw new Error(
      "useSessionTransition debe usarse dentro de SessionTransitionProvider."
    );
  }
  return context;
}

/* -------------------------------------------------------------------------- */

function SessionCurtain({ state }: { state: SessionTransitionState | null }) {
  const reduce = useReducedMotion();

  return (
    <AnimatePresence>
      {state && (
        <motion.div
          key="session-curtain"
          /* Por encima de diálogos y avisos: durante la transición no queda
             nada con lo que interactuar debajo. */
          className="fixed inset-0 z-[120] flex flex-col items-center justify-center gap-6 overflow-hidden bg-panel-ink px-6 text-on-panel-ink"
          role="status"
          aria-live="polite"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0.01 : 0.28, ease: EASE_FLUID }}
        >
          <AtmosphericField intensity="full" tone="ink" />

          <motion.div
            className="relative flex flex-col items-center gap-3"
            initial={reduce ? false : { opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: reduce ? 0.01 : 0.42, ease: EASE_FLUID }}
          >
            <BrandMark size="lg" />
            <BrandWordmark
              className="text-base text-white"
              accentClassName="text-panel-accent"
            />
          </motion.div>

          {/* Riel indeterminado: no promete un porcentaje que no conocemos. */}
          <div className="relative h-px w-48 overflow-hidden rounded-full bg-white/12">
            {!reduce && (
              <motion.span
                className="absolute inset-y-0 w-1/3 rounded-full bg-panel-accent"
                animate={{ x: ["-120%", "320%"] }}
                transition={{ duration: 1.25, repeat: Infinity, ease: "easeInOut" }}
              />
            )}
          </div>

          <motion.p
            className="relative text-xs font-medium tracking-wide text-panel-muted"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: reduce ? 0 : 0.14, duration: 0.3 }}
          >
            {state.message}
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
