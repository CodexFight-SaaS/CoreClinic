import React from "react";
import { cn } from "@/lib/utils";
import { toFieldId } from "@/lib/fieldId";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  /** Muestra el valor con tipografía de dato clínico (folios, expedientes). */
  numeric?: boolean;
  /** Clases del contenedor (ancho, posición en la rejilla). */
  containerClassName?: string;
}

/** Caja de campo compartida por Input, Select y Textarea: una sola fuente de verdad. */
export const FIELD_BOX =
  "w-full bg-surface text-text-primary text-sm rounded-field border border-border-strong transition-[border-color,box-shadow,background-color] duration-150 ease-out-quint placeholder:text-text-tertiary hover:border-quiet focus:outline-none focus:border-primary focus:ring-[3px] focus:ring-primary/15 disabled:bg-surface-sunken disabled:text-text-tertiary disabled:cursor-not-allowed read-only:bg-surface-muted";

export const FIELD_BOX_ERROR =
  "border-critical-line bg-critical-tint/40 focus:border-critical focus:ring-critical/15";

export const FIELD_LABEL =
  "block text-xs font-semibold tracking-wide text-text-secondary";

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      label,
      error,
      helperText,
      leftIcon,
      rightIcon,
      numeric = false,
      containerClassName,
      id,
      name,
      ...props
    },
    ref
  ) => {
    const inputId = id || toFieldId(name, label);
    const messageId = inputId ? `${inputId}-message` : undefined;

    return (
      <div className={cn("w-full space-y-1.5 text-left", containerClassName)}>
        {label && (
          <label htmlFor={inputId} className={FIELD_LABEL}>
            {label}
            {props.required && (
              <span className="ml-0.5 text-critical" aria-hidden="true">
                *
              </span>
            )}
          </label>
        )}

        <div className="relative flex items-center">
          {leftIcon && (
            <span className="pointer-events-none absolute left-3 flex items-center text-text-tertiary">
              {leftIcon}
            </span>
          )}
          <input
            id={inputId}
            name={name}
            ref={ref}
            aria-invalid={error ? true : undefined}
            aria-describedby={error || helperText ? messageId : undefined}
            className={cn(
              FIELD_BOX,
              "h-10 px-3.5",
              numeric && "num",
              leftIcon && "pl-10",
              rightIcon && "pr-10",
              error && FIELD_BOX_ERROR,
              className
            )}
            {...props}
          />
          {rightIcon && (
            <span className="pointer-events-none absolute right-3 flex items-center text-text-tertiary">
              {rightIcon}
            </span>
          )}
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

Input.displayName = "Input";
