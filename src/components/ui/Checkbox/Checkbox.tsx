"use client";

import React from "react";
import { Checkbox as HeroCheckbox } from "@heroui/react";
import { cn } from "@/lib/utils";
import { toFieldId } from "@/lib/fieldId";

/**
 * Evento mínimo compatible con el `<input type="checkbox">` al que sustituye:
 * el código existente sólo consume `event.target.checked`.
 */
export interface CheckboxChangeEvent {
  target: { name: string; checked: boolean };
}

export interface CheckboxProps {
  label?: React.ReactNode;
  description?: string;
  checked?: boolean;
  defaultChecked?: boolean;
  /** Estado mixto para cabeceras de selección múltiple. */
  indeterminate?: boolean;
  onChange?: (event: CheckboxChangeEvent) => void;
  name?: string;
  id?: string;
  value?: string;
  disabled?: boolean;
  required?: boolean;
  invalid?: boolean;
  className?: string;
}

/**
 * Casilla sobre HeroUI: la marca se dibuja con un trazo animado y el relleno
 * entra escalando desde el centro, ambos con el verde salvia de la marca.
 */
export function Checkbox({
  className,
  label,
  description,
  checked,
  defaultChecked,
  indeterminate,
  onChange,
  disabled,
  required,
  invalid,
  id,
  name,
  value,
}: CheckboxProps) {
  const inputId =
    id || toFieldId(name, typeof label === "string" ? label : undefined);

  const handleChange = React.useCallback(
    (isSelected: boolean) => {
      onChange?.({ target: { name: name ?? "", checked: isSelected } });
    },
    [name, onChange]
  );

  return (
    <HeroCheckbox
      className={cn("gap-1", className)}
      defaultSelected={defaultChecked}
      id={inputId}
      isDisabled={disabled}
      isIndeterminate={indeterminate}
      isInvalid={invalid}
      isRequired={required}
      isSelected={checked}
      name={name}
      value={value}
      onChange={handleChange}
    >
      <HeroCheckbox.Content className="items-start gap-2.5">
        <HeroCheckbox.Control className="mt-px size-[1.125rem] rounded-[5px]">
          <HeroCheckbox.Indicator />
        </HeroCheckbox.Control>

        {(label || description) && (
          <span className="text-left">
            {label && (
              <span
                data-slot="label"
                className="block text-sm leading-snug font-medium text-text-primary"
              >
                {label}
              </span>
            )}
            {description && (
              <span className="mt-0.5 block text-xs leading-relaxed text-text-secondary">
                {description}
              </span>
            )}
          </span>
        )}
      </HeroCheckbox.Content>
    </HeroCheckbox>
  );
}

Checkbox.displayName = "Checkbox";
