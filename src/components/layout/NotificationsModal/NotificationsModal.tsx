"use client";

import React, { useCallback, useMemo, useState } from "react";
import {
  AlertTriangle,
  Bell,
  Check,
  CheckCircle2,
  Clock3,
  Info,
} from "@/components/ui/Icons";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { cn, pluralize } from "@/lib/utils";
import type {
  ClinicalNotification,
  NotificationTone,
} from "@/features/notifications/types";

type NotificationFilter = "all" | "unread";

interface ToneStyle {
  Icon: React.ComponentType<{ className?: string }>;
  iconWrap: string;
  label: string;
}

const TONE_STYLES: Record<NotificationTone, ToneStyle> = {
  critical: {
    Icon: AlertTriangle,
    iconWrap: "border-critical-line bg-critical-tint text-critical-ink",
    label: "Crítico",
  },
  caution: {
    Icon: Clock3,
    iconWrap: "border-caution-line bg-caution-tint text-caution-ink",
    label: "Atención",
  },
  info: {
    Icon: Info,
    iconWrap: "border-focus-line bg-focus-tint text-focus-ink",
    label: "Informativo",
  },
  stable: {
    Icon: CheckCircle2,
    iconWrap: "border-stable-line bg-stable-tint text-stable-ink",
    label: "Resuelto",
  },
};

export interface NotificationsModalProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: ClinicalNotification[];
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
}

function NotificationBody({ notification }: { notification: ClinicalNotification }) {
  const tone = TONE_STYLES[notification.tone];
  const Icon = tone.Icon;

  return (
    <>
      <span
        aria-hidden="true"
        className={cn(
          "mt-0.5 grid size-8 shrink-0 place-items-center rounded-control border",
          tone.iconWrap
        )}
      >
        <Icon className="size-4" />
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex items-start gap-2">
          <p
            className={cn(
              "min-w-0 flex-1 text-xs leading-snug",
              notification.unread
                ? "font-semibold text-heading"
                : "font-medium text-text-primary"
            )}
          >
            {notification.title}
          </p>
          {notification.unread && (
            <span className="mt-0.5 inline-flex shrink-0 items-center rounded-full bg-primary-soft px-1.5 py-px text-[0.5625rem] font-bold tracking-[0.08em] text-primary-deep uppercase">
              Nuevo
            </span>
          )}
        </div>

        <p className="mt-1 text-xs leading-relaxed text-text-secondary">
          {notification.description}
        </p>

        <p className="mt-1.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[0.6875rem] text-text-tertiary">
          <span className="font-medium">{notification.source}</span>
          <span aria-hidden="true">·</span>
          <span className="num">{notification.time}</span>
          <span aria-hidden="true" className="text-border-strong">
            ·
          </span>
          <span>{tone.label}</span>
        </p>
      </div>
    </>
  );
}

/**
 * Centro de avisos clínicos. Agrupa resultados críticos, reprogramaciones y
 * cambios de la operación en una bandeja escaneable, con riel de triage para
 * los avisos sin leer. En móvil se presenta como hoja inferior.
 */
export const NotificationsModal: React.FC<NotificationsModalProps> = ({
  isOpen,
  onClose,
  notifications,
  onMarkRead,
  onMarkAllRead,
}) => {
  const [filter, setFilter] = useState<NotificationFilter>("all");

  /* Al cerrar se restablece el filtro: la próxima apertura muestra todo. */
  const handleClose = useCallback(() => {
    setFilter("all");
    onClose();
  }, [onClose]);

  const unreadCount = notifications.filter((item) => item.unread).length;

  const visible = useMemo(
    () =>
      filter === "unread"
        ? notifications.filter((item) => item.unread)
        : notifications,
    [filter, notifications]
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      size="md"
      title="Avisos clínicos"
      description="Eventos críticos y cambios relevantes de tu operación."
      footer={
        <div className="flex w-full flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[0.6875rem] text-text-tertiary">
            {unreadCount === 0
              ? "Todo revisado · sin avisos pendientes"
              : `${unreadCount} ${pluralize(unreadCount, "aviso")} sin leer de ${notifications.length}`}
          </p>
          <Button size="sm" onClick={handleClose}>
            Entendido
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        {/* Filtro y acción global */}
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <SegmentedControl<NotificationFilter>
            label="Filtrar avisos clínicos"
            size="sm"
            className="w-full sm:w-auto"
            value={filter}
            onChange={setFilter}
            options={[
              { value: "all", label: `Todas · ${notifications.length}` },
              { value: "unread", label: `Sin leer · ${unreadCount}` },
            ]}
          />

          <button
            type="button"
            onClick={onMarkAllRead}
            disabled={unreadCount === 0}
            className="apple-press inline-flex h-8 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-chip px-2.5 text-xs font-semibold text-text-secondary hover:bg-surface-sunken hover:text-heading focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/35 disabled:pointer-events-none disabled:opacity-40"
          >
            <Check className="size-3.5" />
            Marcar todo como leído
          </button>
        </div>

        {visible.length > 0 ? (
          <ul className="divide-y divide-border-subtle overflow-hidden rounded-card border border-border bg-surface">
            {visible.map((notification, index) => {
              const rowClass =
                "flex w-full items-start gap-3 border-l-[3px] px-3.5 py-3.5 text-left sm:px-4";
              const unreadClass =
                "border-l-primary bg-primary-light/40 hover:bg-primary-light/70";
              const readClass =
                "border-l-transparent bg-surface hover:bg-surface-muted";

              return (
                <li
                  key={notification.id}
                  className="stagger"
                  style={{ "--i": index } as React.CSSProperties}
                >
                  {notification.unread ? (
                    <button
                      type="button"
                      onClick={() => onMarkRead(notification.id)}
                      aria-label={`Marcar como leído: ${notification.title}`}
                      className={cn(
                        rowClass,
                        unreadClass,
                        "apple-press cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/35 focus-visible:ring-inset"
                      )}
                    >
                      <NotificationBody notification={notification} />
                    </button>
                  ) : (
                    <div className={cn(rowClass, readClass)}>
                      <NotificationBody notification={notification} />
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="flex flex-col items-center justify-center gap-3 rounded-card border border-dashed border-border px-6 py-10 text-center">
            <span className="grid size-11 place-items-center rounded-full border border-border bg-surface-muted text-text-tertiary">
              <Bell className="size-5" />
            </span>
            <div>
              <p className="text-sm font-semibold text-heading">
                Sin avisos pendientes
              </p>
              <p className="mt-1 text-xs leading-relaxed text-text-secondary">
                Cuando ocurra un evento crítico o un cambio relevante aparecerá
                aquí.
              </p>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};
