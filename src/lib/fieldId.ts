/**
 * Identificador estable para campos de formulario.
 * Determinista (sin hooks) para que los controles funcionen igual en
 * Server y Client Components.
 */
export function toFieldId(...parts: Array<string | undefined>): string | undefined {
  const source = parts.find((part) => part && part.trim() !== "");
  if (!source) return undefined;
  return source
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
