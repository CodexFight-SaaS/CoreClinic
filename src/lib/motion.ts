/** Curva de la interfaz: rápida al salir, asentada al llegar. */
export const EASE_FLUID = [0.32, 0.72, 0, 1] as const;

export const MOTION_ENTER = {
  duration: 0.32,
  ease: EASE_FLUID,
} as const;

export const MOTION_EXIT = {
  duration: 0.18,
  ease: EASE_FLUID,
} as const;

export const MOTION_POP = {
  duration: 0.16,
  ease: EASE_FLUID,
} as const;
