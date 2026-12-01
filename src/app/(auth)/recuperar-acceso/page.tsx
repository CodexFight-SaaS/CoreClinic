"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
} from "@/components/ui/Icons";
import { authService } from "@/features/auth/services/authService";
import { Button } from "@heroui/react";
import {
  ClinicField,
  ClinicNotice,
  ClinicSubmit,
} from "@/components/heroui/ClinicControls";
import { Progress } from "@/components/ui/Progress";
import { useToast } from "@/components/ui/Toast";
import {
  collectEmptyFields,
  emptyFieldsTitle,
  formatFieldList,
} from "@/lib/validation";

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
  const router = useRouter();
  const [step, setStep] = useState<Step>("request");
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{
    email?: string;
    newPassword?: string;
    confirmPassword?: string;
  }>({});
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const meta = STEP_META[step];

  const handleRequest = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    const { errors, missing, isValid } = collectEmptyFields({
      email: { value: email, label: "Correo institucional" },
    });
    setFieldErrors(errors);

    if (!isValid) {
      toast({
        tone: "warning",
        title: emptyFieldsTitle(missing.length),
        description: formatFieldList(missing),
      });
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

    /* El vacío se reporta como vacío: antes caía en «al menos 6 caracteres»,
       que no es lo que le pasa a un campo que nadie ha tocado. */
    const { errors, missing, isValid } = collectEmptyFields({
      newPassword: { value: newPassword, label: "Nueva contraseña" },
      confirmPassword: {
        value: confirmPassword,
        label: "Confirmar nueva contraseña",
      },
    });
    setFieldErrors(errors);

    if (!isValid) {
      toast({
        tone: "warning",
        title: emptyFieldsTitle(missing.length),
        description: formatFieldList(missing),
      });
      return;
    }

    if (newPassword.length < 6) {
      setError("La nueva contraseña debe tener al menos 6 caracteres.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    const saved = authService.resetPassword(email, newPassword);
    if (!saved.success) {
      setError(saved.message);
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

      {error && <ClinicNotice status="danger">{error}</ClinicNotice>}

      {step === "request" && (
        <form onSubmit={handleRequest} className="space-y-4" noValidate>
          <ClinicField
            label="Correo institucional"
            name="recovery-email"
            type="email"
            icon={Mail}
            autoComplete="username"
            enterKeyHint="done"
            spellCheck={false}
            autoCapitalize="none"
            autoCorrect="off"
            placeholder="dra.alarcon@hospitalmetropolitano.com"
            value={email}
            onChange={(value) => {
              setEmail(value);
              setFieldErrors((current) => ({ ...current, email: undefined }));
            }}
            error={fieldErrors.email}
            required
          />

          <ClinicNotice status="accent">
            En esta demostración la cuenta se verifica en este navegador. La
            nueva contraseña queda guardada en LocalStorage.
          </ClinicNotice>

          <ClinicSubmit pending={isLoading}>Verificar cuenta</ClinicSubmit>
        </form>
      )}

      {step === "reset" && (
        <form onSubmit={handleReset} className="space-y-4" noValidate>
          {message && <ClinicNotice status="success">{message}</ClinicNotice>}

          <ClinicField
            label="Nueva contraseña"
            name="new-password"
            type="password"
            icon={Lock}
            autoComplete="new-password"
            enterKeyHint="next"
            minLength={6}
            placeholder="Mínimo 6 caracteres"
            value={newPassword}
            onChange={(value) => {
              setNewPassword(value);
              setFieldErrors((current) => ({ ...current, newPassword: undefined }));
            }}
            error={fieldErrors.newPassword}
            required
          />
          <ClinicField
            label="Confirmar nueva contraseña"
            name="new-password-confirm"
            type="password"
            icon={ShieldCheck}
            autoComplete="new-password"
            enterKeyHint="done"
            minLength={6}
            placeholder="Repita la nueva contraseña"
            value={confirmPassword}
            onChange={(value) => {
              setConfirmPassword(value);
              setFieldErrors((current) => ({
                ...current,
                confirmPassword: undefined,
              }));
            }}
            error={fieldErrors.confirmPassword}
            required
          />

          <ClinicSubmit>Actualizar contraseña</ClinicSubmit>
        </form>
      )}

      {step === "done" && (
        <div className="animate-scale-in space-y-5 text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-panel bg-stable-tint text-stable-ink">
            <CheckCircle2 className="size-7" />
          </span>
          <p className="text-sm leading-relaxed text-text-secondary">
            Su clave de acceso fue actualizada en este navegador. Ya puede
            entrar a su espacio de trabajo institucional.
          </p>
          <Button fullWidth size="lg" onPress={() => router.push("/login")}>
            Ir a iniciar sesión
          </Button>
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
