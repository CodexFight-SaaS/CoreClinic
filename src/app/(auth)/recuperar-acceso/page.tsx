"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Info,
  KeyRound,
  Mail,
} from "@/components/ui/Icons";
import { authService } from "@/features/auth/services/authService";
import { Button, LinkButton } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Progress } from "@/components/ui/Progress";

type Step = "request" | "reset" | "done";

const STEP_META: Record<Step, { index: number; title: string; description: string }> =
  {
    request: {
      index: 1,
      title: "Recuperar acceso",
      description:
        "Indique su correo institucional para validar la identidad de la cuenta.",
    },
    reset: {
      index: 2,
      title: "Nueva contraseña",
      description:
        "Defina una clave de acceso segura para su espacio de trabajo clínico.",
    },
    done: {
      index: 3,
      title: "Acceso restablecido",
      description: "Ya puede entrar con su nueva contraseña.",
    },
  };

export default function RecuperarAccesoPage() {
  const [step, setStep] = useState<Step>("request");
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const meta = STEP_META[step];

  const handleRequest = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!email.trim()) {
      setError("Ingrese el correo electrónico institucional.");
      return;
    }

    setIsLoading(true);
    try {
      const result = await authService.requestPasswordRecovery(email);
      if (!result.success) {
        setError(result.message);
        return;
      }
      setMessage(result.message);
      setStep("reset");
    } catch {
      setError("No fue posible procesar la solicitud de recuperación.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (newPassword.length < 6) {
      setError("La nueva contraseña debe tener al menos 6 caracteres.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    setStep("done");
  };

  return (
    <div className="space-y-5">
      <header className="space-y-2.5">
        <p className="eyebrow flex items-center gap-1.5">
          <KeyRound className="size-3.5" />
          Seguridad y acceso
        </p>
        <h1 className="font-display text-[1.75rem] leading-tight font-semibold tracking-[-0.028em] text-heading">
          {meta.title}
        </h1>
        <p className="text-sm leading-relaxed text-text-secondary">
          {meta.description}
        </p>
        {/* Progreso del flujo: el usuario sabe cuánto falta */}
        <Progress
          value={(meta.index / 3) * 100}
          label={`Paso ${meta.index} de 3`}
          size="sm"
        />
      </header>

      {error && (
        <div
          role="alert"
          className="animate-fade-in-down flex items-start gap-2.5 rounded-card border border-critical-line bg-critical-tint px-3.5 py-3 text-xs leading-relaxed text-critical-ink"
        >
          <AlertCircle className="mt-px size-4 shrink-0 text-critical" />
          <span>{error}</span>
        </div>
      )}

      {step === "request" && (
        <form onSubmit={handleRequest} className="space-y-4" noValidate>
          <Input
            label="Correo institucional"
            name="recovery-email"
            type="email"
            autoComplete="username"
            placeholder="dra.alarcon@hospitalmetropolitano.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            leftIcon={<Mail className="size-4" />}
            required
          />

          <div className="flex items-start gap-2.5 rounded-card border border-focus-line bg-focus-tint px-3.5 py-3 text-xs leading-relaxed text-focus-ink">
            <Info className="mt-px size-4 shrink-0 text-focus" />
            <span>
              En esta demostración la validación se simula localmente: el envío
              real de correo requiere integrar un proveedor SMTP o transaccional
              en la infraestructura hospitalaria.
            </span>
          </div>

          <Button
            type="submit"
            size="lg"
            className="w-full"
            isLoading={isLoading}
          >
            Verificar cuenta
          </Button>
        </form>
      )}

      {step === "reset" && (
        <form onSubmit={handleReset} className="space-y-4" noValidate>
          {message && (
            <div className="flex items-start gap-2.5 rounded-card border border-stable-line bg-stable-tint px-3.5 py-3 text-xs leading-relaxed text-stable-ink">
              <CheckCircle2 className="mt-px size-4 shrink-0 text-stable" />
              <span>{message}</span>
            </div>
          )}

          <Input
            label="Nueva contraseña"
            name="new-password"
            type="password"
            autoComplete="new-password"
            placeholder="Mínimo 6 caracteres"
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            required
          />
          <Input
            label="Confirmar nueva contraseña"
            name="new-password-confirm"
            type="password"
            autoComplete="new-password"
            placeholder="Repita la nueva contraseña"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            required
          />

          <Button type="submit" size="lg" className="w-full">
            Actualizar contraseña
          </Button>
        </form>
      )}

      {step === "done" && (
        <div className="animate-scale-in space-y-5 text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-panel bg-stable-tint text-stable-ink">
            <CheckCircle2 className="size-7" />
          </span>
          <p className="text-sm leading-relaxed text-text-secondary">
            Su clave de acceso fue actualizada. Ya puede entrar a su espacio de
            trabajo institucional.
          </p>
          <LinkButton href="/login" size="lg" className="w-full">
            Ir a iniciar sesión
          </LinkButton>
        </div>
      )}

      <footer className="border-t border-border pt-5 text-center">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 rounded-chip text-xs font-semibold text-primary transition-colors duration-150 hover:text-primary-dark"
        >
          <ArrowLeft className="size-3.5" />
          Volver al inicio de sesión
        </Link>
      </footer>
    </div>
  );
}
