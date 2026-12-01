"use client";

import React from "react";
import { motion } from "motion/react";
import { useReducedMotion } from "@/lib/hooks";
import { EASE_FLUID } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * Aparición al entrar en pantalla y escalonado de formularios.
 *
 * Dos reglas que mantienen esto del lado del oficio y no del adorno:
 *
 * 1. `once: true`. Un elemento que se re-anima cada vez que pasa por el borde
 *    de la pantalla convierte el scroll en un parpadeo. Entra una vez y se
 *    queda.
 * 2. El margen inferior del disparo es negativo: el elemento revela cuando ya
 *    ha entrado de verdad, no al asomar un píxel.
 *
 * Con movimiento reducido no hay desplazamiento ni retardo: el contenido
 * simplemente está ahí.
 */

export interface ScrollRevealProps {
  children: React.ReactNode;
  /** Retardo en segundos; lo usa `Stagger` para escalonar a sus hijos. */
  delay?: number;
  /** Píxeles que recorre al entrar. */
  distance?: number;
  className?: string;
  as?: "div" | "section" | "li" | "fieldset";
}

export const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  delay = 0,
  distance = 18,
  className,
  as = "div",
}) => {
  const reduce = useReducedMotion();
  const Componente = motion[as];

  if (reduce) {
    return <div className={className}>{children}</div>;
  }

  return (
    <Componente
      className={cn(className)}
      initial={{ opacity: 0, y: distance }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 0.5, delay, ease: EASE_FLUID }}
    >
      {children}
    </Componente>
  );
};

export interface StaggerProps {
  children: React.ReactNode;
  /** Segundos entre un hijo y el siguiente. */
  step?: number;
  /** Retardo antes del primero. */
  start?: number;
  distance?: number;
  className?: string;
}

/**
 * Escalona la entrada de sus hijos directos. Pensado para formularios: los
 * campos aparecen en el orden en que se rellenan, que es también el orden en
 * que la vista debe recorrerlos.
 *
 * El paso es corto a propósito: con 60 ms el conjunto se lee como un solo
 * gesto; a partir de ~120 ms el usuario espera a que termine de montarse el
 * formulario antes de escribir.
 */
export const Stagger: React.FC<StaggerProps> = ({
  children,
  step = 0.06,
  start = 0.04,
  distance = 14,
  className,
}) => {
  const hijos = React.Children.toArray(children).filter(Boolean);

  return (
    <div className={className}>
      {hijos.map((hijo, indice) => (
        <ScrollReveal
          key={indice}
          delay={start + indice * step}
          distance={distance}
        >
          {hijo}
        </ScrollReveal>
      ))}
    </div>
  );
};
