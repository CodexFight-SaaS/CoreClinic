"use client";

import React from "react";
import { BrandMark, BrandWordmark, PulseLine } from "@/components/ui/PulseLine";
import { cn } from "@/lib/utils";

export type AppBootVariant = "screen" | "overlay";

export interface AppBootProps {
  message?: string;
  /**
   * `screen` ocupa el flujo —arranque de la aplicación—; `overlay` se monta
   * fijo por encima de todo —navegación y cambios de sesión—.
   */
  variant?: AppBootVariant;
  className?: string;
}

/**
 * Pantalla de carga de CoreClinic: la marca en latido.
 *
 * Es el ÚNICO lenguaje de carga del producto a pantalla completa. Vive aquí y
 * no duplicado en cada sitio que lo necesita, porque lo que hace reconocible a
 * una espera no es la animación sino verla siempre igual: al arrancar, al
 * navegar, al entrar y al salir. Un telón distinto por ocasión se lee como
 * tres productos.
 *
 * Lo que NO cubre, a propósito: las acciones dentro de una pantalla —registrar
 * una llegada, guardar una nota, cambiar el estado de una cita—. Taparlas
 * enteras sería perder el contexto de lo que se estaba haciendo; esas llevan
 * su indicador en el propio botón y sus esqueletos en la zona que cambia.
 */
export const AppBoot: React.FC<AppBootProps> = ({
  message = "Estableciendo sesión clínica…",
  variant = "screen",
  className,
}) => (
  <div
    role="status"
    aria-live="polite"
    className={cn(
      "flex flex-col items-center justify-center gap-4 bg-canvas px-6",
      variant === "screen"
        ? "min-h-screen"
        : "fixed inset-0 z-[120] min-h-[100svh]",
      className
    )}
  >
    <div className="flex flex-col items-center gap-2.5">
      <BrandMark size="lg" />
      <BrandWordmark
        className="text-base text-heading"
        accentClassName="text-primary"
      />
    </div>
    <div className="w-40 sm:w-44">
      <PulseLine height={24} />
    </div>
    <p className="max-w-xs text-center text-xs font-medium text-balance text-text-secondary">
      {message}
    </p>
  </div>
);
