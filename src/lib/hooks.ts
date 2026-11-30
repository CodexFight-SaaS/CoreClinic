"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { subscribeToStore } from "./storage";

/* -------------------------------------------------------------------------- */
/*  Montaje e hidratación                                                      */
/* -------------------------------------------------------------------------- */

const noopSubscribe = () => () => {};
const getTrue = () => true;
const getFalse = () => false;

/**
 * `true` sólo una vez montado en cliente.
 * Se resuelve con `useSyncExternalStore` para que el render de hidratación
 * coincida con el HTML del servidor sin efectos ni renders en cascada.
 */
export function useMounted(): boolean {
  return useSyncExternalStore(noopSubscribe, getTrue, getFalse);
}

/* -------------------------------------------------------------------------- */
/*  Preferencias del sistema                                                   */
/* -------------------------------------------------------------------------- */

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const query = window.matchMedia(REDUCED_MOTION_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function getReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

/** Respeta `prefers-reduced-motion` en animaciones controladas por JavaScript. */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotion,
    getFalse
  );
}

/* -------------------------------------------------------------------------- */
/*  Sincronización con LocalStorage                                            */
/* -------------------------------------------------------------------------- */

/**
 * Ejecuta `callback` cuando cualquier colección persistida cambia, en esta
 * pestaña o en otra.
 */
export function useStoreSubscription(callback: () => void): void {
  const ref = useRef(callback);

  // La referencia se actualiza en un efecto, nunca durante el render.
  useEffect(() => {
    ref.current = callback;
  }, [callback]);

  useEffect(() => subscribeToStore(() => ref.current()), []);
}

/* -------------------------------------------------------------------------- */
/*  Carga de datos en cliente                                                  */
/* -------------------------------------------------------------------------- */

interface AsyncResult<T> {
  key: string;
  data: T | null;
  error: string | null;
}

export interface AsyncDataState<T> {
  data: T | null;
  /** Primera carga: aún no hay ningún dato que mostrar. */
  isLoading: boolean;
  /** Recarga con datos previos en pantalla: evita parpadeos de esqueleto. */
  isRefreshing: boolean;
  error: string | null;
  reload: () => void;
}

/**
 * Carga datos en cliente y los re-sincroniza ante cualquier escritura local.
 * El estado de carga se DERIVA comparando la petición vigente con la última
 * resuelta, de modo que no hay `setState` sincrónico dentro del efecto.
 */
export function useAsyncData<T>(
  loader: () => Promise<T>,
  deps: ReadonlyArray<unknown> = [],
  options: { syncOnStoreChange?: boolean } = {}
): AsyncDataState<T> {
  const { syncOnStoreChange = true } = options;

  const [nonce, setNonce] = useState(0);
  const [result, setResult] = useState<AsyncResult<T> | null>(null);

  /* Identidad de la petición vigente: cambia con las dependencias o al recargar. */
  const requestKey = `${nonce}:${JSON.stringify(deps)}`;

  const loaderRef = useRef(loader);
  useEffect(() => {
    loaderRef.current = loader;
  }, [loader]);

  useEffect(() => {
    let active = true;

    loaderRef
      .current()
      .then((data) => {
        if (active) setResult({ key: requestKey, data, error: null });
      })
      .catch(() => {
        if (active) {
          setResult({
            key: requestKey,
            data: null,
            error: "No fue posible cargar la información solicitada.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [requestKey]);

  const reload = useCallback(() => setNonce((value) => value + 1), []);

  useStoreSubscription(
    useCallback(() => {
      if (syncOnStoreChange) setNonce((value) => value + 1);
    }, [syncOnStoreChange])
  );

  const isResolved = result !== null && result.key === requestKey;

  return {
    data: result?.data ?? null,
    isLoading: result === null,
    isRefreshing: result !== null && !isResolved,
    error: isResolved ? result.error : null,
    reload,
  };
}

/* -------------------------------------------------------------------------- */
/*  Presencia (animaciones de salida)                                          */
/* -------------------------------------------------------------------------- */

export type PresenceState = "entering" | "open" | "leaving" | "closed";

const ENTER_DELAY_MS = 20;

/**
 * Mantiene un elemento montado durante su animación de salida.
 * El estado sólo se escribe desde temporizadores, nunca de forma sincrónica
 * dentro del efecto; la fase visible se deriva de `isOpen` y del asentamiento.
 */
export function usePresence(
  isOpen: boolean,
  exitDurationMs = 180
): { shouldRender: boolean; state: PresenceState } {
  const [settled, setSettled] = useState(isOpen);

  useEffect(() => {
    const timeout = setTimeout(
      () => setSettled(isOpen),
      isOpen ? ENTER_DELAY_MS : exitDurationMs
    );
    return () => clearTimeout(timeout);
  }, [isOpen, exitDurationMs]);

  const shouldRender = isOpen || settled;
  const state: PresenceState = isOpen
    ? settled
      ? "open"
      : "entering"
    : settled
      ? "leaving"
      : "closed";

  return { shouldRender, state };
}

/* -------------------------------------------------------------------------- */
/*  Utilidades de interacción                                                  */
/* -------------------------------------------------------------------------- */

/**
 * Anima un valor numérico desde 0 hasta `target`.
 * Con `prefers-reduced-motion` devuelve directamente el valor final.
 */
export function useCountUp(target: number, durationMs = 700): number {
  const reduced = useReducedMotion();
  const [animated, setAnimated] = useState(0);

  useEffect(() => {
    if (reduced || durationMs <= 0) return;

    let frame = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs);
      // easeOutQuint, coherente con --ease-out-quint
      const eased = 1 - Math.pow(1 - progress, 5);
      setAnimated(target * eased);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, durationMs, reduced]);

  return reduced || durationMs <= 0 ? target : animated;
}

/** Retrasa la propagación de un valor (búsquedas y filtros). */
export function useDebouncedValue<T>(value: T, delayMs = 220): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timeout = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timeout);
  }, [value, delayMs]);

  return debounced;
}

/** Cierra menús y popovers al pulsar fuera o presionar Escape. */
export function useDismissable<T extends HTMLElement>(
  isOpen: boolean,
  onDismiss: () => void
) {
  const ref = useRef<T>(null);

  useEffect(() => {
    if (!isOpen) return;

    const onPointerDown = (event: MouseEvent | TouchEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        onDismiss();
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onDismiss();
    };

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, onDismiss]);

  return ref;
}

/** Hora local "HH:mm" que se refresca sola cada minuto, sólo en cliente. */
export function useLiveClock(enabled = true): string | null {
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled) return;

    const read = () => {
      const now = new Date();
      setTime(
        `${String(now.getHours()).padStart(2, "0")}:${String(
          now.getMinutes()
        ).padStart(2, "0")}`
      );
    };

    // La primera lectura ocurre en un temporizador, no en el cuerpo del efecto.
    const immediate = setTimeout(read, 0);
    const interval = setInterval(read, 60_000);

    return () => {
      clearTimeout(immediate);
      clearInterval(interval);
    };
  }, [enabled]);

  return enabled ? time : null;
}
