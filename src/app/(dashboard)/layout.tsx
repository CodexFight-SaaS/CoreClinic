import React from "react";
import { MainLayout } from "@/components/layout";

/**
 * El espacio clínico está detrás de una comprobación de sesión que ocurre en
 * el cliente: hasta que `MainLayout` lee la sesión del almacenamiento local
 * devuelve `<AppBoot />` y no llega a renderizar `children`. Esa pantalla de
 * arranque es justamente lo que impide que la navegación hacia estas rutas
 * sea instantánea, así que lo declaramos aquí.
 *
 * Tiene que ser este layout y no las páginas: `instant` lanza un error en un
 * Client Component, y todas las páginas del grupo lo son. Va en (dashboard) y
 * no en el layout raíz para no desactivar de paso la validación del resto de
 * la aplicación.
 */
export const instant = false;

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <MainLayout>{children}</MainLayout>;
}
