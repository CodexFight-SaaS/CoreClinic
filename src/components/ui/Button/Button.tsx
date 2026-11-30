import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Loader2 } from "@/components/ui/Icons";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "danger"
  | "success"
  | "subtle";

export type ButtonSize = "sm" | "md" | "lg" | "icon";

/* Altura fija por tamaño: evita cajas de 1–2px de diferencia entre acciones. */
const SIZE_STYLES: Record<ButtonSize, string> = {
  sm: "h-8 px-3 text-xs gap-1.5 rounded-chip",
  md: "h-10 px-4 text-sm gap-2 rounded-control",
  lg: "h-11 px-5 text-sm gap-2.5 rounded-control",
  icon: "size-9 rounded-control",
};

/**
 * Cada relleno usa su pareja `*-solid` / `on-*`, verificada a ≥ 4.5:1 en ambos
 * temas. En claro el relleno es oscuro con texto blanco; en oscuro se invierte
 * a relleno luminoso con texto profundo, que es lo que mantiene legible el
 * texto del botón sin apagar el acento.
 */
const VARIANT_STYLES: Record<ButtonVariant, string> = {
  primary:
    "bg-accent-solid text-on-accent shadow-e1 hover:bg-accent-solid-hover active:bg-accent-solid-active",
  secondary:
    "bg-ink-solid text-on-ink shadow-e1 hover:bg-ink-solid-hover active:bg-ink-solid-hover",
  outline:
    "border border-border-strong bg-surface text-text-primary hover:border-primary/50 hover:bg-primary-light active:bg-primary-soft",
  ghost:
    "bg-transparent text-text-secondary hover:bg-surface-sunken hover:text-text-primary active:bg-border-subtle",
  subtle:
    "bg-surface-sunken text-text-primary hover:bg-border-subtle active:bg-border",
  danger:
    "bg-critical-solid text-on-critical shadow-e1 hover:bg-critical-solid-hover active:bg-critical-solid-hover",
  success:
    "bg-stable-solid text-on-stable shadow-e1 hover:bg-stable-solid-hover active:bg-stable-solid-hover",
};

/** Estilos compartidos por `Button` y `LinkButton`: una sola fuente de verdad. */
export function buttonStyles(
  variant: ButtonVariant = "primary",
  size: ButtonSize = "md",
  className?: string
): string {
  return cn(
    "apple-press relative inline-flex shrink-0 cursor-pointer items-center justify-center font-semibold whitespace-nowrap select-none",
    "focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/35 focus-visible:ring-offset-1 focus-visible:ring-offset-canvas",
    "disabled:pointer-events-none disabled:opacity-45",
    SIZE_STYLES[size],
    VARIANT_STYLES[variant],
    className
  );
}

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Jerarquía de acción. Una sola `primary` por vista. */
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      isLoading = false,
      leftIcon,
      rightIcon,
      children,
      disabled,
      type = "button",
      ...props
    },
    ref
  ) => (
    <button
      ref={ref}
      type={type}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      className={buttonStyles(variant, size, className)}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="size-4 shrink-0 animate-spin" aria-hidden="true" />
      ) : (
        leftIcon && <span className="inline-flex shrink-0">{leftIcon}</span>
      )}
      {children && <span className="truncate">{children}</span>}
      {!isLoading && rightIcon && (
        <span className="inline-flex shrink-0">{rightIcon}</span>
      )}
    </button>
  )
);

Button.displayName = "Button";

export interface LinkButtonProps
  extends Omit<React.ComponentProps<typeof Link>, "className"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  className?: string;
}

/**
 * Enlace con apariencia de acción. Se usa siempre que el destino es una ruta:
 * produce un `<a>` navegable (nueva pestaña, teclado, lectores de pantalla)
 * en lugar de anidar un botón dentro de un enlace.
 */
export const LinkButton: React.FC<LinkButtonProps> = ({
  variant = "primary",
  size = "md",
  leftIcon,
  rightIcon,
  className,
  children,
  ...props
}) => (
  <Link className={buttonStyles(variant, size, className)} {...props}>
    {leftIcon && <span className="inline-flex shrink-0">{leftIcon}</span>}
    {children && <span className="truncate">{children}</span>}
    {rightIcon && <span className="inline-flex shrink-0">{rightIcon}</span>}
  </Link>
);
