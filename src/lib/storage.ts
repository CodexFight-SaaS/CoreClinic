/**
 * CAPA DE PERSISTENCIA DEMO · LocalStorage
 * ---------------------------------------------------------------------------
 * Toda la información del demo (pacientes, citas, consultas, órdenes, sesión y
 * configuración institucional) vive en LocalStorage. Esto permite que el flujo
 * completo sea funcional y persistente entre recargas sin backend.
 *
 * Reglas de diseño:
 *  - Namespace versionado: migrar = subir la versión y re-sembrar.
 *  - Siempre tolerante a fallos: modo privado, cuota excedida o SSR no rompen
 *    la aplicación; se degrada a los datos semilla en memoria.
 *  - Cada escritura emite un evento para que las vistas abiertas se re-sincronicen
 *    (incluido entre pestañas vía `storage`).
 */

const NAMESPACE = "clinicas.demo.v1";

export const STORAGE_KEYS = {
  patients: `${NAMESPACE}.patients`,
  appointments: `${NAMESPACE}.appointments`,
  consultations: `${NAMESPACE}.consultations`,
  orders: `${NAMESPACE}.orders`,
  institutions: `${NAMESPACE}.institutions`,
  users: `${NAMESPACE}.users`,
  session: `${NAMESPACE}.session`,
  branchConfig: `${NAMESPACE}.branchConfig`,
  preferences: `${NAMESPACE}.preferences`,
} as const;

export type StorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS];

/** Evento emitido en `window` tras cualquier escritura local. */
export const STORE_EVENT = "clinicas:store-change";

export interface StoreChangeDetail {
  key: string;
}

function getStorage(): Storage | null {
  try {
    if (typeof window === "undefined") return null;
    const probe = "__clinicas_probe__";
    window.localStorage.setItem(probe, "1");
    window.localStorage.removeItem(probe);
    return window.localStorage;
  } catch {
    return null;
  }
}

/** `true` cuando LocalStorage está realmente disponible y escribible. */
export function isStorageAvailable(): boolean {
  return getStorage() !== null;
}

function emitChange(key: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<StoreChangeDetail>(STORE_EVENT, { detail: { key } })
  );
}

export function readValue<T>(key: string, fallback: T): T {
  const storage = getStorage();
  if (!storage) return fallback;
  try {
    const raw = storage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeValue<T>(key: string, value: T): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(key, JSON.stringify(value));
    emitChange(key);
  } catch {
    /* Cuota excedida o modo privado: el demo sigue en memoria. */
  }
}

export function removeValue(key: string): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.removeItem(key);
    emitChange(key);
  } catch {
    /* no-op */
  }
}

/** Borra todos los datos del demo y permite volver al estado semilla. */
export function clearDemoData(): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    Object.values(STORAGE_KEYS).forEach((key) => storage.removeItem(key));
    emitChange("*");
  } catch {
    /* no-op */
  }
}

/**
 * Colección persistente tipada.
 *
 * `all()` siembra automáticamente la primera vez. En servidor (prerender) o sin
 * LocalStorage devuelve una copia de la semilla, de modo que ninguna vista
 * explote: las vistas de datos cargan en cliente tras montar.
 */
export interface Collection<T> {
  readonly key: string;
  all(): T[];
  save(items: T[]): T[];
  reset(): T[];
}

export function createCollection<T>(key: string, seed: () => T[]): Collection<T> {
  let memory: T[] | null = null;

  return {
    key,
    all(): T[] {
      const storage = getStorage();
      if (!storage) {
        if (memory === null) memory = seed();
        return memory;
      }
      const raw = storage.getItem(key);
      if (raw === null) {
        const initial = seed();
        writeValue(key, initial);
        return initial;
      }
      try {
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) throw new Error("shape");
        return parsed as T[];
      } catch {
        const initial = seed();
        writeValue(key, initial);
        return initial;
      }
    },
    save(items: T[]): T[] {
      memory = items;
      writeValue(key, items);
      return items;
    },
    reset(): T[] {
      const initial = seed();
      memory = initial;
      writeValue(key, initial);
      return initial;
    },
  };
}

/**
 * Valor único persistente (sesión activa, configuración de sede, preferencias).
 */
export interface Singleton<T> {
  readonly key: string;
  get(): T;
  set(value: T): T;
  clear(): void;
}

export function createSingleton<T>(key: string, seed: () => T): Singleton<T> {
  let memory: T | null = null;

  return {
    key,
    get(): T {
      const storage = getStorage();
      if (!storage) {
        if (memory === null) memory = seed();
        return memory;
      }
      const raw = storage.getItem(key);
      if (raw === null) return seed();
      try {
        return JSON.parse(raw) as T;
      } catch {
        return seed();
      }
    },
    set(value: T): T {
      memory = value;
      writeValue(key, value);
      return value;
    },
    clear(): void {
      memory = null;
      removeValue(key);
    },
  };
}

/** Latencia simulada para que los estados de carga sean perceptibles en demo. */
export function simulateLatency(ms = 180): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/* ========================================================================== */
/*  SUSCRIPCIÓN EXTERNA (para `useSyncExternalStore`)                          */
/* ========================================================================== */

/** Suscribe a cambios locales y de otras pestañas. */
export function subscribeToStore(onChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(STORE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(STORE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/**
 * Instantánea estable de un valor único persistido.
 * `useSyncExternalStore` exige que la misma lectura devuelva la MISMA
 * referencia mientras el contenido no cambie; por eso se memoiza contra el
 * texto crudo almacenado.
 */
export function createSnapshotReader<T>(
  key: string,
  fallback: () => T
): () => T {
  let cachedRaw: string | null | undefined;
  let cachedValue: T;

  return () => {
    const storage = getStorage();
    if (!storage) {
      if (cachedRaw === undefined) {
        cachedRaw = null;
        cachedValue = fallback();
      }
      return cachedValue;
    }

    const raw = storage.getItem(key);
    if (raw === cachedRaw) return cachedValue;

    cachedRaw = raw;
    try {
      cachedValue = raw === null ? fallback() : (JSON.parse(raw) as T);
    } catch {
      cachedValue = fallback();
    }
    return cachedValue;
  };
}
