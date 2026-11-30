import React from "react";
import { cn } from "@/lib/utils";
import { FIELD_LABEL } from "../Input/Input";

export interface RadioOption {
  value: string;
  label: string;
  description?: string;
  icon?: React.ReactNode;
}

export interface RadioGroupProps {
  name: string;
  options: RadioOption[];
  value?: string;
  onChange?: (value: string) => void;
  className?: string;
  orientation?: "horizontal" | "vertical";
  label?: string;
}

export const RadioGroup: React.FC<RadioGroupProps> = ({
  name,
  options,
  value,
  onChange,
  className,
  orientation = "vertical",
  label,
}) => (
  <div className={cn("space-y-2", className)}>
    {label && <span className={FIELD_LABEL}>{label}</span>}

    <div
      role="radiogroup"
      aria-label={label}
      className={cn(
        "gap-2.5",
        orientation === "horizontal"
          ? "flex flex-wrap items-stretch"
          : "flex flex-col"
      )}
    >
      {options.map((option) => {
        const isSelected = value === option.value;

        return (
          <label
            key={option.value}
            className={cn(
              "group relative flex flex-1 cursor-pointer items-start gap-2.5 rounded-field border bg-surface p-3",
              "transition-[border-color,background-color,box-shadow] duration-150 ease-out-quint",
              isSelected
                ? "border-primary bg-primary-light shadow-e1"
                : "border-border hover:border-border-strong hover:bg-surface-muted"
            )}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={isSelected}
              onChange={() => onChange?.(option.value)}
              className="peer sr-only"
            />

            <span
              aria-hidden="true"
              className={cn(
                "mt-0.5 grid size-[1.125rem] shrink-0 place-items-center rounded-full border transition-colors duration-150",
                isSelected
                  ? "border-accent-solid bg-accent-solid"
                  : "border-border-strong bg-surface group-hover:border-primary/50",
                "peer-focus-visible:ring-[3px] peer-focus-visible:ring-primary/25"
              )}
            >
              <span
                className={cn(
                  "size-1.5 rounded-full bg-on-accent transition-transform duration-150 ease-spring",
                  isSelected ? "scale-100" : "scale-0"
                )}
              />
            </span>

            <span className="text-left">
              <span className="flex items-center gap-1.5 text-sm leading-snug font-medium text-text-primary">
                {option.icon}
                {option.label}
              </span>
              {option.description && (
                <span className="mt-0.5 block text-xs leading-relaxed text-text-secondary">
                  {option.description}
                </span>
              )}
            </span>
          </label>
        );
      })}
    </div>
  </div>
);
