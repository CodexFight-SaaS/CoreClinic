import React from "react";
import Link from "next/link";
import { ShieldAlert } from "@/components/ui/Icons";
import { Avatar } from "@/components/ui/Avatar";
import { Tooltip } from "@/components/ui/Tooltip";
import { cn } from "@/lib/utils";

export interface PatientIdentityProps {
  name: string;
  recordNumber: string;
  /** Línea de apoyo: servicio, edad, motivo. */
  meta?: React.ReactNode;
  /** Nº de alergias registradas. Se destaca por seguridad del paciente. */
  allergyCount?: number;
  /** Alergias concretas, para la pista contextual. */
  allergySummary?: string;
  href?: string;
  size?: "sm" | "md";
  className?: string;
}

/**
 * Identidad del paciente: iniciales, nombre, expediente monoespaciado y bandera
 * de alergias. El expediente va en tipografía de dato porque se lee, se dicta y
 * se compara carácter a carácter.
 */
export const PatientIdentity: React.FC<PatientIdentityProps> = ({
  name,
  recordNumber,
  meta,
  allergyCount = 0,
  allergySummary,
  href,
  size = "md",
  className,
}) => (
  <div className={cn("flex min-w-0 items-center gap-3", className)}>
    <Avatar name={name} size={size === "sm" ? "sm" : "md"} tone="ink" />

    <div className="min-w-0 space-y-0.5">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {href ? (
          <Link
            href={href}
            className={cn(
              "truncate font-semibold text-heading transition-colors duration-150 hover:text-primary",
              size === "sm" ? "text-[0.8125rem]" : "text-sm"
            )}
          >
            {name}
          </Link>
        ) : (
          <span
            className={cn(
              "truncate font-semibold text-heading",
              size === "sm" ? "text-[0.8125rem]" : "text-sm"
            )}
          >
            {name}
          </span>
        )}

        {allergyCount > 0 && (
          <Tooltip
            content={
              allergySummary ??
              `${allergyCount} alergia(s) registrada(s) en el expediente`
            }
          >
            <span
              tabIndex={0}
              className="inline-flex items-center gap-1 rounded-chip border border-critical-line bg-critical-tint px-1.5 py-px text-[0.6875rem] font-bold text-critical-ink"
            >
              <ShieldAlert className="size-3" />
              {allergyCount}
            </span>
          </Tooltip>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-x-2 text-[0.6875rem] text-text-tertiary">
        <span className="num font-medium">{recordNumber}</span>
        {meta && (
          <>
            <span aria-hidden="true" className="text-border-strong">
              ·
            </span>
            <span className="truncate">{meta}</span>
          </>
        )}
      </div>
    </div>
  </div>
);
