/**
 * RELOJ CLÍNICO DEL DEMO
 * ---------------------------------------------------------------------------
 * Los datos semilla se escribieron ancladas al lunes 16 de noviembre de 2026.
 * Para que la agenda siempre se vea "viva", al sembrar se desplazan todas las
 * fechas al lunes de la semana en curso. Así "Hoy" nunca aparece vacío.
 *
 * Todas las fechas se construyen por partes (nunca `new Date("YYYY-MM-DD")`)
 * para evitar el desfase de un día por interpretación UTC.
 */

/** Lunes de referencia con el que se escribió la semilla. */
export const SEED_ANCHOR_DATE = "2026-11-16";

const MS_PER_DAY = 86_400_000;

export function fromIso(iso: string): Date {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year, (month ?? 1) - 1, day ?? 1);
}

export function toIso(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** Fecha de hoy en hora local, formato ISO corto. */
export function getToday(): string {
  return toIso(new Date());
}

export function addDays(iso: string, days: number): string {
  const date = fromIso(iso);
  date.setDate(date.getDate() + days);
  return toIso(date);
}

export function diffInDays(fromIsoDate: string, toIsoDate: string): number {
  const a = fromIso(fromIsoDate).getTime();
  const b = fromIso(toIsoDate).getTime();
  return Math.round((b - a) / MS_PER_DAY);
}

/** Lunes de la semana a la que pertenece `iso`. */
export function getWeekStart(iso: string = getToday()): string {
  const date = fromIso(iso);
  const weekday = date.getDay(); // 0 domingo … 6 sábado
  const offset = weekday === 0 ? -6 : 1 - weekday;
  date.setDate(date.getDate() + offset);
  return toIso(date);
}

/** Los siete días de la semana que arranca en `startIso`. */
export function getWeekDays(startIso: string): string[] {
  return Array.from({ length: 7 }, (_, index) => addDays(startIso, index));
}

export function isToday(iso: string): boolean {
  return iso === getToday();
}

export function isPast(iso: string): boolean {
  return iso < getToday();
}

/** Días a desplazar la semilla para alinearla con la semana en curso. */
export function getSeedShift(): number {
  return diffInDays(SEED_ANCHOR_DATE, getWeekStart());
}

/** Desplaza una fecha de la semilla al calendario vigente. */
export function shiftSeedDate(iso: string, shift = getSeedShift()): string {
  if (!iso || shift === 0) return iso;
  return addDays(iso, shift);
}

/* ------------------------------------------------------------------ Formato */

const LONG_DATE = new Intl.DateTimeFormat("es-MX", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

const MEDIUM_DATE = new Intl.DateTimeFormat("es-MX", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

const DAY_MONTH = new Intl.DateTimeFormat("es-MX", {
  day: "numeric",
  month: "long",
});

/** "lunes, 30 de noviembre de 2026" */
export function formatLongDate(iso: string): string {
  if (!iso) return "—";
  return LONG_DATE.format(fromIso(iso));
}

/** "30 nov 2026" */
export function formatMediumDate(iso: string): string {
  if (!iso) return "—";
  return MEDIUM_DATE.format(fromIso(iso));
}

/** "30 de noviembre" */
export function formatDayMonth(iso: string): string {
  if (!iso) return "—";
  return DAY_MONTH.format(fromIso(iso));
}

/** "lun" / "lunes" */
export function formatWeekday(iso: string, style: "short" | "long" = "short"): string {
  if (!iso) return "—";
  return new Intl.DateTimeFormat("es-MX", { weekday: style }).format(fromIso(iso));
}

/** Etiqueta relativa amable: Hoy / Mañana / Ayer / fecha media. */
export function formatRelativeDay(iso: string): string {
  if (!iso) return "—";
  const delta = diffInDays(getToday(), iso);
  if (delta === 0) return "Hoy";
  if (delta === 1) return "Mañana";
  if (delta === -1) return "Ayer";
  return formatMediumDate(iso);
}

/* -------------------------------------------------------------------- Horas */

export function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);
  return (hours || 0) * 60 + (minutes || 0);
}

export function minutesToTime(totalMinutes: number): string {
  const normalized = Math.max(0, totalMinutes);
  const hours = Math.floor(normalized / 60) % 24;
  const minutes = normalized % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

export function addMinutesToTime(time: string, minutes: number): string {
  return minutesToTime(timeToMinutes(time) + minutes);
}

export function minutesBetween(start: string, end: string): number {
  return timeToMinutes(end) - timeToMinutes(start);
}

/** Hora actual "HH:mm" (hora local). */
export function getCurrentTime(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, "0")}:${String(
    now.getMinutes()
  ).padStart(2, "0")}`;
}

/** Marca de tiempo auditable: "2026-11-30 09:42". */
export function getAuditTimestamp(): string {
  return `${getToday()} ${getCurrentTime()}`;
}

/** Edad exacta en años a partir de la fecha de nacimiento. */
export function getAge(birthDate: string): number {
  if (!birthDate) return 0;
  const birth = fromIso(birthDate);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const monthDelta = today.getMonth() - birth.getMonth();
  if (monthDelta < 0 || (monthDelta === 0 && today.getDate() < birth.getDate())) {
    age -= 1;
  }
  return Math.max(0, age);
}
