"use client";

import React from "react";
import { Label, ListBox, Select as HeroSelect } from "@heroui/react";
import { cn } from "@/lib/utils";
import { ChevronDown } from "@/components/ui/Icons";
import { toFieldId } from "@/lib/fieldId";
import { FIELD_LABEL } from "../Input/Input";

export interface SelectOption {
  value: string;
  label: string;
  /** Segunda línea opcional dentro de la opción (contexto clínico breve). */
  description?: string;
  disabled?: boolean;
}

/**
 * Evento mínimo compatible con el `<select>` nativo al que sustituye: el
 * código existente sólo consume `event.target.value`, así que el desplegable
 * puede pasar a ser un menú propio sin tocar ni una pantalla.
 */
export interface SelectChangeEvent {
  target: { name: string; value: string };
}

export interface SelectProps {
  label?: string;
  error?: string;
  helperText?: string;
  options?: SelectOption[];
  /** Alternativa heredada: hijos `<option>`. Se normalizan a `options`. */
  children?: React.ReactNode;
  value?: string;
  defaultValue?: string;
  onChange?: (event: SelectChangeEvent) => void;
  placeholder?: string;
  name?: string;
  id?: string;
  required?: boolean;
  disabled?: boolean;
  /** Clases del disparador (alto, tipografía, relleno). */
  className?: string;
  /** Clases del contenedor (ancho, posición en la rejilla). */
  containerClassName?: string;
  "aria-label"?: string;
}

/* -------------------------------------------------------------------------- */
/* Estilos · tema HeroUI "Blanco Premium"                                     */
/* -------------------------------------------------------------------------- */

/**
 * Disparador: misma caja que Input y Textarea para que una fila de filtros
 * mantenga la línea base y el radio compartidos.
 */
const TRIGGER =
  "flex h-10 w-full cursor-pointer items-center gap-2 rounded-field border border-border-strong bg-surface py-0 pr-9 pl-3.5 text-left text-sm text-text-primary " +
  "shadow-xs transition-[border-color,box-shadow,background-color] duration-150 ease-out-quint " +
  "hover:border-quiet " +
  "aria-expanded:border-primary aria-expanded:bg-surface aria-expanded:ring-[3px] aria-expanded:ring-primary/15 " +
  "data-[focus-visible=true]:border-primary data-[focus-visible=true]:ring-[3px] data-[focus-visible=true]:ring-primary/15 " +
  "data-[disabled=true]:cursor-not-allowed data-[disabled=true]:bg-surface-sunken data-[disabled=true]:text-text-tertiary data-[disabled=true]:shadow-none";

const TRIGGER_ERROR =
  "border-critical-line bg-critical-tint/40 hover:border-critical aria-expanded:border-critical aria-expanded:ring-critical/15 data-[focus-visible=true]:border-critical data-[focus-visible=true]:ring-critical/15";

/**
 * Panel flotante: blanco opaco, nunca el menú gris del sistema operativo.
 * La elevación viene de `--overlay-shadow` (hilo de 1px + difusión larga),
 * definida en el bloque "HeroUI · Tema Blanco Premium" de globals.css.
 */
const POPOVER =
  "max-h-72 min-w-(--trigger-width) overflow-y-auto overscroll-contain rounded-panel bg-surface p-0";

const LIST = "flex flex-col gap-0.5 p-1.5 outline-none";

const ITEM =
  "relative flex min-h-9 w-full cursor-pointer items-center gap-2 rounded-control py-2 pr-8 pl-2.5 text-sm text-text-primary outline-none " +
  "transition-colors duration-100 ease-out-quint " +
  "data-[hovered=true]:bg-primary-light data-[focused=true]:bg-primary-light " +
  "data-[selected=true]:bg-primary-light data-[selected=true]:font-semibold data-[selected=true]:text-primary " +
  "data-[disabled=true]:cursor-not-allowed data-[disabled=true]:text-text-tertiary data-[disabled=true]:opacity-60";

/** Normaliza hijos `<option>` heredados al formato declarativo `options`. */
function optionsFromChildren(children: React.ReactNode): SelectOption[] {
  const collected: SelectOption[] = [];

  React.Children.forEach(children, (child) => {
    if (!React.isValidElement(child) || child.type !== "option") return;
    const props = child.props as React.OptionHTMLAttributes<HTMLOptionElement> & {
      children?: React.ReactNode;
    };
    const label =
      typeof props.children === "string"
        ? props.children
        : String(props.value ?? "");
    collected.push({
      value: String(props.value ?? label),
      label,
      disabled: props.disabled,
    });
  });

  return collected;
}

export function Select({
  className,
  containerClassName,
  label,
  error,
  helperText,
  options,
  children,
  value,
  defaultValue,
  onChange,
  placeholder,
  id,
  name,
  required,
  disabled,
  "aria-label": ariaLabel,
}: SelectProps) {
  const selectId = id || toFieldId(name, label);
  const messageId = selectId ? `${selectId}-message` : undefined;

  const items = React.useMemo(
    () => options ?? optionsFromChildren(children),
    [options, children]
  );

  const handleSelectionChange = React.useCallback(
    (key: React.Key | null) => {
      if (key === null) return;
      onChange?.({ target: { name: name ?? "", value: String(key) } });
    },
    [name, onChange]
  );

  return (
    <div className={cn("w-full space-y-1.5 text-left", containerClassName)}>
      <HeroSelect
        /* Sólo cuando no hay etiqueta visible: con `Label` dentro, react-aria
           ya asocia el nombre accesible —y el clic en la etiqueta abre el
           menú—, cosa que un `aria-label` suelto no consigue. */
        aria-label={label ? undefined : (ariaLabel ?? name)}
        className="flex w-full flex-col gap-1.5"
        defaultSelectedKey={defaultValue}
        isDisabled={disabled}
        isInvalid={Boolean(error)}
        isRequired={required}
        name={name}
        placeholder={placeholder ?? "Seleccionar…"}
        selectedKey={value === undefined ? undefined : value || null}
        onSelectionChange={handleSelectionChange}
      >
        {/* El asterisco de campo obligatorio no se pinta aquí: HeroUI lo añade
            con un ::after sobre `.label` cuando el campo es requerido, y
            duplicarlo deja un «Servicio de ingreso * *». */}
        {label && <Label className={FIELD_LABEL}>{label}</Label>}

        <HeroSelect.Trigger
          aria-describedby={error || helperText ? messageId : undefined}
          className={cn(TRIGGER, error && TRIGGER_ERROR, className)}
          id={selectId}
        >
          {/* La descripción pertenece a la lista, no al disparador: dentro de la
              caja de 40 px sólo cabe —y sólo debe leerse— la etiqueta. */}
          <HeroSelect.Value className="min-w-0 flex-1 truncate text-sm [&_[data-option-description]]:hidden" />
          <HeroSelect.Indicator>
            <ChevronDown className="size-4 text-text-tertiary" />
          </HeroSelect.Indicator>
        </HeroSelect.Trigger>

        <HeroSelect.Popover className={POPOVER}>
          <ListBox className={LIST} items={items}>
            {(option: SelectOption) => (
              <ListBox.Item
                className={ITEM}
                id={option.value}
                isDisabled={option.disabled}
                textValue={option.label}
              >
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate">{option.label}</span>
                  {option.description && (
                    <span
                      data-option-description=""
                      className="truncate text-xs font-normal text-text-tertiary"
                    >
                      {option.description}
                    </span>
                  )}
                </span>
                <ListBox.ItemIndicator className="text-primary" />
              </ListBox.Item>
            )}
          </ListBox>
        </HeroSelect.Popover>
      </HeroSelect>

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

Select.displayName = "Select";
