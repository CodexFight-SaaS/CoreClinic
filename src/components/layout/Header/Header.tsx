"use client";

import React, { useCallback, useMemo, useState } from "react";
import {
  Bell,
  Building2,
  CalendarDays,
  ChevronDown,
  Info,
  LogOut,
  Menu,
  RefreshCw,
  RotateCcw,
  UserRound,
} from "@/components/ui/Icons";
import { Dropdown } from "@/components/ui/Dropdown";
import { Avatar } from "@/components/ui/Avatar";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useToast } from "@/components/ui/Toast";
import { ThemeToggle } from "../Theme";
import { AboutModal } from "../AboutModal";
import { ProfileModal } from "../ProfileModal";
import { NotificationsModal } from "../NotificationsModal";
import { useSession } from "@/features/auth/context";
import { INITIAL_NOTIFICATIONS } from "@/features/notifications/data";
import type { ClinicalNotification } from "@/features/notifications/types";
import { formatLongDate, getToday } from "@/lib/clinicalDate";
import { useMounted } from "@/lib/hooks";

export interface HeaderProps {
  onToggleSidebar: () => void;
  onOpenBranchSettings: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onToggleSidebar,
  onOpenBranchSettings,
}) => {
  const { user, demoUsers, switchUser, logout, resetDemo } = useSession();
  const { toast } = useToast();
  const mounted = useMounted();
  const [notifications, setNotifications] = useState<ClinicalNotification[]>(
    INITIAL_NOTIFICATIONS
  );
  const [confirmReset, setConfirmReset] = useState(false);
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  const unreadCount = notifications.filter((item) => item.unread).length;

  const closeProfile = useCallback(() => setIsProfileOpen(false), []);
  const closeNotifications = useCallback(
    () => setIsNotificationsOpen(false),
    []
  );

  const markNotificationRead = (id: string) =>
    setNotifications((items) =>
      items.map((item) =>
        item.id === id ? { ...item, unread: false } : item
      )
    );

  const markAllNotificationsRead = () =>
    setNotifications((items) =>
      items.map((item) => (item.unread ? { ...item, unread: false } : item))
    );

  /* La fecha se resuelve tras montar: el HTML estático no puede conocer "hoy". */
  const todayLabel = useMemo(
    () => (mounted ? formatLongDate(getToday()) : null),
    [mounted]
  );

  const menuItems = useMemo(() => {
    const switchable = demoUsers.filter((candidate) => candidate.id !== user?.id);

    return [
      { id: "heading-session", label: "Sesión activa", heading: true },
      {
        id: "profile",
        label: "Ver mi perfil",
        icon: <UserRound className="size-4" />,
        onClick: () => setIsProfileOpen(true),
      },
      { id: "heading-roles", label: "Cambiar de perfil", heading: true },
      ...switchable.map((candidate) => ({
        id: `switch-${candidate.id}`,
        label: `${candidate.name} · ${candidate.role}`,
        icon: <RefreshCw className="size-4" />,
        onClick: () => {
          switchUser(candidate.id);
          toast({
            tone: "info",
            title: `Perfil activo: ${candidate.name}`,
            description: "La navegación se adaptó al nuevo rol.",
          });
        },
      })),
      { id: "heading-platform", label: "Plataforma", heading: true },
      {
        id: "institution",
        label: "Sede y consultorios",
        icon: <Building2 className="size-4" />,
        onClick: onOpenBranchSettings,
      },
      {
        id: "about",
        label: "Acerca de CoreClinic · CodexFight",
        icon: <Info className="size-4" />,
        onClick: () => setIsAboutOpen(true),
      },
      {
        id: "reset",
        label: "Restablecer datos del demo",
        icon: <RotateCcw className="size-4" />,
        onClick: () => setConfirmReset(true),
      },
      {
        id: "logout",
        label: "Cerrar sesión",
        icon: <LogOut className="size-4" />,
        danger: true,
        separated: true,
        onClick: logout,
      },
    ];
  }, [demoUsers, user, switchUser, toast, onOpenBranchSettings, logout]);

  return (
    <>
      <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-4 border-b border-border bg-surface/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
        {/* Contexto institucional: lectura limpia tipo breadcrumb sin cajas decorativas */}
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label="Abrir navegación"
            className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-control text-text-secondary transition-colors duration-150 hover:bg-surface-sunken hover:text-text-primary lg:hidden"
          >
            <Menu className="size-4.5" />
          </button>

          <div className="flex min-w-0 items-center gap-2 text-xs">
            <Building2 className="size-3.5 shrink-0 text-primary" />
            <span className="truncate font-semibold text-heading">
              {user?.institutionName ?? "Institución"}
            </span>
            <span aria-hidden="true" className="text-border-strong">
              /
            </span>
            <span className="truncate font-medium text-text-secondary">
              {user?.branchName ?? "Sede"}
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          {/* Fecha operativa en tipografía tabular limpia, sin caja envolvente */}
          <div className="hidden items-center gap-1.5 text-xs text-text-tertiary lg:flex">
            <CalendarDays className="size-3.5 shrink-0 text-text-tertiary" />
            {todayLabel ? (
              <span className="num font-medium text-text-secondary first-letter:uppercase">
                {todayLabel}
              </span>
            ) : (
              <span className="skeleton h-3 w-36 rounded-full" />
            )}
          </div>

          <div aria-hidden="true" className="hidden h-4 w-px bg-border lg:block" />

          <ThemeToggle size="sm" className="max-sm:hidden" />

          <button
            type="button"
            onClick={() => setIsNotificationsOpen(true)}
            aria-label={
              unreadCount > 0
                ? `Avisos clínicos, ${unreadCount} sin leer`
                : "Avisos clínicos"
            }
            className="relative grid size-9 cursor-pointer place-items-center rounded-control text-text-secondary transition-colors duration-150 hover:bg-surface-sunken hover:text-text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/35"
          >
            <Bell className="size-4" />
            {unreadCount > 0 && (
              <span
                aria-hidden="true"
                className="absolute -top-0.5 -right-0.5 grid h-[1.125rem] min-w-[1.125rem] place-items-center rounded-full bg-accent-solid px-1 text-[0.5625rem] leading-none font-bold text-on-accent ring-2 ring-surface"
              >
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>

          <div aria-hidden="true" className="h-5 w-px bg-border" />

          <Dropdown
            label="Menú de usuario"
            items={menuItems}
            trigger={
              <span className="flex items-center gap-2 rounded-control px-1.5 py-1 transition-colors duration-150 select-none hover:bg-surface-sunken">
                {user ? (
                  <Avatar name={user.name} size="xs" tone="ink" />
                ) : (
                  <span className="skeleton size-6 rounded-full" />
                )}
                <span className="hidden text-left sm:block">
                  <span className="block max-w-36 truncate text-xs leading-tight font-semibold text-heading">
                    {user?.name ?? "Cargando…"}
                  </span>
                  <span className="block text-[0.6875rem] leading-tight text-text-tertiary capitalize">
                    {user?.role ?? "sesión"}
                  </span>
                </span>
                <ChevronDown className="size-3.5 shrink-0 text-text-tertiary" />
              </span>
            }
          />
        </div>
      </header>

      <ConfirmDialog
        isOpen={confirmReset}
        onClose={() => setConfirmReset(false)}
        onConfirm={() => {
          setConfirmReset(false);
          resetDemo();
        }}
        variant="danger"
        title="Restablecer los datos del demo"
        message="Se devolverán pacientes, citas, consultas y órdenes a su estado inicial, y se cerrará la sesión actual."
        consequence="Esta acción no puede deshacerse: se perderán los registros creados durante esta demostración."
        confirmLabel="Restablecer todo"
        cancelLabel="Conservar datos"
      />

      <AboutModal isOpen={isAboutOpen} onClose={() => setIsAboutOpen(false)} />

      <ProfileModal isOpen={isProfileOpen} onClose={closeProfile} />

      <NotificationsModal
        isOpen={isNotificationsOpen}
        onClose={closeNotifications}
        notifications={notifications}
        onMarkRead={markNotificationRead}
        onMarkAllRead={markAllNotificationsRead}
      />
    </>
  );
};
