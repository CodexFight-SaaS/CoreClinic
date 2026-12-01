"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import {
  Building2,
  CalendarCheck,
  FileHeart,
  Info,
  LogIn,
  ShieldCheck,
} from "@/components/ui/Icons";
import {
  BrandMark,
  BrandWordmark,
  CodexFightLogo,
  PulseLine,
} from "@/components/ui/PulseLine";
import { ThemeToggle } from "@/components/layout/Theme";
import {
  AtmosphericField,
  AuthRouteTransition,
  ClinicMarquee,
} from "@/components/motion";
import { AboutModal } from "@/components/layout/AboutModal";
import { EASE_FLUID } from "@/lib/motion";
import { cn } from "@/lib/utils";

const AUTH_TABS = [
  { href: "/login", label: "Iniciar sesión", icon: LogIn },
  { href: "/registro", label: "Registrar institución", icon: Building2 },
] as const;

/** Capacidades reales del producto; no cifras inventadas ni testimonios falsos. */
const CAPABILITIES = [
  {
    icon: CalendarCheck,
    title: "Agenda con detección de conflictos",
    description:
      "Turnos por profesional y consultorio, con validación de solapamientos y trazabilidad de cada cambio.",
  },
  {
    icon: FileHeart,
    title: "Expediente clínico continuo",
    description:
      "Antecedentes, alergias, estudios y notas de evolución en una sola historia del paciente.",
  },
  {
    icon: ShieldCheck,
    title: "Auditoría por responsable",
    description:
      "Cada alta, reprogramación y cierre de consulta queda sellado con usuario, fecha y motivo.",
  },
];

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const showModeSwitcher =
    pathname === "/login" || pathname === "/registro";

  return (
    <div className="flex min-h-screen flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      {/* ------------------------------------------------ Panel institucional */}
      <aside className="relative hidden flex-col justify-between overflow-hidden border-r border-border bg-panel-ink p-10 text-on-panel-ink lg:flex xl:p-14">
        {/* Profundidad en tres capas, de atrás hacia delante: luz difusa que
            responde al puntero, retícula técnica y línea arquitectónica. La
            retícula y la línea sostienen el tono institucional para que la
            luz aporte volumen sin volver decorativo el panel. */}
        <AtmosphericField intensity="full" tone="ink" />
        <div
          aria-hidden="true"
          className="bg-grid-ink pointer-events-none absolute inset-0 opacity-50"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-10 w-px bg-white/6 xl:left-14"
        />

        <div className="relative flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <BrandMark size="md" />
            <div>
              <BrandWordmark
                className="block text-base leading-tight text-white"
                accentClassName="text-panel-accent"
              />
              <span className="block text-[0.625rem] font-semibold tracking-[0.12em] text-panel-muted uppercase">
                Plataforma de gestión hospitalaria
              </span>
            </div>
          </div>
          <CodexFightLogo size="sm" variant="inline" className="opacity-90" />
        </div>

        <div className="relative max-w-md space-y-7">
          <div className="space-y-4">
            <p className="text-[0.6875rem] font-bold tracking-[0.12em] text-panel-accent uppercase">
              Operación clínica, de principio a fin
            </p>
            <h2 className="font-display text-display leading-[1.08] font-semibold tracking-[-0.03em] text-balance">
              Del momento en que el paciente llega
              <span className="text-panel-accent"> al cierre de su consulta.</span>
            </h2>
            <div className="w-48 text-panel-accent">
              <PulseLine height={24} />
            </div>
          </div>

          <ul className="space-y-5">
            {CAPABILITIES.map((capability, index) => {
              const Icon = capability.icon;
              return (
                <li
                  key={capability.title}
                  className="stagger flex gap-3.5"
                  style={{ "--i": index + 1 } as React.CSSProperties}
                >
                  <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-chip bg-white/7 text-panel-accent inset-ring inset-ring-white/10">
                    <Icon className="size-4" />
                  </span>
                  <div className="space-y-0.5">
                    <p className="text-[0.8125rem] leading-snug font-semibold">
                      {capability.title}
                    </p>
                    <p className="text-xs leading-relaxed text-panel-muted">
                      {capability.description}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Instalaciones reales, como textura bajo el discurso del panel. */}
        <div className="relative space-y-2.5">
          <p className="text-[0.625rem] font-semibold tracking-[0.12em] text-panel-subtle uppercase">
            Clínicas y consultorios privados
          </p>
          <ClinicMarquee tone="ink" />
        </div>

        <div className="relative flex items-center justify-between gap-4 border-t border-white/10 pt-4">
          <p className="text-[0.6875rem] leading-relaxed text-panel-subtle">
            © 2026 CoreClinic · Ingeniería por CodexFight. Datos clínicos
            demostrativos en almacenamiento local.
          </p>
          <button
            type="button"
            onClick={() => setIsAboutOpen(true)}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-chip border border-white/12 bg-white/6 px-2.5 py-1 text-[0.6875rem] font-semibold text-on-panel-ink transition-colors duration-150 hover:bg-white/12"
          >
            <Info className="size-3.5 text-panel-accent" />
            Acerca de…
          </button>
        </div>
      </aside>

      {/* ------------------------------------------------------ Panel de acceso */}
      <main className="flex flex-1 flex-col bg-canvas">
        {/* Marca compacta en móvil */}
        {/* Fija como las cabeceras del espacio clínico y del asistente: era la
            única del producto que se iba con el scroll. */}
        <div className="sticky top-0 z-40 flex items-center justify-between border-b border-border bg-surface/95 px-4 py-3.5 backdrop-blur-md lg:hidden">
          <div className="flex items-center gap-2.5">
            <BrandMark size="sm" />
            <div>
              <BrandWordmark
                className="block text-sm leading-tight text-heading"
                accentClassName="text-primary"
              />
              <span className="block text-[0.625rem] font-semibold tracking-[0.1em] text-text-tertiary uppercase">
                Gestión hospitalaria
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsAboutOpen(true)}
              aria-label="Acerca de CoreClinic"
              className="grid size-7 cursor-pointer place-items-center rounded-chip border border-border bg-surface-muted text-text-secondary"
            >
              <Info className="size-3.5" />
            </button>
            <ThemeToggle size="sm" />
          </div>
        </div>

        {/* En móvil el panel institucional no se muestra, así que la cinta
            vive aquí, bajo la marca y por encima del formulario: se ve al
            entrar sin empujar los campos fuera de la pantalla. */}
        <div className="border-b border-border bg-surface-muted py-3 lg:hidden">
          <ClinicMarquee duration={40} tone="canvas" />
        </div>

        <div className="flex flex-1 items-center justify-center overflow-x-clip px-4 py-6 sm:px-8 sm:py-10">
          <div className="w-full max-w-[28rem] sm:rounded-[18px] sm:border sm:border-border/80 sm:bg-surface/75 sm:p-7 sm:shadow-e2 sm:backdrop-blur-md">
            {showModeSwitcher ? (
              <nav
                aria-label="Cambiar entre acceso y registro"
                className="mb-6 grid grid-cols-2 gap-1 rounded-[12px] border border-border bg-surface-muted/90 p-1 shadow-xs"
              >
                {AUTH_TABS.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = pathname === tab.href;

                  return (
                    <Link
                      key={tab.href}
                      href={tab.href}
                      aria-current={isActive ? "page" : undefined}
                      className={cn(
                        "relative z-0 flex min-h-10 items-center justify-center gap-1.5 rounded-[9px] px-3 py-2 text-xs font-semibold transition-colors duration-200 sm:text-[0.8125rem]",
                        isActive
                          ? "text-heading"
                          : "text-text-tertiary hover:text-text-primary"
                      )}
                    >
                      {isActive ? (
                        <motion.span
                          layoutId="auth-mode-pill"
                          aria-hidden="true"
                          transition={
                            reduce
                              ? { duration: 0.01 }
                              : { duration: 0.32, ease: EASE_FLUID }
                          }
                          className="absolute inset-0 -z-10 rounded-[9px] border border-border bg-surface shadow-sm"
                        />
                      ) : null}
                      <Icon
                        className={cn(
                          "size-3.5 shrink-0 transition-colors duration-200",
                          isActive ? "text-primary" : "text-text-tertiary"
                        )}
                      />
                      <span className="truncate">{tab.label}</span>
                    </Link>
                  );
                })}
              </nav>
            ) : null}

            <AuthRouteTransition>{children}</AuthRouteTransition>
          </div>
        </div>

        <footer className="hidden items-center justify-between gap-4 border-t border-border px-8 py-4 text-[0.6875rem] text-text-tertiary lg:flex">
          <div className="flex items-center gap-2.5">
            <CodexFightLogo size="xs" />
            <span>Privacidad y protección de datos de salud</span>
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setIsAboutOpen(true)}
              className="inline-flex cursor-pointer items-center gap-1 font-semibold text-text-secondary transition-colors duration-150 hover:text-primary"
            >
              <Info className="size-3.5" />
              Acerca de…
            </button>
            <ThemeToggle size="sm" />
          </div>
        </footer>
      </main>

      <AboutModal isOpen={isAboutOpen} onClose={() => setIsAboutOpen(false)} />
    </div>
  );
}
