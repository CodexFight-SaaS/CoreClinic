import React, { useState } from 'react';
import { motion } from 'motion/react';
import { AppointmentSlot, ScreenId } from '../types/clinical';
import {
  AnimatedModal,
  CLINICAL_EASE,
  SectionReveal,
  StaggerContainer,
  rowItemVariants,
  staggerItemVariants,
} from '../components/MotionPrimitives';
import {
  ClinicalSkeletonList,
  ClinicalSpinner,
  useToast,
} from '../components/FeedbackSystem';

interface DashboardRecepcionProps {
  appointments: AppointmentSlot[];
  searchQuery: string;
  onUpdateStatus: (id: string, status: AppointmentSlot['status']) => void;
  onAddAppointment: (apt: Omit<AppointmentSlot, 'id'>) => void;
  onOpenPatient: (folio: string) => void;
  onNavigate: (screen: ScreenId) => void;
}

export const DashboardRecepcionScreen: React.FC<DashboardRecepcionProps> = ({
  appointments,
  searchQuery,
  onUpdateStatus,
  onAddAppointment,
  onOpenPatient,
  onNavigate,
}) => {
  const { showToast } = useToast();
  const [filterStatus, setFilterStatus] = useState<'Todos' | AppointmentSlot['status']>('Todos');
  const [showModal, setShowModal] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [busyRowId, setBusyRowId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [newName, setNewName] = useState('');
  const [newFolio, setNewFolio] = useState('CF-1124');
  const [newTime, setNewTime] = useState('11:00');
  const [newReason, setNewReason] = useState('Consulta general de primera vez');
  const [newService, setNewService] = useState<AppointmentSlot['service']>('Medicina Interna');

  const todayList = appointments.filter((a) => a.day === 'VIE 20');
  const q = searchQuery.trim().toLowerCase();

  const filtered = todayList.filter((a) => {
    const matchStatus = filterStatus === 'Todos' || a.status === filterStatus;
    const matchQ =
      !q ||
      a.patientName.toLowerCase().includes(q) ||
      a.folio.toLowerCase().includes(q) ||
      a.reason.toLowerCase().includes(q);
    return matchStatus && matchQ;
  });

  const waitingCount = todayList.filter((a) => a.status === 'En espera').length;
  const confirmedCount = todayList.filter((a) => a.status === 'Confirmado' || a.status === 'Seguimiento').length;
  const closedCount = todayList.filter((a) => a.status === 'Cerrada').length;

  const handleRefresh = () => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    window.setTimeout(() => {
      setIsRefreshing(false);
      showToast({
        variant: 'success',
        title: 'Tablero de recepción actualizado',
        description: `${waitingCount} pacientes en sala de espera · ${confirmedCount} por confirmar.`,
      });
    }, 550);
  };

  const handleStatusTransition = (apt: AppointmentSlot, nextStatus: AppointmentSlot['status']) => {
    setBusyRowId(apt.id);
    window.setTimeout(() => {
      onUpdateStatus(apt.id, nextStatus);
      setBusyRowId(null);
    }, 360);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || submitting) return;
    setSubmitting(true);
    window.setTimeout(() => {
      onAddAppointment({
        day: 'VIE 20',
        hourRow: newTime.startsWith('08')
          ? '08:00'
          : newTime.startsWith('09')
            ? '09:00'
            : newTime.startsWith('10')
              ? '10:00'
              : '11:00',
        time: newTime,
        folio: newFolio.trim() || 'CF-1125',
        patientName: newName.trim(),
        shortLabel: `En espera · ${newName.trim().split(' ')[0]}`,
        service: newService,
        physician: 'Dr. Alejandro Morales',
        room: 'Consultorio 4',
        reason: newReason.trim(),
        status: 'En espera',
        checkedIn: true,
      });
      setSubmitting(false);
      setNewName('');
      setNewFolio(`CF-${1125 + Math.floor(Math.random() * 60)}`);
      setShowModal(false);
    }, 480);
  };

  const badgeClass = (status: AppointmentSlot['status']) => {
    switch (status) {
      case 'En espera':
        return 'bg-warning-container text-on-warning-container';
      case 'Confirmado':
        return 'bg-info-container text-on-info-container';
      case 'Cerrada':
        return 'bg-success-container text-on-success-container';
      case 'En consulta':
        return 'bg-light-secondary-container text-light-primary';
      case 'Cancelada':
        return 'bg-light-error-container text-light-on-error-container';
      default:
        return 'bg-light-surface-container text-light-on-surface-variant';
    }
  };

  return (
    <>
      <SectionReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-headline text-[28px] leading-[36px] font-bold text-light-on-surface tracking-[-0.4px]">
            Módulo de recepción y admisión
          </h1>
          <p className="font-body text-[14px] text-light-on-surface-variant">
            Planta Baja · Sede Central CDMX · Control de llegadas, confirmaciones y derivación a consultorios
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <motion.button
            type="button"
            disabled={isRefreshing}
            whileTap={{ scale: 0.98 }}
            onClick={handleRefresh}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[8px] border border-light-outline-variant bg-light-surface-container-lowest font-label text-[12px] font-semibold text-light-on-surface hover:bg-light-surface-container-low whitespace-nowrap transition-colors disabled:opacity-65"
          >
            {isRefreshing ? (
              <ClinicalSpinner size="sm" className="w-3.5 h-3.5 text-light-primary" />
            ) : (
              <span className="material-symbols-outlined text-[16px] text-light-primary">sync</span>
            )}
            <span>{isRefreshing ? 'Actualizando…' : 'Sincronizar'}</span>
          </motion.button>
          <button
            type="button"
            onClick={() => onNavigate('admision-triage')}
            className="px-3.5 py-2 rounded-[8px] border border-light-outline-variant bg-light-surface-container-lowest font-label text-[13px] font-semibold text-light-on-surface hover:bg-light-surface-container-low whitespace-nowrap transition-colors"
          >
            Derivar a urgencias
          </button>
          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[8px] bg-light-primary text-light-on-primary font-label text-[13px] font-semibold hover:bg-light-primary-container whitespace-nowrap transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">person_add</span>
            <span>Registrar llegada</span>
          </motion.button>
        </div>
      </SectionReveal>

      {/* KPIs Recepción interactivos (filtran la tabla) */}
      <StaggerContainer
        as="section"
        delay={0.05}
        className="metric-grid grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4"
      >
        {(
          [
            {
              label: 'Agenda del día',
              icon: 'event_note',
              iconColor: 'text-light-primary',
              value: todayList.length,
              sub: 'Turno matutino',
              subColor: 'text-light-on-surface-variant',
              targetFilter: 'Todos' as const,
            },
            {
              label: 'En sala de espera',
              icon: 'chair',
              iconColor: 'text-warning',
              value: waitingCount,
              sub: 'Tiempo medio 9 min',
              subColor: 'text-warning',
              targetFilter: 'En espera' as const,
            },
            {
              label: 'Por confirmar llegada',
              icon: 'how_to_reg',
              iconColor: 'text-info',
              value: confirmedCount,
              sub: 'Check-in pendiente',
              subColor: 'text-light-on-surface-variant',
              targetFilter: 'Confirmado' as const,
            },
            {
              label: 'Atendidos hoy',
              icon: 'verified',
              iconColor: 'text-success',
              value: closedCount,
              sub: 'Sin retrasos',
              subColor: 'text-success',
              targetFilter: 'Cerrada' as const,
            },
          ] as const
        ).map((kpi) => {
          const isActive = filterStatus === kpi.targetFilter;
          return (
            <motion.button
              key={kpi.label}
              type="button"
              variants={staggerItemVariants}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.99 }}
              transition={{ duration: 0.16, ease: CLINICAL_EASE }}
              onClick={() => setFilterStatus(kpi.targetFilter)}
              className={`text-left bg-light-surface-container-lowest border rounded-[12px] p-5 flex flex-col gap-2 transition-colors ${
                isActive
                  ? 'border-light-primary ring-1 ring-light-primary'
                  : 'border-light-outline-variant hover:border-light-primary/60'
              }`}
            >
              <div className="w-full flex items-center justify-between">
                <span className="font-label text-[12px] font-semibold text-light-on-surface-variant">
                  {kpi.label}
                </span>
                <span className={`material-symbols-outlined text-[20px] ${kpi.iconColor}`}>
                  {kpi.icon}
                </span>
              </div>
              <div className="w-full flex items-baseline justify-between">
                <p className="font-display text-[32px] font-bold text-light-on-surface tabular-nums">
                  {kpi.value}
                </p>
                <span className={`font-body text-[12px] ${kpi.subColor}`}>{kpi.sub}</span>
              </div>
            </motion.button>
          );
        })}
      </StaggerContainer>

      {/* Tabla operativa de llegadas */}
      <SectionReveal
        delay={0.14}
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-[12px] overflow-hidden"
      >
        <header className="px-6 py-4 border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-headline text-[18px] font-semibold text-light-on-surface">
              Control de citas y llegadas · Viernes 20 nov
            </h2>
            <p className="font-body text-[12px] text-light-on-surface-variant">
              Confirma el arribo de cada paciente para notificar automáticamente al consultorio.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1 p-1 bg-light-surface-container-low rounded-[8px]">
            {(['Todos', 'Confirmado', 'En espera', 'En consulta', 'Cerrada'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setFilterStatus(st)}
                className={`px-3 py-1 rounded-[6px] font-label text-[12px] font-semibold transition-colors whitespace-nowrap ${
                  filterStatus === st
                    ? 'bg-light-surface-container-lowest text-light-primary shadow-xs'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </header>

        {isRefreshing ? (
          <ClinicalSkeletonList rows={4} />
        ) : (
          <div className="overflow-x-auto">
            <table className="stack-table w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                <tr>
                  <th className="px-4 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                    Hora
                  </th>
                  <th className="px-4 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                    Paciente / Folio
                  </th>
                  <th className="px-4 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                    Servicio y médico
                  </th>
                  <th className="px-4 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                    Estado
                  </th>
                  <th className="px-4 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant text-right">
                    Acción de recepción
                  </th>
                </tr>
              </thead>
              <StaggerContainer
                as="tbody"
                delay={0.08}
                className="divide-y divide-light-outline-variant"
              >
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center font-body text-[14px] text-light-on-surface-variant">
                      No hay llegadas registradas con el filtro "{filterStatus}".
                    </td>
                  </tr>
                ) : (
                  filtered.map((apt) => {
                    const isBusy = busyRowId === apt.id;
                    return (
                      <motion.tr
                        key={apt.id}
                        layout
                        variants={rowItemVariants}
                        className="hover:bg-light-surface-container-low/70 transition-colors"
                      >
                        <td className="px-4 py-3.5 font-mono text-[13px] font-medium text-light-primary tabular-nums whitespace-nowrap">
                          {apt.time}
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="font-label text-[14px] font-semibold text-light-on-surface">
                            {apt.patientName}
                          </p>
                          <p className="font-body text-[12px] text-light-on-surface-variant">
                            <span className="font-mono">{apt.folio}</span> · {apt.reason}
                          </p>
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="font-body text-[13px] text-light-on-surface">{apt.service}</p>
                          <p className="font-body text-[12px] text-light-on-surface-variant">
                            {apt.physician} · {apt.room}
                          </p>
                        </td>
                        <td data-label="Estado" className="px-4 py-3.5">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full font-label text-[11px] font-semibold whitespace-nowrap ${badgeClass(
                              apt.status,
                            )}`}
                          >
                            {apt.status}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-right whitespace-nowrap">
                          <div className="inline-flex flex-wrap items-center gap-2">
                            {(apt.status === 'Confirmado' || apt.status === 'Seguimiento') && (
                              <motion.button
                                type="button"
                                disabled={isBusy}
                                whileTap={{ scale: 0.97 }}
                                onClick={() => handleStatusTransition(apt, 'En espera')}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] bg-light-primary text-light-on-primary font-label text-[12px] font-semibold hover:bg-light-primary-container disabled:opacity-70"
                              >
                                {isBusy && <ClinicalSpinner size="sm" className="w-3 h-3" />}
                                <span>Check-in sala</span>
                              </motion.button>
                            )}
                            {apt.status === 'En espera' && (
                              <motion.button
                                type="button"
                                disabled={isBusy}
                                whileTap={{ scale: 0.97 }}
                                onClick={() => handleStatusTransition(apt, 'En consulta')}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] bg-light-secondary-container text-light-primary font-label text-[12px] font-semibold hover:opacity-90 disabled:opacity-70"
                              >
                                {isBusy && <ClinicalSpinner size="sm" className="w-3 h-3" />}
                                <span>Pasar a consultorio</span>
                              </motion.button>
                            )}
                            {apt.status === 'En consulta' && (
                              <motion.button
                                type="button"
                                disabled={isBusy}
                                whileTap={{ scale: 0.97 }}
                                onClick={() => handleStatusTransition(apt, 'Cerrada')}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] bg-success text-on-success font-label text-[12px] font-semibold hover:opacity-90 disabled:opacity-70"
                              >
                                {isBusy && <ClinicalSpinner size="sm" className="w-3 h-3" />}
                                <span>Marcar atendido</span>
                              </motion.button>
                            )}
                            {apt.status !== 'Cerrada' && apt.status !== 'Cancelada' && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleStatusTransition(apt, 'Cancelada')}
                                title="Cancelar cita"
                                className="p-1.5 rounded-[8px] text-light-on-surface-variant hover:bg-light-error-container hover:text-light-on-error-container transition-colors"
                              >
                                <span className="material-symbols-outlined text-[16px]">event_busy</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => onOpenPatient(apt.folio)}
                              className="px-2.5 py-1.5 rounded-[8px] border border-light-outline-variant bg-light-surface-container-lowest font-label text-[12px] font-semibold text-light-on-surface hover:bg-light-surface-container"
                            >
                              Ficha
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    );
                  })
                )}
              </StaggerContainer>
            </table>
          </div>
        )}
      </SectionReveal>

      {/* Modal animado de registro de llegada */}
      <AnimatedModal label="Registrar llegada" open={showModal} onClose={() => !submitting && setShowModal(false)}>
        <div className="w-full bg-light-surface-container-lowest border border-light-outline-variant rounded-[16px] p-6 flex flex-col gap-4 shadow-lg">
          <header className="flex items-center justify-between">
            <h3 className="font-headline text-[18px] font-semibold text-light-on-surface">
              Registrar llegada espontánea / cita
            </h3>
            <button
              type="button"
              onClick={() => setShowModal(false)}
              className="p-1 rounded hover:bg-light-surface-container-low text-light-on-surface-variant"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </header>

          <form onSubmit={handleCreate} className="flex flex-col gap-3">
            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] font-semibold">Nombre del paciente</span>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Ej. Ricardo Morales Soto"
                className="rounded-[8px] border border-light-outline-variant px-3 py-2 text-[14px]"
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-semibold">Folio</span>
                <input
                  type="text"
                  value={newFolio}
                  onChange={(e) => setNewFolio(e.target.value)}
                  className="rounded-[8px] border border-light-outline-variant px-3 py-2 font-mono text-[13px]"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-semibold">Hora asignada</span>
                <input
                  type="time"
                  value={newTime}
                  onChange={(e) => setNewTime(e.target.value)}
                  className="rounded-[8px] border border-light-outline-variant px-3 py-2 font-mono text-[13px]"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] font-semibold">Servicio</span>
              <select
                value={newService}
                onChange={(e) => setNewService(e.target.value as AppointmentSlot['service'])}
                className="rounded-[8px] border border-light-outline-variant px-3 py-2 text-[14px]"
              >
                <option value="Medicina Interna">Medicina Interna</option>
                <option value="Cardiología">Cardiología</option>
                <option value="Urgencias">Urgencias</option>
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] font-semibold">Motivo</span>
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
                disabled={submitting}
                onClick={() => setShowModal(false)}
                className="px-4 py-2 rounded-[8px] border border-light-outline-variant font-label text-[13px] font-semibold"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-[8px] bg-light-primary text-light-on-primary font-label text-[13px] font-semibold hover:bg-light-primary-container disabled:opacity-75"
              >
                {submitting && <ClinicalSpinner size="sm" />}
                <span>{submitting ? 'Registrando…' : 'Confirmar llegada'}</span>
              </button>
            </div>
          </form>
        </div>
      </AnimatedModal>
    </>
  );
};
