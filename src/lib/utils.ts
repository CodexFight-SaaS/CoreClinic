/**
 * Utilidades generales de la plataforma.
 * Las fechas y horas viven en `lib/clinicalDate`; aquí sólo queda lo
 * transversal de presentación y los cálculos clínicos derivados.
 */

import { formatMediumDate, getAge } from "./clinicalDate";

/** Combina clases CSS filtrando valores falsy. */
export function cn(...classes: unknown[]): string {
  return classes.filter(Boolean).join(" ");
}

/** Fecha ISO a formato legible (ej.: 15 nov 2026). */
export function formatDate(dateString: string): string {
  if (!dateString) return "—";
  // Acepta tanto `YYYY-MM-DD` como ISO completo.
  const isoDay = dateString.slice(0, 10);
  try {
    return formatMediumDate(isoDay);
  } catch {
    return dateString;
  }
}

/** Hora en formato operativo (ej.: 09:30 hrs). */
export function formatTime(timeString: string): string {
  if (!timeString) return "—";
  return `${timeString} hrs`;
}

/** Índice de masa corporal a partir de peso (kg) y talla (cm). */
export function calculateBMI(
  weightKg: number,
  heightCm: number
): {
  bmi: number;
  category: "Bajo peso" | "Normal" | "Sobrepeso" | "Obesidad";
  colorClass: string;
} {
  if (!weightKg || !heightCm || heightCm <= 0) {
    return { bmi: 0, category: "Normal", colorClass: "text-text-tertiary" };
  }

  const heightM = heightCm / 100;
  const bmi = Number((weightKg / (heightM * heightM)).toFixed(1));

  if (bmi < 18.5) {
    return { bmi, category: "Bajo peso", colorClass: "text-caution-ink" };
  }
  if (bmi < 25) {
    return { bmi, category: "Normal", colorClass: "text-stable-ink" };
  }
  if (bmi < 30) {
    return { bmi, category: "Sobrepeso", colorClass: "text-caution-ink" };
  }
  return { bmi, category: "Obesidad", colorClass: "text-critical-ink" };
}

/** Edad en años a partir de la fecha de nacimiento (YYYY-MM-DD). */
export function calculateAge(birthDateString: string): number {
  return getAge(birthDateString);
}

/** Capitaliza la primera letra respetando el resto de la cadena. */
export function capitalize(value: string): string {
  if (!value) return value;
  return value.charAt(0).toUpperCase() + value.slice(1);
}

/** Pluraliza una etiqueta simple en español. */
export function pluralize(
  count: number,
  singular: string,
  plural = `${singular}s`
): string {
  return count === 1 ? singular : plural;
}

/**
 * Tratamientos que preceden al nombre en el catálogo clínico. Sin esto,
 * «Dra. Sofía Alarcón» saluda como «Dra.» al partir por el primer espacio.
 */
const HONORIFICS = new Set([
  "dr",
  "dra",
  "lic",
  "mtro",
  "mtra",
  "ing",
  "enf",
  "tec",
  "qfb",
]);

/** Nombre de pila para saludos, ignorando el tratamiento si lo lleva. */
export function getFirstName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "";

  const normalize = (part: string) =>
    part
      .replace(/\.$/, "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "");

  const first = parts.find((part) => !HONORIFICS.has(normalize(part)));
  return first ?? parts[parts.length - 1];
}
