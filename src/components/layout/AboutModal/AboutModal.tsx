"use client";

import React from "react";
import {
  CalendarCheck,
  FileHeart,
  HeartPulse,
  ShieldCheck,
  Stethoscope,
} from "@/components/ui/Icons";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import {
  BrandMark,
  BrandWordmark,
  CodexFightLogo,
  PulseLine,
} from "@/components/ui/PulseLine";

export interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const PILLARS = [
  {
    icon: FileHeart,
    title: "Expediente Clínico Electrónico (ECE)",
    description:
      "Jerarquía de 3 segundos con visibilidad inmediata de alergias, grupo sanguíneo, antecedentes y documentos bajo resguardo.",
  },
  {
    icon: Stethoscope,
    title: "Estación de Consulta y CIE-10",
    description:
      "Autoguardado continuo, somatometría con detección de valores fuera de rango y prescripción médica acelerada por teclado.",
  },
  {
    icon: CalendarCheck,
    title: "Agenda Médica y Riel de Triage",
    description:
      "Línea de tiempo proporcional por consultorio y especialista, con validación de solapamientos y control de sala de espera.",
  },
  {
    icon: ShieldCheck,
    title: "Trazabilidad y Auditoría Clínica",
    description:
      "Cada ingreso, reprogramación, orden diagnóstica y firma de consulta queda sellado con profesional responsable y marca temporal.",
  },
];

const SPECS = [
  { label: "Versión de plataforma", value: "2.4.0 · Edición Hospitalaria" },
  { label: "Ingeniería y diseño", value: "Ingeniería CodexFight" },
  { label: "Sistema visual", value: "Clínico Editorial (Claro y Oscuro)" },
  { label: "Estándar de accesibilidad", value: "WCAG 2.2 Nivel AA" },
];

/**
 * Diálogo institucional "Acerca de CoreClinic · CodexFight".
 * Presenta la identidad del SaaS, su arquitectura funcional y el sello de
 * ingeniería de CodexFight.
 */
export const AboutModal: React.FC<AboutModalProps> = ({ isOpen, onClose }) => (
  <Modal
    isOpen={isOpen}
    onClose={onClose}
    size="lg"
    title="Acerca de CoreClinic"
    description="Plataforma SaaS B2B de gestión hospitalaria y expediente clínico electrónico de alta especialidad."
    footer={
      <div className="flex w-full flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <CodexFightLogo size="xs" />
          <span className="text-[0.6875rem] text-text-tertiary">
            © 2026 CoreClinic · Desarrollado por CodexFight
          </span>
        </div>
        <Button onClick={onClose} size="sm">
          Entendido
        </Button>
      </div>
    }
  >
    <div className="space-y-6">
      {/* Cabecera de identidad dual: Logo del SaaS + Logo de CodexFight */}
      <div className="relative overflow-hidden rounded-panel border border-border bg-panel-ink p-5 text-on-panel-ink sm:p-6">
        <div
          aria-hidden="true"
          className="bg-grid-ink pointer-events-none absolute inset-0 opacity-45"
        />

        <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3.5">
            <BrandMark size="lg" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-lg leading-tight text-white">
                  <BrandWordmark accentClassName="text-panel-accent" />
                </h3>
                <Badge variant="primary" size="sm" pill>
                  v2.4.0
                </Badge>
              </div>
              <p className="mt-0.5 text-xs text-panel-muted">
                Gestión Hospitalaria · Operación clínica de principio a fin
              </p>
            </div>
          </div>

          <div className="flex flex-col items-start gap-1 border-t border-white/10 pt-3 sm:items-end sm:border-t-0 sm:pt-0">
            <span className="text-[0.625rem] font-semibold tracking-[0.12em] text-panel-subtle uppercase">
              Desarrollado por
            </span>
            <CodexFightLogo size="md" variant="inline" />
          </div>
        </div>

        <div className="relative mt-4 flex items-center gap-3 border-t border-white/10 pt-3.5">
          <HeartPulse className="size-4 shrink-0 text-panel-accent" />
          <div className="w-36 text-panel-accent">
            <PulseLine height={18} />
          </div>
          <span className="num ml-auto text-[0.6875rem] text-panel-muted">
            Arquitectura Clínica B2B
          </span>
        </div>
      </div>

      {/* Pilares del producto */}
      <div className="space-y-3">
        <p className="eyebrow">Arquitectura de la plataforma</p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="space-y-1.5 rounded-card border border-border bg-surface-muted/50 p-4"
              >
                <div className="flex items-center gap-2">
                  <Icon className="size-4 shrink-0 text-primary" />
                  <h4 className="text-xs font-semibold text-heading">
                    {pillar.title}
                  </h4>
                </div>
                <p className="text-xs leading-relaxed text-text-secondary">
                  {pillar.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Ficha técnica */}
      <div className="overflow-hidden rounded-card border border-border bg-surface">
        <dl className="grid grid-cols-1 divide-y divide-border-subtle sm:grid-cols-2 sm:divide-x sm:divide-y-0">
          {SPECS.map((spec) => (
            <div key={spec.label} className="px-4 py-3">
              <dt className="text-[0.6875rem] font-medium text-text-tertiary">
                {spec.label}
              </dt>
              <dd className="num mt-0.5 text-xs font-semibold text-heading">
                {spec.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  </Modal>
);
