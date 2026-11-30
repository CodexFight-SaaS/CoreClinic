"use client";

import React from "react";
import { Check } from "@/components/ui/Icons";
import { Progress } from "@/components/ui/Progress";
import { cn } from "@/lib/utils";
import { BRANCH_SETTINGS_STEPS } from "../constants";
import type { BranchSettingsStep } from "../types";

export interface BranchSettingsStepperProps {
  step: BranchSettingsStep;
  progress: number;
  onStepChange: (step: BranchSettingsStep) => void;
  /** `rail` para escritorio; `compact` para la hoja inferior móvil. */
  variant?: "rail" | "compact";
  className?: string;
}

/**
 * Riel de pasos compartido. En escritorio replica la navegación vertical de la
 * página; en móvil se condensa en cuatro nodos con línea de avance.
 */
export const BranchSettingsStepper: React.FC<BranchSettingsStepperProps> = ({
  step,
  progress,
  onStepChange,
  variant = "rail",
  className,
}) => {
  const current = BRANCH_SETTINGS_STEPS[step - 1];

  if (variant === "compact") {
    return (
      <div className={cn("space-y-3", className)}>
        <div
          role="group"
          aria-label="Pasos de configuración"
          className="flex items-center gap-1.5"
        >
          {BRANCH_SETTINGS_STEPS.map((item, index) => {
            const isCurrent = item.id === step;
            const isDone = item.id < step;

            return (
              <React.Fragment key={item.id}>
                <button
                  type="button"
                  onClick={() => onStepChange(item.id)}
                  aria-label={`Paso ${item.id}: ${item.label}`}
                  aria-current={isCurrent ? "step" : undefined}
                  className={cn(
                    "grid size-9 shrink-0 cursor-pointer place-items-center rounded-full border text-xs font-semibold transition-[background-color,border-color,color,box-shadow] duration-150 ease-out-quint focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/35",
                    isCurrent
                      ? "border-accent-solid bg-accent-solid text-on-accent shadow-e1"
                      : isDone
                        ? "border-stable-line bg-stable-tint text-stable-ink"
                        : "border-border bg-surface text-text-tertiary"
                  )}
                >
                  {isDone ? <Check className="size-4 stroke-[3]" /> : item.id}
                </button>

                {index < BRANCH_SETTINGS_STEPS.length - 1 && (
                  <span
                    aria-hidden="true"
                    className={cn(
                      "h-px flex-1 rounded-full transition-colors duration-200",
                      item.id < step ? "bg-stable" : "bg-border"
                    )}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>

        <div className="flex items-baseline justify-between gap-3">
          <p className="truncate text-xs font-semibold text-heading">
            {current.label}
          </p>
          <p className="num shrink-0 text-[0.6875rem] text-text-tertiary">
            Paso {step} de {BRANCH_SETTINGS_STEPS.length}
          </p>
        </div>

        <Progress value={progress} size="sm" />
      </div>
    );
  }

  return (
    <div className={cn("space-y-4", className)}>
      <Progress
        value={progress}
        label={`Paso ${step} de ${BRANCH_SETTINGS_STEPS.length}`}
      />

      <ol className="space-y-1.5">
        {BRANCH_SETTINGS_STEPS.map((item) => {
          const Icon = item.icon;
          const isCurrent = item.id === step;
          const isDone = item.id < step;

          return (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => onStepChange(item.id)}
                aria-current={isCurrent ? "step" : undefined}
                className={cn(
                  "flex w-full cursor-pointer items-center gap-3 rounded-card border px-3.5 py-3 text-left",
                  "transition-[border-color,background-color,transform] duration-200 ease-out-quint",
                  isCurrent
                    ? "border-primary bg-primary-light shadow-e1"
                    : isDone
                      ? "border-stable-line bg-stable-tint hover:border-stable"
                      : "border-border bg-surface hover:border-border-strong"
                )}
              >
                <span
                  className={cn(
                    "grid size-8 shrink-0 place-items-center rounded-chip transition-colors duration-200",
                    isCurrent
                      ? "bg-accent-solid text-on-accent"
                      : isDone
                        ? "bg-stable-solid text-on-stable"
                        : "bg-surface-sunken text-text-tertiary"
                  )}
                >
                  {isDone ? (
                    <Check className="size-4 stroke-[3]" />
                  ) : (
                    <Icon className="size-4" />
                  )}
                </span>

                <span className="min-w-0">
                  <span
                    className={cn(
                      "block text-[0.8125rem] leading-tight font-semibold",
                      isCurrent ? "text-primary-deep" : "text-heading"
                    )}
                  >
                    {item.label}
                  </span>
                  <span className="block truncate text-[0.6875rem] text-text-tertiary">
                    {isDone ? "Completado" : `Paso ${item.id}`}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
};
