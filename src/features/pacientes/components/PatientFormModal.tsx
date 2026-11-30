"use client";

import React, { useEffect, useState } from "react";
import { Plus, X } from "@/components/ui/Icons";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import type { Allergy, Gender, Patient } from "../types";
import { getAllergySeverityTone, TONE_SURFACE } from "@/lib/theme";
import { cn } from "@/lib/utils";

export interface PatientFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (
    patientData: Omit<
      Patient,
      | "id"
      | "recordNumber"
      | "registeredAt"
      | "recentVisits"
      | "recentStudies"
      | "documents"
      | "followUpGoals"
    >
  ) => void | Promise<void>;
}

const BLOOD_TYPES = [
  { value: "O+", label: "O Positivo (O+)" },
  { value: "O-", label: "O Negativo (O−)" },
  { value: "A+", label: "A Positivo (A+)" },
  { value: "A-", label: "A Negativo (A−)" },
  { value: "B+", label: "B Positivo (B+)" },
  { value: "B-", label: "B Negativo (B−)" },
  { value: "AB+", label: "AB Positivo (AB+)" },
  { value: "AB-", label: "AB Negativo (AB−)" },
];

const SERVICES = [
  "Medicina Interna",
  "Cardiología",
  "Neurología",
  "Endocrinología",
  "Neumología",
  "Traumatología",
  "Pediatría",
].map((service) => ({ value: service, label: service }));

const SEVERITIES: Allergy["severity"][] = ["Leve", "Moderada", "Severa"];

/** Encabezado numerado de sección dentro del formulario. */
const FormStep: React.FC<{
  step: number;
  title: string;
  description?: string;
}> = ({ step, title, description }) => (
  <div className="flex items-start gap-2.5">
    <span className="num mt-px grid size-5 shrink-0 place-items-center rounded-chip bg-primary-soft text-[0.625rem] font-bold text-primary-deep">
      {step}
    </span>
    <div>
      <h4 className="font-display text-sm leading-tight font-semibold text-heading">
        {title}
      </h4>
      {description && (
        <p className="mt-0.5 text-xs leading-relaxed text-text-secondary">
          {description}
        </p>
      )}
    </div>
  </div>
);

const EMPTY_FORM = {
  firstName: "",
  lastName: "",
  birthDate: "",
  gender: "Masculino" as Gender,
  bloodType: "O+",
  assignedService: "Medicina Interna",
  curp: "",
  nss: "",
  phone: "",
  email: "",
  address: "",
  emergencyName: "",
  emergencyRel: "",
  emergencyPhone: "",
  pathological: "",
  nonPathological: "",
  familyHistory: "",
};

export const PatientFormModal: React.FC<PatientFormModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
}) => {
  const [form, setForm] = useState(EMPTY_FORM);
  const [allergies, setAllergies] = useState<Allergy[]>([]);
  const [allergyDraft, setAllergyDraft] = useState("");
  const [allergySeverity, setAllergySeverity] =
    useState<Allergy["severity"]>("Moderada");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);

  /* El formulario se limpia al cerrarse: nunca arrastra datos del paciente anterior. */
  useEffect(() => {
    if (isOpen) return;
    const timeout = setTimeout(() => {
      setForm(EMPTY_FORM);
      setAllergies([]);
      setAllergyDraft("");
      setAllergySeverity("Moderada");
      setErrors({});
    }, 220);
    return () => clearTimeout(timeout);
  }, [isOpen]);

  const update = <K extends keyof typeof EMPTY_FORM>(
    key: K,
    value: (typeof EMPTY_FORM)[K]
  ) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  };

  const addAllergy = () => {
    const substance = allergyDraft.trim();
    if (!substance) return;
    setAllergies((current) => [
      ...current,
      {
        id: `all-${Date.now()}`,
        substance,
        severity: allergySeverity,
        reaction: "Reacción adversa documentada en el expediente",
      },
    ]);
    setAllergyDraft("");
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    const nextErrors: Record<string, string> = {};
    if (!form.firstName.trim()) nextErrors.firstName = "Indique el nombre.";
    if (!form.lastName.trim()) nextErrors.lastName = "Indique los apellidos.";
    if (!form.birthDate)
      nextErrors.birthDate = "La fecha de nacimiento es obligatoria.";
    if (!form.phone.trim())
      nextErrors.phone = "Se requiere un teléfono de contacto.";
    else if (form.phone.replace(/\D/g, "").length < 10)
      nextErrors.phone = "El teléfono debe tener al menos 10 dígitos.";
    if (form.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email))
      nextErrors.email = "El correo no tiene un formato válido.";

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const toList = (value: string) =>
      value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);

    setIsSaving(true);
    await onSubmit({
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      birthDate: form.birthDate,
      gender: form.gender,
      bloodType: form.bloodType,
      curp: form.curp.trim().toUpperCase(),
      nss: form.nss.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      address: form.address.trim(),
      emergencyContact: {
        name: form.emergencyName.trim(),
        relationship: form.emergencyRel.trim(),
        phone: form.emergencyPhone.trim(),
      },
      status: "En espera",
      assignedService: form.assignedService,
      allergies,
      history: {
        pathological: toList(form.pathological),
        nonPathological: toList(form.nonPathological),
        surgical: [],
        familyHistory: toList(form.familyHistory),
      },
    });
    setIsSaving(false);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="xl"
      title="Registro de nuevo paciente"
      description="Los datos capturados generan el expediente clínico y su número de folio institucional."
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isSaving}>
            Cancelar
          </Button>
          <Button
            onClick={handleSubmit}
            isLoading={isSaving}
            leftIcon={<Plus className="size-4" />}
          >
            Generar expediente
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-7" noValidate>
        {/* ------------------------------------------------ Identificación */}
        <section className="space-y-4">
          <FormStep
            step={1}
            title="Identificación del paciente"
            description="Datos demográficos con los que se generará el folio de expediente."
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Input
              label="Nombre(s)"
              name="patient-first-name"
              placeholder="Carlos"
              value={form.firstName}
              onChange={(event) => update("firstName", event.target.value)}
              error={errors.firstName}
              required
            />
            <Input
              label="Apellidos"
              name="patient-last-name"
              placeholder="Mendoza Silva"
              value={form.lastName}
              onChange={(event) => update("lastName", event.target.value)}
              error={errors.lastName}
              required
            />
            <Input
              label="Fecha de nacimiento"
              name="patient-birth-date"
              type="date"
              value={form.birthDate}
              onChange={(event) => update("birthDate", event.target.value)}
              error={errors.birthDate}
              required
            />
            <Select
              label="Género"
              name="patient-gender"
              value={form.gender}
              onChange={(event) =>
                update("gender", event.target.value as Gender)
              }
              options={[
                { value: "Masculino", label: "Masculino" },
                { value: "Femenino", label: "Femenino" },
                { value: "Otro", label: "Otro" },
              ]}
            />
            <Select
              label="Grupo sanguíneo"
              name="patient-blood-type"
              value={form.bloodType}
              onChange={(event) => update("bloodType", event.target.value)}
              options={BLOOD_TYPES}
            />
            <Select
              label="Servicio de ingreso"
              name="patient-service"
              value={form.assignedService}
              onChange={(event) =>
                update("assignedService", event.target.value)
              }
              options={SERVICES}
              required
            />
            <Input
              label="CURP o documento"
              name="patient-curp"
              placeholder="18 caracteres alfanuméricos"
              value={form.curp}
              onChange={(event) => update("curp", event.target.value)}
              numeric
            />
            <Input
              label="NSS / Seguridad social"
              name="patient-nss"
              placeholder="Número de afiliación"
              value={form.nss}
              onChange={(event) => update("nss", event.target.value)}
              numeric
            />
            <Input
              label="Teléfono principal"
              name="patient-phone"
              type="tel"
              inputMode="tel"
              placeholder="55 1234 5678"
              value={form.phone}
              onChange={(event) => update("phone", event.target.value)}
              error={errors.phone}
              numeric
              required
            />
            <Input
              label="Correo electrónico"
              name="patient-email"
              type="email"
              placeholder="paciente@ejemplo.com"
              value={form.email}
              onChange={(event) => update("email", event.target.value)}
              error={errors.email}
              containerClassName="sm:col-span-1"
            />
            <Input
              label="Domicilio particular"
              name="patient-address"
              placeholder="Calle, número, colonia, alcaldía o municipio"
              value={form.address}
              onChange={(event) => update("address", event.target.value)}
              containerClassName="sm:col-span-2"
            />
          </div>
        </section>

        {/* ------------------------------------------ Contacto de emergencia */}
        <section className="space-y-4 border-t border-border-subtle pt-6">
          <FormStep
            step={2}
            title="Contacto de emergencia"
            description="A quién avisar ante una urgencia durante la atención."
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Input
              label="Nombre completo"
              name="emergency-name"
              placeholder="Nombre del familiar o tutor"
              value={form.emergencyName}
              onChange={(event) => update("emergencyName", event.target.value)}
            />
            <Input
              label="Parentesco"
              name="emergency-relationship"
              placeholder="Cónyuge, madre, hijo…"
              value={form.emergencyRel}
              onChange={(event) => update("emergencyRel", event.target.value)}
            />
            <Input
              label="Teléfono de emergencia"
              name="emergency-phone"
              type="tel"
              inputMode="tel"
              placeholder="55 1234 5678"
              value={form.emergencyPhone}
              onChange={(event) => update("emergencyPhone", event.target.value)}
              numeric
            />
          </div>
        </section>

        {/* ------------------------------------- Alergias y antecedentes */}
        <section className="space-y-4 border-t border-border-subtle pt-6">
          <FormStep
            step={3}
            title="Alergias y antecedentes"
            description="Las alergias se muestran de forma destacada en todo el expediente por seguridad del paciente."
          />

          <div className="space-y-3 rounded-card border border-border bg-surface-muted p-3.5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <Input
                label="Sustancia o medicamento"
                name="allergy-substance"
                placeholder="Penicilina, sulfas, látex…"
                value={allergyDraft}
                onChange={(event) => setAllergyDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    addAllergy();
                  }
                }}
                className="bg-surface"
              />
              <Select
                label="Severidad"
                name="allergy-severity"
                value={allergySeverity}
                onChange={(event) =>
                  setAllergySeverity(
                    event.target.value as Allergy["severity"]
                  )
                }
                options={SEVERITIES.map((severity) => ({
                  value: severity,
                  label: severity,
                }))}
                className="bg-surface"
                containerClassName="sm:w-40"
              />
              <Button
                type="button"
                variant="outline"
                onClick={addAllergy}
                disabled={allergyDraft.trim() === ""}
                leftIcon={<Plus className="size-4" />}
                className="shrink-0 bg-surface"
              >
                Agregar
              </Button>
            </div>

            {allergies.length > 0 ? (
              <ul className="flex flex-wrap gap-1.5">
                {allergies.map((allergy) => (
                  <li
                    key={allergy.id}
                    className={cn(
                      "animate-pop inline-flex items-center gap-1.5 rounded-chip border px-2 py-1 text-xs font-semibold",
                      TONE_SURFACE[getAllergySeverityTone(allergy.severity)]
                    )}
                  >
                    <span>{allergy.substance}</span>
                    <span className="font-normal opacity-75">
                      · {allergy.severity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setAllergies((current) =>
                          current.filter((item) => item.id !== allergy.id)
                        )
                      }
                      aria-label={`Quitar alergia a ${allergy.substance}`}
                      className="-mr-0.5 cursor-pointer rounded-full p-0.5 transition-colors duration-150 hover:bg-black/8"
                    >
                      <X className="size-3" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-text-tertiary">
                Sin alergias registradas. Agregue las que el paciente refiera.
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Textarea
              label="Patológicos"
              name="history-pathological"
              helperText="Separe con comas."
              placeholder="Hipertensión arterial, asma…"
              value={form.pathological}
              onChange={(event) => update("pathological", event.target.value)}
              rows={3}
            />
            <Textarea
              label="No patológicos"
              name="history-non-pathological"
              helperText="Hábitos y estilo de vida."
              placeholder="Tabaquismo ocasional, sedentarismo…"
              value={form.nonPathological}
              onChange={(event) =>
                update("nonPathological", event.target.value)
              }
              rows={3}
            />
            <Textarea
              label="Heredofamiliares"
              name="history-family"
              helperText="Antecedentes en familiares directos."
              placeholder="Padre con cardiopatía, madre con DM2…"
              value={form.familyHistory}
              onChange={(event) => update("familyHistory", event.target.value)}
              rows={3}
            />
          </div>
        </section>
      </form>
    </Modal>
  );
};
