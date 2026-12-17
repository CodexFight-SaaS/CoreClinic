import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CLINICAL_EASE } from './MotionPrimitives';
import { CodexFightLogo, CoreClinicMark } from './Brand';

export type ToastVariant = 'success' | 'info' | 'warning' | 'error';

export interface ToastPayload {
  title: string;
  description?: string;
  variant?: ToastVariant;
  duration?: number;
}

interface ToastItem extends Required<Pick<ToastPayload, 'title' | 'variant' | 'duration'>> {
  id: string;
  description?: string;
}

interface ToastContextValue {
  showToast: (payload: ToastPayload) => void;
  dismissToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export const useToast = (): ToastContextValue => {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast debe utilizarse dentro de ToastProvider');
  }
  return ctx;
};

const TOAST_STYLES: Record<
  ToastVariant,
  { container: string; iconWrap: string; icon: string; bar: string }
> = {
  success: {
    container: 'border-success/30 bg-light-surface-container-lowest',
    iconWrap: 'bg-success-container text-on-success-container',
    icon: 'check_circle',
    bar: 'bg-success',
  },
  info: {
    container: 'border-info/30 bg-light-surface-container-lowest',
    iconWrap: 'bg-info-container text-on-info-container',
    icon: 'info',
    bar: 'bg-info',
  },
  warning: {
    container: 'border-warning/35 bg-light-surface-container-lowest',
    iconWrap: 'bg-warning-container text-on-warning-container',
    icon: 'warning',
    bar: 'bg-warning',
  },
  error: {
    container: 'border-light-error/35 bg-light-surface-container-lowest',
    iconWrap: 'bg-light-error-container text-light-on-error-container',
    icon: 'error',
    bar: 'bg-light-error',
  },
};

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    ({ title, description, variant = 'info', duration = 3800 }: ToastPayload) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [{ id, title, description, variant, duration }, ...prev].slice(0, 4));
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, duration);
    },
    [],
  );

  const value = useMemo(() => ({ showToast, dismissToast }), [showToast, dismissToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}

      {/* Viewport de notificaciones Toast */}
      <div
        aria-live="polite"
        aria-label="Notificaciones del sistema"
        className="fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] lg:bottom-4 right-4 z-[100001] flex flex-col gap-2.5 w-[calc(100vw-2rem)] max-w-sm pointer-events-none"
      >
        <AnimatePresence mode="popLayout">
          {toasts.map((toast) => {
            const st = TOAST_STYLES[toast.variant];
            return (
              <motion.div
                key={toast.id}
                layout
                initial={{ opacity: 0, y: 16, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, x: 24, scale: 0.96 }}
                transition={{ duration: 0.24, ease: CLINICAL_EASE }}
                className={`pointer-events-auto relative overflow-hidden rounded-[12px] border shadow-lg p-3.5 pr-9 flex items-start gap-3 ${st.container}`}
              >
                <span
                  className={`inline-flex items-center justify-center w-8 h-8 rounded-[8px] shrink-0 ${st.iconWrap}`}
                >
                  <span className="material-symbols-outlined text-[18px]">{st.icon}</span>
                </span>

                <div className="min-w-0 flex-1">
                  <p className="font-label text-[13px] font-semibold text-light-on-surface leading-snug">
                    {toast.title}
                  </p>
                  {toast.description && (
                    <p className="font-body text-[12px] text-light-on-surface-variant leading-relaxed mt-0.5">
                      {toast.description}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => dismissToast(toast.id)}
                  aria-label="Cerrar notificación"
                  className="absolute top-2.5 right-2.5 p-1 rounded-[6px] text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface transition-colors"
                >
                  <span className="material-symbols-outlined text-[16px]">close</span>
                </button>

                {/* Barra sutil de tiempo restante */}
                <motion.div
                  initial={{ scaleX: 1 }}
                  animate={{ scaleX: 0 }}
                  transition={{ duration: toast.duration / 1000, ease: 'linear' }}
                  style={{ transformOrigin: 'left' }}
                  className={`absolute bottom-0 left-0 right-0 h-[2.5px] opacity-80 ${st.bar}`}
                />
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
};

/* ============================================================================
 * Loaders clínicos (inline, barra de ruta y overlay de autenticación)
 * ========================================================================== */

interface ClinicalSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const ClinicalSpinner: React.FC<ClinicalSpinnerProps> = ({
  size = 'sm',
  className = '',
}) => {
  const dims =
    size === 'lg' ? 'w-7 h-7 border-[2.5px]' : size === 'md' ? 'w-5 h-5 border-2' : 'w-4 h-4 border-2';
  return (
    <span
      role="status"
      aria-label="Cargando"
      className={`inline-block rounded-full border-current/25 border-t-current animate-spin shrink-0 ${dims} ${className}`}
    />
  );
};

interface FullScreenLoaderOverlayProps {
  open: boolean;
  title: string;
  subtitle?: string;
}

export const FullScreenLoaderOverlay: React.FC<FullScreenLoaderOverlayProps> = ({
  open,
  title,
  subtitle,
}) => {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: CLINICAL_EASE }}
          className="fixed inset-0 z-[100002] bg-light-surface/80 backdrop-blur-[4px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 4 }}
            transition={{ duration: 0.24, ease: CLINICAL_EASE }}
            className="w-full max-w-sm bg-light-surface-container-lowest border border-light-outline-variant rounded-[16px] p-6 shadow-xl flex flex-col items-center text-center gap-4"
          >
            <div className="relative flex items-center justify-center">
              <motion.span
                animate={{ scale: [1, 1.18, 1], opacity: [0.35, 0.08, 0.35] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute w-16 h-16 rounded-full bg-light-secondary-container"
              />
              <CoreClinicMark className="relative w-14 h-14" animated />
            </div>

            <div className="flex flex-col gap-1">
              <p className="font-headline text-[17px] font-bold text-light-on-surface">{title}</p>
              {subtitle && (
                <p className="font-body text-[13px] text-light-on-surface-variant">{subtitle}</p>
              )}
            </div>

            {/* Barra de progreso indeterminada suave */}
            <div className="w-full h-1.5 rounded-full bg-light-surface-container overflow-hidden">
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: '220%' }}
                transition={{ duration: 1.15, repeat: Infinity, ease: 'easeInOut' }}
                className="w-1/2 h-full rounded-full bg-light-primary"
              />
            </div>

            <span className="font-mono text-[11px] text-light-on-surface-variant">
              CoreClinic · Sede Central CDMX
            </span>
            <CodexFightLogo className="w-20 text-light-on-surface-variant" />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export const TopRouteProgressBar: React.FC<{ active: boolean }> = ({ active }) => {
  return (
    <AnimatePresence>
      {active && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="fixed top-0 left-0 right-0 z-[75] h-[3px] bg-light-secondary-container/60 overflow-hidden pointer-events-none"
        >
          <motion.div
            initial={{ x: '-40%', width: '40%' }}
            animate={{ x: '120%', width: '55%' }}
            transition={{ duration: 0.55, ease: CLINICAL_EASE }}
            className="h-full bg-light-primary rounded-r-full"
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export const ClinicalSkeletonList: React.FC<{ rows?: number }> = ({ rows = 3 }) => (
  <div className="p-4 flex flex-col gap-3 animate-pulse">
    {Array.from({ length: rows }).map((_, i) => (
      <div
        key={i}
        className="flex items-center justify-between gap-4 p-3 rounded-[10px] bg-light-surface-container-low"
      >
        <div className="flex items-center gap-3 flex-1">
          <div className="w-10 h-10 rounded-full bg-light-surface-container-high shrink-0" />
          <div className="flex flex-col gap-2 flex-1 max-w-xs">
            <div className="h-3.5 rounded bg-light-surface-container-high w-3/4" />
            <div className="h-2.5 rounded bg-light-surface-container-high w-1/2" />
          </div>
        </div>
        <div className="flex gap-2">
          <div className="h-7 w-20 rounded-[8px] bg-light-surface-container-high" />
          <div className="h-7 w-16 rounded-[8px] bg-light-surface-container-high" />
        </div>
      </div>
    ))}
  </div>
);
