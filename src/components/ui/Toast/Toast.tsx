"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  Loader2,
  X,
  XCircle,
} from "@/components/ui/Icons";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { EASE_FLUID } from "@/lib/motion";

export type ToastTone = "success" | "error" | "warning" | "info" | "pending";

export interface ToastOptions {
  title: string;
  description?: string;
  tone?: ToastTone;
  /** ms antes de descartarse. `0` lo mantiene hasta acción del usuario. */
  duration?: number;
  action?: { label: string; onClick: () => void };
}

interface ToastRecord extends ToastOptions {
  id: string;
  leaving: boolean;
}

interface ToastContextValue {
  toast: (options: ToastOptions) => string;
  dismiss: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const TONE_CONFIG: Record<
  ToastTone,
  { icon: React.ElementType; rail: string; iconClass: string }
> = {
  success: {
    icon: CheckCircle2,
    rail: "text-stable",
    iconClass: "bg-stable-tint text-stable-ink",
  },
  error: {
    icon: XCircle,
    rail: "text-critical",
    iconClass: "bg-critical-tint text-critical-ink",
  },
  warning: {
    icon: AlertTriangle,
    rail: "text-caution",
    iconClass: "bg-caution-tint text-caution-ink",
  },
  info: {
    icon: Info,
    rail: "text-focus",
    iconClass: "bg-focus-tint text-focus-ink",
  },
  pending: {
    icon: Loader2,
    rail: "text-primary",
    iconClass: "bg-primary-soft text-primary-deep",
  },
};

const EXIT_MS = 200;

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastRecord[]>([]);
  const timers = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  const remove = useCallback((id: string) => {
    setToasts((current) => current.filter((item) => item.id !== id));
    const timer = timers.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timers.current.delete(id);
    }
  }, []);

  const dismiss = useCallback(
    (id: string) => {
      setToasts((current) =>
        current.map((item) =>
          item.id === id ? { ...item, leaving: true } : item
        )
      );
      const timer = setTimeout(() => remove(id), EXIT_MS);
      timers.current.set(`${id}-exit`, timer);
    },
    [remove]
  );

  const toast = useCallback(
    (options: ToastOptions) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const duration = options.duration ?? 4200;

      setToasts((current) => [
        ...current.slice(-2),
        { ...options, id, leaving: false },
      ]);

      if (duration > 0) {
        const timer = setTimeout(() => dismiss(id), duration);
        timers.current.set(id, timer);
      }

      return id;
    },
    [dismiss]
  );

  useEffect(
    () => () => {
      timers.current.forEach((timer) => clearTimeout(timer));
      timers.current.clear();
    },
    []
  );

  const value = useMemo<ToastContextValue>(() => ({ toast, dismiss }), [
    toast,
    dismiss,
  ]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-[90] flex flex-col items-center gap-2.5 p-4 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:items-end sm:p-0"
      >
        {toasts.map((item) => (
          <ToastCard key={item.id} record={item} onDismiss={dismiss} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

function ToastCard({
  record,
  onDismiss,
}: {
  record: ToastRecord;
  onDismiss: (id: string) => void;
}) {
  const tone = TONE_CONFIG[record.tone ?? "info"];
  const Icon = tone.icon;
  const reduce = useReducedMotion();

  return (
    <motion.div
      role="status"
      initial={reduce ? false : { opacity: 0, y: 12, scale: 0.98 }}
      animate={
        record.leaving
          ? { opacity: 0, y: 8, scale: 0.98 }
          : { opacity: 1, y: 0, scale: 1 }
      }
      transition={{ duration: reduce ? 0.01 : 0.22, ease: EASE_FLUID }}
      className={cn(
        "rail pointer-events-auto w-full max-w-sm overflow-hidden rounded-card border border-border bg-surface/95 shadow-e3 backdrop-blur-xl",
        tone.rail
      )}
    >
      <div className="flex items-start gap-3 p-3.5 pl-4">
        <span
          className={cn(
            "mt-0.5 grid size-7 shrink-0 place-items-center rounded-chip",
            tone.iconClass
          )}
        >
          <Icon
            className={cn(
              "size-4",
              record.tone === "pending" && "animate-spin"
            )}
          />
        </span>

        <div className="min-w-0 flex-1 space-y-0.5">
          <p className="text-sm font-semibold leading-snug text-text-primary">
            {record.title}
          </p>
          {record.description && (
            <p className="text-xs leading-relaxed text-text-secondary">
              {record.description}
            </p>
          )}
          {record.action && (
            <button
              type="button"
              onClick={() => {
                record.action?.onClick();
                onDismiss(record.id);
              }}
              className="mt-1.5 cursor-pointer text-xs font-semibold text-primary underline-offset-2 hover:underline"
            >
              {record.action.label}
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => onDismiss(record.id)}
          aria-label="Descartar notificación"
          className="-mr-1 -mt-1 grid size-7 shrink-0 cursor-pointer place-items-center rounded-chip text-text-tertiary transition-colors hover:bg-surface-muted hover:text-text-primary"
        >
          <X className="size-3.5" />
        </button>
      </div>
    </motion.div>
  );
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast debe usarse dentro de <ToastProvider>.");
  }
  return context;
}
