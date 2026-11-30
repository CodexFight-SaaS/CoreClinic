import React from "react";
import { cn } from "@/lib/utils";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * Riel de triage: borde izquierdo semántico de 3px. Es la firma del sistema
   * para codificar estado clínico sin añadir otra insignia.
   */
  rail?: "primary" | "critical" | "caution" | "stable" | "focus" | "quiet";
  /** Realce al pasar el cursor. Sólo para tarjetas que son enlaces o acciones. */
  interactive?: boolean;
}

const RAIL_COLORS: Record<NonNullable<CardProps["rail"]>, string> = {
  primary: "text-primary",
  critical: "text-critical",
  caution: "text-caution",
  stable: "text-stable",
  focus: "text-focus",
  quiet: "text-border-strong",
};

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, rail, interactive = false, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "relative overflow-hidden rounded-card border border-border bg-surface text-text-primary shadow-e1",
        rail && ["rail rail-animated pl-0.5", RAIL_COLORS[rail]],
        interactive && "lift cursor-pointer hover:border-primary/35",
        className
      )}
      {...props}
    />
  )
);
Card.displayName = "Card";

export const CardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "flex flex-col gap-1.5 border-b border-border-subtle px-5 py-4",
      className
    )}
    {...props}
  />
));
CardHeader.displayName = "CardHeader";

export const CardTitle = React.forwardRef<
  HTMLHeadingElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, children, ...props }, ref) => (
  <h3
    ref={ref}
    className={cn(
      "font-display text-[0.9375rem] leading-tight font-semibold tracking-[-0.012em] text-heading",
      className
    )}
    {...props}
  >
    {children}
  </h3>
));
CardTitle.displayName = "CardTitle";

export const CardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn("text-xs leading-relaxed text-text-secondary", className)}
    {...props}
  />
));
CardDescription.displayName = "CardDescription";

export const CardContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("px-5 py-4", className)} {...props} />
));
CardContent.displayName = "CardContent";

export const CardFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "flex items-center gap-3 border-t border-border-subtle bg-surface-muted/60 px-5 py-3.5",
      className
    )}
    {...props}
  />
));
CardFooter.displayName = "CardFooter";
