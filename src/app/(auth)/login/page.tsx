"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Check,
  Lock,
  Mail,
  ShieldCheck,
  Stethoscope,
  UserRound,
} from "@/components/ui/Icons";
import { authService, getHomeRouteForRole } from "@/features/auth/services/authService";
import {
  ClinicCheck,
  ClinicField,
  ClinicNotice,
  ClinicSubmit,
} from "@/components/heroui/ClinicControls";
import { useToast } from "@/components/ui/Toast";
import { useSessionTransition } from "@/components/layout/SessionTransition";
import { Stagger } from "@/components/motion";
import {
  collectEmptyFields,
  emptyFieldsTitle,
  formatFieldList,
} from "@/lib/validation";
import { cn, getFirstName } from "@/lib/utils";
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
  const { begin: beginTransition } = useSessionTransition();
  const formRef = useRef<HTMLFormElement>(null);

  const demoUsers = useMemo(() => authService.getDemoUsers(), []);
  const [email, setEmail] = useState(
    "dra.alarcon@hospitalmetropolitano.com"
  );
  const [password, setPassword] = useState(DEMO_PASSWORD);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{
    email?: string;
    password?: string;
  }>({});
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    /* Campos vacíos: error junto a cada control y un solo aviso que nombre lo
       que falta. No se llama al servicio con un formulario incompleto. */
    const { errors, missing, isValid } = collectEmptyFields({
      email: { value: email, label: "Correo institucional" },
      password: { value: password, label: "Contraseña" },
    });

    setFieldErrors(errors);

    if (!isValid) {
      const firstInvalidName = Object.keys(errors)[0];
      if (firstInvalidName) {
        formRef.current
          ?.querySelector<HTMLInputElement>(`input[name="${firstInvalidName}"]`)
          ?.focus();
      }
      toast({
        tone: "warning",
        title: emptyFieldsTitle(missing.length),
        description: formatFieldList(missing),
      });
      return;
    }

    setIsLoading(true);

    try {
      const result = await authService.login(email, password, rememberMe);

      if (!result.success || !result.user) {
        /* La credencial rechazada se queda junto al formulario: ahí persiste
           mientras el usuario corrige, cosa que un toast no hace. */
        setError(result.error ?? "No fue posible validar las credenciales.");
        setIsLoading(false);
        return;
      }

      const firstName = getFirstName(result.user.name);

      beginTransition({
        direction: "in",
        message: `Abriendo el espacio de ${firstName}…`,
      });

      toast({
        tone: "success",
        title: `Bienvenida de vuelta, ${firstName}`,
        description: `${result.user.roleLabel} · ${result.user.branchName}`,
        // Arranca detrás del telón; con la duración por defecto apenas se
        // vería al levantarse.
        duration: 7000,
      });

      router.push(getHomeRouteForRole(result.user.role));
    } catch {
      setError("Ocurrió un error inesperado al iniciar la sesión.");
    } finally {
      /* Se reinicia SIEMPRE, también tras un acceso correcto.
         El router conserva viva esta pantalla al navegar fuera de ella, así
         que dejar `isLoading` en `true` confiando en que el componente muere
         dejaba el botón en estado pendiente —y por tanto inerte— al volver
         tras cerrar sesión: no se podía entrar de nuevo sin recargar.
         Durante la navegación el telón cubre la pantalla, así que nadie llega
         a ver el botón recuperar su aspecto normal. */
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <header className="space-y-1.5">
        <p className="eyebrow">Acceso institucional</p>
        <h1 className="font-display text-[1.625rem] leading-tight font-semibold tracking-[-0.028em] text-heading sm:text-[1.75rem]">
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
        className="rounded-[12px] border border-border bg-surface-muted/60 p-3 shadow-xs"
      >
        <p className="eyebrow mb-2.5">Entrar como</p>
        <div className="grid grid-cols-1 gap-2 min-[380px]:grid-cols-3">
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
                  setFieldErrors({});
                }}
                className={cn(
                  "apple-press group relative flex min-h-12 cursor-pointer items-center gap-2.5 rounded-[10px] border p-2.5 text-left min-[380px]:block",
                  "transition-[border-color,background-color,box-shadow,transform] duration-200 ease-out",
                  isSelected
                    ? "border-primary bg-primary-light shadow-sm ring-1 ring-primary/20"
                    : "border-border bg-surface/85 hover:border-border-strong hover:bg-surface"
                )}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={cn(
                      "grid size-7 shrink-0 place-items-center rounded-[7px] transition-colors duration-200",
                      isSelected
                        ? "bg-primary/15 text-primary"
                        : "bg-surface-muted text-text-tertiary group-hover:text-text-secondary"
                    )}
                  >
                    <Icon className="size-4" />
                  </span>
                  {isSelected ? (
                    <span
                      aria-hidden="true"
                      className="hidden size-4 place-items-center rounded-full bg-primary text-on-accent min-[380px]:grid"
                    >
                      <Check className="size-2.5" />
                    </span>
                  ) : null}
                </div>
                <div className="min-w-0 flex-1 min-[380px]:mt-2">
                  <span
                    className={cn(
                      "block text-xs leading-tight font-semibold",
                      isSelected ? "text-primary-deep" : "text-heading"
                    )}
                  >
                    {meta.label}
                  </span>
                  <span className="mt-0.5 block truncate text-[0.65rem] leading-tight text-text-tertiary">
                    {meta.hint}
                  </span>
                </div>
                {isSelected ? (
                  <span
                    aria-hidden="true"
                    className="grid size-4 shrink-0 place-items-center rounded-full bg-primary text-on-accent min-[380px]:hidden"
                  >
                    <Check className="size-2.5" />
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </section>

      <form ref={formRef} onSubmit={handleSubmit} className="space-y-4" noValidate>
        {error && <ClinicNotice status="danger">{error}</ClinicNotice>}

        {/* Los campos entran escalonados en el orden en que se rellenan.
            El aviso de error queda fuera: cuando aparece hay que verlo ya,
            no esperar a que se monte. */}
        <Stagger className="space-y-4">
          <ClinicField
            label="Correo institucional"
            name="email"
            type="email"
            icon={Mail}
            autoComplete="username"
            enterKeyHint="next"
            spellCheck={false}
            autoCapitalize="none"
            autoCorrect="off"
            value={email}
            onChange={(value) => {
              setEmail(value);
              if (fieldErrors.email) {
                setFieldErrors((current) => ({ ...current, email: undefined }));
              }
            }}
            error={fieldErrors.email}
            placeholder="nombre@hospital.com"
            required
          />

          <ClinicField
            label="Contraseña"
            name="password"
            type="password"
            icon={Lock}
            autoComplete="current-password"
            enterKeyHint="done"
            value={password}
            onChange={(value) => {
              setPassword(value);
              if (fieldErrors.password) {
                setFieldErrors((current) => ({ ...current, password: undefined }));
              }
            }}
            error={fieldErrors.password}
            placeholder="Ingrese su contraseña"
            required
          />

          <div className="flex flex-wrap items-center justify-between gap-3 pt-0.5">
            <ClinicCheck
              name="remember"
              isSelected={rememberMe}
              onChange={setRememberMe}
            >
              Recordar esta sesión
            </ClinicCheck>
            <Link
              href="/recuperar-acceso"
              className="rounded-chip py-1 text-xs font-semibold text-primary transition-colors duration-150 hover:text-primary-dark"
            >
              ¿Olvidó su contraseña?
            </Link>
          </div>

          <ClinicSubmit pending={isLoading}>Abrir espacio de trabajo</ClinicSubmit>
        </Stagger>
      </form>

      <footer className="flex flex-col items-center gap-1.5 border-t border-border pt-5 text-center">
        <span className="text-xs text-text-secondary">
          ¿Su institución aún no está en la plataforma?
        </span>
        <Link
          href="/registro"
          className="inline-flex items-center gap-1 rounded-chip py-1 text-xs font-semibold text-primary transition-colors duration-150 hover:text-primary-dark"
        >
          Registrar una institución de salud
          <ArrowRight className="size-3.5" />
        </Link>
      </footer>
    </div>
  );
}
