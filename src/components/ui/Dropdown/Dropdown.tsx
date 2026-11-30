"use client";

import React from "react";
import {
  Dropdown as HeroDropdown,
  Header,
  Separator,
} from "@heroui/react";
import { cn } from "@/lib/utils";

export interface DropdownItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  danger?: boolean;
  disabled?: boolean;
  /** Separador antes de este elemento. */
  separated?: boolean;
  /** Encabezado de grupo no accionable. */
  heading?: boolean;
  onClick?: () => void;
}

export interface DropdownProps {
  trigger: React.ReactNode;
  items: DropdownItem[];
  align?: "left" | "right";
  className?: string;
  label?: string;
}

/* -------------------------------------------------------------------------- */
/* Estilos · tema HeroUI "Blanco Premium"                                     */
/* -------------------------------------------------------------------------- */

/** Mismo panel flotante que el Select: un solo lenguaje para todo lo que flota. */
const POPOVER =
  "w-60 max-w-[calc(100vw-2rem)] overflow-y-auto overscroll-contain rounded-panel bg-surface p-0";

const MENU = "flex flex-col gap-0.5 p-1.5 outline-none";

const ITEM =
  "relative flex min-h-9 w-full cursor-pointer items-center gap-2.5 rounded-control px-2.5 py-2 text-left text-xs font-medium text-text-primary outline-none " +
  "transition-colors duration-100 ease-out-quint " +
  "data-[hovered=true]:bg-surface-sunken data-[focused=true]:bg-surface-sunken " +
  "data-[disabled=true]:cursor-not-allowed data-[disabled=true]:opacity-45";

const ITEM_DANGER =
  "text-critical-ink data-[hovered=true]:bg-critical-tint data-[focused=true]:bg-critical-tint";

interface MenuGroup {
  id: string;
  heading?: string;
  items: DropdownItem[];
}

/**
 * Los encabezados abren un grupo y arrastran a los elementos que los siguen.
 * Agruparlos de verdad —y no pintar un `<p>` suelto entre opciones— es lo que
 * permite que el lector de pantalla anuncie "Cambiar de perfil, 2 elementos".
 */
function groupItems(items: DropdownItem[]): MenuGroup[] {
  const groups: MenuGroup[] = [];
  let current: MenuGroup = { id: "root", items: [] };

  for (const item of items) {
    if (item.heading) {
      if (current.items.length > 0) groups.push(current);
      current = { id: item.id, heading: item.label, items: [] };
      continue;
    }
    current.items.push(item);
  }

  if (current.items.length > 0) groups.push(current);
  return groups;
}

export const Dropdown: React.FC<DropdownProps> = ({
  trigger,
  items,
  align = "right",
  className,
  label = "Abrir menú",
}) => {
  const groups = React.useMemo(() => groupItems(items), [items]);

  const renderItem = (item: DropdownItem) => (
    <HeroDropdown.Item
      key={item.id}
      className={cn(ITEM, item.danger && ITEM_DANGER)}
      id={item.id}
      isDisabled={item.disabled}
      textValue={item.label}
      onAction={item.onClick}
    >
      {item.icon && (
        <span
          className={cn(
            "inline-flex size-4 shrink-0",
            item.danger ? "text-critical" : "text-text-tertiary"
          )}
        >
          {item.icon}
        </span>
      )}
      <span data-slot="label" className="truncate">
        {item.label}
      </span>
    </HeroDropdown.Item>
  );

  return (
    <HeroDropdown.Root>
      <HeroDropdown.Trigger
        aria-label={label}
        className="cursor-pointer rounded-control outline-none"
      >
        {trigger}
      </HeroDropdown.Trigger>

      <HeroDropdown.Popover
        className={cn(POPOVER, className)}
        offset={8}
        placement={align === "right" ? "bottom end" : "bottom start"}
      >
        <HeroDropdown.Menu aria-label={label} className={MENU}>
          {groups.map((group) => (
            <HeroDropdown.Section key={group.id} className="flex flex-col gap-0.5">
              {group.heading && (
                <Header className="eyebrow px-2.5 pt-2.5 pb-1.5">
                  {group.heading}
                </Header>
              )}
              {group.items.map((item) =>
                item.separated
                  ? [
                      <Separator
                        key={`${item.id}-separator`}
                        className="my-1 h-px bg-border-subtle"
                      />,
                      renderItem(item),
                    ]
                  : renderItem(item)
              )}
            </HeroDropdown.Section>
          ))}
        </HeroDropdown.Menu>
      </HeroDropdown.Popover>
    </HeroDropdown.Root>
  );
};
