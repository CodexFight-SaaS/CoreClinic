"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  LogIn,
  Mail,
  Stethoscope,
  UserRound,
  ShieldCheck,
} from "@/components/ui/Icons";
import {
  authService,
  getHomeRouteForRole,
} from "@/features/auth/services/authService";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Checkbox } from "@/components/ui/Checkbox";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/features/auth/types";

const ROLE_META: Record<
  UserRole,
  { label: string; icon: React.ElementType; hint: string }
> = {
  medico: {
    label: "Médico",
    icon: Stethoscope,
    hint: "Consulta y expediente",
  },
  recepcion: {
    label: "Recepción",
    icon: UserRound,
    hint: "Agenda y llegada",
  },
  admin: {
    label: "Administración",
    icon: ShieldCheck,
    hint: "Sede y equipo",
  },
};

const DEMO_PASSWORD = "demo2026";

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();

  const demoUsers = useMemo(() => authService.getDemoUsers(), []);
  const [email, setEmail] = useState(
    "dra.alarcon@hospitalmetropolitano.com"
  );
  const [password, setPassword] = useState(DEMO_PASSWORD);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const result = await authService.login(email, password);

      if (!result.success || !result.user) {
        setError(result.error ?? "No fue posible validar las credenciales.");
        setIsLoading(false);
        return;
      }

      toast({
        tone: "success",
        title: `Bienvenida de vuelta, ${result.user.name.split(" ")[0]}`,
        description: `${result.user.roleLabel} · ${result.user.branchName}`,
      });

      router.push(getHomeRouteForRole(result.user.role));
    } catch {
      setError("Ocurrió un error inesperado al iniciar la sesión.");
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <header className="space-y-1.5">
        <p className="eyebrow">Acceso institucional</p>
        <h1 className="font-display text-[1.75rem] leading-tight font-semibold tracking-[-0.028em] text-heading">
          Iniciar sesión
        </h1>
        <p className="text-sm leading-relaxed text-text-secondary">
          Ingrese con sus credenciales autorizadas para abrir su espacio de
          trabajo clínico.
        </p>
      </header>

      {/* Acceso rápido por perfil: la demostración se recorre por rol */}
      <section
        aria-label="Perfiles de demostración"
        className="rounded-card border border-border bg-surface p-3 shadow-e1"
      >
        <p className="eyebrow mb-2.5">Entrar como</p>
        <div className="grid grid-cols-3 gap-2">
          {demoUsers.slice(0, 3).map((user) => {
            const meta = ROLE_META[user.role];
            const Icon = meta.icon;
            const isSelected = email === user.email;

            return (
              <button
                key={user.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => {
                  setEmail(user.email);
                  setPassword(DEMO_PASSWORD);
                  setError(null);
                }}
                className={cn(
                  "group cursor-pointer rounded-field border p-2.5 text-left",
                  "transition-[border-color,background-color,transform] duration-150 ease-out-quint active:scale-[0.98]",
                  isSelected
                    ? "border-primary bg-primary-light shadow-e1"
                    : "border-border bg-surface-muted hover:border-border-strong hover:bg-surface"
                )}
              >
                <Icon
                  className={cn(
                    "size-4 transition-colors duration-150",
                    isSelected ? "text-primary" : "text-text-tertiary"
                  )}
                />
                <span
                  className={cn(
                    "mt-1.5 block text-xs leading-tight font-semibold",
                    isSelected ? "text-primary-deep" : "text-text-primary"
                  )}
                >
                  {meta.label}
                </span>
                <span className="block truncate text-[0.625rem] leading-tight text-text-tertiary">
                  {meta.hint}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {error && (
          <div
            role="alert"
            className="animate-fade-in-down flex items-start gap-2.5 rounded-card border border-critical-line bg-critical-tint px-3.5 py-3 text-xs leading-relaxed text-critical-ink"
          >
            <AlertCircle className="mt-px size-4 shrink-0 text-critical" />
            <span>{error}</span>
          </div>
        )}

        <Input
          label="Correo institucional"
          name="email"
          type="email"
          autoComplete="username"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="nombre@hospital.com"
          leftIcon={<Mail className="size-4" />}
          required
        />

        <div className="relative">
          <Input
            label="Contraseña"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="••••••••"
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword((visible) => !visible)}
            aria-label={
              showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
            }
            className="absolute top-[1.75rem] right-1.5 grid size-8 cursor-pointer place-items-center rounded-chip text-text-tertiary transition-colors duration-150 hover:bg-surface-sunken hover:text-text-primary"
          >
            {showPassword ? (
              <EyeOff className="size-4" />
            ) : (
              <Eye className="size-4" />
            )}
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-0.5">
          <Checkbox
            label="Recordar esta sesión"
            name="remember"
            checked={rememberMe}
            onChange={(event) => setRememberMe(event.target.checked)}
          />
          <Link
            href="/recuperar-acceso"
            className="rounded-chip text-xs font-semibold text-primary transition-colors duration-150 hover:text-primary-dark"
          >
            ¿Olvidó su contraseña?
          </Link>
        </div>

        <Button
          type="submit"
          size="lg"
          className="w-full"
          isLoading={isLoading}
          rightIcon={<LogIn className="size-4" />}
        >
          Abrir espacio de trabajo
        </Button>
      </form>

      <footer className="flex flex-col items-center gap-1.5 border-t border-border pt-5 text-center">
        <span className="text-xs text-text-secondary">
          ¿Su institución aún no está en la plataforma?
        </span>
        <Link
          href="/registro"
          className="inline-flex items-center gap-1 rounded-chip text-xs font-semibold text-primary transition-colors duration-150 hover:text-primary-dark"
        >
          Registrar una institución de salud
          <ArrowRight className="size-3.5" />
        </Link>
      </footer>
    </div>
  );
}
