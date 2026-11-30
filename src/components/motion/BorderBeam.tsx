import React from "react";
import { cn } from "@/lib/utils";

/**
 * Haz de borde (Magic UI) reducido a un trazo de salvia.
 * Marca una sola superficie prioritaria, no un adorno de todas las tarjetas.
 */
export const BorderBeam: React.FC<{ className?: string }> = ({ className }) => (
  <div
    aria-hidden="true"
    className={cn("border-beam pointer-events-none absolute inset-0", className)}
  />
);
