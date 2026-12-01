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
    {/* El isotipo late: dos anillos que salen de él con un segundo de
        desfase. Uno solo se lee como un halo; dos, como un pulso. */}
    <div className="flex flex-col items-center gap-3">
      <span className="relative grid place-items-center">
        <span
          aria-hidden="true"
          className="animate-pulse-ring absolute size-12 rounded-[14px] bg-primary/25 motion-reduce:hidden"
        />
        <span
          aria-hidden="true"
          className="animate-pulse-ring absolute size-12 rounded-[14px] bg-primary/15 [animation-delay:1s] motion-reduce:hidden"
        />
        <BrandMark className="relative" size="lg" />
      </span>
      <BrandWordmark
        className="text-base text-heading"
        accentClassName="text-primary"
      />
    </div>

    {/* El electro, a su altura real: a 24 px el complejo QRS se aplastaba
        hasta parecer una raya, y la firma del sistema es justo ese latido. */}
    <div className="w-56 sm:w-64">
      <PulseLine height={40} strokeWidth={2} trace />
    </div>
    <p className="max-w-xs text-center text-xs font-medium text-balance text-text-secondary">
      {message}
    </p>
  </div>
);
