"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "@/components/ui/Icons";
import { NumberTicker } from "@/components/motion";
import { cn } from "@/lib/utils";

export type StatTone =
  | "primary"
  | "critical"
  | "caution"
  | "stable"
  | "focus"
  | "quiet";

export interface StatTileProps {
  /** Etiqueta breve en versalitas. */
  label: string;
  value: number;
  /** Unidad o sufijo de la cifra ("pacientes", "min", "%"). */
  unit?: string;
  /** Lectura de apoyo: qué significa la cifra o qué exige. */
  caption?: React.ReactNode;
  icon?: React.ReactNode;
  tone?: StatTone;
  /** Convierte el mosaico en acceso directo a la vista correspondiente. */
  href?: string;
  /** Decimales a mostrar (0 por defecto). */
  decimals?: number;
  /** Índice para la entrada escalonada de la fila de indicadores. */
  index?: number;
  className?: string;
}

/**
 * Punto semántico reservado únicamente para alertas activas (urgencias o
 * esperas que requieren intervención). Los indicadores rutinarios permanecen
 * neutros para evitar la fatiga visual del personal clínico.
 */
const ALERT_DOT: Partial<Record<StatTone, string>> = {
  critical: "bg-critical",
  caution: "bg-caution",
};

/**
 * MOSAICO DE INDICADOR CLÍNICO · Dirección Impeccable (`typeset` & `quieter`).
 * Sin rieles laterales coloreados ni cajas de iconos saturadas: la cifra
 * tabular (`tabular-nums`) protagoniza el espacio con respiración limpia.
 */
export const StatTile: React.FC<StatTileProps> = ({
  label,
  value,
  unit,
  caption,
  icon,
  tone = "primary",
  href,
  decimals = 0,
  index = 0,
  className,
}) => {
  const alertDot = value > 0 ? ALERT_DOT[tone] : undefined;

  const body = (
    <>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {alertDot && (
            <span
              aria-hidden="true"
              className={cn("size-2 shrink-0 rounded-full", alertDot)}
            />
          )}
          <p className="text-[0.6875rem] font-semibold tracking-[0.07em] text-text-tertiary uppercase">
            {label}
          </p>
        </div>
        {href ? (
          <ArrowUpRight className="size-3.5 shrink-0 text-text-tertiary transition-transform duration-200 ease-out-quint group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
        ) : (
          icon && (
            <span className="text-text-tertiary/75" aria-hidden="true">
              {icon}
            </span>
          )
        )}
      </div>

      <div className="mt-3 flex items-baseline gap-2">
        <NumberTicker
          value={value}
          decimals={decimals}
          className={cn(
            "num text-[1.875rem] leading-none font-semibold tracking-[-0.03em]",
            tone === "critical" && value > 0
              ? "text-critical-ink"
              : "text-heading"
          )}
        />
        {unit && (
          <span className="text-xs font-medium text-text-tertiary">{unit}</span>
        )}
      </div>

      {caption && (
        <p className="mt-2 text-xs leading-snug text-text-secondary">
          {caption}
        </p>
      )}
    </>
  );

  const shell = cn(
    "group stagger relative block rounded-card border border-border bg-surface p-5",
    href && "lift hover:border-border-strong",
    className
  );

  if (href) {
    return (
      <Link
        href={href}
        className={shell}
        style={{ "--i": index } as React.CSSProperties}
      >
        {body}
      </Link>
    );
  }

  return (
    <div className={shell} style={{ "--i": index } as React.CSSProperties}>
      {body}
    </div>
  );
};
