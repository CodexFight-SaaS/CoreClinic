"use client";

import React from "react";
import { BrandMark, BrandWordmark, PulseLine } from "@/components/ui/PulseLine";

/**
 * Pantalla de arranque. La sesión y los datos del demo viven en LocalStorage,
 * así que hay un instante de resolución en cliente: se cubre con la marca en
 * latido en lugar de un salto de contenido.
 */
export const AppBoot: React.FC<{ message?: string }> = ({
  message = "Estableciendo sesión clínica…",
}) => (
  <div
    role="status"
    aria-live="polite"
    className="flex min-h-screen flex-col items-center justify-center gap-4 bg-canvas px-6"
  >
    <div className="flex flex-col items-center gap-2.5">
      <BrandMark size="lg" />
      <BrandWordmark
        className="text-base text-heading"
        accentClassName="text-primary"
      />
    </div>
    <div className="w-44">
      <PulseLine height={24} />
    </div>
    <p className="text-xs font-medium text-text-secondary">{message}</p>
  </div>
);
