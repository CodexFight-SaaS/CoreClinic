"use client";

import React, { useEffect, useRef } from "react";
import {
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";

export interface NumberTickerProps {
  value: number;
  decimals?: number;
  className?: string;
}

/**
 * Cifra que cuenta hasta su valor real la primera vez que entra en pantalla.
 * Adaptación del ticker de Magic UI al ritmo clínico: un solo recorrido,
 * sin rebote, y valor final inmediato si el usuario pide menos movimiento.
 */
export const NumberTicker: React.FC<NumberTickerProps> = ({
  value,
  decimals = 0,
  className,
}) => {
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  const inView = useInView(ref, { once: true, margin: "0px 0px -8% 0px" });
  const motionValue = useMotionValue(reduce ? value : 0);
  const spring = useSpring(motionValue, {
    damping: 42,
    stiffness: 160,
    mass: 0.7,
  });

  useEffect(() => {
    if (reduce) {
      motionValue.set(value);
      return;
    }
    if (inView) motionValue.set(value);
  }, [inView, motionValue, reduce, value]);

  useEffect(() => {
    if (reduce && ref.current) {
      ref.current.textContent = format(value, decimals);
      return;
    }

    const unsubscribe = spring.on("change", (latest) => {
      if (ref.current) ref.current.textContent = format(latest, decimals);
    });
    return unsubscribe;
  }, [decimals, reduce, spring, value]);

  return (
    <span ref={ref} className={className}>
      {format(reduce ? value : 0, decimals)}
    </span>
  );
};

function format(value: number, decimals: number) {
  return new Intl.NumberFormat("es-MX", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}
