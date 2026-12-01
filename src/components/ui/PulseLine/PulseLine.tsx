import React from "react";
import { cn } from "@/lib/utils";

export const CODEXFIGHT_LOGO_URL = "https://i.ibb.co/j9vRcWRb/logo-img1.png";

export interface PulseLineProps {
  className?: string;
  /** Altura en px del trazo. */
  height?: number;
  /** Detiene la animación (uso decorativo estático). */
  still?: boolean;
  strokeWidth?: number;
  /**
   * Dibuja el electro completo, tenue, bajo el trazo que recorre.
   *
   * Sin esto sólo se ve el tramo que la máscara va descubriendo, y entre
   * latido y latido la firma se lee como una raya. Con el trazo de fondo, la
   * forma del latido está siempre ahí y lo que recorre es la lectura: es lo
   * que hace un monitor de verdad.
   */
  trace?: boolean;
}

/**
 * LÍNEA DE PULSO · firma visual del sistema.
 * Trazo de electrocardiograma que recorre el ancho disponible.
 */
export const PulseLine: React.FC<PulseLineProps> = ({
  className,
  height = 28,
  still = false,
  strokeWidth = 1.75,
  trace = false,
}) => {
  const ECG =
    "M0 20 H44 l6 -2 l5 5 l7 -21 l7 33 l6 -15 l5 0 H160 l6 -2 l5 5 l7 -21 l7 33 l6 -15 l5 0 H320";

  return (
  <svg
    aria-hidden="true"
    focusable="false"
    viewBox="0 0 320 40"
    preserveAspectRatio="none"
    style={{ height }}
    className={cn("w-full overflow-visible text-primary", className)}
  >
    {/* Línea base tenue: el "silencio" entre latidos */}
    <path
      d="M0 20 H320"
      fill="none"
      stroke="currentColor"
      strokeOpacity={0.18}
      strokeWidth={strokeWidth}
    />
    {/* Electro completo de fondo: la forma del latido, siempre presente */}
    {trace && (
      <path
        d={ECG}
        fill="none"
        stroke="currentColor"
        strokeOpacity={0.22}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    )}
    {/* Complejo QRS repetido a lo largo del trazo */}
    <path
      d={ECG}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray="320 320"
      className={still ? undefined : "animate-ecg"}
    />
    </svg>
  );
};

export interface BrandMarkProps {
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
  still?: boolean;
}

const MARK_SIZES = {
  sm: "size-8 rounded-[8px]",
  md: "size-10 rounded-[10px]",
  lg: "size-12 rounded-[12px]",
  xl: "size-14 rounded-[14px]",
};

/**
 * ISOTIPO OFICIAL · CORECLINIC
 * Monograma arquitectónico suizo: un anillo abierto en "C" ("Core") que
 * resguarda en su centro exacto una cruz clínica ("Clinic") en jade mineral
 * (#74C69D) con pulso arterial proyectado hacia la apertura derecha.
 */
export const BrandMark: React.FC<BrandMarkProps> = ({
  className,
  size = "md",
  still = false,
}) => (
  <span
    className={cn(
      "relative grid shrink-0 place-items-center overflow-hidden bg-gradient-to-br from-[#1b4332] to-[#0b1e16] text-[#74c69d] shadow-xs inset-ring inset-ring-white/15 select-none",
      MARK_SIZES[size],
      className
    )}
  >
    <svg
      aria-hidden="true"
      viewBox="0 0 64 64"
      fill="none"
      className="size-full"
    >
      {/* Órbita estructural tenue */}
      <circle
        cx="31"
        cy="32"
        r="18.5"
        stroke="#FFFFFF"
        strokeOpacity="0.1"
        strokeWidth="1.5"
      />

      {/* Arco "C" principal (Core) */}
      <path
        d="M44.2 19.1A18.5 18.5 0 1 0 44.2 44.9"
        stroke="#FFFFFF"
        strokeWidth="5.2"
        strokeLinecap="round"
      />

      {/* Cruz médica nuclear (Clinic) */}
      <rect x="28.25" y="22" width="5.5" height="20" rx="2" fill="currentColor" />
      <rect x="21" y="29.25" width="20" height="5.5" rx="2" fill="currentColor" />

      {/* Trazo de pulso en la apertura derecha del núcleo */}
      <path
        d="M43.5 32H46.5L48.8 27.5L51.6 36.5L53.8 32H56.5"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={still ? undefined : "animate-breathe"}
      />

      {/* Punto focal blanco del núcleo */}
      <circle cx="31" cy="32" r="2.2" fill="#FFFFFF" />
    </svg>
  </span>
);

export interface BrandWordmarkProps {
  className?: string;
  accentClassName?: string;
}

/**
 * Logotipo tipográfico CoreClinic con distinción sutil entre "Core" y "Clinic".
 */
export const BrandWordmark: React.FC<BrandWordmarkProps> = ({
  className,
  accentClassName,
}) => (
  <span
    className={cn(
      "font-display inline-flex items-baseline tracking-[-0.022em]",
      className
    )}
  >
    <span className="font-bold">Core</span>
    <span className={cn("font-medium opacity-90", accentClassName)}>Clinic</span>
  </span>
);

export interface CodexFightLogoProps {
  size?: "xs" | "sm" | "md" | "lg";
  /**
   * El logotipo original de CodexFight es blanco sobre fondo transparente.
   * - `capsule`: cápsula oscura institucional que garantiza contraste en Light y Dark.
   * - `inline`: usa el logotipo directamente sobre fondos oscuros (`bg-panel-ink`).
   */
  variant?: "capsule" | "inline";
  className?: string;
}

const CF_SIZES = {
  xs: "h-4",
  sm: "h-5",
  md: "h-6",
  lg: "h-8",
};

/**
 * Logotipo oficial de CodexFight (`https://i.ibb.co/j9vRcWRb/logo-img1.png`).
 */
export const CodexFightLogo: React.FC<CodexFightLogoProps> = ({
  size = "sm",
  variant = "capsule",
  className,
}) => {
  const img = (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={CODEXFIGHT_LOGO_URL}
      alt="CodexFight"
      loading="lazy"
      decoding="async"
      className={cn(
        "w-auto object-contain select-none",
        CF_SIZES[size],
        variant === "inline" && className
      )}
    />
  );

  if (variant === "inline") return img;

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-chip border border-white/10 bg-[#0d1512] px-2.5 py-1 shadow-xs",
        className
      )}
    >
      {img}
    </span>
  );
};
