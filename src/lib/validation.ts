/**
 * Validación de campos obligatorios compartida por los formularios de acceso.
 *
 * Devuelve dos cosas a la vez a propósito: los errores por campo, que se
 * pintan junto a cada control —donde el usuario está mirando y donde el lector
 * de pantalla los anuncia—, y la lista de etiquetas que faltan, para un único
 * aviso de resumen. Un toast por campo vacío sería ruido; uno que nombre lo
 * que falta es útil.
 */

export const REQUIRED_MESSAGE = "Este campo es obligatorio.";

export interface RequiredField {
  value: string;
  label: string;
}

export interface EmptyFieldReport<K extends string> {
  errors: Partial<Record<K, string>>;
  /** Etiquetas de los campos vacíos, en el orden en que aparecen. */
  missing: string[];
  isValid: boolean;
}

export function collectEmptyFields<K extends string>(
  fields: Record<K, RequiredField>
): EmptyFieldReport<K> {
  const errors: Partial<Record<K, string>> = {};
  const missing: string[] = [];

  for (const key of Object.keys(fields) as K[]) {
    const field = fields[key];
    if (field.value.trim() !== "") continue;
    errors[key] = REQUIRED_MESSAGE;
    missing.push(field.label);
  }

  return { errors, missing, isValid: missing.length === 0 };
}

/** «Correo, contraseña y teléfono», con la conjunción que toca en español. */
export function formatFieldList(labels: string[]): string {
  if (labels.length === 0) return "";
  if (labels.length === 1) return labels[0];

  const head = labels.slice(0, -1).join(", ");
  const tail = labels[labels.length - 1];
  // «e» ante palabra que empieza por i/hi (Identificación, Historial).
  const needsE = /^(i|hi)(?![ae])/i.test(tail);

  return `${head} ${needsE ? "e" : "y"} ${tail}`;
}

/** Título del aviso de resumen, en singular o plural. */
export function emptyFieldsTitle(count: number): string {
  return count === 1
    ? "Falta un campo por completar"
    : `Faltan ${count} campos por completar`;
}
