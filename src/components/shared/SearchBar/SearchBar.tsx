"use client";

import React, { useRef } from "react";
import { Search, X } from "@/components/ui/Icons";
import { cn } from "@/lib/utils";

export interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  onClear?: () => void;
  /** Resultados encontrados, anunciados a lectores de pantalla. */
  resultCount?: number;
  label?: string;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChange,
  placeholder = "Buscar…",
  className,
  onClear,
  resultCount,
  label = "Buscar",
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className={cn("relative flex w-full items-center", className)}>
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute left-3.5 size-4 text-text-tertiary"
      />

      <input
        ref={inputRef}
        type="search"
        role="searchbox"
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Escape" && value) {
            event.preventDefault();
            onChange("");
            onClear?.();
          }
        }}
        placeholder={placeholder}
        className="h-10 w-full rounded-field border border-border-strong bg-surface pr-9 pl-10 text-sm text-text-primary transition-[border-color,box-shadow] duration-150 ease-out-quint placeholder:text-text-tertiary hover:border-quiet focus:border-primary focus:ring-[3px] focus:ring-primary/15 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
      />

      {value && (
        <button
          type="button"
          onClick={() => {
            onChange("");
            onClear?.();
            inputRef.current?.focus();
          }}
          aria-label="Limpiar búsqueda"
          className="absolute right-2 grid size-7 cursor-pointer place-items-center rounded-chip text-text-tertiary transition-colors duration-150 hover:bg-surface-sunken hover:text-text-primary"
        >
          <X className="size-3.5" />
        </button>
      )}

      {resultCount !== undefined && (
        <span aria-live="polite" className="sr-only">
          {resultCount} resultados encontrados
        </span>
      )}
    </div>
  );
};
