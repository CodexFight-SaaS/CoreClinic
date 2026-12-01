"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Activity,
  ArrowLeft,
  CheckCircle2,
  ClipboardList,
  FileCheck,
  HeartPulse,
  Pill,
  Plus,
  Save,
  Stethoscope,
  Trash2,
} from "@/components/ui/Icons";
import type {
  ClinicalConsultation,
  DiagnosisEntry,
  PrescriptionItem,
  VitalSigns,
} from "../types";
import { consultationService, commonDiagnoses } from "../services/consultationService";
import type { Patient } from "@/features/pacientes/types";
import { patientService } from "@/features/pacientes/services/patientService";
import { calculateAge, calculateBMI, cn } from "@/lib/utils";
import { Button, LinkButton } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Select } from "@/components/ui/Select";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Progress } from "@/components/ui/Progress";
import { Avatar } from "@/components/ui/Avatar";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useToast } from "@/components/ui/Toast";
import { SectionHeading, StatusChip } from "@/components/clinical";
import { getVitalTone, TONE_SURFACE, VITAL_RANGES } from "@/lib/theme";
import { getToday } from "@/lib/clinicalDate";
import { useDebouncedValue } from "@/lib/hooks";
import { useSessionTransition } from "@/components/layout/SessionTransition";

export interface ConsultationWorkspaceProps {
  initialConsultation: ClinicalConsultation;
  patient: Patient;
}

interface VitalField {
  key: keyof VitalSigns;
  label: string;
  unit: string;
  step?: string;
}

const VITAL_FIELDS: VitalField[] = [
  { key: "bloodPressureSystolic", label: "Sistólica", unit: "mmHg" },
  { key: "bloodPressureDiastolic", label: "Diastólica", unit: "mmHg" },
  { key: "heartRate", label: "Frec. cardiaca", unit: "lpm" },
  { key: "respiratoryRate", label: "Frec. respiratoria", unit: "rpm" },
  { key: "temperature", label: "Temperatura", unit: "°C", step: "0.1" },
  { key: "oxygenSaturation", label: "Saturación O₂", unit: "%" },
  { key: "weightKg", label: "Peso", unit: "kg", step: "0.1" },
  { key: "heightCm", label: "Talla", unit: "cm" },
  { key: "glucoseMgDl", label: "Glucosa capilar", unit: "mg/dL" },
];

const AUTOSAVE_DELAY_MS = 1200;

export const ConsultationWorkspace: React.FC<ConsultationWorkspaceProps> = ({
  initialConsultation,
  patient,
}) => {
  const router = useRouter();
  const { toast } = useToast();
  const { runAction } = useSessionTransition();

  const [consultation] = useState(initialConsultation);
  const [vitals, setVitals] = useState<VitalSigns>(initialConsultation.vitalSigns);
  const [note, setNote] = useState({
    reasonForVisit: initialConsultation.reasonForVisit,
    currentIllness: initialConsultation.currentIllness,
    physicalExamination: initialConsultation.physicalExamination,
    clinicalNotes: initialConsultation.clinicalNotes,
    recommendations: initialConsultation.recommendations,
    followUpPlan: initialConsultation.followUpPlan,
    nextAppointmentDate: initialConsultation.nextAppointmentDate ?? "",
  });
  const [diagnoses, setDiagnoses] = useState<DiagnosisEntry[]>(
    initialConsultation.diagnoses
  );
  const [prescriptions, setPrescriptions] = useState<PrescriptionItem[]>(
    initialConsultation.prescriptions
  );

  const [cieCode, setCieCode] = useState(commonDiagnoses[0].code);
  const [cieType, setCieType] = useState<DiagnosisEntry["type"]>("Principal");
  const [med, setMed] = useState({
    medication: "",
    dosage: "",
    frequency: "",
    duration: "",
    instructions: "",
  });

  const [isSaving, setIsSaving] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [showCloseDialog, setShowCloseDialog] = useState(false);
  const [savedAt, setSavedAt] = useState<string | null>(null);

  const bmi = calculateBMI(vitals.weightKg, vitals.heightCm);
  const age = calculateAge(patient.birthDate);

  const buildPayload = useCallback(
    (status: ClinicalConsultation["status"]): ClinicalConsultation => ({
      ...consultation,
      vitalSigns: vitals,
      reasonForVisit: note.reasonForVisit,
      currentIllness: note.currentIllness,
      physicalExamination: note.physicalExamination,
      clinicalNotes: note.clinicalNotes,
      diagnoses,
      prescriptions,
      recommendations: note.recommendations,
      followUpPlan: note.followUpPlan,
      nextAppointmentDate: note.nextAppointmentDate || undefined,
      status,
    }),
    [consultation, vitals, note, diagnoses, prescriptions]
  );

  /* --------------------------------------------------------- Autoguardado */
  /* Firma del borrador: cualquier cambio del contenido la modifica. */
  const draftSignature = JSON.stringify({ vitals, note, diagnoses, prescriptions });
  const debouncedSignature = useDebouncedValue(draftSignature, AUTOSAVE_DELAY_MS);
  const [savedSignature, setSavedSignature] = useState(draftSignature);

  const payloadRef = useRef(buildPayload);
  useEffect(() => {
    payloadRef.current = buildPayload;
  }, [buildPayload]);

  useEffect(() => {
    if (debouncedSignature === savedSignature) return;

    let active = true;
    consultationService
      .saveConsultation(payloadRef.current("En progreso"))
      .then(() => {
        if (!active) return;
        setSavedSignature(debouncedSignature);
        setSavedAt(
          new Date().toLocaleTimeString("es-MX", {
            hour: "2-digit",
            minute: "2-digit",
          })
        );
      });

    return () => {
      active = false;
    };
  }, [debouncedSignature, savedSignature]);

  const hasUnsavedChanges = draftSignature !== savedSignature;

  /* ------------------------------------------------ Progreso de la nota */
  const completeness = useMemo(() => {
    const checks = [
      note.reasonForVisit.trim() !== "",
      note.currentIllness.trim() !== "",
      vitals.heartRate > 0 && vitals.bloodPressureSystolic > 0,
      note.physicalExamination.trim() !== "",
      diagnoses.length > 0,
      prescriptions.length > 0 || note.recommendations.trim() !== "",
      note.followUpPlan.trim() !== "",
    ];
    return Math.round((checks.filter(Boolean).length / checks.length) * 100);
  }, [note, vitals, diagnoses, prescriptions]);

  const canClose = diagnoses.length > 0 && note.reasonForVisit.trim() !== "";

  /* ------------------------------------------------------------ Acciones */
  const updateNote = (key: keyof typeof note, value: string) =>
    setNote((current) => ({ ...current, [key]: value }));

  const updateVital = (key: keyof VitalSigns, value: string) =>
    setVitals((current) => ({ ...current, [key]: Number(value) || 0 }));

  const addDiagnosis = () => {
    const found = commonDiagnoses.find((item) => item.code === cieCode);
    if (!found || diagnoses.some((item) => item.code === found.code)) return;

    setDiagnoses((current) => [
      ...current,
      {
        id: `diag-${Date.now()}`,
        code: found.code,
        description: found.description,
        type: current.length === 0 ? "Principal" : cieType,
      },
    ]);
  };

  const addPrescription = () => {
    if (!med.medication.trim() || !med.dosage.trim()) return;

    setPrescriptions((current) => [
      ...current,
      {
        id: `pres-${Date.now()}`,
        medication: med.medication.trim(),
        dosage: med.dosage.trim(),
        frequency: med.frequency.trim() || "Cada 8 horas",
        duration: med.duration.trim() || "7 días",
        instructions: med.instructions.trim() || undefined,
      },
    ]);
    setMed({
      medication: "",
      dosage: "",
      frequency: "",
      duration: "",
      instructions: "",
    });
  };

  const handleSaveDraft = async () => {
    return runAction(async () => {
      setIsSaving(true);
      await consultationService.saveConsultation(buildPayload("Borrador"));
      setSavedSignature(draftSignature);
      setIsSaving(false);
      setSavedAt(
        new Date().toLocaleTimeString("es-MX", {
          hour: "2-digit",
          minute: "2-digit",
        })
      );
      toast({
        tone: "success",
        title: "Borrador guardado",
        description: "Puede retomar esta consulta sin perder lo capturado.",
      });
  
    }, "Guardando el borrador…");
  };

  const handleFinalize = async () => {
    return runAction(async () => {
      setIsClosing(true);
      const payload = buildPayload("Finalizada");
      await consultationService.saveConsultation(payload);
      await consultationService.finalizeConsultation(payload.id);
      await patientService.updatePatientStatus(patient.id, "Atendido");
      await patientService.addPatientVisit(patient.id, {
        id: `visit-${Date.now()}`,
        date: getToday(),
        specialty: payload.specialty,
        doctorName: payload.doctorName,
        reason: payload.reasonForVisit || "Consulta médica",
        diagnosis:
          payload.diagnoses[0]?.description ?? "Consulta concluida sin diagnóstico",
        status: "Completada",
      });
      setIsClosing(false);
      setShowCloseDialog(false);

      toast({
        tone: "success",
        title: "Consulta cerrada y firmada",
        description: `${patient.firstName} ${patient.lastName} · incorporada al expediente`,
      });
      router.push("/consultas");
  
    }, "Cerrando la consulta…");
  };

  return (
    <div className="space-y-5">
      {/* ------------------------------------- Barra de acciones persistente */}
      <div className="sticky top-16 z-20 -mx-4 flex flex-wrap items-center justify-between gap-3 border-b border-border bg-canvas/92 px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <div className="flex min-w-0 flex-wrap items-center gap-2 sm:gap-3">
          <LinkButton
            href="/consultas"
            variant="outline"
            size="sm"
            leftIcon={<ArrowLeft className="size-4" />}
          >
            Consultas
          </LinkButton>
          <span aria-hidden="true" className="hidden h-5 w-px bg-border sm:block" />
          <StatusChip
            domain="consultation"
            status={consultation.status}
            dot
            size="md"
          />
          {/* Indicador de autoguardado: estado de la nota, siempre visible */}
          <span
            aria-live="polite"
            className={cn(
              "hidden items-center gap-1.5 text-[0.6875rem] font-medium xl:inline-flex",
              hasUnsavedChanges ? "text-text-tertiary" : "text-stable-ink"
            )}
          >
            {hasUnsavedChanges ? (
              <>
                <span className="size-1.5 animate-breathe rounded-full bg-caution" />
                Guardando cambios…
              </>
            ) : savedAt ? (
              <>
                <CheckCircle2 className="size-3.5" />
                Guardado a las {savedAt}
              </>
            ) : (
              <>
                <CheckCircle2 className="size-3.5" />
                Sin cambios pendientes
              </>
            )}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleSaveDraft}
            isLoading={isSaving}
            leftIcon={<Save className="size-4" />}
          >
            Guardar borrador
          </Button>
          <Button
            size="sm"
            onClick={() => setShowCloseDialog(true)}
            disabled={!canClose}
            leftIcon={<FileCheck className="size-4" />}
          >
            Cerrar consulta
          </Button>
        </div>
      </div>

      {/* ---- Jerarquía de 3 segundos: Identidad y seguridad del paciente */}
      <section className="overflow-hidden rounded-panel border border-border bg-surface p-5 shadow-xs">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            <Avatar
              name={`${patient.firstName} ${patient.lastName}`}
              size="lg"
              tone="ink"
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                <h2 className="font-display truncate text-xl leading-tight font-semibold tracking-[-0.02em] text-heading">
                  {patient.firstName} {patient.lastName}
                </h2>
                <span className="num text-xs font-semibold text-text-tertiary">
                  {patient.recordNumber}
                </span>
              </div>
              <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-secondary">
                <span className="num font-medium">{age} años</span>
                <span aria-hidden="true" className="text-border-strong">
                  ·
                </span>
                <span>{patient.gender}</span>
                <span aria-hidden="true" className="text-border-strong">
                  ·
                </span>
                <span className="num font-semibold text-heading">
                  Grupo {patient.bloodType}
                </span>
                <span aria-hidden="true" className="text-border-strong">
                  ·
                </span>
                <span>{consultation.specialty}</span>
              </p>
            </div>
          </div>

          {/* Alergias: única señal cromática crítica en la cabecera */}
          {patient.allergies.length > 0 ? (
            <div className="rounded-card border border-critical-line bg-critical-tint px-4 py-2.5">
              <p className="text-[0.6875rem] font-bold tracking-wider text-critical-ink uppercase">
                Alerta de alergias
              </p>
              <ul className="mt-1 flex flex-wrap gap-1.5">
                {patient.allergies.map((allergy) => (
                  <li
                    key={allergy.id}
                    title={allergy.reaction}
                    className="rounded-chip border border-critical-line bg-surface px-2 py-0.5 text-[0.6875rem] font-semibold text-critical-ink"
                  >
                    {allergy.substance} · {allergy.severity}
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="rounded-card border border-border bg-surface-muted px-3.5 py-2 text-xs text-text-tertiary">
              Sin alergias medicamentosas registradas
            </div>
          )}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* ============================================ NOTA CLÍNICA ======== */}
        <div className="space-y-7 xl:col-span-8">
          {/* Motivo y padecimiento */}
          <section className="space-y-3">
            <SectionHeading
              eyebrow="Interrogatorio"
              title="Motivo y padecimiento actual"
              icon={<Stethoscope className="size-4" />}
            />
            <Card className="space-y-4 p-5">
              <Input
                label="Motivo de consulta"
                name="reason-for-visit"
                placeholder="Motivo principal referido por el paciente"
                value={note.reasonForVisit}
                onChange={(event) =>
                  updateNote("reasonForVisit", event.target.value)
                }
                required
              />
              <Textarea
                label="Padecimiento actual"
                name="current-illness"
                placeholder="Evolución, características, factores que lo agravan o alivian, síntomas asociados…"
                value={note.currentIllness}
                onChange={(event) =>
                  updateNote("currentIllness", event.target.value)
                }
                rows={5}
              />
            </Card>
          </section>

          {/* Constantes vitales */}
          <section className="space-y-3">
            <SectionHeading
              eyebrow="Somatometría"
              title="Constantes vitales"
              icon={<HeartPulse className="size-4" />}
              description="Los valores fuera del rango de referencia se resaltan automáticamente."
            />
            <Card className="space-y-4 p-5">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                {VITAL_FIELDS.map((field) => {
                  const value = (vitals[field.key] as number) ?? 0;
                  const tone = getVitalTone(field.key, value);
                  const range = VITAL_RANGES[field.key];
                  const isAbnormal =
                    range && value > 0 && tone !== "stable" && tone !== "quiet";

                  return (
                    <div key={field.key} className="space-y-1">
                      <Input
                        label={field.label}
                        name={`vital-${field.key}`}
                        type="number"
                        step={field.step}
                        inputMode="decimal"
                        value={value || ""}
                        onChange={(event) =>
                          updateVital(field.key, event.target.value)
                        }
                        numeric
                        className={cn(
                          isAbnormal &&
                            "border-current " + TONE_SURFACE[tone]
                        )}
                      />
                      <p
                        className={cn(
                          "num text-[0.625rem]",
                          isAbnormal
                            ? "font-semibold text-critical-ink"
                            : "text-text-tertiary"
                        )}
                      >
                        {field.unit}
                        {range && ` · ref. ${range.min}–${range.max}`}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* IMC derivado en vivo */}
              {vitals.weightKg > 0 && vitals.heightCm > 0 && (
                <div className="flex flex-wrap items-center gap-3 rounded-card border border-border bg-surface-muted px-4 py-3">
                  <Activity className="size-4 shrink-0 text-primary" />
                  <span className="text-xs font-medium text-text-secondary">
                    Índice de masa corporal
                  </span>
                  <span className="num text-lg leading-none font-semibold text-heading">
                    {bmi.bmi}
                  </span>
                  <span className="unit">kg/m²</span>
                  <span
                    className={cn("text-xs font-semibold", bmi.colorClass)}
                  >
                    {bmi.category}
                  </span>
                </div>
              )}
            </Card>
          </section>

          {/* Exploración física */}
          <section className="space-y-3">
            <SectionHeading
              eyebrow="Exploración"
              title="Hallazgos a la exploración física"
              icon={<ClipboardList className="size-4" />}
            />
            <Card className="space-y-4 p-5">
              <Textarea
                label="Exploración física"
                name="physical-examination"
                placeholder="Habitus exterior, cabeza y cuello, tórax, abdomen, extremidades, neurológico…"
                value={note.physicalExamination}
                onChange={(event) =>
                  updateNote("physicalExamination", event.target.value)
                }
                rows={5}
              />
              <Textarea
                label="Notas de evolución"
                name="clinical-notes"
                placeholder="Observaciones clínicas adicionales relevantes para el seguimiento."
                value={note.clinicalNotes}
                onChange={(event) =>
                  updateNote("clinicalNotes", event.target.value)
                }
                rows={3}
              />
            </Card>
          </section>

          {/* Diagnósticos */}
          <section className="space-y-3">
            <SectionHeading
              eyebrow="CIE-10"
              title="Diagnósticos"
              icon={<FileCheck className="size-4" />}
              description="El primer diagnóstico capturado queda como principal."
            />
            <Card className="space-y-4 p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                <Select
                  label="Catálogo CIE-10"
                  name="diagnosis-code"
                  value={cieCode}
                  onChange={(event) => setCieCode(event.target.value)}
                  options={commonDiagnoses.map((item) => ({
                    value: item.code,
                    label: `${item.code} — ${item.description}`,
                  }))}
                  containerClassName="flex-1"
                />
                <Select
                  label="Tipo"
                  name="diagnosis-type"
                  value={cieType}
                  onChange={(event) =>
                    setCieType(event.target.value as DiagnosisEntry["type"])
                  }
                  options={[
                    { value: "Principal", label: "Principal" },
                    { value: "Secundario", label: "Secundario" },
                    { value: "Presuntivo", label: "Presuntivo" },
                  ]}
                  containerClassName="sm:w-40"
                />
                <Button
                  variant="outline"
                  onClick={addDiagnosis}
                  leftIcon={<Plus className="size-4" />}
                  className="shrink-0"
                >
                  Agregar
                </Button>
              </div>

              {diagnoses.length === 0 ? (
                <p className="rounded-card border border-dashed border-border-strong px-4 py-5 text-center text-xs text-text-tertiary">
                  Agregue al menos un diagnóstico para poder cerrar la consulta.
                </p>
              ) : (
                <ul className="space-y-2">
                  {diagnoses.map((diagnosis) => (
                    <li
                      key={diagnosis.id}
                      className="animate-pop flex items-center justify-between gap-3 rounded-card border border-border bg-surface-muted px-3.5 py-2.5"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className="num shrink-0 rounded-chip bg-primary-soft px-2 py-0.5 text-xs font-bold text-primary-deep">
                          {diagnosis.code}
                        </span>
                        <span className="truncate text-xs font-medium text-heading">
                          {diagnosis.description}
                        </span>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <Badge
                          variant={
                            diagnosis.type === "Principal"
                              ? "primary"
                              : "neutral"
                          }
                          size="sm"
                          pill
                        >
                          {diagnosis.type}
                        </Badge>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() =>
                            setDiagnoses((current) =>
                              current.filter((item) => item.id !== diagnosis.id)
                            )
                          }
                          aria-label={`Quitar diagnóstico ${diagnosis.code}`}
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </section>

          {/* Prescripción */}
          <section className="space-y-3">
            <SectionHeading
              eyebrow="Tratamiento"
              title="Prescripción médica"
              icon={<Pill className="size-4" />}
              description="Capture medicamento y dosis (presione Enter o Agregar). Incluye esquemas rápidos de posología."
            />
            <Card className="space-y-4 p-5">
              {/* Esquemas rápidos de posología: reducción de clics */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 text-[0.6875rem] font-semibold text-text-tertiary uppercase">
                  Esquema rápido:
                </span>
                {[
                  { label: "Cada 8 h · 7 días", frequency: "Cada 8 horas", duration: "7 días" },
                  { label: "Cada 12 h · 5 días", frequency: "Cada 12 horas", duration: "5 días" },
                  { label: "Cada 24 h · 30 días", frequency: "Cada 24 horas", duration: "30 días" },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() =>
                      setMed((current) => ({
                        ...current,
                        frequency: preset.frequency,
                        duration: preset.duration,
                      }))
                    }
                    className="num cursor-pointer rounded-chip border border-border bg-surface-muted px-2 py-1 text-[0.6875rem] font-medium text-text-secondary transition-colors duration-150 hover:border-border-strong hover:text-heading"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <div
                className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    addPrescription();
                  }
                }}
              >
                <Input
                  label="Medicamento"
                  name="med-name"
                  placeholder="Paracetamol"
                  value={med.medication}
                  onChange={(event) =>
                    setMed((c) => ({ ...c, medication: event.target.value }))
                  }
                />
                <Input
                  label="Dosis"
                  name="med-dosage"
                  placeholder="500 mg"
                  numeric
                  value={med.dosage}
                  onChange={(event) =>
                    setMed((c) => ({ ...c, dosage: event.target.value }))
                  }
                />
                <Input
                  label="Frecuencia"
                  name="med-frequency"
                  placeholder="Cada 8 horas"
                  value={med.frequency}
                  onChange={(event) =>
                    setMed((c) => ({ ...c, frequency: event.target.value }))
                  }
                />
                <Input
                  label="Duración"
                  name="med-duration"
                  placeholder="7 días"
                  value={med.duration}
                  onChange={(event) =>
                    setMed((c) => ({ ...c, duration: event.target.value }))
                  }
                />
                <Input
                  label="Indicaciones"
                  name="med-instructions"
                  placeholder="Tomar después de alimentos"
                  value={med.instructions}
                  onChange={(event) =>
                    setMed((c) => ({ ...c, instructions: event.target.value }))
                  }
                  containerClassName="sm:col-span-2 lg:col-span-3"
                />
                <div className="flex items-end">
                  <Button
                    variant="outline"
                    onClick={addPrescription}
                    disabled={!med.medication.trim() || !med.dosage.trim()}
                    leftIcon={<Plus className="size-4" />}
                    className="w-full"
                  >
                    Agregar
                  </Button>
                </div>
              </div>

              {prescriptions.length === 0 ? (
                <p className="rounded-card border border-dashed border-border-strong px-4 py-5 text-center text-xs text-text-tertiary">
                  Sin medicamentos prescritos en esta consulta.
                </p>
              ) : (
                <ul className="divide-y divide-border-subtle overflow-hidden rounded-card border border-border">
                  {prescriptions.map((item) => (
                    <li
                      key={item.id}
                      className="animate-pop flex items-start justify-between gap-3 bg-surface px-4 py-3"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <p className="text-sm font-semibold text-heading">
                          {item.medication}{" "}
                          <span className="num font-semibold text-primary">
                            {item.dosage}
                          </span>
                        </p>
                        <p className="num text-xs text-text-secondary">
                          {item.frequency} · durante {item.duration}
                        </p>
                        {item.instructions && (
                          <p className="text-[0.6875rem] text-text-tertiary">
                            {item.instructions}
                          </p>
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() =>
                          setPrescriptions((current) =>
                            current.filter((entry) => entry.id !== item.id)
                          )
                        }
                        aria-label={`Quitar ${item.medication}`}
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </section>

          {/* Plan */}
          <section className="space-y-3">
            <SectionHeading
              eyebrow="Cierre"
              title="Recomendaciones y plan de seguimiento"
            />
            <Card className="space-y-4 p-5">
              <Textarea
                label="Recomendaciones al paciente"
                name="recommendations"
                placeholder="Medidas higiénico-dietéticas, signos de alarma, cuidados en casa…"
                value={note.recommendations}
                onChange={(event) =>
                  updateNote("recommendations", event.target.value)
                }
                rows={3}
              />
              <Textarea
                label="Plan de seguimiento"
                name="follow-up-plan"
                placeholder="Estudios solicitados, interconsultas, criterios de reevaluación…"
                value={note.followUpPlan}
                onChange={(event) =>
                  updateNote("followUpPlan", event.target.value)
                }
                rows={3}
              />
              <Input
                label="Próxima cita sugerida"
                name="next-appointment"
                type="date"
                numeric
                value={note.nextAppointmentDate}
                onChange={(event) =>
                  updateNote("nextAppointmentDate", event.target.value)
                }
                containerClassName="sm:max-w-56"
              />
            </Card>
          </section>
        </div>

        {/* ============================================ RESUMEN LATERAL ===== */}
        <aside className="xl:col-span-4">
          <div className="space-y-4 xl:sticky xl:top-36">
            {/* Hoja unificada: contexto clínico del paciente + progreso de nota */}
            <Card className="divide-y divide-border-subtle">
              <div className="space-y-3 p-5">
                <p className="eyebrow">Antecedentes del expediente</p>
                {patient.history.pathological.length === 0 &&
                patient.history.surgical.length === 0 ? (
                  <p className="text-xs text-text-tertiary">
                    Sin antecedentes patológicos ni quirúrgicos reportados.
                  </p>
                ) : (
                  <ul className="space-y-1.5 text-xs text-text-secondary">
                    {[
                      ...patient.history.pathological,
                      ...patient.history.surgical,
                    ]
                      .slice(0, 4)
                      .map((item, idx) => (
                        <li key={idx} className="flex gap-2">
                          <span
                            aria-hidden="true"
                            className="mt-1.5 size-1 shrink-0 rounded-full bg-text-tertiary"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                  </ul>
                )}
              </div>

              <div className="space-y-4 p-5">
                <SectionHeading eyebrow="Verificación" title="Avance de la nota" />

                <Progress
                  value={completeness}
                  label="Secciones capturadas"
                  tone={
                    completeness >= 80
                      ? "stable"
                      : completeness >= 40
                        ? "primary"
                        : "caution"
                  }
                />

                <dl className="space-y-2 pt-1">
                  {[
                    {
                      label: "Motivo de consulta",
                      done: note.reasonForVisit.trim() !== "",
                    },
                    {
                      label: "Padecimiento actual",
                      done: note.currentIllness.trim() !== "",
                    },
                    {
                      label: "Constantes vitales",
                      done:
                        vitals.heartRate > 0 && vitals.bloodPressureSystolic > 0,
                    },
                    {
                      label: "Exploración física",
                      done: note.physicalExamination.trim() !== "",
                    },
                    {
                      label: "Diagnóstico CIE-10",
                      done: diagnoses.length > 0,
                    },
                    {
                      label: "Tratamiento o indicaciones",
                      done:
                        prescriptions.length > 0 ||
                        note.recommendations.trim() !== "",
                    },
                    {
                      label: "Plan de seguimiento",
                      done: note.followUpPlan.trim() !== "",
                    },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="flex items-center justify-between gap-3"
                    >
                      <dt className="text-xs text-text-secondary">
                        {item.label}
                      </dt>
                      <dd>
                        <CheckCircle2
                          className={cn(
                            "size-4 transition-colors duration-200",
                            item.done ? "text-stable" : "text-border-strong"
                          )}
                          aria-label={item.done ? "Completado" : "Pendiente"}
                        />
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="p-5">
                <dl className="space-y-2 text-xs">
                  <div className="flex justify-between gap-3">
                    <dt className="text-text-tertiary">Médico tratante</dt>
                    <dd className="truncate font-semibold text-heading">
                      {consultation.doctorName}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-text-tertiary">Ubicación</dt>
                    <dd className="font-medium text-text-secondary">
                      {consultation.office}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-text-tertiary">Folio clínico</dt>
                    <dd className="num truncate font-semibold text-heading">
                      {consultation.id}
                    </dd>
                  </div>
                </dl>
              </div>
            </Card>

            {!canClose && (
              <p className="rounded-card border border-caution-line bg-caution-tint px-3.5 py-3 text-xs leading-relaxed text-caution-ink">
                Para firmar y cerrar la nota se requiere capturar el motivo de
                consulta y al menos un diagnóstico CIE-10.
              </p>
            )}
          </div>
        </aside>
      </div>

      <ConfirmDialog
        isOpen={showCloseDialog}
        onClose={() => setShowCloseDialog(false)}
        onConfirm={handleFinalize}
        isLoading={isClosing}
        variant="primary"
        title="Cerrar y firmar la consulta"
        message={`La nota de ${patient.firstName} ${patient.lastName} se incorporará al expediente y el paciente pasará a estado "Atendido".`}
        consequence="Una vez cerrada, la nota queda sellada y ya no podrá editarse."
        confirmLabel="Cerrar consulta"
        cancelLabel="Seguir editando"
      />
    </div>
  );
};
