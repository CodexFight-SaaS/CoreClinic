import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { flushSync } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Button, ToggleButton, ToggleButtonGroup } from '@heroui/react';

export type ThemeMode = 'light' | 'dark' | 'system';
type ResolvedTheme = 'light' | 'dark';

/** La misma clave se lee en index.html para pintar el tema antes de cargar React. */
const STORAGE_KEY = 'coreclinic.theme';
const DARK_QUERY = '(prefers-color-scheme: dark)';

const parseMode = (value: string | null): ThemeMode =>
  value === 'light' || value === 'dark' ? value : 'system';

const readMode = (): ThemeMode => {
  try {
    return parseMode(localStorage.getItem(STORAGE_KEY));
  } catch {
    return 'system';
  }
};

const applyTheme = (theme: ResolvedTheme) => {
  const root = document.documentElement;
  root.classList.remove('light', 'dark');
  root.classList.add(theme);
  root.dataset.theme = theme;
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', theme === 'dark' ? '#0D1213' : '#F7FAFA');
};

interface ThemeContextValue {
  mode: ThemeMode;
  resolved: ResolvedTheme;
  setMode: (mode: ThemeMode, origin?: Element | null) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export const useTheme = (): ThemeContextValue => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme debe utilizarse dentro de ThemeProvider');
  return ctx;
};

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mode, setModeState] = useState<ThemeMode>(readMode);
  const [systemDark, setSystemDark] = useState(() => window.matchMedia(DARK_QUERY).matches);
  const resolved: ResolvedTheme = mode === 'system' ? (systemDark ? 'dark' : 'light') : mode;

  useEffect(() => applyTheme(resolved), [resolved]);

  // Sigue en vivo los cambios del sistema operativo y de otras pestañas abiertas.
  useEffect(() => {
    const query = window.matchMedia(DARK_QUERY);
    const onSystem = () => setSystemDark(query.matches);
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY || e.key === null) setModeState(readMode());
    };
    query.addEventListener('change', onSystem);
    window.addEventListener('storage', onStorage);
    return () => {
      query.removeEventListener('change', onSystem);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const setMode = useCallback((next: ThemeMode, origin?: Element | null) => {
    const commit = () => {
      try {
        if (next === 'system') localStorage.removeItem(STORAGE_KEY);
        else localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Sin almacenamiento disponible el tema solo dura esta visita.
      }
      flushSync(() => setModeState(next));
      const dark = next === 'dark' || (next === 'system' && window.matchMedia(DARK_QUERY).matches);
      applyTheme(dark ? 'dark' : 'light');
    };

    if (
      typeof document.startViewTransition !== 'function' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      commit();
      return;
    }

    // El nuevo tema se expande en círculo desde el control que lo activó.
    const rect = origin?.getBoundingClientRect();
    const x = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
    const y = rect ? rect.top + rect.height / 2 : 0;
    const radius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );
    const root = document.documentElement;
    root.style.setProperty('--theme-x', `${x}px`);
    root.style.setProperty('--theme-y', `${y}px`);
    root.style.setProperty('--theme-r', `${radius}px`);
    document.startViewTransition(commit);
  }, []);

  const value = useMemo(() => ({ mode, resolved, setMode }), [mode, resolved, setMode]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

/** Botón rápido claro/oscuro. */
export const ThemeQuickToggle: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { resolved, setMode } = useTheme();
  const isDark = resolved === 'dark';
  return (
    <Button
      isIconOnly
      variant="ghost"
      aria-label={isDark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
      onPress={(e) => setMode(isDark ? 'light' : 'dark', e.target)}
      className={`size-10 rounded-[10px] shrink-0 ${className}`}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={resolved}
          initial={{ rotate: -60, opacity: 0, scale: 0.7 }}
          animate={{ rotate: 0, opacity: 1, scale: 1 }}
          exit={{ rotate: 60, opacity: 0, scale: 0.7 }}
          transition={{ duration: 0.16 }}
          className="material-symbols-outlined text-[20px]"
          aria-hidden="true"
        >
          {isDark ? 'light_mode' : 'dark_mode'}
        </motion.span>
      </AnimatePresence>
    </Button>
  );
};

const MODES: { id: ThemeMode; label: string; icon: string }[] = [
  { id: 'light', label: 'Claro', icon: 'light_mode' },
  { id: 'dark', label: 'Oscuro', icon: 'dark_mode' },
  { id: 'system', label: 'Auto', icon: 'contrast' },
];

/** Selector completo: claro, oscuro o el del sistema. */
export const ThemeModeSelector: React.FC = () => {
  const { mode, setMode } = useTheme();
  const ref = React.useRef<HTMLDivElement>(null);
  return (
    <ToggleButtonGroup
      ref={ref}
      aria-label="Tema de la interfaz"
      selectionMode="single"
      disallowEmptySelection
      selectedKeys={[mode]}
      onSelectionChange={(keys) => {
        const next = [...keys][0] as ThemeMode | undefined;
        if (next && next !== mode) setMode(next, ref.current);
      }}
      size="sm"
      fullWidth
    >
      {MODES.map((m) => (
        <ToggleButton key={m.id} id={m.id} className="gap-1 px-1.5 text-[12px]">
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
            {m.icon}
          </span>
          {m.label}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
};
