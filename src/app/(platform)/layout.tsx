import React from "react";
import { ShieldCheck } from "@/components/ui/Icons";
import { BrandMark, BrandWordmark } from "@/components/ui/PulseLine";
import { LinkButton } from "@/components/ui/Button";
import { ThemeToggle } from "@/components/layout/Theme";

export default function PlatformLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-border bg-surface/90 px-4 backdrop-blur-md sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <BrandMark size="sm" />
          <div className="min-w-0">
            <span className="block truncate text-sm leading-tight text-heading">
              <BrandWordmark accentClassName="text-primary" /> · Plataforma
            </span>
            <span className="block truncate text-[0.625rem] font-semibold tracking-[0.1em] text-text-tertiary uppercase">
              Asistente de configuración
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <span className="hidden items-center gap-2 rounded-control border border-primary-line bg-primary-light px-3 py-1.5 text-xs font-semibold text-primary-deep sm:inline-flex">
            <ShieldCheck className="size-3.5" />
            Paso requerido para activar
          </span>
          <ThemeToggle size="sm" />
          <LinkButton href="/medico" variant="ghost" size="sm">
            Salir
          </LinkButton>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
        <div className="animate-fade-in-up">{children}</div>
      </main>
    </div>
  );
}
