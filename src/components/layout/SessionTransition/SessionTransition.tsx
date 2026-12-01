"use client";

import React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { usePathname } from "next/navigation";
import { AppBoot } from "../AppBoot";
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
  /**
   * Envuelve una acción de pantalla —registrar una llegada, guardar una
   * nota, confirmar una cita— mostrando el loader mientras dura.
   *
   * Devuelve lo que devuelva la acción y propaga su error: quien la llama
   * sigue decidiendo qué hacer con el resultado. El telón baja siempre,
   * también si la acción falla.
   */
  runAction: <T>(accion: () => Promise<T>, mensaje?: string) => Promise<T>;
  isActive: boolean;
}

const SessionTransitionContext =
  React.createContext<SessionTransitionValue | null>(null);

const DEFAULT_MESSAGE: Record<SessionDirection, string> = {
  in: "Abriendo su espacio de trabajo…",
  out: "Cerrando la sesión…",
};

/** Mensaje por defecto de una acción de pantalla. */
const ACTION_MESSAGE = "Guardando…";

/**
 * Suelo de una acción. El más corto de los tres: la escritura es local y
 * termina en milisegundos, así que esto sólo evita que el loader aparezca y
 * desaparezca en el mismo fotograma, que se vería como un parpadeo.
 */
const ACTION_MS = 320;

/** Mensaje de una navegación corriente, sin cambio de sesión detrás. */
const NAVIGATION_MESSAGE = "Cargando…";

/**
 * Suelo de una navegación entre pantallas. Mucho más corto que el de un
 * cambio de sesión: aquí no hay nada que esperar —los datos ya están en el
 * dispositivo—, así que el loader cumple una función de continuidad, no de
 * espera. Alargarlo convertiría una aplicación instantánea en una lenta.
 */
const NAVIGATION_MS = 360;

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
  /** `true` cuando el telón lo levantó una navegación y no una acción. */
  const navegando = React.useRef(false);
  const openedAt = React.useRef(0);
  const startPath = React.useRef<string | null>(null);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  /** Evita que el primer montaje cuente como navegación. */
  const primeraRuta = React.useRef(true);

  /* Si el telón ya está puesto. Es una ref y no `state` porque
     `handlePathChange` debe mantener una identidad estable: dependiendo del
     estado cambiaría en cada render y volvería a disparar en bucle el efecto
     del observador de ruta. Se escribe sólo desde las tres funciones que lo
     ponen o lo quitan, nunca durante el render. */
  const telonPuesto = React.useRef(false);

  const handlePathChange = React.useCallback((path: string) => {
    const anterior = currentPath.current;
    currentPath.current = path;

    /* Navegación corriente: nadie llamó a `begin`, así que el telón lo
       levanta la propia ruta. Queda fuera el primer montaje —la pantalla ya
       está delante— y el caso en que una acción de sesión ya lo tiene
       puesto, para no pisar su mensaje.

       La decisión se toma AQUÍ y no dentro del actualizador de `setState`:
       allí mutar refs es un efecto secundario en fase de render, que React
       puede ejecutar dos veces o descartar —y de hecho dejaba `navegando` sin
       poner, así que el telón de navegación nunca llegaba a verse—. */
    const esNavegacion =
      !primeraRuta.current &&
      anterior !== null &&
      anterior !== path &&
      !telonPuesto.current;

    primeraRuta.current = false;

    if (esNavegacion) {
      openedAt.current = Date.now();
      navegando.current = true;
      telonPuesto.current = true;
      setState({ direction: "in", message: NAVIGATION_MESSAGE });
    }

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
    navegando.current = false;
    telonPuesto.current = false;
    setState(null);
  }, [clearTimer]);

  const begin = React.useCallback<SessionTransitionValue["begin"]>(
    ({ direction, message }) => {
      clearTimer();
      openedAt.current = Date.now();
      startPath.current = currentPath.current;
      navegando.current = false;
      telonPuesto.current = true;
      setState({ direction, message: message ?? DEFAULT_MESSAGE[direction] });
    },
    [clearTimer]
  );

  /**
   * El telón de una acción no espera a ninguna ruta: se levanta, corre la
   * acción y baja al terminar, respetando su suelo. Por eso cierra con su
   * propio temporizador en lugar de delegar en el efecto de navegación.
   */
  const runAction = React.useCallback<SessionTransitionValue["runAction"]>(
    async (accion, mensaje) => {
      clearTimer();
      const abierto = Date.now();
      openedAt.current = abierto;
      startPath.current = currentPath.current;
      navegando.current = false;
      telonPuesto.current = true;
      setState({ direction: "in", message: mensaje ?? ACTION_MESSAGE });

      try {
        return await accion();
      } finally {
        const restante = Math.max(0, ACTION_MS - (Date.now() - abierto));
        /* Si entretanto una navegación o un cambio de sesión tomó el telón,
           no se le quita de debajo: ese flujo tiene su propio cierre. */
        timer.current = setTimeout(() => {
          if (openedAt.current === abierto) end();
        }, restante);
      }
    },
    [clearTimer, end]
  );

  /* El telón baja cuando la ruta ya cambió y se cumplió el mínimo visible. */
  React.useEffect(() => {
    if (!state) return;

    const esNavegacion = navegando.current;

    /* Una acción de sesión espera a que la ruta cambie de verdad; una
       navegación ya está en su destino en el momento de levantarse. */
    if (!esNavegacion) {
      if (
        startPath.current === null ||
        currentPath.current === startPath.current
      ) {
        return;
      }
    }

    const suelo = esNavegacion ? NAVIGATION_MS : MIN_VISIBLE_MS;
    const elapsed = Date.now() - openedAt.current;

    timer.current = setTimeout(end, Math.max(0, suelo - elapsed));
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
    () => ({ begin, end, runAction, isActive: state !== null }),
    [begin, end, runAction, state]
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
          /* Sólo aporta el fundido y la capa: el contenido es el loader de
             marca de la aplicación, el mismo que se ve al arrancar. Antes
             esto pintaba su propio telón oscuro, y convivir con la pantalla
             de arranque daba dos lenguajes de carga para lo mismo. */
          className="fixed inset-0 z-[120]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0.01 : 0.24, ease: EASE_FLUID }}
        >
          <AppBoot message={state.message} variant="overlay" />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
