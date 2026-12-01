"use client";

import React, { useState } from "react";
import {
  FileText,
  FlaskConical,
  Heart,
  Lock,
  Plus,
  Stethoscope,
  TrendingUp,
  User,
} from "@/components/ui/Icons";
import type { Patient, PatientDocument, PatientStatus } from "../types";
import { patientService } from "../services/patientService";
import { calculateAge, formatDate } from "@/lib/utils";
import { PageHeader, EmptyState } from "@/components/shared";
import { Button, LinkButton } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import { Card } from "@/components/ui/Card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/Tabs";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { useToast } from "@/components/ui/Toast";
import { SkeletonRows } from "@/components/ui/Skeleton";
import {
  AllergyAlert,
  SectionHeading,
} from "@/components/clinical";
import { useSession } from "@/features/auth/context";
import { getStudyStatusTone, TONE_TO_BADGE } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { useSessionTransition } from "@/components/layout/SessionTransition";

export interface PatientRecordViewProps {
  patient: Patient;
  /** Vuelve a leer el expediente tras una escritura persistida. */
  onRefresh: () => void;
}

/** Par etiqueta/valor del expediente. Lista de definición, no otra tarjeta. */
const Field: React.FC<{
  label: string;
  value?: React.ReactNode;
  numeric?: boolean;
  className?: string;
}> = ({ label, value, numeric = false, className }) => (
  <div className={cn("min-w-0", className)}>
    <dt className="text-[0.6875rem] font-medium text-text-tertiary">{label}</dt>
    <dd
      className={cn(
        "mt-0.5 text-sm leading-snug font-semibold break-words text-heading",
        numeric && "num"
      )}
    >
      {value || (
        <span className="font-normal text-text-tertiary italic">
          No documentado
        </span>
      )}
    </dd>
  </div>
);

const HISTORY_SECTIONS = [
  { key: "pathological", label: "Patológicos", empty: "Sin antecedentes reportados." },
  {
    key: "nonPathological",
    label: "No patológicos",
    empty: "Sin hábitos reportados.",
  },
  { key: "surgical", label: "Quirúrgicos", empty: "Sin cirugías previas." },
  {
    key: "familyHistory",
    label: "Heredofamiliares",
    empty: "Sin antecedentes relevantes.",
  },
] as const;

export const PatientRecordView: React.FC<PatientRecordViewProps> = ({
  patient,
  onRefresh,
}) => {
  const { toast } = useToast();
  const { runAction } = useSessionTransition();
  const { user } = useSession();
  const [isDocModalOpen, setIsDocModalOpen] = useState(false);
  const [isSavingDoc, setIsSavingDoc] = useState(false);
  const [doc, setDoc] = useState({
    title: "",
    type: "Consentimiento" as PatientDocument["type"],
    fileName: "",
    notes: "",
  });

  const age = calculateAge(patient.birthDate);

  const handleStatusChange = async (status: PatientStatus) => {
    return runAction(async () => {
      await patientService.updatePatientStatus(patient.id, status);
      onRefresh();
      toast({
        tone: "info",
        title: `Estado actualizado: ${status}`,
        description: `${patient.firstName} ${patient.lastName} · ${patient.recordNumber}`,
      });

    }, "Actualizando el estado…");
  };

  const handleAddDocument = async (event: React.FormEvent) => {
    return runAction(async () => {
      event.preventDefault();
      if (!doc.title.trim()) return;

      setIsSavingDoc(true);
      const created = await patientService.addPatientDocument(patient.id, {
        title: doc.title.trim(),
        type: doc.type,
        fileName:
          doc.fileName.trim() ||
          `${doc.title.toLowerCase().replace(/\s+/g, "_")}.pdf`,
        fileSize: "1.4 MB",
        uploadedBy: user?.name ?? "Personal clínico autorizado",
        notes: doc.notes.trim() || undefined,
      });
      setIsSavingDoc(false);

      if (!created) return;

      onRefresh();
      setDoc({ title: "", type: "Consentimiento", fileName: "", notes: "" });
      setIsDocModalOpen(false);

      toast({
        tone: "success",
        title: "Documento indexado al expediente",
        description: created.title,
      });

    }, "Adjuntando el documento…");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={`Expediente ${patient.recordNumber}`}
        title={`${patient.firstName} ${patient.lastName}`}
        description={`${patient.assignedService} · Registrado el ${formatDate(patient.registeredAt)}`}
        breadcrumbs={[
          { label: "Directorio de pacientes", href: "/pacientes" },
          { label: patient.recordNumber, current: true },
        ]}
        actions={
          <>
            <Button
              variant="outline"
              onClick={() => setIsDocModalOpen(true)}
              leftIcon={<Plus className="size-4" />}
            >
              Documento
            </Button>
            <LinkButton
              href={`/consultas/nueva?patientId=${patient.id}`}
              leftIcon={<Stethoscope className="size-4" />}
            >
              Abrir consulta
            </LinkButton>
          </>
        }
      />

      {/* -------- Jerarquía de 3 segundos: Identidad, signos base y alergias */}
      <section className="overflow-hidden rounded-panel border border-border bg-surface shadow-xs">
        <div className="flex flex-col gap-5 p-5 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex min-w-0 items-start gap-4 sm:items-center">
            <Avatar
              name={`${patient.firstName} ${patient.lastName}`}
              size="lg"
              tone="ink"
            />
            <dl className="grid min-w-0 flex-1 grid-cols-2 gap-x-7 gap-y-3 sm:grid-cols-5">
              <Field label="Edad" value={`${age} años`} numeric />
              <Field label="Sexo" value={patient.gender} />
              <Field label="Grupo sanguíneo" value={patient.bloodType} numeric />
              <Field label="Teléfono" value={patient.phone} numeric />
              <Field
                label="Contacto urgencia"
                value={`${patient.emergencyContact.name} (${patient.emergencyContact.relationship})`}
                className="col-span-2 sm:col-span-1"
              />
            </dl>
          </div>

          {/* Control único de estado operativo (sin duplicar Select + StatusChip) */}
          <div className="flex shrink-0 items-center gap-3 border-t border-border-subtle pt-3 xl:border-t-0 xl:border-l xl:pt-0 xl:pl-5">
            <Select
              label="Estado en flujo clínico"
              name="patient-flow-status"
              value={patient.status}
              onChange={(event) =>
                handleStatusChange(event.target.value as PatientStatus)
              }
              containerClassName="w-full sm:w-44"
              options={[
                { value: "En espera", label: "En espera" },
                { value: "En consulta", label: "En consulta" },
                { value: "Atendido", label: "Atendido" },
                { value: "Egresado", label: "Egresado" },
                { value: "Inactivo", label: "Inactivo" },
              ]}
            />
          </div>
        </div>

        {/* Banda de seguridad clínica integrada: alergias visibles en < 1.5s */}
        {patient.allergies.length > 0 ? (
          <div className="border-t border-critical-line bg-critical-tint/70 px-5 py-3">
            <AllergyAlert
              allergies={patient.allergies}
              className="border-0 bg-transparent p-0"
            />
          </div>
        ) : (
          <div className="flex items-center justify-between border-t border-border-subtle bg-surface-muted/60 px-5 py-2.5 text-xs text-text-tertiary">
            <span>
              Seguridad clínica: Sin alergias medicamentosas o alimentarias
              registradas
            </span>
            <span className="num font-medium text-text-secondary">
              CURP {patient.curp}
            </span>
          </div>
        )}
      </section>

      {/* ------------------------------------------------- Secciones clínicas */}
      <Tabs defaultValue="resumen">
        <TabsList>
          <TabsTrigger value="resumen" icon={<User className="size-3.5" />}>
            Resumen
          </TabsTrigger>
          <TabsTrigger
            value="consultas"
            icon={<Stethoscope className="size-3.5" />}
            badge={
              patient.recentVisits.length > 0 ? (
                <Badge variant="neutral" size="sm" pill>
                  {patient.recentVisits.length}
                </Badge>
              ) : undefined
            }
          >
            Consultas
          </TabsTrigger>
          <TabsTrigger
            value="estudios"
            icon={<FlaskConical className="size-3.5" />}
            badge={
              patient.recentStudies.length > 0 ? (
                <Badge variant="neutral" size="sm" pill>
                  {patient.recentStudies.length}
                </Badge>
              ) : undefined
            }
          >
            Estudios
          </TabsTrigger>
          <TabsTrigger
            value="documentos"
            icon={<FileText className="size-3.5" />}
            badge={
              patient.documents.length > 0 ? (
                <Badge variant="neutral" size="sm" pill>
                  {patient.documents.length}
                </Badge>
              ) : undefined
            }
          >
            Documentos
          </TabsTrigger>
          <TabsTrigger
            value="seguimiento"
            icon={<TrendingUp className="size-3.5" />}
          >
            Seguimiento
          </TabsTrigger>
        </TabsList>

        {/* ------------------------------------------------------- Resumen */}
        <TabsContent value="resumen" className="space-y-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <section className="space-y-3 lg:col-span-8">
              <SectionHeading
                eyebrow="Identificación"
                title="Ficha demográfica y administrativa"
              />
              <Card className="p-6">
                <dl className="grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
                  <Field
                    label="Nombre completo"
                    value={`${patient.firstName} ${patient.lastName}`}
                    className="sm:col-span-2"
                  />
                  <Field
                    label="Fecha de nacimiento"
                    value={formatDate(patient.birthDate)}
                    numeric
                  />
                  <Field label="CURP o documento" value={patient.curp} numeric />
                  <Field label="NSS / Póliza" value={patient.nss} numeric />
                  <Field
                    label="Servicio asignado"
                    value={patient.assignedService}
                  />
                  <Field
                    label="Correo electrónico"
                    value={patient.email}
                    className="sm:col-span-2"
                  />
                  <Field
                    label="Última atención"
                    value={
                      patient.lastVisitDate
                        ? formatDate(patient.lastVisitDate)
                        : undefined
                    }
                    numeric
                  />
                  <Field
                    label="Domicilio registrado"
                    value={patient.address}
                    className="sm:col-span-2 lg:col-span-3"
                  />
                </dl>
              </Card>
            </section>

            <div className="space-y-6 lg:col-span-4">
              <section className="space-y-3">
                <SectionHeading
                  eyebrow="Continuidad"
                  title="Contacto y última visita"
                />
                <Card className="divide-y divide-border-subtle">
                  <div className="p-5">
                    <p className="eyebrow mb-3">Contacto de emergencia</p>
                    <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
                      <Field
                        label="Responsable"
                        value={patient.emergencyContact.name}
                        className="col-span-2"
                      />
                      <Field
                        label="Parentesco"
                        value={patient.emergencyContact.relationship}
                      />
                      <Field
                        label="Teléfono directo"
                        value={patient.emergencyContact.phone}
                        numeric
                      />
                    </dl>
                  </div>

                  <div className="p-5">
                    <p className="eyebrow mb-2.5">Último diagnóstico firmado</p>
                    {patient.recentVisits[0] ? (
                      <div className="space-y-1.5">
                        <p className="text-sm leading-snug font-semibold text-heading">
                          {patient.recentVisits[0].diagnosis}
                        </p>
                        <p className="text-xs text-text-secondary">
                          {patient.recentVisits[0].specialty} ·{" "}
                          {patient.recentVisits[0].doctorName}
                        </p>
                        <p className="num text-[0.6875rem] font-medium text-text-tertiary">
                          {formatDate(patient.recentVisits[0].date)}
                        </p>
                      </div>
                    ) : (
                      <p className="text-xs text-text-tertiary italic">
                        Sin consultas previas registradas.
                      </p>
                    )}
                  </div>
                </Card>
              </section>
            </div>
          </div>

          {/* Antecedentes clínicos agrupados en una sola hoja dividida por filetes */}
          <section className="space-y-3">
            <SectionHeading
              eyebrow="Historia clínica"
              title="Antecedentes registrados"
              icon={<Heart className="size-4" />}
            />
            <Card className="grid grid-cols-1 divide-y divide-border-subtle sm:grid-cols-2 sm:divide-y-0 xl:grid-cols-4 xl:divide-x">
              {HISTORY_SECTIONS.map((section, index) => {
                const items = patient.history[section.key];
                return (
                  <div
                    key={section.key}
                    className="stagger space-y-2.5 p-5"
                    style={{ "--i": index } as React.CSSProperties}
                  >
                    <p className="eyebrow">{section.label}</p>
                    {items.length === 0 ? (
                      <p className="text-xs text-text-tertiary italic">
                        {section.empty}
                      </p>
                    ) : (
                      <ul className="space-y-1.5">
                        {items.map((item, itemIndex) => (
                          <li
                            key={itemIndex}
                            className="flex gap-2 text-xs leading-relaxed text-text-primary"
                          >
                            <span
                              aria-hidden="true"
                              className="mt-1.5 size-1 shrink-0 rounded-full bg-text-tertiary"
                            />
                            {item}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </Card>
          </section>
        </TabsContent>

        {/* ----------------------------------------------------- Consultas */}
        <TabsContent value="consultas" className="space-y-4">
          <SectionHeading
            eyebrow="Trayectoria clínica"
            title="Consultas anteriores"
            description="Historial de atenciones registradas en la institución."
          />

          {patient.recentVisits.length === 0 ? (
            <EmptyState
              title="Sin consultas anteriores"
              description="Cuando se cierre una consulta para este paciente, quedará registrada aquí con su diagnóstico."
              action={
                <LinkButton
                  href={`/consultas/nueva?patientId=${patient.id}`}
                  size="sm"
                >
                  Abrir primera consulta
                </LinkButton>
              }
            />
          ) : (
            <Card className="divide-y divide-border-subtle">
              {patient.recentVisits.map((visit, index) => (
                <div
                  key={visit.id}
                  className="stagger space-y-2 p-5"
                  style={{ "--i": index } as React.CSSProperties}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-baseline gap-2.5">
                      <span className="num text-xs font-semibold text-text-secondary">
                        {formatDate(visit.date)}
                      </span>
                      <span aria-hidden="true" className="text-border-strong">
                        ·
                      </span>
                      <span className="text-sm font-semibold text-heading">
                        {visit.specialty}
                      </span>
                      <span className="text-xs text-text-tertiary">
                        {visit.doctorName}
                      </span>
                    </div>
                    <Badge variant="neutral" size="sm" pill>
                      {visit.status}
                    </Badge>
                  </div>

                  <dl className="grid grid-cols-1 gap-2 pt-1 text-xs sm:grid-cols-2">
                    <div>
                      <dt className="font-medium text-text-tertiary">
                        Motivo de consulta
                      </dt>
                      <dd className="mt-0.5 text-text-secondary">
                        {visit.reason}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-medium text-text-tertiary">
                        Diagnóstico firmado
                      </dt>
                      <dd className="mt-0.5 font-semibold text-heading">
                        {visit.diagnosis}
                      </dd>
                    </div>
                  </dl>
                </div>
              ))}
            </Card>
          )}
        </TabsContent>

        {/* ------------------------------------------------------ Estudios */}
        <TabsContent value="estudios" className="space-y-4">
          <SectionHeading
            eyebrow="Laboratorio e imagen"
            title="Estudios vinculados"
            description="Resultados cargados al expediente, con resaltado exclusivo para valores fuera de rango."
          />

          {patient.recentStudies.length === 0 ? (
            <EmptyState
              title="Sin estudios cargados"
              description="Los estudios solicitados desde la consulta aparecerán aquí al registrarse su resultado."
              action={
                <LinkButton href="/ordenes" variant="outline" size="sm">
                  Ver órdenes clínicas
                </LinkButton>
              }
            />
          ) : (
            <Card className="divide-y divide-border-subtle">
              {patient.recentStudies.map((study, index) => {
                const tone = getStudyStatusTone(study.status);
                const isAlert = tone === "critical" || tone === "caution";
                return (
                  <div
                    key={study.id}
                    className={cn(
                      "stagger space-y-2 p-5",
                      tone === "critical" && "bg-critical-tint/35"
                    )}
                    style={{ "--i": index } as React.CSSProperties}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="text-[0.6875rem] font-semibold tracking-wider text-text-tertiary uppercase">
                          {study.type}
                        </span>
                        <span aria-hidden="true" className="text-border-strong">
                          ·
                        </span>
                        <span className="text-sm font-semibold text-heading">
                          {study.title}
                        </span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <span className="num text-xs text-text-tertiary">
                          {formatDate(study.date)}
                        </span>
                        <Badge
                          variant={isAlert ? TONE_TO_BADGE[tone] : "neutral"}
                          size="sm"
                          pill
                          dot={isAlert}
                        >
                          {study.status}
                        </Badge>
                      </div>
                    </div>
                    <p
                      className={cn(
                        "num text-xs leading-relaxed",
                        tone === "critical"
                          ? "font-semibold text-critical-ink"
                          : "text-text-secondary"
                      )}
                    >
                      {study.resultSummary}
                    </p>
                  </div>
                );
              })}
            </Card>
          )}
        </TabsContent>

        {/* ---------------------------------------------------- Documentos */}
        <TabsContent value="documentos" className="space-y-4">
          <SectionHeading
            eyebrow="Resguardo institucional"
            title="Documentos del expediente"
            description="Consentimientos, identificaciones y resúmenes bajo custodia."
            action={
              <Button
                size="sm"
                onClick={() => setIsDocModalOpen(true)}
                leftIcon={<Plus className="size-4" />}
              >
                Agregar documento
              </Button>
            }
          />

          {patient.documents.length === 0 ? (
            <EmptyState
              title="Expediente sin documentos"
              description="Vincule consentimientos firmados, identificaciones o resúmenes externos para completar el expediente."
              action={
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsDocModalOpen(true)}
                  leftIcon={<Plus className="size-3.5" />}
                >
                  Vincular primer documento
                </Button>
              }
            />
          ) : (
            <Card className="divide-y divide-border-subtle">
              {patient.documents.map((document, index) => (
                <div
                  key={document.id}
                  className="stagger flex flex-col justify-between gap-3 p-4 transition-colors duration-150 hover:bg-surface-muted/60 sm:flex-row sm:items-center"
                  style={{ "--i": index } as React.CSSProperties}
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-heading">
                        {document.title}
                      </span>
                      <Badge variant="neutral" size="sm">
                        {document.type}
                      </Badge>
                    </div>
                    <p className="num text-[0.6875rem] text-text-tertiary">
                      {document.fileName} · {document.fileSize} · Cargado por{" "}
                      {document.uploadedBy} el {formatDate(document.uploadedAt)}
                    </p>
                    {document.notes && (
                      <p className="text-xs leading-relaxed text-text-secondary">
                        {document.notes}
                      </p>
                    )}
                  </div>

                  <span className="inline-flex shrink-0 items-center gap-1.5 self-start text-[0.6875rem] font-medium text-text-tertiary sm:self-auto">
                    <Lock className="size-3" />
                    Custodia verificada
                  </span>
                </div>
              ))}
            </Card>
          )}
        </TabsContent>

        {/* --------------------------------------------------- Seguimiento */}
        <TabsContent value="seguimiento" className="space-y-4">
          <SectionHeading
            eyebrow="Plan terapéutico"
            title="Metas de control"
            description="Objetivos clínicos acordados y su estado de cumplimiento."
          />

          {patient.followUpGoals.length === 0 ? (
            <EmptyState
              title="Sin metas de seguimiento"
              description="Defina objetivos terapéuticos al cerrar una consulta para dar seguimiento a la evolución del paciente."
            />
          ) : (
            <Card className="divide-y divide-border-subtle">
              {patient.followUpGoals.map((goal, index) => {
                const needsAdjustment = goal.status === "Requiere ajuste";
                return (
                  <div
                    key={goal.id}
                    className="stagger space-y-1.5 p-5"
                    style={{ "--i": index } as React.CSSProperties}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-heading">
                        {goal.target}
                      </span>
                      <Badge
                        variant={needsAdjustment ? "warning" : "neutral"}
                        size="sm"
                        pill
                        dot={needsAdjustment}
                      >
                        {goal.status}
                      </Badge>
                    </div>
                    <p className="text-xs leading-relaxed text-text-secondary">
                      {goal.notes}
                    </p>
                    {goal.targetDate && (
                      <p className="num text-[0.6875rem] font-medium text-text-tertiary">
                        Revisión prevista: {formatDate(goal.targetDate)}
                      </p>
                    )}
                  </div>
                );
              })}
            </Card>
          )}
        </TabsContent>
      </Tabs>

      {/* ------------------------------------------- Alta de documento */}
      <Modal
        isOpen={isDocModalOpen}
        onClose={() => setIsDocModalOpen(false)}
        size="md"
        title="Agregar documento al expediente"
        description={`Se vinculará al expediente de ${patient.firstName} ${patient.lastName} (${patient.recordNumber}).`}
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => setIsDocModalOpen(false)}
              disabled={isSavingDoc}
            >
              Cancelar
            </Button>
            <Button
              onClick={handleAddDocument}
              isLoading={isSavingDoc}
              disabled={doc.title.trim() === ""}
            >
              Indexar documento
            </Button>
          </>
        }
      >
        <form onSubmit={handleAddDocument} className="space-y-4" noValidate>
          <Input
            label="Título del documento"
            name="doc-title"
            placeholder="Consentimiento de procedimiento, identificación oficial…"
            value={doc.title}
            onChange={(event) =>
              setDoc((current) => ({ ...current, title: event.target.value }))
            }
            required
          />
          <Select
            label="Tipo de documento"
            name="doc-type"
            value={doc.type}
            onChange={(event) =>
              setDoc((current) => ({
                ...current,
                type: event.target.value as PatientDocument["type"],
              }))
            }
            options={[
              { value: "Consentimiento", label: "Consentimiento informado" },
              { value: "Identificación", label: "Identificación oficial" },
              { value: "Resumen Externo", label: "Resumen clínico externo" },
              { value: "Póliza / Seguro", label: "Póliza de gastos médicos" },
              { value: "Estudio Externo", label: "Estudio externo" },
            ]}
            required
          />
          <Input
            label="Nombre de archivo"
            name="doc-filename"
            placeholder="documento_paciente_firmado.pdf"
            value={doc.fileName}
            onChange={(event) =>
              setDoc((current) => ({
                ...current,
                fileName: event.target.value,
              }))
            }
            helperText="Si se deja vacío se generará a partir del título."
            numeric
          />
          <Textarea
            label="Notas de archivo"
            name="doc-notes"
            placeholder="Vigencia, observaciones o quién entregó el documento…"
            value={doc.notes}
            onChange={(event) =>
              setDoc((current) => ({ ...current, notes: event.target.value }))
            }
            rows={3}
          />
        </form>
      </Modal>
    </div>
  );
};

/** Esqueleto mientras se resuelve el expediente desde LocalStorage. */
export const PatientRecordSkeleton: React.FC = () => (
  <div className="space-y-6">
    <div className="space-y-3">
      <div className="skeleton h-3 w-40" />
      <div className="skeleton h-9 w-72" />
      <div className="skeleton h-3 w-96" />
    </div>
    <div className="skeleton h-28 rounded-panel" />
    <div className="skeleton h-10 w-full max-w-lg rounded-control" />
    <SkeletonRows rows={4} />
  </div>
);
