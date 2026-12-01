"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Building2,
  CheckCircle2,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  User,
} from "@/components/ui/Icons";
import { authService } from "@/features/auth/services/authService";
import { Button } from "@heroui/react";
import {
  ClinicCheck,
  ClinicField,
  ClinicNotice,
  ClinicSubmit,
} from "@/components/heroui/ClinicControls";
import { Card } from "@/components/ui/Card";
import { PulseLine } from "@/components/ui/PulseLine";
import { useToast } from "@/components/ui/Toast";
import { Stagger } from "@/components/motion";
import { formatFieldList } from "@/lib/validation";
import { cn } from "@/lib/utils";

const EMPTY = {
  hospitalName: "",
  responsibleName: "",
  responsibleEmail: "",
  phone: "",
  password: "",
  confirmPassword: "",
};

/** Etiquetas visibles de cada campo, para nombrar en el aviso lo que falla. */
const FIELD_LABELS: Record<string, string> = {
  hospitalName: "Nombre de la institución",
  responsibleName: "Responsable",
  phone: "Teléfono institucional",
  responsibleEmail: "Correo del responsable",
  password: "Contraseña de administrador",
  confirmPassword: "Confirmar contraseña",
};

/** Mapeo clave de estado -> atributo `name` del input para enfocar el primer error. */
const FIELD_NAMES: Record<string, string> = {
  hospitalName: "institution-name",
  responsibleName: "responsible-name",
  phone: "institution-phone",
  responsibleEmail: "responsible-email",
  password: "admin-password",
  confirmPassword: "admin-password-confirm",
};

function getPasswordStrength(password: string): {
  level: 0 | 1 | 2 | 3;
  label: string;
} {
  if (!password) return { level: 0, label: "" };
  let score = 0;
  if (password.length >= 6) score += 1;
  if (password.length >= 10) score += 1;
  if (/[A-Z]/.test(password) && /[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) return { level: 1, label: "Seguridad básica" };
  if (score === 2) return { level: 2, label: "Seguridad media" };
  return { level: 3, label: "Contraseña robusta" };
}

export default function RegistroInstitucionalPage() {
  const router = useRouter();
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);

  const [form, setForm] = useState(EMPTY);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const strength = getPasswordStrength(form.password);

  const update = (key: keyof typeof EMPTY, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError(null);

    const nextErrors: Record<string, string> = {};
    if (!form.hospitalName.trim())
      nextErrors.hospitalName = "Indique el nombre de la institución.";
    if (!form.responsibleName.trim())
      nextErrors.responsibleName = "Indique el nombre del responsable.";
    if (!form.phone.trim())
      nextErrors.phone = "Indique un teléfono de contacto.";
    if (!form.responsibleEmail.trim())
      nextErrors.responsibleEmail = "Se requiere un correo institucional.";
    else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.responsibleEmail))
      nextErrors.responsibleEmail = "El correo no tiene un formato válido.";
    if (form.password.length < 6)
      nextErrors.password = "Use al menos 6 caracteres.";
    if (form.password !== form.confirmPassword)
      nextErrors.confirmPassword = "Las contraseñas no coinciden.";

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      const firstKey = Object.keys(nextErrors)[0];
      const inputName = firstKey ? FIELD_NAMES[firstKey] : undefined;
      if (inputName) {
        formRef.current
          ?.querySelector<HTMLInputElement>(`input[name="${inputName}"]`)
          ?.focus();
      }
      /* Un solo aviso que nombre los campos: el detalle de cada error ya está
         junto a su control. El formulario es largo y la mitad puede quedar
         fuera de la pantalla al enviar. */
      toast({
        tone: "warning",
        title: "Revise el formulario",
        description: formatFieldList(
          Object.keys(nextErrors).map((key) => FIELD_LABELS[key] ?? key)
        ),
      });
      return;
    }
    if (!acceptTerms) {
      setFormError(
        "Debe aceptar los términos de uso y el tratamiento de datos clínicos."
      );
      toast({
        tone: "warning",
        title: "Falta aceptar los términos",
        description:
          "Es necesario para registrar la institución y tratar datos clínicos.",
      });
      return;
    }

    setIsLoading(true);
    try {
      const result = await authService.registerInstitution({
        hospitalName: form.hospitalName.trim(),
        responsibleName: form.responsibleName.trim(),
        responsibleEmail: form.responsibleEmail.trim(),
        phone: form.phone.trim(),
        password: form.password,
      });

      if (!result.success || !result.institution) {
        setFormError(result.error ?? "No fue posible registrar la institución.");
        return;
      }

      setIsSuccess(true);
      toast({
        tone: "success",
        title: "Institución registrada",
        description: `${result.institution.name} · código ${result.institution.code}`,
      });
    } catch {
      setFormError("Ocurrió un error al procesar el registro.");
    } finally {
      setIsLoading(false);
    }
  };

  /* --------------------------------------------------- Registro completado */
  if (isSuccess) {
    return (
      <div className="animate-scale-in space-y-5 text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-panel bg-stable-tint text-stable-ink">
          <CheckCircle2 className="size-7" />
        </span>

        <div className="space-y-2">
          <h1 className="font-display text-2xl leading-tight font-semibold tracking-[-0.025em] text-heading">
            Institución registrada
          </h1>
          <p className="text-sm leading-relaxed text-text-secondary">
            El espacio de trabajo de{" "}
            <strong className="text-heading">{form.hospitalName}</strong> está
            listo, con la cuenta de administrador de{" "}
            <strong className="text-heading">{form.responsibleName}</strong>.
          </p>
        </div>

        <div className="mx-auto w-32 text-brand-300">
          <PulseLine height={22} />
        </div>

        <Card rail="primary" className="p-4 pl-5 text-left">
          <p className="eyebrow">Paso siguiente</p>
          <p className="mt-1 text-sm font-semibold text-heading">
            Configuración inicial de la sede
          </p>
          <p className="mt-1 text-xs leading-relaxed text-text-secondary">
            Defina sede principal, consultorios físicos, horarios y
            especialidades activas para habilitar la agenda clínica.
          </p>
        </Card>

        <Button
          size="lg"
          fullWidth
          onPress={() => router.push("/configuracion-inicial")}
        >
          Comenzar configuración
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <header className="space-y-1.5">
        <p className="eyebrow flex items-center gap-1.5">
          <Building2 className="size-3.5" />
          Alta de organización de salud
        </p>
        <h1 className="font-display text-[1.625rem] leading-tight font-semibold tracking-[-0.028em] text-heading sm:text-[1.75rem]">
          Registro institucional
        </h1>
        <p className="text-sm leading-relaxed text-text-secondary">
          Cree el espacio de su clínica u hospital junto con la cuenta del
          administrador inicial.
        </p>
      </header>

      <form ref={formRef} onSubmit={handleSubmit} className="space-y-4" noValidate>
        {formError && <ClinicNotice status="danger">{formError}</ClinicNotice>}

        {/* Mismo escalonado que en el acceso: el formulario es largo y
            entrar de golpe lo vuelve un muro. */}
        <Stagger className="space-y-4" step={0.05}>
          <ClinicField
            label="Nombre de la institución"
            name="institution-name"
            icon={Building2}
            autoComplete="organization"
            enterKeyHint="next"
            placeholder="Hospital San Ángel, Centro Quirúrgico…"
            value={form.hospitalName}
            onChange={(value) => update("hospitalName", value)}
            error={errors.hospitalName}
            required
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <ClinicField
              label="Responsable"
              name="responsible-name"
              icon={User}
              autoComplete="name"
              enterKeyHint="next"
              placeholder="Nombre y apellidos"
              value={form.responsibleName}
              onChange={(value) => update("responsibleName", value)}
              error={errors.responsibleName}
              required
            />
            <ClinicField
              label="Teléfono institucional"
              name="institution-phone"
              type="tel"
              icon={Phone}
              autoComplete="tel"
              inputMode="tel"
              enterKeyHint="next"
              placeholder="55 1234 5678"
              value={form.phone}
              onChange={(value) => update("phone", value)}
              error={errors.phone}
              required
            />
          </div>

          <ClinicField
            label="Correo del responsable"
            name="responsible-email"
            type="email"
            icon={Mail}
            autoComplete="username"
            enterKeyHint="next"
            spellCheck={false}
            autoCapitalize="none"
            autoCorrect="off"
            placeholder="direccion@hospital.com"
            value={form.responsibleEmail}
            onChange={(value) => update("responsibleEmail", value)}
            error={errors.responsibleEmail}
            required
          />

          <div className="space-y-2.5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <ClinicField
                label="Contraseña de administrador"
                name="admin-password"
                type="password"
                icon={Lock}
                autoComplete="new-password"
                enterKeyHint="next"
                minLength={6}
                placeholder="Mínimo 6 caracteres"
                value={form.password}
                onChange={(value) => update("password", value)}
                error={errors.password}
                required
              />
              <ClinicField
                label="Confirmar contraseña"
                name="admin-password-confirm"
                type="password"
                icon={ShieldCheck}
                autoComplete="new-password"
                enterKeyHint="done"
                minLength={6}
                placeholder="Repita la contraseña"
                value={form.confirmPassword}
                onChange={(value) => update("confirmPassword", value)}
                error={errors.confirmPassword}
                required
              />
            </div>

            {strength.level > 0 ? (
              <div
                aria-live="polite"
                className="flex items-center justify-between gap-3 px-0.5"
              >
                <div className="flex flex-1 gap-1.5" aria-hidden="true">
                  {[1, 2, 3].map((step) => (
                    <span
                      key={step}
                      className={cn(
                        "h-1 flex-1 rounded-full transition-colors duration-200",
                        step <= strength.level
                          ? strength.level === 1
                            ? "bg-caution"
                            : strength.level === 2
                              ? "bg-primary"
                              : "bg-stable"
                          : "bg-border"
                      )}
                    />
                  ))}
                </div>
                <span className="text-[0.6875rem] font-medium text-text-tertiary">
                  {strength.label}
                </span>
              </div>
            ) : null}
          </div>

          <ClinicCheck
            name="accept-terms"
            isSelected={acceptTerms}
            onChange={setAcceptTerms}
            description="El registro habilita cuentas del personal de salud; no crea usuarios para los pacientes."
          >
            Acepto los términos de servicio y la política de confidencialidad de
            datos clínicos.
          </ClinicCheck>

          <ClinicSubmit pending={isLoading}>Registrar institución</ClinicSubmit>
        </Stagger>
      </form>

      <footer className="border-t border-border pt-5 text-center text-xs text-text-secondary">
        ¿Ya cuenta con acceso?{" "}
        <Link
          href="/login"
          className="rounded-chip py-1 font-semibold text-primary transition-colors duration-150 hover:text-primary-dark"
        >
          Iniciar sesión
        </Link>
      </footer>
    </div>
  );
}
