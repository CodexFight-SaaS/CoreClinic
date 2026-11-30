"use client";

import React from "react";
import { Label, Radio, RadioGroup as HeroRadioGroup } from "@heroui/react";
import { cn } from "@/lib/utils";
import { FIELD_LABEL } from "../Input/Input";

export interface RadioOption {
  value: string;
  label: string;
  description?: string;
  icon?: React.ReactNode;
  disabled?: boolean;
}

export interface RadioGroupProps {
  name: string;
  options: RadioOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  className?: string;
  orientation?: "horizontal" | "vertical";
  label?: string;
  disabled?: boolean;
  required?: boolean;
}

/**
 * Tarjeta seleccionable: el borde y el fondo responden a la selección, de modo
 * que la opción activa se lee de un vistazo sin depender sólo del círculo.
 */
const CARD =
  "flex w-full cursor-pointer items-start gap-2.5 rounded-field border border-border bg-surface p-3 " +
  "transition-[border-color,background-color,box-shadow] duration-150 ease-out-quint " +
  "data-[hovered=true]:border-border-strong data-[hovered=true]:bg-surface-muted " +
  "group-data-[selected]:border-primary group-data-[selected]:bg-primary-light group-data-[selected]:shadow-e1 " +
  "group-data-[disabled=true]:cursor-not-allowed";

export const RadioGroup: React.FC<RadioGroupProps> = ({
  name,
  options,
  value,
  defaultValue,
  onChange,
  className,
  orientation = "vertical",
  label,
  disabled,
  required,
}) => (
  <div className={cn("space-y-2", className)}>
    <HeroRadioGroup
      /* Sólo sin etiqueta visible: con `Label` dentro, react-aria asocia el
         nombre accesible del grupo sin recurrir a un `aria-label` suelto. */
      aria-label={label ? undefined : name}
      className="flex flex-col gap-2"
      defaultValue={defaultValue}
      isDisabled={disabled}
      isRequired={required}
      name={name}
      orientation={orientation}
      value={value}
      onChange={onChange}
    >
      {/* El asterisco de obligatorio lo pone HeroUI con un ::after sobre
          `.label`; repetirlo aquí lo duplicaría. */}
      {label && <Label className={FIELD_LABEL}>{label}</Label>}

      <div
        className={cn(
          "gap-2.5",
          orientation === "horizontal"
            ? "flex flex-wrap items-stretch"
            : "flex flex-col"
        )}
      >
        {options.map((option) => (
          <Radio
            key={option.value}
            className="group flex-1"
            isDisabled={option.disabled}
            value={option.value}
          >
            <Radio.Content className={CARD}>
              <Radio.Control className="mt-0.5 size-[1.125rem] rounded-full">
                <Radio.Indicator />
              </Radio.Control>

              <span className="min-w-0 text-left">
                <span
                  data-slot="label"
                  className="flex items-center gap-1.5 text-sm leading-snug font-medium text-text-primary"
                >
                  {option.icon}
                  {option.label}
                </span>
                {option.description && (
                  <span className="mt-0.5 block text-xs leading-relaxed text-text-secondary">
                    {option.description}
                  </span>
                )}
              </span>
            </Radio.Content>
          </Radio>
        ))}
      </div>
    </HeroRadioGroup>
  </div>
);

RadioGroup.displayName = "RadioGroup";
