"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { cn } from "@/lib/utils";
import { isToday, minutesToTime, timeToMinutes } from "@/lib/clinicalDate";
import { useLiveClock } from "@/lib/hooks";
import { getAppointmentTone, TONE_RAIL, TONE_SURFACE } from "@/lib/theme";
import type { Appointment } from "@/features/agenda/types";

export interface DayTimelineProps {
  date: string;
  appointments: Appointment[];
  onSelect?: (appointment: Appointment) => void;
  /** Hueco libre pulsado: abre el alta de cita con esa hora. */
  onSelectSlot?: (time: string) => void;
  dayStart?: string;
  dayEnd?: string;
  className?: string;
}

const PX_PER_HOUR = 76;

/**
 * RIEL TEMPORAL DEL DÍA · firma visual del sistema.
 * La jornada se lee como una línea de tiempo continua, con los bloques de cita
 * proporcionales a su duración y un marcador vivo de "ahora". Es la forma en
 * que realmente se razona un turno clínico, no una lista más.
 */
export const DayTimeline: React.FC<DayTimelineProps> = ({
  date,
  appointments,
  onSelect,
  onSelectSlot,
  dayStart = "07:00",
  dayEnd = "20:00",
  className,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  /* El marcador vivo sólo existe en el día en curso y sólo en cliente. */
  const now = useLiveClock(isToday(date));

  const startMinutes = timeToMinutes(dayStart);
  const endMinutes = timeToMinutes(dayEnd);
  const totalMinutes = Math.max(60, endMinutes - startMinutes);
  const pxPerMinute = PX_PER_HOUR / 60;

  const hours = useMemo(() => {
    const list: string[] = [];
    for (let minute = startMinutes; minute <= endMinutes; minute += 60) {
      list.push(minutesToTime(minute));
    }
    return list;
  }, [startMinutes, endMinutes]);

  const visible = useMemo(
    () =>
      appointments
        .filter((appointment) => appointment.date === date)
        .sort((a, b) => a.startTime.localeCompare(b.startTime)),
    [appointments, date]
  );

  const nowOffset =
    now !== null
      ? (timeToMinutes(now) - startMinutes) * pxPerMinute
      : null;
  const nowVisible =
    nowOffset !== null && nowOffset >= 0 && nowOffset <= totalMinutes * pxPerMinute;

  /* Centra la vista en la hora actual al abrir el día en curso. */
  useEffect(() => {
    if (!nowVisible || nowOffset === null || !scrollRef.current) return;
    scrollRef.current.scrollTo({
      top: Math.max(0, nowOffset - 140),
      behavior: "smooth",
    });
  }, [nowVisible, nowOffset, date]);

  return (
    <div
      ref={scrollRef}
      className={cn(
        "relative max-h-[32rem] overflow-y-auto overscroll-contain rounded-card border border-border bg-surface",
        className
      )}
    >
      <div
        className="relative"
        style={{ height: totalMinutes * pxPerMinute + 24 }}
      >
        {/* Rejilla horaria: la regla cae exactamente en el inicio de la hora,
            de modo que un bloque en punto arranca sobre la línea. */}
        {hours.map((hour, index) => (
          <div
            key={hour}
            className="absolute inset-x-0 flex -translate-y-1/2 items-center"
            style={{ top: index * PX_PER_HOUR + 12 }}
          >
            <span className="num w-14 shrink-0 pl-3 text-[0.6875rem] font-medium text-text-tertiary">
              {hour}
            </span>
            <span aria-hidden="true" className="h-px flex-1 bg-border-subtle" />
          </div>
        ))}

        {/* Huecos pulsables para agendar */}
        {onSelectSlot &&
          hours.slice(0, -1).map((hour, index) => (
            <button
              key={`slot-${hour}`}
              type="button"
              onClick={() => onSelectSlot(hour)}
              aria-label={`Agendar cita a las ${hour}`}
              className="group absolute right-3 left-14 cursor-pointer rounded-field transition-colors duration-150 hover:bg-primary-light/60"
              style={{ top: index * PX_PER_HOUR + 14, height: PX_PER_HOUR - 4 }}
            >
              <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-[0.6875rem] font-semibold text-primary opacity-0 transition-opacity duration-150 group-hover:opacity-100">
                + Agendar {hour}
              </span>
            </button>
          ))}

        {/* Bloques de cita, proporcionales a la duración real */}
        {visible.map((appointment, index) => {
          const tone = getAppointmentTone(appointment.status);
          const top =
            (timeToMinutes(appointment.startTime) - startMinutes) * pxPerMinute +
            12;
          const height = Math.max(
            34,
            appointment.durationMinutes * pxPerMinute - 3
          );
          const isCancelled = appointment.status === "Cancelada";

          return (
            <button
              key={appointment.id}
              type="button"
              onClick={() => onSelect?.(appointment)}
              style={
                {
                  top,
                  height,
                  "--i": index,
                } as React.CSSProperties
              }
              className={cn(
                "rail stagger absolute right-3 left-14 flex cursor-pointer flex-col justify-center overflow-hidden rounded-field border px-3 py-1.5 text-left",
                "transition-[transform,box-shadow,border-color] duration-150 ease-out-quint hover:z-10 hover:shadow-e2",
                TONE_SURFACE[tone],
                TONE_RAIL[tone],
                isCancelled && "opacity-55 saturate-50"
              )}
            >
              <span className="flex items-baseline gap-2">
                <span className="num shrink-0 text-[0.6875rem] font-semibold">
                  {appointment.startTime}
                </span>
                <span
                  className={cn(
                    "truncate text-xs font-semibold text-heading",
                    isCancelled && "line-through"
                  )}
                >
                  {appointment.patientName}
                </span>
              </span>
              {height > 44 && (
                <span className="truncate text-[0.6875rem] text-text-secondary">
                  {appointment.doctorName} · {appointment.office}
                </span>
              )}
            </button>
          );
        })}

        {/* Marcador "ahora": el único elemento vivo del riel */}
        {nowVisible && nowOffset !== null && (
          <div
            className="pointer-events-none absolute inset-x-0 z-20 flex items-center"
            style={{ top: nowOffset + 12 }}
          >
            <span className="num w-14 shrink-0 pl-3 text-[0.625rem] font-bold text-critical">
              {now}
            </span>
            <span className="relative flex-1">
              <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-critical" />
              <span className="absolute top-1/2 left-0 flex size-2 -translate-y-1/2">
                <span className="absolute size-2 animate-pulse-ring rounded-full bg-critical" />
                <span className="relative size-2 rounded-full bg-critical ring-2 ring-surface" />
              </span>
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
