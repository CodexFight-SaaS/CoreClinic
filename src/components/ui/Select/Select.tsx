import React from "react";
import { cn } from "@/lib/utils";
import { ChevronDown } from "@/components/ui/Icons";
import { toFieldId } from "@/lib/fieldId";
import { FIELD_BOX, FIELD_BOX_ERROR, FIELD_LABEL } from "../Input/Input";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  helperText?: string;
  options?: SelectOption[];
  /** Clases del contenedor (ancho, posición en la rejilla). */
  containerClassName?: string;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      className,
      containerClassName,
      label,
      error,
      helperText,
      options,
      children,
      id,
      name,
      ...props
    },
    ref
  ) => {
    const selectId = id || toFieldId(name, label);
    const messageId = selectId ? `${selectId}-message` : undefined;

    return (
      <div className={cn("w-full space-y-1.5 text-left", containerClassName)}>
        {label && (
          <label htmlFor={selectId} className={FIELD_LABEL}>
            {label}
            {props.required && (
              <span className="ml-0.5 text-critical" aria-hidden="true">
                *
              </span>
            )}
          </label>
        )}

        <div className="relative flex items-center">
          <select
            id={selectId}
            name={name}
            ref={ref}
            aria-invalid={error ? true : undefined}
            aria-describedby={error || helperText ? messageId : undefined}
            className={cn(
              FIELD_BOX,
              "h-10 cursor-pointer appearance-none py-0 pr-10 pl-3.5",
              error && FIELD_BOX_ERROR,
              className
            )}
            {...props}
          >
            {options
              ? options.map((option) => (
                  <option
                    key={option.value}
                    value={option.value}
                    disabled={option.disabled}
                  >
                    {option.label}
                  </option>
                ))
              : children}
          </select>
          <ChevronDown
            aria-hidden="true"
            className="pointer-events-none absolute right-3 size-4 text-text-tertiary"
          />
        </div>

        {(error || helperText) && (
          <p
            id={messageId}
            className={cn(
              "text-xs leading-snug",
              error ? "font-medium text-critical-ink" : "text-text-tertiary"
            )}
          >
            {error || helperText}
          </p>
        )}
      </div>
    );
  }
);

Select.displayName = "Select";
