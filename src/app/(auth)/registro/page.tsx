"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Mail,
  Phone,
} from "@/components/ui/Icons";
import { authService } from "@/features/auth/services/authService";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Checkbox } from "@/components/ui/Checkbox";
import { Card } from "@/components/ui/Card";
import { PulseLine } from "@/components/ui/PulseLine";
import { useToast } from "@/components/ui/Toast";

const EMPTY = {
  hospitalName: "",
  responsibleName: "",
  responsibleEmail: "",
  phone: "",
  password: "",
  confirmPassword: "",
};

export default function RegistroInstitucionalPage() {
  const router = useRouter();
  const { toast } = useToast();

  const [form, setForm] = useState(EMPTY);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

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
    if (!form.responsibleEmail.trim())
      nextErrors.responsibleEmail = "Se requiere un correo institucional.";
    else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.responsibleEmail))
      nextErrors.responsibleEmail = "El correo no tiene un formato válido.";
    if (!form.phone.trim())
      nextErrors.phone = "Indique un teléfono de contacto.";
    if (form.password.length < 6)
      nextErrors.password = "Use al menos 6 caracteres.";
    if (form.password !== form.confirmPassword)
      nextErrors.confirmPassword = "Las contraseñas no coinciden.";

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    if (!acceptTerms) {
      setFormError(
        "Debe aceptar los términos de uso y el tratamiento de datos clínicos."
      );
      return;
    }

    setIsLoading(true);
    try {
      const result = await authService.registerInstitution({
        hospitalName: form.hospitalName.trim(),
        responsibleName: form.responsibleName.trim(),
        responsibleEmail: form.responsibleEmail.trim(),
        phone: form.phone.trim(),
      });

      if (!result.success) {
        setFormError("No fue posible registrar la institución.");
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
          className="w-full"
          onClick={() => router.push("/configuracion-inicial")}
          rightIcon={<ArrowRight className="size-4" />}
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
        <h1 className="font-display text-[1.75rem] leading-tight font-semibold tracking-[-0.028em] text-heading">
          Registro institucional
        </h1>
        <p className="text-sm leading-relaxed text-text-secondary">
          Cree el espacio de su clínica u hospital junto con la cuenta del
          administrador inicial.
        </p>
      </header>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {formError && (
          <div
            role="alert"
            className="animate-fade-in-down flex items-start gap-2.5 rounded-card border border-critical-line bg-critical-tint px-3.5 py-3 text-xs leading-relaxed text-critical-ink"
          >
            <AlertCircle className="mt-px size-4 shrink-0 text-critical" />
            <span>{formError}</span>
          </div>
        )}

        <Input
          label="Nombre de la institución"
          name="institution-name"
          placeholder="Hospital San Ángel, Centro Quirúrgico…"
          value={form.hospitalName}
          onChange={(event) => update("hospitalName", event.target.value)}
          error={errors.hospitalName}
          leftIcon={<Building2 className="size-4" />}
          required
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Responsable"
            name="responsible-name"
            placeholder="Nombre y apellidos"
            value={form.responsibleName}
            onChange={(event) => update("responsibleName", event.target.value)}
            error={errors.responsibleName}
            required
          />
          <Input
            label="Teléfono institucional"
            name="institution-phone"
            type="tel"
            inputMode="tel"
            placeholder="55 1234 5678"
            value={form.phone}
            onChange={(event) => update("phone", event.target.value)}
            error={errors.phone}
            leftIcon={<Phone className="size-4" />}
            numeric
            required
          />
        </div>

        <Input
          label="Correo del responsable"
          name="responsible-email"
          type="email"
          placeholder="direccion@hospital.com"
          value={form.responsibleEmail}
          onChange={(event) => update("responsibleEmail", event.target.value)}
          error={errors.responsibleEmail}
          leftIcon={<Mail className="size-4" />}
          required
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Contraseña de administrador"
            name="admin-password"
            type="password"
            autoComplete="new-password"
            placeholder="Mínimo 6 caracteres"
            value={form.password}
            onChange={(event) => update("password", event.target.value)}
            error={errors.password}
            required
          />
          <Input
            label="Confirmar contraseña"
            name="admin-password-confirm"
            type="password"
            autoComplete="new-password"
            placeholder="Repita la contraseña"
            value={form.confirmPassword}
            onChange={(event) => update("confirmPassword", event.target.value)}
            error={errors.confirmPassword}
            required
          />
        </div>

        <Checkbox
          name="accept-terms"
          checked={acceptTerms}
          onChange={(event) => setAcceptTerms(event.target.checked)}
          label="Acepto los términos de servicio y la política de confidencialidad de datos clínicos."
          description="El registro habilita cuentas del personal de salud; no crea usuarios para los pacientes."
        />

        <Button
          type="submit"
          size="lg"
          className="w-full"
          isLoading={isLoading}
          rightIcon={<ArrowRight className="size-4" />}
        >
          Registrar institución
        </Button>
      </form>

      <footer className="border-t border-border pt-5 text-center text-xs text-text-secondary">
        ¿Ya cuenta con acceso?{" "}
        <Link
          href="/login"
          className="rounded-chip font-semibold text-primary transition-colors duration-150 hover:text-primary-dark"
        >
          Iniciar sesión
        </Link>
      </footer>
    </div>
  );
}
