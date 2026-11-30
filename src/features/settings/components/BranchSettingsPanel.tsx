"use client";

import React from "react";
import {
  AlertCircle,
  Check,
  Plus,
  Trash2,
} from "@/components/ui/Icons";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { SectionHeading } from "@/components/clinical";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/features/auth/types";
import { AVAILABLE_SERVICES } from "../constants";
import type { BranchSettingsController } from "../hooks/useBranchSettings";

export interface BranchSettingsPanelProps {
  controller: BranchSettingsController;
  /** La página ya muestra el encabezado en la tarjeta; la modal lo integra aquí. */
  showStepHeading?: boolean;
  className?: string;
}

/** Contenido del paso activo: sede, servicios, consultorios y equipo. */
export const BranchSettingsPanel: React.FC<BranchSettingsPanelProps> = ({
  controller,
  showStepHeading = false,
  className,
}) => {
  const {
    step,
    current,
    error,
    branch,
    setBranch,
    services,
    newService,
    setNewService,
    hours,
    setHours,
    offices,
    newOffice,
    setNewOffice,
    team,
    newMember,
    setNewMember,
    toggleService,
    addService,
    addOffice,
    removeOffice,
    addMember,
    removeMember,
    summary,
  } = controller;

  return (
    <div className={cn("space-y-5", className)}>
      {showStepHeading && (
        <SectionHeading
          title={current.title}
          description={current.description}
        />
      )}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-card border border-critical-line bg-critical-tint px-3.5 py-3 text-xs leading-relaxed text-critical-ink"
        >
          <AlertCircle className="mt-px size-4 shrink-0 text-critical" />
          <span>{error}</span>
        </div>
      )}

      {/* La clave remonta el panel: cada paso entra con su animación */}
      <div key={step} className="animate-fade-in-up space-y-5">
        {/* ---------------------------------------------- Paso 1 */}
        {step === 1 && (
          <div className="space-y-4">
            <Input
              label="Nombre de la sede"
              name="branch-name"
              value={branch.name}
              onChange={(event) =>
                setBranch((current) => ({
                  ...current,
                  name: event.target.value,
                }))
              }
              required
            />
            <Input
              label="Dirección completa"
              name="branch-address"
              value={branch.address}
              onChange={(event) =>
                setBranch((current) => ({
                  ...current,
                  address: event.target.value,
                }))
              }
              helperText="Calle, número, colonia, alcaldía o municipio."
            />
            <Input
              label="Teléfono de la sede"
              name="branch-phone"
              type="tel"
              inputMode="tel"
              value={branch.phone}
              onChange={(event) =>
                setBranch((current) => ({
                  ...current,
                  phone: event.target.value,
                }))
              }
              numeric
            />
          </div>
        )}

        {/* ---------------------------------------------- Paso 2 */}
        {step === 2 && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {AVAILABLE_SERVICES.map((service, index) => {
                const isSelected = services.includes(service);
                return (
                  <button
                    key={service}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => toggleService(service)}
                    style={{ "--i": index } as React.CSSProperties}
                    className={cn(
                      "stagger flex cursor-pointer items-center gap-2.5 rounded-field border px-3.5 py-2.5 text-left",
                      "transition-[border-color,background-color] duration-150 ease-out-quint",
                      isSelected
                        ? "border-primary bg-primary-light"
                        : "border-border bg-surface hover:border-border-strong hover:bg-surface-muted"
                    )}
                  >
                    <span
                      className={cn(
                        "grid size-[1.125rem] shrink-0 place-items-center rounded-[5px] border transition-colors duration-150",
                        isSelected
                          ? "border-accent-solid bg-accent-solid text-on-accent"
                          : "border-border-strong bg-surface"
                      )}
                    >
                      {isSelected && <Check className="size-3 stroke-[3]" />}
                    </span>
                    <span
                      className={cn(
                        "text-xs font-medium",
                        isSelected
                          ? "text-primary-deep"
                          : "text-text-primary"
                      )}
                    >
                      {service}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col gap-3 border-t border-border-subtle pt-4 sm:flex-row sm:items-end">
              <Input
                label="Agregar otro servicio"
                name="custom-service"
                placeholder="Oftalmología, Dermatología…"
                value={newService}
                onChange={(event) => setNewService(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key !== "Enter") return;
                  event.preventDefault();
                  addService();
                }}
              />
              <Button
                variant="outline"
                className="shrink-0"
                disabled={newService.trim() === ""}
                onClick={addService}
                leftIcon={<Plus className="size-4" />}
              >
                Agregar
              </Button>
            </div>

            <p className="text-xs text-text-tertiary">
              <span className="num font-semibold text-text-secondary">
                {services.length}
              </span>{" "}
              servicios activos
            </p>
          </div>
        )}

        {/* ---------------------------------------------- Paso 3 */}
        {step === 3 && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-4 sm:max-w-sm">
              <Input
                label="Apertura"
                name="hours-start"
                type="time"
                value={hours.start}
                onChange={(event) =>
                  setHours((current) => ({
                    ...current,
                    start: event.target.value,
                  }))
                }
                numeric
              />
              <Input
                label="Cierre"
                name="hours-end"
                type="time"
                value={hours.end}
                onChange={(event) =>
                  setHours((current) => ({
                    ...current,
                    end: event.target.value,
                  }))
                }
                numeric
              />
            </div>

            <div className="space-y-2 border-t border-border-subtle pt-4">
              {offices.map((office, index) => (
                <div
                  key={office.id}
                  className="stagger flex items-center justify-between gap-3 rounded-field border border-border bg-surface-muted px-3.5 py-2.5"
                  style={{ "--i": index } as React.CSSProperties}
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-heading">
                      {office.name}
                    </p>
                    <p className="truncate text-[0.6875rem] text-text-tertiary">
                      {office.area} · {office.specialty}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeOffice(office.id)}
                    aria-label={`Quitar ${office.name}`}
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              ))}

              {offices.length === 0 && (
                <p className="rounded-card border border-dashed border-border-strong px-4 py-5 text-center text-xs text-text-tertiary">
                  Agregue al menos un consultorio para habilitar la agenda.
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 border-t border-border-subtle pt-4 sm:grid-cols-2 lg:grid-cols-4">
              <Input
                label="Consultorio"
                name="office-name"
                placeholder="Consultorio 305"
                value={newOffice.name}
                onChange={(event) =>
                  setNewOffice((current) => ({
                    ...current,
                    name: event.target.value,
                  }))
                }
              />
              <Input
                label="Ubicación"
                name="office-area"
                placeholder="Piso 3 · Especialidades"
                value={newOffice.area}
                onChange={(event) =>
                  setNewOffice((current) => ({
                    ...current,
                    area: event.target.value,
                  }))
                }
              />
              <Select
                label="Servicio"
                name="office-specialty"
                value={newOffice.specialty}
                onChange={(event) =>
                  setNewOffice((current) => ({
                    ...current,
                    specialty: event.target.value,
                  }))
                }
                options={services.map((service) => ({
                  value: service,
                  label: service,
                }))}
              />
              <div className="flex items-end">
                <Button
                  variant="outline"
                  className="w-full"
                  disabled={newOffice.name.trim() === ""}
                  onClick={addOffice}
                  leftIcon={<Plus className="size-4" />}
                >
                  Agregar
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* ---------------------------------------------- Paso 4 */}
        {step === 4 && (
          <div className="space-y-5">
            <div className="space-y-2">
              {team.map((member, index) => (
                <div
                  key={member.email}
                  className="stagger flex items-center justify-between gap-3 rounded-field border border-border bg-surface-muted px-3.5 py-2.5"
                  style={{ "--i": index } as React.CSSProperties}
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-heading">
                      {member.name}
                    </p>
                    <p className="truncate text-[0.6875rem] text-text-tertiary">
                      {member.email}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <Badge
                      variant={member.role === "medico" ? "primary" : "info"}
                      size="sm"
                      pill
                    >
                      {member.role === "medico"
                        ? "Médico"
                        : member.role === "recepcion"
                          ? "Recepción"
                          : "Administración"}
                    </Badge>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeMember(member.email)}
                      aria-label={`Quitar a ${member.name}`}
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-3 border-t border-border-subtle pt-4 sm:grid-cols-2 lg:grid-cols-4">
              <Input
                label="Nombre"
                name="member-name"
                placeholder="Dra. Ana Ruiz"
                value={newMember.name}
                onChange={(event) =>
                  setNewMember((current) => ({
                    ...current,
                    name: event.target.value,
                  }))
                }
              />
              <Input
                label="Correo"
                name="member-email"
                type="email"
                placeholder="ana.ruiz@hospital.com"
                value={newMember.email}
                onChange={(event) =>
                  setNewMember((current) => ({
                    ...current,
                    email: event.target.value,
                  }))
                }
              />
              <Select
                label="Rol"
                name="member-role"
                value={newMember.role}
                onChange={(event) =>
                  setNewMember((current) => ({
                    ...current,
                    role: event.target.value as UserRole,
                  }))
                }
                options={[
                  { value: "medico", label: "Médico" },
                  { value: "recepcion", label: "Recepción" },
                  { value: "admin", label: "Administración" },
                ]}
              />
              <div className="flex items-end">
                <Button
                  variant="outline"
                  className="w-full"
                  disabled={
                    newMember.name.trim() === "" ||
                    newMember.email.trim() === ""
                  }
                  onClick={addMember}
                  leftIcon={<Plus className="size-4" />}
                >
                  Invitar
                </Button>
              </div>
            </div>

            {/* Resumen antes de activar */}
            <div className="rounded-card border border-primary-line bg-primary-light p-4">
              <p className="eyebrow text-primary-deep">
                Resumen de la configuración
              </p>
              <dl className="mt-2.5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { label: "Sede", value: summary.branch },
                  { label: "Servicios", value: String(summary.services) },
                  { label: "Consultorios", value: String(summary.offices) },
                  { label: "Equipo", value: String(summary.team) },
                ].map((item) => (
                  <div key={item.label}>
                    <dt className="text-[0.625rem] font-medium text-primary-deep/70">
                      {item.label}
                    </dt>
                    <dd className="truncate text-xs font-semibold text-heading">
                      {item.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
