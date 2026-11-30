"use client";

import React from "react";
import {
  Building2,
  HeartPulse,
  KeyRound,
  Layers,
  LogOut,
  Mail,
  ShieldCheck,
  UserCog,
} from "@/components/ui/Icons";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { getInitials } from "@/components/ui/Avatar";
import { PulseLine } from "@/components/ui/PulseLine";
import { useSession } from "@/features/auth/context";
import { capitalize, cn } from "@/lib/utils";

export interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface ProfileRow {
  label: string;
  icon: React.ReactNode;
  value: React.ReactNode;
}

/** Ficha de identidad del profesional en turno. */
function ProfileCard({ children }: { children: React.ReactNode }) {
  return (
    <div className="overflow-hidden rounded-card border border-border bg-surface">
      <div className="divide-y divide-border-subtle">{children}</div>
    </div>
  );
}

function ProfileRow({ row }: { row: ProfileRow }) {
  return (
    <div className="flex items-start gap-3 px-4 py-3">
      <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-chip border border-border-subtle bg-surface-muted text-text-tertiary">
        {row.icon}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[0.6875rem] font-medium text-text-tertiary">
          {row.label}
        </p>
        <div className="mt-0.5 text-xs font-semibold break-words text-heading">
          {row.value}
        </div>
      </div>
    </div>
  );
}

/**
 * Modal «Mi perfil»: identidad, cuenta y adscripción del usuario activo.
 * En móvil el `Modal` la presenta como hoja inferior con asa de arrastre.
 */
export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { user, logout } = useSession();

  const handleLogout = () => {
    onClose();
    logout();
  };

  const accountRows: ProfileRow[] = user
    ? [
        {
          label: "Correo institucional",
          icon: <Mail className="size-3.5" />,
          value: (
            <a
              href={`mailto:${user.email}`}
              className="break-all font-medium text-primary-deep hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/35"
            >
              {user.email}
            </a>
          ),
        },
        {
          label: "Identificador de usuario",
          icon: <KeyRound className="size-3.5" />,
          value: <span className="num text-[0.6875rem]">{user.id}</span>,
        },
        {
          label: "Estado de la cuenta",
          icon: <ShieldCheck className="size-3.5" />,
          value: (
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className={cn(
                  "size-1.5 rounded-full",
                  user.status === "activo" ? "bg-stable" : "bg-caution"
                )}
              />
              {user.status === "activo" ? "Activa y verificada" : "Inactiva"}
            </span>
          ),
        },
      ]
    : [];

  const affiliationRows: ProfileRow[] = user
    ? [
        {
          label: "Institución",
          icon: <Building2 className="size-3.5" />,
          value: user.institutionName,
        },
        {
          label: "Sede y consultorio",
          icon: <Layers className="size-3.5" />,
          value: user.branchName,
        },
        {
          label: "Rol en la plataforma",
          icon: <UserCog className="size-3.5" />,
          value: user.roleLabel || capitalize(user.role),
        },
      ]
    : [];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="sm"
      title="Mi perfil"
      description="Identidad, cuenta y adscripción clínica del profesional en turno."
      footer={
        <div className="flex w-full flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={handleLogout}
            className="apple-press inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-chip px-3 text-xs font-semibold text-text-secondary hover:bg-critical-tint hover:text-critical-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/35"
          >
            <LogOut className="size-4" />
            Cerrar sesión
          </button>
          <Button size="sm" onClick={onClose}>
            Entendido
          </Button>
        </div>
      }
    >
      {user ? (
        <div className="space-y-5">
          {/* Credencial del profesional: textura arquitectónica + pulso clínico */}
          <div className="relative overflow-hidden rounded-panel border border-border bg-panel-ink p-5 text-on-panel-ink">
            <div
              aria-hidden="true"
              className="bg-grid-ink pointer-events-none absolute inset-0 opacity-45"
            />

            <div className="relative flex items-start gap-4">
              <span
                aria-hidden="true"
                className="grid size-16 shrink-0 place-items-center rounded-full bg-white/10 font-display text-xl font-semibold text-white ring-1 ring-white/20"
              >
                {getInitials(user.name)}
              </span>

              <div className="min-w-0 flex-1">
                <p className="text-[0.625rem] font-semibold tracking-[0.12em] text-panel-subtle uppercase">
                  Profesional en turno
                </p>
                <h3 className="mt-1 font-display text-xl leading-tight font-semibold text-white">
                  {user.name}
                </h3>
                <p className="mt-0.5 text-xs leading-relaxed text-panel-muted">
                  {user.roleLabel}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2 py-0.5 text-[0.625rem] font-semibold text-white">
                    <span
                      aria-hidden="true"
                      className={cn(
                        "size-1.5 rounded-full",
                        user.status === "activo"
                          ? "bg-panel-accent"
                          : "bg-caution"
                      )}
                    />
                    {user.status === "activo" ? "Cuenta activa" : "Cuenta inactiva"}
                  </span>
                  <span className="num rounded-chip border border-white/10 bg-white/5 px-1.5 py-0.5 text-[0.625rem] text-panel-muted">
                    {user.id}
                  </span>
                </div>
              </div>
            </div>

            <div className="relative mt-4 flex items-center gap-3 border-t border-white/10 pt-3">
              <HeartPulse className="size-4 shrink-0 text-panel-accent" />
              <div className="w-28 text-panel-accent">
                <PulseLine height={16} still />
              </div>
              <span className="ml-auto text-[0.625rem] text-panel-subtle">
                Sesión verificada
              </span>
            </div>
          </div>

          <section className="space-y-2">
            <p className="eyebrow">Datos de la cuenta</p>
            <ProfileCard>
              {accountRows.map((row) => (
                <ProfileRow key={row.label} row={row} />
              ))}
            </ProfileCard>
          </section>

          <section className="space-y-2">
            <p className="eyebrow">Adscripción clínica</p>
            <ProfileCard>
              {affiliationRows.map((row) => (
                <ProfileRow key={row.label} row={row} />
              ))}
            </ProfileCard>
          </section>

          <div className="flex items-start gap-2.5 rounded-card border border-border-subtle bg-surface-muted/60 px-3.5 py-3">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-stable" />
            <p className="text-[0.6875rem] leading-relaxed text-text-secondary">
              Sesión protegida en este dispositivo. Los permisos de tu rol se
              aplican a toda la plataforma y quedan registrados en la auditoría
              clínica.
            </p>
          </div>
        </div>
      ) : (
        <p className="text-xs leading-relaxed text-text-secondary">
          No hay una sesión activa. Vuelve a iniciar sesión para consultar los
          datos del profesional.
        </p>
      )}
    </Modal>
  );
};
