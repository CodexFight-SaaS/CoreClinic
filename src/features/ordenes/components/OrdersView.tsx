"use client";

import React, { useMemo, useState } from "react";
import {
  ClipboardList,
  FlaskConical,
  Microscope,
  Play,
  Scan,
  Stethoscope,
  CheckCircle2,
} from "@/components/ui/Icons";
import type { ClinicalOrder, OrderStatus, OrderType } from "../types";
import { ordersService } from "../services/ordersService";
import { Card } from "@/components/ui/Card";
import { Button, LinkButton } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { StatTile } from "@/components/ui/StatTile";
import { SkeletonRows, SkeletonStat } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { EmptyState, PageHeader, SearchBar } from "@/components/shared";
import { SectionHeading, StatusChip } from "@/components/clinical";
import { useSession } from "@/features/auth/context";
import { useAsyncData, useDebouncedValue } from "@/lib/hooks";
import { formatDate } from "@/lib/utils";
import { getPriorityTone, TONE_RAIL, TONE_SURFACE } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { useSessionTransition } from "@/components/layout/SessionTransition";

const TYPE_ICON: Record<OrderType, React.ElementType> = {
  Estudio: FlaskConical,
  Imagen: Scan,
  Interconsulta: Stethoscope,
};

/** Transición operativa siguiente para cada estado de orden. */
const NEXT_STATUS: Partial<Record<OrderStatus, { to: OrderStatus; label: string }>> =
  {
    Pendiente: { to: "En proceso", label: "Marcar en proceso" },
    "En proceso": { to: "Completada", label: "Marcar completada" },
  };

export const OrdersView: React.FC = () => {
  const { user } = useSession();
  const { toast } = useToast();
  const { runAction } = useSessionTransition();

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 220);
  const [type, setType] = useState<OrderType | "todos">("todos");
  const [status, setStatus] = useState<OrderStatus | "todos">("todos");
  const [busyId, setBusyId] = useState<string | null>(null);

  const { data, isLoading, reload } = useAsyncData(
    () => ordersService.getOrders({ search: debouncedSearch, type, status }),
    [debouncedSearch, type, status]
  );

  const { data: allOrders } = useAsyncData(() => ordersService.getOrders(), []);

  const orders = useMemo(() => data ?? [], [data]);
  const totals = useMemo(() => {
    const list = allOrders ?? [];
    return {
      pending: list.filter((o) => o.status === "Pendiente").length,
      inProgress: list.filter((o) => o.status === "En proceso").length,
      results: list.filter((o) => o.resultAvailable).length,
      urgent: list.filter(
        (o) =>
          (o.priority === "Urgente" || o.priority === "Alta") &&
          o.status !== "Completada" &&
          o.status !== "Cancelada"
      ).length,
    };
  }, [allOrders]);

  const handleAdvance = async (order: ClinicalOrder) => {
    return runAction(async () => {
      const next = NEXT_STATUS[order.status];
      if (!next) return;

      setBusyId(order.id);
      await ordersService.updateOrderStatus(
        order.id,
        next.to,
        user?.name ?? "Equipo clínico"
      );
      setBusyId(null);
      reload();

      toast({
        tone: "success",
        title: `Orden ${order.folio} · ${next.to}`,
        description: order.title,
      });

    }, "Actualizando la orden…");
  };

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Indicaciones y estudios"
        title="Órdenes clínicas"
        description="Seguimiento de estudios de laboratorio, imagenología e interconsultas solicitadas en consulta."
        breadcrumbs={[{ label: "Órdenes clínicas", current: true }]}
      />

      <section aria-label="Resumen de órdenes">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {isLoading && !allOrders ? (
            Array.from({ length: 4 }).map((_, index) => (
              <SkeletonStat key={index} />
            ))
          ) : (
            <>
              <StatTile
                index={0}
                label="Pendientes"
                value={totals.pending}
                unit="órdenes"
                caption="Aún no iniciadas por el servicio"
                icon={<ClipboardList className="size-4" />}
                tone="caution"
              />
              <StatTile
                index={1}
                label="En proceso"
                value={totals.inProgress}
                unit="órdenes"
                caption="En ejecución por laboratorio o imagen"
                icon={<Microscope className="size-4" />}
                tone="focus"
              />
              <StatTile
                index={2}
                label="Resultados listos"
                value={totals.results}
                unit="estudios"
                caption="Esperando lectura del médico"
                icon={<CheckCircle2 className="size-4" />}
                tone="stable"
              />
              <StatTile
                index={3}
                label="Prioridad alta"
                value={totals.urgent}
                unit="abiertas"
                caption="Urgentes o de alta prioridad sin cerrar"
                icon={<FlaskConical className="size-4" />}
                tone={totals.urgent > 0 ? "critical" : "quiet"}
              />
            </>
          )}
        </div>
      </section>

      <section className="space-y-4">
        <SectionHeading
          eyebrow="Seguimiento"
          title="Listado de órdenes"
          description="Filtre por tipo y estado para dar seguimiento al servicio responsable."
        />

        {/* Filtros: controles reales, no un contenedor decorativo más */}
        <div className="grid gap-3 rounded-card border border-border bg-surface p-3 sm:grid-cols-2 lg:grid-cols-[minmax(13rem,1fr)_minmax(0,11rem)_minmax(0,11rem)] lg:items-end">
          <div className="sm:col-span-2 lg:col-span-1">
            <SearchBar
              value={search}
              onChange={setSearch}
              resultCount={orders.length}
              label="Buscar órdenes"
              placeholder="Buscar por folio, paciente, estudio o especialidad…"
            />
          </div>
          <Select
            label="Tipo"
            name="order-type"
            value={type}
            onChange={(event) =>
              setType(event.target.value as OrderType | "todos")
            }
            containerClassName="sm:w-44"
            options={[
              { value: "todos", label: "Todos los tipos" },
              { value: "Estudio", label: "Estudio" },
              { value: "Imagen", label: "Imagen" },
              { value: "Interconsulta", label: "Interconsulta" },
            ]}
          />
          <Select
            label="Estado"
            name="order-status"
            value={status}
            onChange={(event) =>
              setStatus(event.target.value as OrderStatus | "todos")
            }
            containerClassName="sm:w-44"
            options={[
              { value: "todos", label: "Todos los estados" },
              { value: "Pendiente", label: "Pendiente" },
              { value: "En proceso", label: "En proceso" },
              { value: "Completada", label: "Completada" },
              { value: "Cancelada", label: "Cancelada" },
            ]}
          />
        </div>

        {isLoading ? (
          <SkeletonRows rows={5} />
        ) : orders.length === 0 ? (
          <EmptyState
            title="Sin órdenes que coincidan"
            description="Ajuste los filtros o la búsqueda. Las órdenes se generan desde la estación de consulta al solicitar estudios."
            action={
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearch("");
                  setType("todos");
                  setStatus("todos");
                }}
              >
                Limpiar filtros
              </Button>
            }
          />
        ) : (
          <ul className="space-y-2.5">
            {orders.map((order, index) => {
              const Icon = TYPE_ICON[order.type];
              const priorityTone = getPriorityTone(order.priority);
              const next = NEXT_STATUS[order.status];

              return (
                <li
                  key={order.id}
                  className="stagger"
                  style={{ "--i": index } as React.CSSProperties}
                >
                  <Card
                    className={cn(
                      "rail rail-animated p-4 pl-5",
                      TONE_RAIL[priorityTone]
                    )}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="flex min-w-0 gap-3">
                        <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-chip bg-surface-sunken text-text-secondary">
                          <Icon className="size-4" />
                        </span>

                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="num text-xs font-semibold text-primary">
                              {order.folio}
                            </span>
                            <span
                              className={cn(
                                "rounded-chip border px-1.5 py-px text-[0.625rem] font-bold",
                                TONE_SURFACE[priorityTone]
                              )}
                            >
                              {order.priority}
                            </span>
                            <StatusChip domain="order" status={order.status} />
                            {order.resultAvailable && (
                              <span className="rounded-chip border border-stable-line bg-stable-tint px-1.5 py-px text-[0.625rem] font-bold text-stable-ink">
                                Resultado disponible
                              </span>
                            )}
                          </div>

                          <p className="text-sm font-semibold text-heading">
                            {order.title}
                          </p>
                          <p className="line-clamp-2 text-xs leading-relaxed text-text-secondary">
                            {order.description}
                          </p>

                          <dl className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-0.5 text-[0.6875rem] text-text-tertiary">
                            <div className="flex gap-1">
                              <dt>Paciente:</dt>
                              <dd className="font-semibold text-text-secondary">
                                {order.patientName}
                              </dd>
                            </div>
                            <div className="flex gap-1">
                              <dt>Solicitó:</dt>
                              <dd className="font-semibold text-text-secondary">
                                {order.doctorName}
                              </dd>
                            </div>
                            <div className="flex gap-1">
                              <dt>Emitida:</dt>
                              <dd className="num font-semibold text-text-secondary">
                                {formatDate(order.createdAt)}
                              </dd>
                            </div>
                          </dl>

                          {order.resultSummary && (
                            <p className="num mt-2 rounded-chip border border-border bg-surface-muted px-2.5 py-1.5 text-[0.6875rem] leading-relaxed text-text-secondary">
                              {order.resultSummary}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                        <LinkButton
                          href={`/pacientes/${order.patientId}`}
                          variant="outline"
                          size="sm"
                        >
                          Expediente
                        </LinkButton>
                        {next && (
                          <Button
                            size="sm"
                            isLoading={busyId === order.id}
                            onClick={() => handleAdvance(order)}
                            leftIcon={<Play className="size-3.5" />}
                          >
                            {next.label}
                          </Button>
                        )}
                      </div>
                    </div>
                  </Card>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
};
