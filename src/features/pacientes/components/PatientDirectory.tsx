"use client";

import React, { useMemo, useState } from "react";
import {
  CalendarDays,
  Eye,
  Mail,
  Phone,
  Stethoscope,
  UserPlus,
} from "@/components/ui/Icons";
import type { Patient } from "../types";
import { patientService } from "../services/patientService";
import { appointmentService } from "@/features/agenda/services/appointmentService";
import type { Appointment } from "@/features/agenda/types";
import { calculateAge, formatDate, pluralize } from "@/lib/utils";
import { Button, LinkButton } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Select } from "@/components/ui/Select";
import { Modal } from "@/components/ui/Modal";
import { SkeletonTable } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { Tooltip } from "@/components/ui/Tooltip";
import { SearchBar, EmptyState } from "@/components/shared";
import { PatientIdentity, StatusChip } from "@/components/clinical";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/Table";
import { PatientFormModal } from "./PatientFormModal";
import { useAsyncData, useDebouncedValue } from "@/lib/hooks";
import { useSessionTransition } from "@/components/layout/SessionTransition";

const SERVICE_OPTIONS = [
  { value: "todos", label: "Todos los servicios" },
  { value: "Medicina Interna", label: "Medicina Interna" },
  { value: "Cardiología", label: "Cardiología" },
  { value: "Neurología", label: "Neurología" },
  { value: "Endocrinología", label: "Endocrinología" },
  { value: "Neumología", label: "Neumología" },
  { value: "Traumatología", label: "Traumatología" },
];

const STATUS_OPTIONS = [
  { value: "todos", label: "Todos los estados" },
  { value: "En espera", label: "En espera" },
  { value: "En consulta", label: "En consulta" },
  { value: "Atendido", label: "Atendido" },
  { value: "Egresado", label: "Egresado" },
  { value: "Inactivo", label: "Inactivo" },
];

export const PatientDirectory: React.FC = () => {
  const { toast } = useToast();
  const { runAction } = useSessionTransition();

  const [searchTerm, setSearchTerm] = useState("");
  const debouncedSearch = useDebouncedValue(searchTerm, 220);
  const [statusFilter, setStatusFilter] = useState("todos");
  const [serviceFilter, setServiceFilter] = useState("todos");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [appointmentsFor, setAppointmentsFor] = useState<{
    patient: Patient;
    appointments: Appointment[];
  } | null>(null);

  const { data, isLoading, reload } = useAsyncData(
    () =>
      patientService.getPatients(debouncedSearch, statusFilter, serviceFilter),
    [debouncedSearch, statusFilter, serviceFilter]
  );

  const patients = useMemo(() => data ?? [], [data]);
  const hasFilters =
    debouncedSearch.trim() !== "" ||
    statusFilter !== "todos" ||
    serviceFilter !== "todos";

  const clearFilters = () => {
    setSearchTerm("");
    setStatusFilter("todos");
    setServiceFilter("todos");
  };

  const openAppointments = async (patient: Patient) => {
    const appointments = await appointmentService.getAppointments({
      search: patient.recordNumber,
    });
    setAppointmentsFor({ patient, appointments });
  };

  return (
    <div className="space-y-4">
      {/* --------------------------------------------------------- Filtros */}
      <div className="grid gap-3 rounded-panel border border-border bg-surface p-4 shadow-e1 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
        {/* La búsqueda conserva un ancho mínimo útil; los filtros ceden espacio. */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(13rem,1fr)_minmax(0,11rem)_minmax(0,10rem)] lg:items-end">
          <div className="sm:col-span-2 lg:col-span-1">
            <SearchBar
              value={searchTerm}
              onChange={setSearchTerm}
              resultCount={patients.length}
              label="Buscar pacientes"
              placeholder="Buscar por nombre, expediente, CURP o teléfono…"
            />
          </div>
          <Select
            label="Servicio"
            name="patient-service"
            value={serviceFilter}
            onChange={(event) => setServiceFilter(event.target.value)}
            options={SERVICE_OPTIONS}
          />
          <Select
            label="Estado"
            name="patient-status"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            options={STATUS_OPTIONS}
          />
        </div>

        <Button
          onClick={() => setIsFormOpen(true)}
          leftIcon={<UserPlus className="size-4" />}
          className="w-full lg:w-auto"
        >
          Nuevo paciente
        </Button>
      </div>

      {/* Recuento de resultados: contexto antes del listado */}
      {!isLoading && patients.length > 0 && (
        <p className="px-1 text-xs text-text-tertiary">
          <span className="num font-semibold text-text-secondary">
            {patients.length}
          </span>{" "}
          {pluralize(patients.length, "expediente")}
          {hasFilters && " con los filtros aplicados"}
        </p>
      )}

      {isLoading ? (
        <SkeletonTable rows={5} columns={5} />
      ) : patients.length === 0 ? (
        <EmptyState
          title="Ningún expediente coincide"
          description={
            hasFilters
              ? "Ajuste la búsqueda o los filtros de servicio y estado para ampliar los resultados."
              : "Todavía no hay pacientes registrados en esta sede. Cree el primer expediente para empezar."
          }
          action={
            hasFilters ? (
              <Button variant="outline" size="sm" onClick={clearFilters}>
                Limpiar filtros
              </Button>
            ) : (
              <Button
                size="sm"
                onClick={() => setIsFormOpen(true)}
                leftIcon={<UserPlus className="size-4" />}
              >
                Registrar paciente
              </Button>
            )
          }
        />
      ) : (
        <>
          {/* ------------------------------------ Tabla (escritorio) */}
          <div className="hidden lg:block">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>Paciente</TableHead>
                  <TableHead>Servicio y última visita</TableHead>
                  <TableHead>Contacto</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {patients.map((patient) => (
                  <TableRow key={patient.id}>
                    <TableCell className="py-3">
                      <PatientIdentity
                        name={`${patient.firstName} ${patient.lastName}`}
                        recordNumber={patient.recordNumber}
                        href={`/pacientes/${patient.id}`}
                        allergyCount={patient.allergies.length}
                        allergySummary={patient.allergies
                          .map((a) => `${a.substance} (${a.severity})`)
                          .join(" · ")}
                        meta={`${calculateAge(patient.birthDate)} años · ${patient.gender} · ${patient.bloodType}`}
                      />
                    </TableCell>

                    <TableCell>
                      <span className="block text-xs font-semibold text-heading">
                        {patient.assignedService}
                      </span>
                      <span className="num mt-0.5 block text-[0.6875rem] text-text-tertiary">
                        {formatDate(
                          patient.lastVisitDate || patient.registeredAt
                        )}
                      </span>
                    </TableCell>

                    <TableCell>
                      <span className="num flex items-center gap-1.5 text-xs text-text-primary">
                        <Phone className="size-3 shrink-0 text-text-tertiary" />
                        {patient.phone}
                      </span>
                      {patient.email && (
                        <span className="mt-0.5 flex max-w-44 items-center gap-1.5 truncate text-[0.6875rem] text-text-tertiary">
                          <Mail className="size-3 shrink-0" />
                          <span className="truncate">{patient.email}</span>
                        </span>
                      )}
                    </TableCell>

                    <TableCell>
                      <StatusChip domain="patient" status={patient.status} dot />
                    </TableCell>

                    <TableCell>
                      <div className="flex items-center justify-end gap-1.5">
                        <Tooltip content="Citas relacionadas">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openAppointments(patient)}
                            aria-label={`Citas de ${patient.firstName} ${patient.lastName}`}
                          >
                            <CalendarDays className="size-4" />
                          </Button>
                        </Tooltip>
                        <LinkButton
                          href={`/pacientes/${patient.id}`}
                          variant="outline"
                          size="sm"
                          leftIcon={<Eye className="size-3.5" />}
                        >
                          Expediente
                        </LinkButton>
                        <LinkButton
                          href={`/consultas/nueva?patientId=${patient.id}`}
                          size="sm"
                          leftIcon={<Stethoscope className="size-3.5" />}
                        >
                          Consulta
                        </LinkButton>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* ------------------- Fichas apiladas (móvil y tableta) */}
          <ul className="space-y-2.5 lg:hidden">
            {patients.map((patient, index) => (
              <li
                key={patient.id}
                className="stagger"
                style={{ "--i": index } as React.CSSProperties}
              >
                <Card className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <PatientIdentity
                      name={`${patient.firstName} ${patient.lastName}`}
                      recordNumber={patient.recordNumber}
                      href={`/pacientes/${patient.id}`}
                      allergyCount={patient.allergies.length}
                      allergySummary={patient.allergies
                        .map((a) => `${a.substance} (${a.severity})`)
                        .join(" · ")}
                      meta={`${calculateAge(patient.birthDate)} años · ${patient.bloodType}`}
                    />
                    <StatusChip domain="patient" status={patient.status} dot />
                  </div>

                  <dl className="grid grid-cols-2 gap-x-3 gap-y-2 border-t border-border-subtle pt-3 text-[0.6875rem]">
                    <div>
                      <dt className="text-text-tertiary">Servicio</dt>
                      <dd className="font-semibold text-heading">
                        {patient.assignedService}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-text-tertiary">Última visita</dt>
                      <dd className="num font-semibold text-heading">
                        {formatDate(
                          patient.lastVisitDate || patient.registeredAt
                        )}
                      </dd>
                    </div>
                    <div className="col-span-2">
                      <dt className="text-text-tertiary">Contacto</dt>
                      <dd className="num font-semibold text-heading">
                        {patient.phone}
                      </dd>
                    </div>
                  </dl>

                  <div className="flex gap-2">
                    <LinkButton
                      href={`/pacientes/${patient.id}`}
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      leftIcon={<Eye className="size-3.5" />}
                    >
                      Expediente
                    </LinkButton>
                    <LinkButton
                      href={`/consultas/nueva?patientId=${patient.id}`}
                      size="sm"
                      className="flex-1"
                      leftIcon={<Stethoscope className="size-3.5" />}
                    >
                      Consulta
                    </LinkButton>
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        </>
      )}

      {/* ----------------------------------------- Citas del paciente */}
      <Modal
        isOpen={Boolean(appointmentsFor)}
        onClose={() => setAppointmentsFor(null)}
        title={
          appointmentsFor
            ? `Citas de ${appointmentsFor.patient.firstName} ${appointmentsFor.patient.lastName}`
            : "Citas"
        }
        description={appointmentsFor?.patient.recordNumber}
        footer={
          <Button variant="outline" onClick={() => setAppointmentsFor(null)}>
            Cerrar
          </Button>
        }
      >
        {!appointmentsFor || appointmentsFor.appointments.length === 0 ? (
          <p className="py-4 text-center text-xs text-text-secondary">
            Este paciente no tiene citas registradas en la agenda.
          </p>
        ) : (
          <ul className="divide-y divide-border-subtle overflow-hidden rounded-card border border-border">
            {appointmentsFor.appointments.map((appointment, index) => (
              <li
                key={appointment.id}
                className="stagger space-y-1.5 bg-surface p-3.5"
                style={{ "--i": index } as React.CSSProperties}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="num text-sm font-semibold text-heading">
                    {formatDate(appointment.date)} · {appointment.startTime} hrs
                  </span>
                  <StatusChip
                    domain="appointment"
                    status={appointment.status}
                  />
                </div>
                <p className="text-xs text-text-secondary">
                  {appointment.doctorName} · {appointment.specialty} ·{" "}
                  {appointment.office}
                </p>
                <p className="text-[0.6875rem] text-text-tertiary italic">
                  {appointment.reason}
                </p>
              </li>
            ))}
          </ul>
        )}
      </Modal>

      <PatientFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSubmit={(formData) =>
          runAction(async () => {
            const created = await patientService.createPatient(formData);
            reload();
            toast({
              tone: "success",
              title: "Expediente creado",
              description: `${created.firstName} ${created.lastName} · ${created.recordNumber}`,
            });
          }, "Creando el expediente…")
        }
      />
    </div>
  );
};
