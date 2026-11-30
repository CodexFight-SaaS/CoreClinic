import React from "react";
import { ShieldAlert } from "@/components/ui/Icons";
import { cn } from "@/lib/utils";
import { getAllergySeverityTone, TONE_SURFACE } from "@/lib/theme";
import type { Allergy } from "@/features/pacientes/types";

export interface AllergyAlertProps {
  allergies: Allergy[];
  className?: string;
}

/**
 * Aviso de alergias. Es información de seguridad del paciente: encabeza el
 * expediente y la estación de consulta, nunca queda en una pestaña secundaria.
 */
export const AllergyAlert: React.FC<AllergyAlertProps> = ({
  allergies,
  className,
}) => {
  if (allergies.length === 0) return null;

  const hasSevere = allergies.some((allergy) => allergy.severity === "Severa");

  return (
    <div
      role="note"
      className={cn(
        "rail rail-animated overflow-hidden rounded-card border px-4 py-3",
        hasSevere
          ? "border-critical-line bg-critical-tint text-critical"
          : "border-caution-line bg-caution-tint text-caution",
        className
      )}
    >
      <div className="flex items-start gap-3">
        <ShieldAlert className="mt-px size-4 shrink-0" />

        <div className="min-w-0 flex-1">
          <p
            className={cn(
              "text-xs font-bold tracking-wide uppercase",
              hasSevere ? "text-critical-ink" : "text-caution-ink"
            )}
          >
            {hasSevere
              ? "Alergias severas registradas"
              : "Alergias registradas"}
          </p>

          <ul className="mt-2 flex flex-wrap gap-1.5">
            {allergies.map((allergy) => {
              const tone = getAllergySeverityTone(allergy.severity);
              return (
                <li
                  key={allergy.id}
                  title={allergy.reaction}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-chip border px-2 py-0.5 text-[0.6875rem] font-semibold",
                    TONE_SURFACE[tone]
                  )}
                >
                  <span>{allergy.substance}</span>
                  <span className="font-normal opacity-75">
                    · {allergy.severity}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
};
