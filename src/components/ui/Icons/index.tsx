import React from "react";
import { cn } from "@/lib/utils";

/**
 * CATÁLOGO DE ICONOGRAFÍA CLÍNICA E INTERFAZ · ICONS8
 * ---------------------------------------------------------------------------
 * Familia: Icons8 Fluency Systems Regular (trazo arquitectónico de 96px Retina).
 * Renderizado mediante máscara CSS (`mask: var(--icon-url) no-repeat center / contain`)
 * y `background-color: currentColor` con `forced-color-adjust: none`, de modo
 * que cada icono hereda con precisión el token semántico de texto en tema
 * claro, oscuro y modo de alto contraste sin usar filtros `<img>`.
 */
export const ICONS8_CATALOG = {
  Activity: "pulse",
  AlertCircle: "error",
  AlertTriangle: "high-importance",
  ArrowLeft: "left",
  ArrowRight: "right",
  ArrowUpRight: "up-right-arrow",
  Bell: "bell",
  Building2: "hospital-3",
  Calendar: "calendar",
  CalendarCheck: "event-accepted",
  CalendarCheck2: "event-accepted",
  CalendarDays: "planner",
  CalendarPlus: "calendar-plus",
  CalendarRange: "timeline-week",
  Check: "checkmark",
  CheckCircle2: "ok",
  ChevronDown: "expand-arrow",
  ChevronLeft: "back",
  ChevronRight: "forward",
  ClipboardList: "clipboard-list",
  Clock: "clock",
  Clock3: "time",
  ExternalLink: "external-link",
  Eye: "visible",
  EyeOff: "invisible",
  FileCheck: "task-completed",
  FileHeart: "health-book",
  FileText: "document",
  FlaskConical: "test-tube",
  FolderSearch: "search-folder",
  Heart: "medical-heart",
  HeartPulse: "heart-monitor",
  History: "time-machine",
  Home: "home",
  Info: "info",
  KeyRound: "key",
  Layers: "layers",
  LayoutDashboard: "dashboard-layout",
  Loader2: "spinner-frame-5",
  Lock: "lock",
  LogIn: "login-rounded-right",
  LogOut: "logout-rounded-left",
  Mail: "email",
  Menu: "menu",
  Microscope: "microscope",
  Monitor: "monitor",
  Moon: "crescent-moon",
  PanelLeftClose: "sidebar-menu",
  PanelLeftOpen: "open-pane",
  Phone: "phone",
  Pill: "pill",
  Play: "play",
  Plus: "plus-math",
  RefreshCw: "refresh",
  RotateCcw: "rotate-left",
  Save: "save",
  Scan: "full-screen",
  Search: "search",
  ShieldAlert: "warning-shield",
  ShieldCheck: "security-checked",
  Stethoscope: "stethoscope",
  Sun: "sun",
  Trash2: "trash",
  TrendingUp: "combo-chart",
  User: "user",
  UserCheck: "checked-user-male",
  UserCog: "user-settings",
  UserPlus: "add-user-male",
  UserRound: "user-male-circle",
  UserSearch: "find-user-male",
  Users: "user-group-man-man",
  X: "multiply",
  XCircle: "cancel",
} as const;

export type Icon8Name = keyof typeof ICONS8_CATALOG;

export interface IconProps extends React.HTMLAttributes<HTMLSpanElement> {
  className?: string;
  size?: number | string;
  strokeWidth?: number | string;
}

export function getIcons8Url(
  slug: string,
  style: "fluency-systems-regular" | "fluency-systems-filled" = "fluency-systems-regular",
  size = 96
): string {
  return `https://img.icons8.com/${style}/${size}/${slug}.png`;
}

function createIcon8(name: Icon8Name): React.FC<IconProps> {
  const slug = ICONS8_CATALOG[name];
  const url = getIcons8Url(slug);

  const Component: React.FC<IconProps> = ({
    className,
    size,
    style,
    "aria-label": ariaLabel,
    "aria-hidden": ariaHidden,
    ...props
  }) => {
    const isDecorative = !ariaLabel && ariaHidden !== false;
    return (
      <span
        role={ariaLabel ? "img" : undefined}
        aria-label={ariaLabel}
        aria-hidden={isDecorative ? true : undefined}
        data-icon8={slug}
        className={cn("icon8", className)}
        style={
          {
            "--icon-url": `url("${url}")`,
            ...(size
              ? {
                  width: typeof size === "number" ? `${size}px` : size,
                  height: typeof size === "number" ? `${size}px` : size,
                }
              : null),
            ...style,
          } as React.CSSProperties
        }
        {...props}
      />
    );
  };

  Component.displayName = `Icon8(${name})`;
  return Component;
}

export const Activity = createIcon8("Activity");
export const AlertCircle = createIcon8("AlertCircle");
export const AlertTriangle = createIcon8("AlertTriangle");
export const ArrowLeft = createIcon8("ArrowLeft");
export const ArrowRight = createIcon8("ArrowRight");
export const ArrowUpRight = createIcon8("ArrowUpRight");
export const Bell = createIcon8("Bell");
export const Building2 = createIcon8("Building2");
export const Calendar = createIcon8("Calendar");
export const CalendarCheck = createIcon8("CalendarCheck");
export const CalendarCheck2 = createIcon8("CalendarCheck2");
export const CalendarDays = createIcon8("CalendarDays");
export const CalendarPlus = createIcon8("CalendarPlus");
export const CalendarRange = createIcon8("CalendarRange");
export const Check = createIcon8("Check");
export const CheckCircle2 = createIcon8("CheckCircle2");
export const ChevronDown = createIcon8("ChevronDown");
export const ChevronLeft = createIcon8("ChevronLeft");
export const ChevronRight = createIcon8("ChevronRight");
export const ClipboardList = createIcon8("ClipboardList");
export const Clock = createIcon8("Clock");
export const Clock3 = createIcon8("Clock3");
export const ExternalLink = createIcon8("ExternalLink");
export const Eye = createIcon8("Eye");
export const EyeOff = createIcon8("EyeOff");
export const FileCheck = createIcon8("FileCheck");
export const FileHeart = createIcon8("FileHeart");
export const FileText = createIcon8("FileText");
export const FlaskConical = createIcon8("FlaskConical");
export const FolderSearch = createIcon8("FolderSearch");
export const Heart = createIcon8("Heart");
export const HeartPulse = createIcon8("HeartPulse");
export const History = createIcon8("History");
export const Home = createIcon8("Home");
export const Info = createIcon8("Info");
export const KeyRound = createIcon8("KeyRound");
export const Layers = createIcon8("Layers");
export const LayoutDashboard = createIcon8("LayoutDashboard");
export const Loader2 = createIcon8("Loader2");
export const Lock = createIcon8("Lock");
export const LogIn = createIcon8("LogIn");
export const LogOut = createIcon8("LogOut");
export const Mail = createIcon8("Mail");
export const Menu = createIcon8("Menu");
export const Microscope = createIcon8("Microscope");
export const Monitor = createIcon8("Monitor");
export const Moon = createIcon8("Moon");
export const PanelLeftClose = createIcon8("PanelLeftClose");
export const PanelLeftOpen = createIcon8("PanelLeftOpen");
export const Phone = createIcon8("Phone");
export const Pill = createIcon8("Pill");
export const Play = createIcon8("Play");
export const Plus = createIcon8("Plus");
export const RefreshCw = createIcon8("RefreshCw");
export const RotateCcw = createIcon8("RotateCcw");
export const Save = createIcon8("Save");
export const Scan = createIcon8("Scan");
export const Search = createIcon8("Search");
export const ShieldAlert = createIcon8("ShieldAlert");
export const ShieldCheck = createIcon8("ShieldCheck");
export const Stethoscope = createIcon8("Stethoscope");
export const Sun = createIcon8("Sun");
export const Trash2 = createIcon8("Trash2");
export const TrendingUp = createIcon8("TrendingUp");
export const User = createIcon8("User");
export const UserCheck = createIcon8("UserCheck");
export const UserCog = createIcon8("UserCog");
export const UserPlus = createIcon8("UserPlus");
export const UserRound = createIcon8("UserRound");
export const UserSearch = createIcon8("UserSearch");
export const Users = createIcon8("Users");
export const X = createIcon8("X");
export const XCircle = createIcon8("XCircle");
