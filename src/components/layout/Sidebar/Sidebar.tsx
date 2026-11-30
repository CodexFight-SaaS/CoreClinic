"use client";

import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Building2,
  CalendarCheck,
  CalendarDays,
  ChevronRight,
  ClipboardList,
  Home,
  Info,
  LayoutDashboard,
  PanelLeftClose,
  PanelLeftOpen,
  Stethoscope,
  Users,
} from "@/components/ui/Icons";
import { cn } from "@/lib/utils";
import {
  BrandMark,
  BrandWordmark,
  CodexFightLogo,
} from "@/components/ui/PulseLine";
import { Avatar } from "@/components/ui/Avatar";
import { Tooltip } from "@/components/ui/Tooltip";
import { AboutModal } from "../AboutModal";
import { ProfileModal } from "../ProfileModal";
import { useSession } from "@/features/auth/context";
import type { UserRole } from "@/features/auth/types";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  /** Rutas hijas que también marcan este elemento como activo. */
  match?: string[];
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

/** Arquitectura de información por rol en Español de México. */
function getNavGroups(role: UserRole): NavGroup[] {
  if (role === "recepcion") {
    return [
      {
        title: "Operación de recepción",
        items: [
          { label: "Inicio de turno", href: "/recepcion", icon: Home },
          { label: "Agenda del día", href: "/agenda", icon: CalendarDays },
          { label: "Citas", href: "/citas", icon: CalendarCheck },
          {
            label: "Pacientes",
            href: "/pacientes",
            icon: Users,
            match: ["/pacientes"],
          },
        ],
      },
      {
        title: "Institución",
        items: [
          {
            label: "Sede y consultorios",
            href: "/configuracion-inicial",
            icon: Building2,
          },
        ],
      },
    ];
  }

  if (role === "admin") {
    return [
      {
        title: "Administración",
        items: [
          {
            label: "Configuración institucional",
            href: "/configuracion-inicial",
            icon: Building2,
          },
        ],
      },
      {
        title: "Operación",
        items: [
          { label: "Agenda del día", href: "/agenda", icon: CalendarDays },
          { label: "Citas", href: "/citas", icon: CalendarCheck },
          {
            label: "Pacientes",
            href: "/pacientes",
            icon: Users,
            match: ["/pacientes"],
          },
          {
            label: "Órdenes clínicas",
            href: "/ordenes",
            icon: ClipboardList,
          },
        ],
      },
    ];
  }

  return [
    {
      title: "Servicio clínico",
      items: [
        { label: "Mi día", href: "/medico", icon: LayoutDashboard },
        { label: "Agenda médica", href: "/agenda", icon: CalendarDays },
        {
          label: "Pacientes",
          href: "/pacientes",
          icon: Users,
          match: ["/pacientes"],
        },
        {
          label: "Consulta",
          href: "/consultas",
          icon: Stethoscope,
          match: ["/consultas"],
        },
        { label: "Órdenes clínicas", href: "/ordenes", icon: ClipboardList },
      ],
    },
    {
      title: "Institución",
      items: [
        {
          label: "Sede y consultorios",
          href: "/configuracion-inicial",
          icon: Building2,
        },
      ],
    },
  ];
}

function isItemActive(item: NavItem, pathname: string): boolean {
  if (pathname === item.href) return true;
  return (item.match ?? []).some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
  collapsed?: boolean;
  onToggleCollapsed?: () => void;
  /** Abre la configuración de sede sin abandonar la pantalla en curso. */
  onOpenBranchSettings: () => void;
  className?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen = false,
  onClose,
  collapsed = false,
  onToggleCollapsed,
  onOpenBranchSettings,
  className,
}) => {
  const pathname = usePathname();
  const { user } = useSession();
  const navRef = useRef<HTMLDivElement>(null);
  const [marker, setMarker] = useState({ top: 0, height: 0, ready: false });
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const closeProfile = useCallback(() => setIsProfileOpen(false), []);

  const groups = getNavGroups(user?.role ?? "medico");

  /* Medición exacta por coordenadas del contenedor para evitar desfases por padding o márgenes */
  const measure = useCallback(() => {
    const container = navRef.current;
    if (!container) return;

    const active = container.querySelector<HTMLElement>('[data-active="true"]');
    if (!active) {
      setMarker((current) => ({ ...current, ready: false }));
      return;
    }

    const containerRect = container.getBoundingClientRect();
    const activeRect = active.getBoundingClientRect();
    const top = activeRect.top - containerRect.top + container.scrollTop;

    setMarker({
      top: Math.round(top * 10) / 10,
      height: Math.round(activeRect.height * 10) / 10,
      ready: true,
    });
  }, []);

  useLayoutEffect(measure, [measure, pathname, collapsed, user?.role]);

  useEffect(() => {
    const container = navRef.current;
    if (!container || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    return () => observer.disconnect();
  }, [measure]);

  return (
    <>
      {/* Velo móvil con desenfoque tipo iOS */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className={cn(
          "fixed inset-0 z-40 bg-scrim backdrop-blur-xs transition-opacity duration-300 lg:hidden",
          isOpen ? "opacity-100" : "pointer-events-none opacity-0"
        )}
      />

      <aside
        aria-label="Navegación principal"
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex flex-col border-r border-sidebar-line bg-sidebar text-sidebar-text select-none",
          "transition-[transform,width,background-color,border-color] duration-350 ease-[var(--ease-apple-fluid)] lg:translate-x-0",
          collapsed ? "lg:w-[4.5rem]" : "lg:w-60",
          "w-64",
          isOpen ? "translate-x-0" : "-translate-x-full",
          className
        )}
      >
        {/* Cabecera de marca */}
        <div
          className={cn(
            "relative flex h-14 shrink-0 items-center gap-3 border-b border-sidebar-line",
            collapsed ? "lg:justify-center lg:px-0" : "px-4"
          )}
        >
          <BrandMark
            size="sm"
            className="transition-transform duration-300 ease-[var(--ease-apple-spring)] hover:scale-105"
          />
          <div
            className={cn(
              "min-w-0 overflow-hidden transition-[opacity,width] duration-250 ease-[var(--ease-apple-fluid)]",
              collapsed ? "lg:w-0 lg:opacity-0" : "w-auto opacity-100"
            )}
          >
            <BrandWordmark
              className="block text-[0.9375rem] leading-tight whitespace-nowrap text-sidebar-heading"
              accentClassName="text-primary"
            />
            <span className="block text-[0.625rem] font-medium tracking-[0.07em] whitespace-nowrap text-sidebar-muted uppercase">
              Gestión hospitalaria
            </span>
          </div>
        </div>

        {/* Navegación con pastilla deslizante calibrada (top-0 exacto) */}
        <div
          ref={navRef}
          className="relative flex-1 overflow-y-auto overflow-x-hidden px-3 py-4"
        >
          <span
            aria-hidden="true"
            className={cn(
              "apple-pill-glide pointer-events-none absolute top-0 left-3 right-3 rounded-[9px] border border-sidebar-active-border bg-sidebar-active shadow-sm",
              !collapsed &&
                "before:absolute before:top-2 before:bottom-2 before:left-1 before:w-[3px] before:rounded-full before:bg-primary",
              marker.ready ? "opacity-100" : "opacity-0"
            )}
            style={{
              height: `${marker.height}px`,
              transform: `translate3d(0, ${marker.top}px, 0)`,
            }}
          />

          <div className="relative z-10 space-y-5">
            {groups.map((group) => (
              <div key={group.title} className="space-y-1">
                <p
                  className={cn(
                    "px-3 pb-1 text-[0.625rem] font-bold tracking-[0.09em] text-sidebar-muted uppercase transition-opacity duration-200",
                    collapsed && "lg:sr-only"
                  )}
                >
                  {group.title}
                </p>

                <nav className="space-y-0.5">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const active = isItemActive(item, pathname);
                    const isBranchSettings =
                      item.href === "/configuracion-inicial";

                    const itemClassName = cn(
                      "apple-press group relative flex h-10 w-full cursor-pointer items-center gap-3 rounded-[9px] text-left text-[0.8125rem] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/35",
                      collapsed
                        ? "px-3 lg:justify-center lg:px-0"
                        : "pl-3.5 pr-3",
                      active
                        ? "font-semibold text-sidebar-heading"
                        : "font-medium text-sidebar-text hover:bg-sidebar-hover hover:text-sidebar-heading"
                    );

                    const itemContent = (
                      <>
                        <Icon
                          className={cn(
                            "size-[1.0625rem] shrink-0 transition-transform duration-300 ease-[var(--ease-apple-spring)]",
                            active
                              ? "scale-105 text-sidebar-icon-active"
                              : "text-sidebar-icon group-hover:scale-105 group-hover:text-sidebar-heading"
                          )}
                        />
                        <span
                          className={cn(
                            "truncate transition-[opacity,width] duration-200 ease-[var(--ease-apple-fluid)]",
                            collapsed
                              ? "lg:w-0 lg:opacity-0"
                              : "w-auto opacity-100"
                          )}
                        >
                          {item.label}
                        </span>
                      </>
                    );

                    /* Sede y consultorios se configura en contexto: abre la
                       modal en lugar de abandonar la pantalla actual. */
                    const link = isBranchSettings ? (
                      <button
                        key={item.href}
                        type="button"
                        onClick={() => {
                          onOpenBranchSettings();
                          onClose?.();
                        }}
                        data-active={active}
                        aria-haspopup="dialog"
                        title={item.label}
                        className={itemClassName}
                      >
                        {itemContent}
                      </button>
                    ) : (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={onClose}
                        data-active={active}
                        aria-current={active ? "page" : undefined}
                        className={itemClassName}
                      >
                        {itemContent}
                      </Link>
                    );

                    return collapsed ? (
                      <Tooltip
                        key={item.href}
                        content={item.label}
                        side="bottom"
                        className="hidden w-full lg:block"
                      >
                        {link}
                      </Tooltip>
                    ) : (
                      link
                    );
                  })}
                </nav>
              </div>
            ))}
          </div>
        </div>

        {/* Pie cohesivo: tarjeta de sesión + barra Acerca de / Plegado */}
        <div className="relative shrink-0 space-y-1.5 border-t border-sidebar-line bg-sidebar-footer/80 p-3">
          {/* Perfil del usuario en turno: abre la ficha del profesional */}
          <div
            className={cn(
              "flex items-center gap-1.5 rounded-[9px] border border-sidebar-line/80 bg-sidebar-active/75 p-1 shadow-xs",
              collapsed && "lg:justify-center lg:p-1"
            )}
          >
            <button
              type="button"
              onClick={() => {
                setIsProfileOpen(true);
                onClose?.();
              }}
              aria-label={
                user ? `Ver perfil de ${user.name}` : "Ver mi perfil"
              }
              title="Ver mi perfil"
              className={cn(
                "apple-press flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 rounded-chip text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/35",
                collapsed
                  ? "lg:justify-center lg:p-0.5"
                  : "p-1.5 hover:bg-sidebar-hover"
              )}
            >
              {user ? (
                <Avatar name={user.name} size="sm" tone="brand" />
              ) : (
                <span className="skeleton size-8 rounded-full" />
              )}

              <div
                className={cn(
                  "min-w-0 flex-1 overflow-hidden transition-[opacity,width] duration-200",
                  collapsed ? "lg:hidden" : "block"
                )}
              >
                <span className="block truncate text-xs leading-tight font-semibold text-sidebar-heading">
                  {user?.name ?? "Cargando…"}
                </span>
                <span className="mt-0.5 block truncate text-[0.6875rem] leading-tight text-sidebar-muted">
                  {user?.roleLabel ?? "Sesión activa"}
                </span>
              </div>

              {!collapsed && (
                <ChevronRight className="size-3.5 shrink-0 text-sidebar-muted lg:hidden" />
              )}
            </button>

            {onToggleCollapsed && !collapsed && (
              <Tooltip content="Contraer menú">
                <button
                  type="button"
                  onClick={onToggleCollapsed}
                  aria-label="Contraer menú lateral"
                  className="apple-press hidden size-7 shrink-0 cursor-pointer place-items-center rounded-chip text-sidebar-muted hover:bg-sidebar-hover hover:text-sidebar-heading lg:grid"
                >
                  <PanelLeftClose className="size-4" />
                </button>
              </Tooltip>
            )}
          </div>

          {/* Acciones inferiores compactas y alineadas */}
          <div
            className={cn(
              "flex items-center gap-1",
              collapsed ? "lg:flex-col" : "justify-between"
            )}
          >
            <button
              type="button"
              onClick={() => setIsAboutOpen(true)}
              aria-label="Acerca de CoreClinic y CodexFight"
              title="Acerca de CoreClinic · CodexFight"
              className={cn(
                "apple-press flex flex-1 cursor-pointer items-center justify-between gap-2 rounded-[9px] px-2.5 py-1.5 text-xs font-medium text-sidebar-muted hover:bg-sidebar-hover hover:text-sidebar-heading focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/35",
                collapsed && "lg:w-full lg:justify-center lg:px-0 lg:py-2"
              )}
            >
              <span className="inline-flex items-center gap-2 min-w-0">
                <Info className="size-3.5 shrink-0 text-sidebar-icon" />
                <span className={cn("truncate", collapsed && "lg:hidden")}>
                  Acerca de
                </span>
              </span>
              <CodexFightLogo
                size="xs"
                className={cn(
                  "h-5 px-2 py-0.5 opacity-90 transition-opacity hover:opacity-100",
                  collapsed && "lg:hidden"
                )}
              />
            </button>

            {onToggleCollapsed && collapsed && (
              <Tooltip content="Expandir menú" className="hidden w-full lg:block">
                <button
                  type="button"
                  onClick={onToggleCollapsed}
                  aria-label="Expandir navegación"
                  className="apple-press hidden h-8 w-full cursor-pointer place-items-center rounded-[9px] text-sidebar-muted hover:bg-sidebar-hover hover:text-sidebar-heading lg:grid"
                >
                  <PanelLeftOpen className="size-4" />
                </button>
              </Tooltip>
            )}
          </div>
        </div>
      </aside>

      <AboutModal isOpen={isAboutOpen} onClose={() => setIsAboutOpen(false)} />
      <ProfileModal isOpen={isProfileOpen} onClose={closeProfile} />
    </>
  );
};
