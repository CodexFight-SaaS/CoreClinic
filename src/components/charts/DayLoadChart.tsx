"use client";

import React, { useEffect, useId, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const DAY_START = 8;
const DAY_END = 19;

export interface DayLoadPoint {
  hour: string;
  citas: number;
  llegadas: number;
}

export function buildDayLoad(
  appointments: { startTime: string; status: string }[]
): DayLoadPoint[] {
  const active = appointments.filter((item) => item.status !== "Cancelada");

  return Array.from({ length: DAY_END - DAY_START + 1 }, (_, index) => {
    const hour = DAY_START + index;
    const inHour = active.filter(
      (item) => Number(item.startTime.slice(0, 2)) === hour
    );
    return {
      hour: String(hour).padStart(2, "0"),
      citas: inHour.length,
      llegadas: inHour.filter((item) =>
        ["En espera", "En consulta", "Completada"].includes(item.status)
      ).length,
    };
  });
}

export interface DayLoadChartProps {
  data: DayLoadPoint[];
  /** Segunda serie: llegadas ya registradas en mostrador. */
  showArrivals?: boolean;
}

/**
 * Carga horaria de la jornada. Recharts hereda el verde salvia del tema
 * para que el gráfico se lea como parte del expediente, no como un widget
 * de plantilla.
 */
export const DayLoadChart: React.FC<DayLoadChartProps> = ({
  data,
  showArrivals = false,
}) => {
  const gradientId = useId().replace(/:/g, "");
  const arrivalId = `${gradientId}-arrival`;
  const primary = useThemeColor("--color-primary", "#1b4332");
  const quiet = useThemeColor("--color-focus", "#0f4c5c");
  const grid = useThemeColor("--color-border", "#e2e8f0");
  const tick = useThemeColor("--color-text-tertiary", "#64748b");
  const hasVolume = data.some((point) => point.citas > 0);

  if (!hasVolume) {
    return (
      <p className="px-1 py-8 text-center text-xs text-text-secondary">
        Sin citas en el horario de consulta para graficar la jornada.
      </p>
    );
  }

  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={primary} stopOpacity={0.28} />
              <stop offset="100%" stopColor={primary} stopOpacity={0} />
            </linearGradient>
            <linearGradient id={arrivalId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={quiet} stopOpacity={0.2} />
              <stop offset="100%" stopColor={quiet} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke={grid} strokeDasharray="3 6" />
          <XAxis
            dataKey="hour"
            tick={{ fontSize: 11, fill: tick, fontFamily: "inherit" }}
            axisLine={false}
            tickLine={false}
            tickMargin={8}
          />
          <YAxis
            allowDecimals={false}
            width={32}
            tick={{ fontSize: 11, fill: tick, fontFamily: "inherit" }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            cursor={{ stroke: grid, strokeWidth: 1 }}
            content={<LoadTooltip />}
          />
          <Area
            type="monotone"
            dataKey="citas"
            name="Citas"
            stroke={primary}
            strokeWidth={1.75}
            fill={`url(#${gradientId})`}
            activeDot={{ r: 3.5, strokeWidth: 0, fill: primary }}
          />
          {showArrivals && (
            <Area
              type="monotone"
              dataKey="llegadas"
              name="Llegadas"
              stroke={quiet}
              strokeWidth={1.5}
              fill={`url(#${arrivalId})`}
              activeDot={{ r: 3, strokeWidth: 0, fill: quiet }}
            />
          )}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

function LoadTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: { name?: string; value?: number; color?: string }[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-chip border border-border bg-surface px-2.5 py-2 shadow-e2">
      <p className="num text-[0.6875rem] font-semibold text-heading">
        {label}:00 hrs
      </p>
      <ul className="mt-1 space-y-0.5">
        {payload.map((item) => (
          <li
            key={item.name}
            className="flex items-center justify-between gap-4 text-[0.6875rem] text-text-secondary"
          >
            <span className="inline-flex items-center gap-1.5">
              <span
                className="size-1.5 rounded-full"
                style={{ background: item.color }}
              />
              {item.name}
            </span>
            <span className="num font-semibold text-heading">{item.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function useThemeColor(variable: string, fallback: string) {
  const [color, setColor] = useState(fallback);

  useEffect(() => {
    const read = () => {
      const value = getComputedStyle(document.documentElement)
        .getPropertyValue(variable)
        .trim();
      if (value) setColor(value);
    };

    read();
    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme", "class"],
    });
    return () => observer.disconnect();
  }, [variable]);

  return color;
}
