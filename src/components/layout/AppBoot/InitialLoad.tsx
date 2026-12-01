"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { AppBoot } from "./AppBoot";

/**
 * Loader de la carga completa de página: recarga, URL escrita a mano o
 * primera visita.
 *
 * Era el único hueco que quedaba. El telón de sesión y el de navegación viven
 * en React, así que no existen hasta que el navegador descarga, analiza e
 * hidrata el paquete; justo el tramo en el que el usuario mira una pantalla a
 * medio montar. Por eso este empieza **visible**: se renderiza ya en el HTML
 * que llega del servidor y está delante desde el primer pintado, sin esperar
 * a JavaScript.
 *
 * El fundido es CSS y no una animación de `motion`, a propósito. Un overlay
 * que cubre toda la aplicación no puede depender de que una librería resuelva
 * bien su salida: la primera versión usaba `AnimatePresence` con sólo `exit`,
 * sin valor de partida del que animar, y la salida no llegaba a completarse
 * —el loader se quedaba encima de la aplicación para siempre—. Una clase y
 * una transición no tienen ese modo de fallo.
 */

/** Suelo mínimo en pantalla, por debajo del cual sería un destello. */
const FLOOR_MS = 520;

/** Duración del fundido de salida; debe coincidir con la clase de abajo. */
const FADE_MS = 320;

/**
 * Tope de seguridad. Si `load` no llega —una imagen o una fuente colgada—, la
 * aplicación ya es utilizable mucho antes: el loader no puede quedarse encima
 * esperando a un recurso secundario.
 */
const MAX_MS = 3000;

export function InitialLoad() {
  /* Arranca montado y opaco también en el servidor: eso es lo que lo pone en
     el HTML inicial. El primer render del cliente coincide, así que no hay
     discrepancia de hidratación. */
  const [montado, setMontado] = React.useState(true);
  const [saliendo, setSaliendo] = React.useState(false);

  React.useEffect(() => {
    const abierto = Date.now();
    const temporizadores: ReturnType<typeof setTimeout>[] = [];

    const retirar = () => {
      const restante = Math.max(0, FLOOR_MS - (Date.now() - abierto));
      temporizadores.push(
        setTimeout(() => {
          setSaliendo(true);
          temporizadores.push(setTimeout(() => setMontado(false), FADE_MS));
        }, restante)
      );
    };

    temporizadores.push(setTimeout(retirar, MAX_MS));

    if (document.readyState === "complete") {
      retirar();
    } else {
      window.addEventListener("load", retirar, { once: true });
    }

    return () => {
      window.removeEventListener("load", retirar);
      temporizadores.forEach(clearTimeout);
    };
  }, []);

  if (!montado) return null;

  return (
    <div
      className={cn(
        "fixed inset-0 z-[130] transition-opacity duration-300 ease-out motion-reduce:transition-none",
        saliendo ? "pointer-events-none opacity-0" : "opacity-100"
      )}
    >
      <AppBoot message="Cargando CoreClinic…" variant="overlay" />
    </div>
  );
}
