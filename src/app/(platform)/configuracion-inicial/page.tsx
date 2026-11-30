"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Layers,
  Plus,
  Save,
  Trash2,
  Users,
} from "@/components/ui/Icons";
import { authService } from "@/features/auth/services/authService";
import { useSession } from "@/features/auth/context";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Progress } from "@/components/ui/Progress";
import { useToast } from "@/components/ui/Toast";
import { SectionHeading } from "@/components/clinical";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/features/auth/types";

type Step = 1 | 2 | 3 | 4;

const STEPS: Array<{
  id: Step;
  label: string;
  title: string;
  description: string;
  icon: React.ElementType;
}> = [
  {
    id: 1,
    label: "Sede principal",
    title: "Datos de la sede",
    description:
      "Dirección y contacto de la unidad donde se prestará la atención.",
    icon: Building2,
  },
  {
    id: 2,
    label: "Servicios",
    title: "Servicios clínicos activos",
    description:
      "Especialidades que podrán agendarse y asignarse a un consultorio.",
    icon: Layers,
  },
  {
    id: 3,
    label: "Consultorios",
    title: "Horario y consultorios físicos",
    description:
      "Franja de operación y espacios disponibles para la agenda clínica.",
    icon: Clock,
  },
  {
    id: 4,
    label: "Equipo",
    title: "Equipo de trabajo",
    description:
      "Personal que recibirá acceso al espacio clínico de la institución.",
    icon: Users,
  },
];

const AVAILABLE_SERVICES = [
  "Medicina Interna",
  "Cardiología",
  "Neurología",
  "Endocrinología",
  "Neumología",
  "Traumatología",
  "Pediatría",
  "Ginecología y Obstetricia",
];

export default function ConfiguracionInicialPage() {
  const router = useRouter();
  const { user } = useSession();
  const { toast } = useToast();

  const [step, setStep] = useState<Step>(1);
  const [error, setError] = useState<string | null>(null);
  const [isActivating, setIsActivating] = useState(false);

  // Paso 1
  const [branch, setBranch] = useState({
    name: "Torre Médica A · Sede Central",
    address: "Av. Insurgentes Sur 1420, Benito Juárez, CDMX",
    phone: "55 5234 8900",
  });

  // Paso 2
  const [services, setServices] = useState<string[]>([
    "Medicina Interna",
    "Cardiología",
    "Neurología",
    "Endocrinología",
  ]);
  const [newService, setNewService] = useState("");

  // Paso 3
  const [hours, setHours] = useState({ start: "07:00", end: "20:00" });
  const [offices, setOffices] = useState([
    {
      id: "c-101",
      name: "Consultorio 101",
      area: "Piso 1 · Consulta externa",
      specialty: "Medicina Interna",
    },
    {
      id: "c-102",
      name: "Consultorio 102",
      area: "Piso 1 · Consulta externa",
      specialty: "Cardiología",
    },
    {
      id: "c-204",
      name: "Consultorio 204",
      area: "Piso 2 · Especialidades",
      specialty: "Neurología",
    },
  ]);
  const [newOffice, setNewOffice] = useState({
    name: "",
    area: "",
    specialty: "Medicina Interna",
  });

  // Paso 4
  const [team, setTeam] = useState<
    Array<{ email: string; name: string; role: UserRole }>
  >([
    {
      email: "dra.alarcon@hospitalmetropolitano.com",
      name: "Dra. Sofía Alarcón",
      role: "medico",
    },
    {
      email: "recepcion@hospitalmetropolitano.com",
      name: "Carlos Méndez",
      role: "recepcion",
    },
  ]);
  const [newMember, setNewMember] = useState({
    email: "",
    name: "",
    role: "medico" as UserRole,
  });

  const current = STEPS[step - 1];

  const goTo = (next: Step) => {
    setError(null);
    setStep(next);
  };

  const handleSaveDraft = () => {
    toast({
      tone: "info",
      title: "Borrador guardado",
      description:
        "La configuración se conserva en este navegador hasta que la active.",
    });
  };

  const handleActivate = async () => {
    if (services.length === 0 || offices.length === 0) {
      setError(
        "Debe configurar al menos un servicio clínico y un consultorio físico."
      );
      return;
    }

    setIsActivating(true);
    await authService.saveInitialConfig(user?.institutionId ?? "inst-001", {
      branchName: branch.name,
      branchAddress: branch.address,
      branchPhone: branch.phone,
      operatingHoursStart: hours.start,
      operatingHoursEnd: hours.end,
      operatingDays: ["Lunes a viernes", "Sábados matutino"],
      services,
      consultorios: offices,
      teamInvites: team,
    });
    setIsActivating(false);

    toast({
      tone: "success",
      title: "Espacio clínico activado",
      description: `${branch.name} · ${services.length} servicios y ${offices.length} consultorios`,
    });
    router.push(user?.role === "recepcion" ? "/recepcion" : "/medico");
  };

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <p className="eyebrow">Configuración institucional</p>
        <h1 className="font-display text-[1.75rem] leading-tight font-semibold tracking-[-0.028em] text-heading sm:text-[2rem]">
          Prepare su espacio clínico
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-text-secondary">
          Cuatro pasos para habilitar la agenda: sede, servicios, consultorios y
          equipo de trabajo.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* ---------------------------------------------- Riel de pasos */}
        <nav aria-label="Pasos de configuración" className="lg:col-span-4">
          <div className="space-y-4 lg:sticky lg:top-24">
            <Progress
              value={(step / STEPS.length) * 100}
              label={`Paso ${step} de ${STEPS.length}`}
            />

            <ol className="space-y-1.5">
              {STEPS.map((item) => {
                const Icon = item.icon;
                const isCurrent = item.id === step;
                const isDone = item.id < step;

                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => goTo(item.id)}
                      aria-current={isCurrent ? "step" : undefined}
                      className={cn(
                        "flex w-full cursor-pointer items-center gap-3 rounded-card border px-3.5 py-3 text-left",
                        "transition-[border-color,background-color,transform] duration-200 ease-out-quint",
                        isCurrent
                          ? "border-primary bg-primary-light shadow-e1"
                          : isDone
                            ? "border-stable-line bg-stable-tint hover:border-stable"
                            : "border-border bg-surface hover:border-border-strong"
                      )}
                    >
                      <span
                        className={cn(
                          "grid size-8 shrink-0 place-items-center rounded-chip transition-colors duration-200",
                          isCurrent
                            ? "bg-accent-solid text-on-accent"
                            : isDone
                              ? "bg-stable-solid text-on-stable"
                              : "bg-surface-sunken text-text-tertiary"
                        )}
                      >
                        {isDone ? (
                          <Check className="size-4 stroke-[3]" />
                        ) : (
                          <Icon className="size-4" />
                        )}
                      </span>

                      <span className="min-w-0">
                        <span
                          className={cn(
                            "block text-[0.8125rem] leading-tight font-semibold",
                            isCurrent ? "text-primary-deep" : "text-heading"
                          )}
                        >
                          {item.label}
                        </span>
                        <span className="block truncate text-[0.6875rem] text-text-tertiary">
                          {isDone ? "Completado" : `Paso ${item.id}`}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        </nav>

        {/* ------------------------------------------------- Panel del paso */}
        <div className="lg:col-span-8">
          <Card className="overflow-visible">
            <div className="border-b border-border-subtle px-5 py-4">
              <SectionHeading
                eyebrow={`Paso ${step} de ${STEPS.length}`}
                title={current.title}
                description={current.description}
              />
            </div>

            {/* La clave remonta el panel: cada paso entra con su animación */}
            <div key={step} className="animate-fade-in-up space-y-5 p-5">
              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-card border border-critical-line bg-critical-tint px-3.5 py-3 text-xs leading-relaxed text-critical-ink"
                >
                  <AlertCircle className="mt-px size-4 shrink-0 text-critical" />
                  <span>{error}</span>
                </div>
              )}

              {/* ---------------------------------------------- Paso 1 */}
              {step === 1 && (
                <div className="space-y-4">
                  <Input
                    label="Nombre de la sede"
                    name="branch-name"
                    value={branch.name}
                    onChange={(event) =>
                      setBranch((c) => ({ ...c, name: event.target.value }))
                    }
                    required
                  />
                  <Input
                    label="Dirección completa"
                    name="branch-address"
                    value={branch.address}
                    onChange={(event) =>
                      setBranch((c) => ({ ...c, address: event.target.value }))
                    }
                    helperText="Calle, número, colonia, alcaldía o municipio."
                  />
                  <Input
                    label="Teléfono de la sede"
                    name="branch-phone"
                    type="tel"
                    inputMode="tel"
                    value={branch.phone}
                    onChange={(event) =>
                      setBranch((c) => ({ ...c, phone: event.target.value }))
                    }
                    numeric
                  />
                </div>
              )}

              {/* ---------------------------------------------- Paso 2 */}
              {step === 2 && (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {AVAILABLE_SERVICES.map((service, index) => {
                      const isSelected = services.includes(service);
                      return (
                        <button
                          key={service}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() =>
                            setServices((current) =>
                              current.includes(service)
                                ? current.filter((item) => item !== service)
                                : [...current, service]
                            )
                          }
                          style={{ "--i": index } as React.CSSProperties}
                          className={cn(
                            "stagger flex cursor-pointer items-center gap-2.5 rounded-field border px-3.5 py-2.5 text-left",
                            "transition-[border-color,background-color] duration-150 ease-out-quint",
                            isSelected
                              ? "border-primary bg-primary-light"
                              : "border-border bg-surface hover:border-border-strong hover:bg-surface-muted"
                          )}
                        >
                          <span
                            className={cn(
                              "grid size-[1.125rem] shrink-0 place-items-center rounded-[5px] border transition-colors duration-150",
                              isSelected
                                ? "border-accent-solid bg-accent-solid text-on-accent"
                                : "border-border-strong bg-surface"
                            )}
                          >
                            {isSelected && (
                              <Check className="size-3 stroke-[3]" />
                            )}
                          </span>
                          <span
                            className={cn(
                              "text-xs font-medium",
                              isSelected
                                ? "text-primary-deep"
                                : "text-text-primary"
                            )}
                          >
                            {service}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-col gap-3 border-t border-border-subtle pt-4 sm:flex-row sm:items-end">
                    <Input
                      label="Agregar otro servicio"
                      name="custom-service"
                      placeholder="Oftalmología, Dermatología…"
                      value={newService}
                      onChange={(event) => setNewService(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key !== "Enter") return;
                        event.preventDefault();
                        const value = newService.trim();
                        if (!value || services.includes(value)) return;
                        setServices((current) => [...current, value]);
                        setNewService("");
                      }}
                    />
                    <Button
                      variant="outline"
                      className="shrink-0"
                      disabled={newService.trim() === ""}
                      onClick={() => {
                        const value = newService.trim();
                        if (!value || services.includes(value)) return;
                        setServices((current) => [...current, value]);
                        setNewService("");
                      }}
                      leftIcon={<Plus className="size-4" />}
                    >
                      Agregar
                    </Button>
                  </div>

                  <p className="text-xs text-text-tertiary">
                    <span className="num font-semibold text-text-secondary">
                      {services.length}
                    </span>{" "}
                    servicios activos
                  </p>
                </div>
              )}

              {/* ---------------------------------------------- Paso 3 */}
              {step === 3 && (
                <div className="space-y-5">
                  <div className="grid grid-cols-2 gap-4 sm:max-w-sm">
                    <Input
                      label="Apertura"
                      name="hours-start"
                      type="time"
                      value={hours.start}
                      onChange={(event) =>
                        setHours((c) => ({ ...c, start: event.target.value }))
                      }
                      numeric
                    />
                    <Input
                      label="Cierre"
                      name="hours-end"
                      type="time"
                      value={hours.end}
                      onChange={(event) =>
                        setHours((c) => ({ ...c, end: event.target.value }))
                      }
                      numeric
                    />
                  </div>

                  <div className="space-y-2 border-t border-border-subtle pt-4">
                    {offices.map((office, index) => (
                      <div
                        key={office.id}
                        className="stagger flex items-center justify-between gap-3 rounded-field border border-border bg-surface-muted px-3.5 py-2.5"
                        style={{ "--i": index } as React.CSSProperties}
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-heading">
                            {office.name}
                          </p>
                          <p className="truncate text-[0.6875rem] text-text-tertiary">
                            {office.area} · {office.specialty}
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() =>
                            setOffices((current) =>
                              current.filter((item) => item.id !== office.id)
                            )
                          }
                          aria-label={`Quitar ${office.name}`}
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    ))}

                    {offices.length === 0 && (
                      <p className="rounded-card border border-dashed border-border-strong px-4 py-5 text-center text-xs text-text-tertiary">
                        Agregue al menos un consultorio para habilitar la agenda.
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-3 border-t border-border-subtle pt-4 sm:grid-cols-4">
                    <Input
                      label="Consultorio"
                      name="office-name"
                      placeholder="Consultorio 305"
                      value={newOffice.name}
                      onChange={(event) =>
                        setNewOffice((c) => ({ ...c, name: event.target.value }))
                      }
                    />
                    <Input
                      label="Ubicación"
                      name="office-area"
                      placeholder="Piso 3 · Especialidades"
                      value={newOffice.area}
                      onChange={(event) =>
                        setNewOffice((c) => ({ ...c, area: event.target.value }))
                      }
                    />
                    <Select
                      label="Servicio"
                      name="office-specialty"
                      value={newOffice.specialty}
                      onChange={(event) =>
                        setNewOffice((c) => ({
                          ...c,
                          specialty: event.target.value,
                        }))
                      }
                      options={services.map((service) => ({
                        value: service,
                        label: service,
                      }))}
                    />
                    <div className="flex items-end">
                      <Button
                        variant="outline"
                        className="w-full"
                        disabled={newOffice.name.trim() === ""}
                        onClick={() => {
                          setOffices((current) => [
                            ...current,
                            {
                              id: `c-${Date.now()}`,
                              name: newOffice.name.trim(),
                              area: newOffice.area.trim() || "Piso general",
                              specialty: newOffice.specialty,
                            },
                          ]);
                          setNewOffice({
                            name: "",
                            area: "",
                            specialty: services[0] ?? "Medicina Interna",
                          });
                        }}
                        leftIcon={<Plus className="size-4" />}
                      >
                        Agregar
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              {/* ---------------------------------------------- Paso 4 */}
              {step === 4 && (
                <div className="space-y-5">
                  <div className="space-y-2">
                    {team.map((member, index) => (
                      <div
                        key={member.email}
                        className="stagger flex items-center justify-between gap-3 rounded-field border border-border bg-surface-muted px-3.5 py-2.5"
                        style={{ "--i": index } as React.CSSProperties}
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-heading">
                            {member.name}
                          </p>
                          <p className="truncate text-[0.6875rem] text-text-tertiary">
                            {member.email}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <Badge
                            variant={
                              member.role === "medico" ? "primary" : "info"
                            }
                            size="sm"
                            pill
                          >
                            {member.role === "medico"
                              ? "Médico"
                              : member.role === "recepcion"
                                ? "Recepción"
                                : "Administración"}
                          </Badge>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() =>
                              setTeam((current) =>
                                current.filter(
                                  (item) => item.email !== member.email
                                )
                              )
                            }
                            aria-label={`Quitar a ${member.name}`}
                          >
                            <Trash2 className="size-3.5" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 gap-3 border-t border-border-subtle pt-4 sm:grid-cols-4">
                    <Input
                      label="Nombre"
                      name="member-name"
                      placeholder="Dra. Ana Ruiz"
                      value={newMember.name}
                      onChange={(event) =>
                        setNewMember((c) => ({ ...c, name: event.target.value }))
                      }
                    />
                    <Input
                      label="Correo"
                      name="member-email"
                      type="email"
                      placeholder="ana.ruiz@hospital.com"
                      value={newMember.email}
                      onChange={(event) =>
                        setNewMember((c) => ({
                          ...c,
                          email: event.target.value,
                        }))
                      }
                    />
                    <Select
                      label="Rol"
                      name="member-role"
                      value={newMember.role}
                      onChange={(event) =>
                        setNewMember((c) => ({
                          ...c,
                          role: event.target.value as UserRole,
                        }))
                      }
                      options={[
                        { value: "medico", label: "Médico" },
                        { value: "recepcion", label: "Recepción" },
                        { value: "admin", label: "Administración" },
                      ]}
                    />
                    <div className="flex items-end">
                      <Button
                        variant="outline"
                        className="w-full"
                        disabled={
                          newMember.name.trim() === "" ||
                          newMember.email.trim() === ""
                        }
                        onClick={() => {
                          setTeam((current) => [
                            ...current,
                            {
                              name: newMember.name.trim(),
                              email: newMember.email.trim(),
                              role: newMember.role,
                            },
                          ]);
                          setNewMember({
                            email: "",
                            name: "",
                            role: "medico",
                          });
                        }}
                        leftIcon={<Plus className="size-4" />}
                      >
                        Invitar
                      </Button>
                    </div>
                  </div>

                  {/* Resumen antes de activar */}
                  <div className="rounded-card border border-primary-line bg-primary-light p-4">
                    <p className="eyebrow text-primary-deep">
                      Resumen de la configuración
                    </p>
                    <dl className="mt-2.5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                      {[
                        { label: "Sede", value: branch.name },
                        { label: "Servicios", value: String(services.length) },
                        { label: "Consultorios", value: String(offices.length) },
                        { label: "Equipo", value: String(team.length) },
                      ].map((item) => (
                        <div key={item.label}>
                          <dt className="text-[0.625rem] font-medium text-primary-deep/70">
                            {item.label}
                          </dt>
                          <dd className="truncate text-xs font-semibold text-heading">
                            {item.value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </div>
              )}
            </div>

            {/* ------------------------------------------------- Navegación */}
            <div className="flex flex-col-reverse items-stretch gap-2.5 border-t border-border-subtle bg-surface-muted/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <Button
                variant="ghost"
                onClick={() => goTo(Math.max(1, step - 1) as Step)}
                disabled={step === 1}
                leftIcon={<ArrowLeft className="size-4" />}
              >
                Anterior
              </Button>

              <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center">
                <Button
                  variant="outline"
                  onClick={handleSaveDraft}
                  leftIcon={<Save className="size-4" />}
                >
                  Guardar borrador
                </Button>

                {step < 4 ? (
                  <Button
                    onClick={() => goTo((step + 1) as Step)}
                    rightIcon={<ArrowRight className="size-4" />}
                  >
                    Continuar
                  </Button>
                ) : (
                  <Button
                    onClick={handleActivate}
                    isLoading={isActivating}
                    leftIcon={<CheckCircle2 className="size-4" />}
                  >
                    Activar espacio clínico
                  </Button>
                )}
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
