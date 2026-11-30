import React from "react";
import { cn } from "@/lib/utils";
import { VITAL_RANGES, getVitalTone, TONE_SURFACE } from "@/lib/theme";
import type { VitalSigns } from "@/features/consultas/types";
import { calculateBMI } from "@/lib/utils";

export interface VitalsGridProps {
  vitals: VitalSigns;
  /** Muestra el rango de referencia bajo cada valor. */
  showRanges?: boolean;
  columns?: 2 | 3 | 4;
  className?: string;
}

interface VitalCell {
  key: string;
  label: string;
  value: number;
  unit: string;
  display?: string;
}

/**
 * Rejilla de constantes vitales. Cada celda compara el valor con su rango de
 * referencia y colorea sólo cuando está fuera de norma: el color informa, no
 * decora.
 */
export const VitalsGrid: React.FC<VitalsGridProps> = ({
  vitals,
  showRanges = true,
  columns = 4,
  className,
}) => {
  const bmi = calculateBMI(vitals.weightKg, vitals.heightCm);

  const cells: VitalCell[] = [
    {
      key: "bloodPressureSystolic",
      label: "Presión arterial",
      value: vitals.bloodPressureSystolic,
      unit: "mmHg",
      display: `${vitals.bloodPressureSystolic}/${vitals.bloodPressureDiastolic}`,
    },
    {
      key: "heartRate",
      label: "Frec. cardiaca",
      value: vitals.heartRate,
      unit: "lpm",
    },
    {
      key: "respiratoryRate",
      label: "Frec. respiratoria",
      value: vitals.respiratoryRate,
      unit: "rpm",
    },
    {
      key: "temperature",
      label: "Temperatura",
      value: vitals.temperature,
      unit: "°C",
    },
    {
      key: "oxygenSaturation",
      label: "Saturación O₂",
      value: vitals.oxygenSaturation,
      unit: "%",
    },
    ...(vitals.glucoseMgDl
      ? [
          {
            key: "glucoseMgDl",
            label: "Glucosa capilar",
            value: vitals.glucoseMgDl,
            unit: "mg/dL",
          },
        ]
      : []),
  ];

  return (
    <div
      className={cn(
        "grid gap-2.5",
        columns === 2 && "grid-cols-2",
        columns === 3 && "grid-cols-2 sm:grid-cols-3",
        columns === 4 && "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4",
        className
      )}
    >
      {cells.map((cell, index) => {
        const tone = getVitalTone(cell.key, cell.value);
        const range = VITAL_RANGES[cell.key];
        const isNormal = tone === "stable";

        return (
          <div
            key={cell.key}
            className={cn(
              "stagger rounded-field border p-2.5",
              isNormal ? "border-border bg-surface-muted" : TONE_SURFACE[tone]
            )}
            style={{ "--i": index } as React.CSSProperties}
          >
            <p className="truncate text-[0.6875rem] font-semibold tracking-wide text-text-tertiary uppercase">
              {cell.label}
            </p>
            <p className="mt-1 flex items-baseline gap-1">
              <span
                data-numeric
                className={cn(
                  "num text-lg leading-none font-semibold",
                  isNormal ? "text-heading" : "text-current"
                )}
              >
                {cell.display ?? cell.value}
              </span>
              <span className="unit">{cell.unit}</span>
            </p>
            {showRanges && range && (
              <p className="num mt-1 text-[0.625rem] text-text-tertiary">
                Ref. {range.min}–{range.max}
              </p>
            )}
          </div>
        );
      })}

      {/* IMC derivado: no es una constante medida, se calcula */}
      {vitals.weightKg > 0 && vitals.heightCm > 0 && (
        <div
          className="stagger rounded-field border border-border bg-surface-muted p-2.5"
          style={{ "--i": cells.length } as React.CSSProperties}
        >
          <p className="truncate text-[0.6875rem] font-semibold tracking-wide text-text-tertiary uppercase">
            IMC calculado
          </p>
          <p className="mt-1 flex items-baseline gap-1">
            <span data-numeric className="num text-lg leading-none font-semibold text-heading">
              {bmi.bmi}
            </span>
            <span className="unit">kg/m²</span>
          </p>
          <p className={cn("mt-1 text-[0.625rem] font-semibold", bmi.colorClass)}>
            {bmi.category}
          </p>
        </div>
      )}
    </div>
  );
};
