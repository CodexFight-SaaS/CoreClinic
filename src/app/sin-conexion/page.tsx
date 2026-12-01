import type { Metadata } from "next";
import { AlertCircle, RefreshCw } from "@/components/ui/Icons";
import { BrandMark, BrandWordmark } from "@/components/ui/PulseLine";
import { LinkButton } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Sin conexión",
  description:
    "CoreClinic no pudo alcanzar la red. Los datos guardados en este dispositivo siguen disponibles.",
};

/**
 * Pantalla de respaldo del service worker: sólo aparece cuando no hay red y
 * además es una ruta que el dispositivo nunca visitó, así que no hay copia
 * guardada que servir.
 *
 * El mensaje es honesto sobre lo que sí sigue funcionando: los datos viven en
 * este dispositivo, de modo que las pantallas ya visitadas se abren igual.
 */
export default function SinConexionPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-canvas px-6 py-12 text-center">
      <div className="flex flex-col items-center gap-2.5">
        <BrandMark size="lg" />
        <BrandWordmark
          className="text-base text-heading"
          accentClassName="text-primary"
        />
      </div>

      <span className="grid size-14 place-items-center rounded-card border border-border bg-surface text-text-tertiary shadow-e1">
        <AlertCircle className="size-6" />
      </span>

      <div className="max-w-sm space-y-2">
        <h1 className="font-display text-xl leading-tight font-semibold tracking-[-0.02em] text-heading">
          Sin conexión
        </h1>
        <p className="text-sm leading-relaxed text-text-secondary">
          No fue posible alcanzar la red. Las pantallas que ya abrió en este
          dispositivo siguen disponibles, porque los datos de la plataforma se
          guardan localmente.
        </p>
      </div>

      <LinkButton href="/" leftIcon={<RefreshCw className="size-4" />}>
        Reintentar
      </LinkButton>
    </main>
  );
}
