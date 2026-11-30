import React from "react";
import { cn } from "@/lib/utils";
import { Check } from "@/components/ui/Icons";
import { toFieldId } from "@/lib/fieldId";

export interface CheckboxProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: React.ReactNode;
  description?: string;
}

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  (
    { className, label, description, checked, onChange, disabled, id, name, ...props },
    ref
  ) => {
    const inputId =
      id || toFieldId(name, typeof label === "string" ? label : undefined);

    return (
      <label
        htmlFor={inputId}
        className={cn(
          "group inline-flex cursor-pointer items-start gap-2.5 select-none",
          disabled && "cursor-not-allowed opacity-50",
          className
        )}
      >
        <span className="relative mt-px flex size-5 shrink-0 items-center justify-center">
          <input
            id={inputId}
            name={name}
            type="checkbox"
            ref={ref}
            checked={checked}
            onChange={onChange}
            disabled={disabled}
            className="peer sr-only"
            {...props}
          />
          <span
            aria-hidden="true"
            className={cn(
              "flex size-[1.125rem] items-center justify-center rounded-[5px] border border-border-strong bg-surface text-on-accent",
              "transition-[background-color,border-color,transform] duration-150 ease-out-quint",
              "group-hover:border-primary/50",
              "peer-checked:border-accent-solid peer-checked:bg-accent-solid",
              "peer-focus-visible:ring-[3px] peer-focus-visible:ring-primary/25"
            )}
          >
            <Check
              className={cn(
                "size-3 stroke-[3] transition-[opacity,transform] duration-150 ease-spring",
                checked ? "scale-100 opacity-100" : "scale-50 opacity-0"
              )}
            />
          </span>
        </span>

        {(label || description) && (
          <span className="text-left">
            {label && (
              <span className="block text-sm leading-snug font-medium text-text-primary">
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
      </label>
    );
  }
);

Checkbox.displayName = "Checkbox";
