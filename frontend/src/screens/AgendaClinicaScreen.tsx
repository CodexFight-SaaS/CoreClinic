import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AppointmentSlot } from '../types/clinical';
import {
  AnimatedModal,
  CLINICAL_EASE,
  SectionReveal,
} from '../components/MotionPrimitives';
import { ClinicalSpinner } from '../components/FeedbackSystem';

interface AgendaClinicaProps {
  appointments: AppointmentSlot[];
  searchQuery: string;
  onOpenPatient: (folio: string) => void;
  onStartConsultation: (folio: string) => void;
  onAddAppointment: (apt: Omit<AppointmentSlot, 'id'>) => void;
}

const DAYS: AppointmentSlot['day'][] = ['LUN 16', 'MAR 17', 'MIÉ 18', 'JUE 19', 'VIE 20'];
const HOURS: AppointmentSlot['hourRow'][] = ['08:00', '09:00', '10:00', '11:00'];

export const AgendaClinicaScreen: React.FC<AgendaClinicaProps> = ({
  appointments,
  searchQuery,
  onOpenPatient,
  onStartConsultation,
  onAddAppointment,
}) => {
  const [serviceFilter, setServiceFilter] = useState<'Todos' | AppointmentSlot['service']>('Medicina Interna');
  const [mobileDay, setMobileDay] = useState<AppointmentSlot['day']>('VIE 20');
  const [selectedSlot, setSelectedSlot] = useState<AppointmentSlot | null>(null);
  const [creatingSlot, setCreatingSlot] = useState<{
    day: AppointmentSlot['day'];
    hourRow: AppointmentSlot['hourRow'];
  } | null>(null);

  const [newPatient, setNewPatient] = useState('');
  const [newFolio, setNewFolio] = useState('CF-1130');
  const [newReason, setNewReason] = useState('Consulta de control');
  const [savingSlot, setSavingSlot] = useState(false);

  const q = searchQuery.trim().toLowerCase();

  const filtered = appointments.filter((a) => {
    const matchService = serviceFilter === 'Todos' || a.service === serviceFilter;
    const matchQuery =
      !q ||
      a.patientName.toLowerCase().includes(q) ||
      a.folio.toLowerCase().includes(q) ||
      a.shortLabel.toLowerCase().includes(q);
    return matchService && matchQuery;
  });

  const getCellStyle = (apt: AppointmentSlot) => {
    if (apt.status === 'Cerrada') {
      return 'bg-success-container text-on-success-container border border-transparent hover:border-success';
    }
    if (apt.status === 'En espera') {
      return 'bg-warning-container text-on-warning-container border border-warning';
    }
    if (apt.status === 'Seguimiento') {
      return 'bg-info-container text-on-info-container border border-transparent hover:border-info';
    }
    if (apt.day === 'VIE 20' && apt.status === 'Confirmado') {
      return 'bg-light-surface-container-lowest text-light-on-surface border border-light-primary';
    }
    return 'bg-light-surface-container-low text-light-on-surface border border-light-outline-variant hover:border-light-primary';
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!creatingSlot || !newPatient.trim() || savingSlot) return;
    setSavingSlot(true);
    window.setTimeout(() => {
      onAddAppointment({
        day: creatingSlot.day,
        hourRow: creatingSlot.hourRow,
        time: creatingSlot.hourRow,
        folio: newFolio.trim() || 'CF-1131',
        patientName: newPatient.trim(),
        shortLabel: `Confirmada · ${newPatient.trim().split(' ')[0]}`,
        service: serviceFilter === 'Todos' ? 'Medicina Interna' : serviceFilter,
        physician: 'Dr. Alejandro Morales',
        room: 'Consultorio 4',
        reason: newReason.trim() || 'Valoración médica',
        status: 'Confirmado',
      });
      setSavingSlot(false);
      setNewPatient('');
      setNewFolio(`CF-${1132 + Math.floor(Math.random() * 50)}`);
      setCreatingSlot(null);
    }, 440);
  };

  return (
    <>
      <SectionReveal className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-[28px] leading-[36px] font-bold text-light-on-surface tracking-[-0.4px]">
            Semana del 16 al 20 de noviembre
          </h1>
          <p className="font-body text-[14px] text-light-on-surface-variant">
            Sede Central CDMX · Consultorio 4 · Dr. Alejandro Morales
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filtrar por servicio"
            value={serviceFilter}
            onChange={(e) => setServiceFilter(e.target.value as 'Todos' | AppointmentSlot['service'])}
            className="rounded-[8px] border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2 font-label text-[12px] font-semibold text-light-on-surface focus:outline-none focus:border-light-primary"
          >
            <option value="Medicina Interna">Servicio: Medicina Interna</option>
            <option value="Todos">Servicio: Todos</option>
            <option value="Cardiología">Servicio: Cardiología</option>
          </select>

          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setCreatingSlot({ day: 'VIE 20', hourRow: '11:00' })}
            className="px-3.5 py-2 rounded-[8px] border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low font-label text-[12px] font-semibold text-light-on-surface whitespace-nowrap"
          >
            + Agendar espacio
          </motion.button>
        </div>
      </SectionReveal>

      {/* Vista por día en teléfono */}
      <SectionReveal delay={0.07} className="md:hidden flex flex-col gap-3">
        <div className="grid grid-cols-5 gap-1.5" role="group" aria-label="Día de la semana">
          {DAYS.map((day) => {
            const active = day === mobileDay;
            const [name, number] = day.split(' ');
            return (
              <button
                key={day}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setMobileDay(day);
                  setSelectedSlot(null);
                }}
                className={`h-14 rounded-[10px] border flex flex-col items-center justify-center transition-colors ${
                  active
                    ? 'bg-light-primary text-light-on-primary border-light-primary'
                    : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant'
                }`}
              >
                <span className="font-label text-[11px] font-medium">{name}</span>
                <span className="font-headline text-[16px] font-bold leading-tight">{number}</span>
              </button>
            );
          })}
        </div>

        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-[12px] divide-y divide-light-outline-variant">
          {HOURS.map((hour) => {
            const slots = filtered.filter((a) => a.day === mobileDay && a.hourRow === hour);
            return (
              <div key={hour} className="flex gap-3 p-3">
                <span className="w-11 shrink-0 pt-3 font-mono text-[12px] text-light-on-surface-variant tabular-nums">
                  {hour}
                </span>
                <div className="flex-1 min-w-0 flex flex-col gap-2">
                  {slots.map((apt) => (
                    <button
                      key={apt.id}
                      type="button"
                      onClick={() => setSelectedSlot(apt)}
                      className={`w-full text-left p-3 rounded-[8px] ${getCellStyle(apt)}`}
                    >
                      <p className="font-label text-[14px] font-semibold">{apt.patientName}</p>
                      <p className="font-body text-[12px]">
                        {apt.time} · {apt.status} · {apt.room}
                      </p>
                    </button>
                  ))}
                  {slots.length === 0 && (
                    <button
                      type="button"
                      onClick={() => setCreatingSlot({ day: mobileDay, hourRow: hour })}
                      className="w-full h-11 rounded-[8px] border border-dashed border-light-outline-variant font-label text-[12px] font-semibold text-light-on-surface-variant"
                    >
                      + Agendar
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </SectionReveal>

      {/* Calendario semanal */}
      <SectionReveal
        delay={0.07}
        className="bg-light-surface-container-lowest border border-light-outline-variant hidden md:block rounded-[12px] overflow-x-auto"
      >
        <div className="min-w-[700px]">
          <div className="grid grid-cols-6 border-b border-light-outline-variant bg-light-surface-container-low">
            <div className="p-2.5 font-mono text-[11px] font-semibold text-light-on-surface-variant border-r border-light-outline-variant">
              HORA
            </div>
            {DAYS.map((day) => {
              const isToday = day === 'VIE 20';
              return (
                <div
                  key={day}
                  className={`p-2.5 font-label text-[12px] font-semibold text-center border-r last:border-r-0 border-light-outline-variant ${
                    isToday
                      ? 'text-light-primary bg-light-secondary-container'
                      : 'text-light-on-surface'
                  }`}
                >
                  {isToday ? 'VIE 20 (HOY)' : day}
                </div>
              );
            })}
          </div>

          {HOURS.map((hour, hIdx) => (
            <div
              key={hour}
              className={`grid grid-cols-6 min-h-[96px] ${
                hIdx < HOURS.length - 1 ? 'border-b border-light-outline-variant' : ''
              }`}
            >
              <div className="p-2.5 font-mono text-[11px] font-medium text-light-on-surface-variant border-r border-light-outline-variant tabular-nums">
                {hour}
              </div>

              {DAYS.map((day, dIdx) => {
                const isToday = day === 'VIE 20';
                const cellAppointments = filtered.filter(
                  (a) => a.day === day && a.hourRow === hour,
                );

                return (
                  <div
                    key={`${day}-${hour}`}
                    className={`p-1.5 border-r last:border-r-0 border-light-outline-variant flex flex-col gap-1.5 ${
                      isToday ? 'bg-light-surface-container-low' : ''
                    }`}
                  >
                    {cellAppointments.map((apt) => (
                      <motion.button
                        key={apt.id}
                        type="button"
                        layout
                        initial={{ opacity: 0, scale: 0.96, y: 6 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        transition={{
                          duration: 0.24,
                          delay: 0.08 + (hIdx * 0.04) + (dIdx * 0.02),
                          ease: CLINICAL_EASE,
                        }}
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.985 }}
                        onClick={() => setSelectedSlot(apt)}
                        className={`w-full text-left flex-1 p-2 rounded-[8px] transition-colors ${getCellStyle(
                          apt,
                        )}`}
                      >
                        <p className="font-mono text-[11px] font-semibold tabular-nums">
                          {apt.time} · {apt.folio}
                        </p>
                        <p className="font-label text-[11px] font-semibold leading-snug mt-0.5">
                          {apt.shortLabel}
                        </p>
                      </motion.button>
                    ))}

                    {cellAppointments.length === 0 && (
                      <button
                        type="button"
                        onClick={() => setCreatingSlot({ day, hourRow: hour })}
                        className="w-full h-full min-h-[76px] rounded-[8px] border border-transparent hover:border-dashed hover:border-light-outline-variant text-transparent hover:text-light-on-surface-variant flex items-center justify-center font-label text-[11px] transition-colors"
                      >
                        + Cita
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </SectionReveal>

      {/* Detalle animado de cita seleccionada */}
      <AnimatePresence>
        {selectedSlot && (
          <motion.section
            key={selectedSlot.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.22, ease: CLINICAL_EASE }}
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded-[12px] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[12px] font-semibold text-light-primary">
                  {selectedSlot.day} · {selectedSlot.time} · {selectedSlot.folio}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-light-secondary-container text-light-primary font-label text-[11px] font-semibold">
                  {selectedSlot.status}
                </span>
              </div>
              <p className="font-title text-[16px] font-semibold text-light-on-surface">
                {selectedSlot.patientName}
              </p>
              <p className="font-body text-[13px] text-light-on-surface-variant">
                {selectedSlot.service} · {selectedSlot.room} · {selectedSlot.reason}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onOpenPatient(selectedSlot.folio)}
                className="px-3.5 py-2 rounded-[8px] border border-light-outline-variant bg-light-surface-container-lowest font-label text-[12px] font-semibold text-light-on-surface hover:bg-light-surface-container-low whitespace-nowrap"
              >
                Abrir expediente
              </button>
              <motion.button
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onStartConsultation(selectedSlot.folio)}
                className="px-3.5 py-2 rounded-[8px] bg-light-primary text-light-on-primary font-label text-[12px] font-semibold hover:bg-light-primary-container whitespace-nowrap"
              >
                Iniciar consulta
              </motion.button>
              <button
                type="button"
                onClick={() => setSelectedSlot(null)}
                aria-label="Cerrar detalle"
                className="p-2 rounded-[8px] text-light-on-surface-variant hover:bg-light-surface-container-low"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Modal animado para nueva cita */}
      <AnimatedModal label="Agendar cita" open={Boolean(creatingSlot)} onClose={() => setCreatingSlot(null)}>
        {creatingSlot && (
          <div className="w-full bg-light-surface-container-lowest border border-light-outline-variant rounded-[16px] p-6 flex flex-col gap-4 shadow-lg">
            <header className="flex items-center justify-between">
              <div>
                <h3 className="font-headline text-[18px] font-semibold text-light-on-surface">
                  Agendar cita clínica
                </h3>
                <p className="font-mono text-[12px] text-light-primary">
                  {creatingSlot.day} · {creatingSlot.hourRow} · Consultorio 4
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCreatingSlot(null)}
                className="p-1 rounded hover:bg-light-surface-container-low"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </header>

            <form onSubmit={handleCreateSubmit} className="flex flex-col gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-semibold">Nombre del paciente</span>
                <input
                  type="text"
                  required
                  value={newPatient}
                  onChange={(e) => setNewPatient(e.target.value)}
                  placeholder="Ej. Andrea Castillo Pérez"
                  className="rounded-[8px] border border-light-outline-variant px-3 py-2 text-[14px]"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-semibold">Folio clínico</span>
                <input
                  type="text"
                  value={newFolio}
                  onChange={(e) => setNewFolio(e.target.value)}
                  className="rounded-[8px] border border-light-outline-variant px-3 py-2 font-mono text-[13px]"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-semibold">Motivo de cita</span>
                <input
                  type="text"
                  value={newReason}
                  onChange={(e) => setNewReason(e.target.value)}
                  className="rounded-[8px] border border-light-outline-variant px-3 py-2 text-[14px]"
                />
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCreatingSlot(null)}
                  className="px-4 py-2 rounded-[8px] border border-light-outline-variant font-label text-[13px] font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={savingSlot}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-[8px] bg-light-primary text-light-on-primary font-label text-[13px] font-semibold hover:bg-light-primary-container disabled:opacity-75"
                >
                  {savingSlot && <ClinicalSpinner size="sm" />}
                  <span>{savingSlot ? 'Guardando cita…' : 'Guardar cita'}</span>
                </button>
              </div>
            </form>
          </div>
        )}
      </AnimatedModal>
    </>
  );
};
