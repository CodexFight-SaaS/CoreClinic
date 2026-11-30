import React from "react";
import { cn } from "@/lib/utils";
import { toFieldId } from "@/lib/fieldId";
import { FIELD_BOX, FIELD_BOX_ERROR, FIELD_LABEL } from "../Input/Input";

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
  /** Contador de caracteres; requiere `maxLength`. */
  showCount?: boolean;
  /** Clases del contenedor (ancho, posición en la rejilla). */
  containerClassName?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      className,
      label,
      error,
      helperText,
      showCount = false,
      containerClassName,
      id,
      name,
      rows = 3,
      maxLength,
      value,
      ...props
    },
    ref
  ) => {
    const textareaId = id || toFieldId(name, label);
    const messageId = textareaId ? `${textareaId}-message` : undefined;
    const length = typeof value === "string" ? value.length : 0;

    return (
      <div className={cn("w-full space-y-1.5 text-left", containerClassName)}>
        {label && (
          <div className="flex items-baseline justify-between gap-3">
            <label htmlFor={textareaId} className={FIELD_LABEL}>
              {label}
              {props.required && (
                <span className="ml-0.5 text-critical" aria-hidden="true">
                  *
                </span>
              )}
            </label>
            {showCount && maxLength && (
              <span className="num text-[0.6875rem] text-text-tertiary">
                {length}/{maxLength}
              </span>
            )}
          </div>
        )}

        <textarea
          id={textareaId}
          name={name}
          ref={ref}
          rows={rows}
          maxLength={maxLength}
          value={value}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || helperText ? messageId : undefined}
          className={cn(
            FIELD_BOX,
            "resize-y px-3.5 py-2.5 leading-relaxed",
            error && FIELD_BOX_ERROR,
            className
          )}
          {...props}
        />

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

Textarea.displayName = "Textarea";
