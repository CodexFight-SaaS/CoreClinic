import React, { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ActiveSession,
  AppointmentSlot,
  PatientRecord,
  ScreenId,
  StudyRecord,
} from '../types/clinical';
import { SmartImage } from '../components/SmartImage';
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

interface DashboardMedicoProps {
  session: ActiveSession;
  appointments: AppointmentSlot[];
  patients: PatientRecord[];
  studies: StudyRecord[];
  searchQuery: string;
  onOpenPatient: (folio: string) => void;
  onStartConsultation: (folio: string) => void;
  onUpdateAppointmentStatus: (id: string, status: AppointmentSlot['status']) => void;
  onAddAppointment: (apt: Omit<AppointmentSlot, 'id'>) => void;
  onUpdateStudyStatus: (id: string, status: StudyRecord['status']) => void;
  onNavigate: (screen: ScreenId) => void;
}

type QueueFilter = 'pendientes' | 'espera' | 'cerradas' | 'todas';

interface HourBlock {
  hour: string;
  label: string;
  baseCount: number;
  matchesTime: (time: string) => boolean;
}

const HOUR_BLOCKS: HourBlock[] = [
  { hour: '08:00', label: '08:00 – 09:59', baseCount: 1, matchesTime: (t) => t.startsWith('08') || t.startsWith('09') },
  { hour: '10:00', label: '10:00 – 11:59', baseCount: 1, matchesTime: (t) => t.startsWith('10') || t.startsWith('11') },
  { hour: '12:00', label: '12:00 – 13:59', baseCount: 2, matchesTime: (t) => t.startsWith('12') || t.startsWith('13') },
  { hour: '14:00', label: '14:00 – 15:59', baseCount: 2, matchesTime: (t) => t.startsWith('14') || t.startsWith('15') },
  { hour: '16:00', label: '16:00 – 17:59', baseCount: 1, matchesTime: (t) => t.startsWith('16') || t.startsWith('17') },
];

export const DashboardMedicoScreen: React.FC<DashboardMedicoProps> = ({
  session,
  appointments,
  patients,
  studies,
  searchQuery,
  onOpenPatient,
  onStartConsultation,
  onUpdateAppointmentStatus,
  onAddAppointment,
  onUpdateStudyStatus,
  onNavigate,
}) => {
  const { showToast } = useToast();
  const resultsRef = useRef<HTMLDivElement>(null);

  const [queueFilter, setQueueFilter] = useState<QueueFilter>('pendientes');
  const [selectedHour, setSelectedHour] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [busyRowId, setBusyRowId] = useState<string | null>(null);

  // Quick appointment modal
  const [showQuickApt, setShowQuickApt] = useState(false);
  const [quickPatientName, setQuickPatientName] = useState('');
  const [quickFolio, setQuickFolio] = useState('CF-1142');
  const [quickTime, setQuickTime] = useState('10:45');
  const [quickReason, setQuickReason] = useState('Seguimiento clínico en consultorio');
  const [savingApt, setSavingApt] = useState(false);

  // Study inspector modal
  const [activeStudy, setActiveStudy] = useState<StudyRecord | null>(null);
  const [markingStudy, setMarkingStudy] = useState(false);
  const [showAllStudies, setShowAllStudies] = useState(false);

  const todayAppointments = useMemo(
    () => appointments.filter((a) => a.day === 'VIE 20'),
    [appointments],
  );
  const q = searchQuery.trim().toLowerCase();

  const queueAppointments = useMemo(() => {
    return todayAppointments
      .filter((a) => {
        if (queueFilter === 'pendientes') return a.status !== 'Cerrada' && a.status !== 'Cancelada';
        if (queueFilter === 'espera') return a.status === 'En espera';
        if (queueFilter === 'cerradas') return a.status === 'Cerrada';
        return true;
      })
      .filter((a) => {
        if (!selectedHour) return true;
        const block = HOUR_BLOCKS.find((b) => b.hour === selectedHour);
        return block ? block.matchesTime(a.time) : true;
      })
      .filter((a) =>
        q
          ? a.patientName.toLowerCase().includes(q) ||
            a.folio.toLowerCase().includes(q) ||
            a.reason.toLowerCase().includes(q)
          : true,
      );
  }, [todayAppointments, queueFilter, selectedHour, q]);

  const waitingCount = todayAppointments.filter((a) => a.status === 'En espera').length;
  const closedCount = todayAppointments.filter((a) => a.status === 'Cerrada').length;
  const confirmedCount = todayAppointments.filter(
    (a) => a.status === 'Confirmado' || a.status === 'En espera' || a.status === 'Seguimiento',
  ).length;
  const availableStudies = studies.filter((s) => s.status === 'Disponible');
  const displayedStudies = showAllStudies ? studies.slice(0, 4) : availableStudies;

  const hourlyBars = useMemo(() => {
    const computed = HOUR_BLOCKS.map((block) => {
      const matched = todayAppointments.filter((a) => block.matchesTime(a.time));
      const count = block.baseCount + matched.length;
      return {
        ...block,
        matched,
        count,
      };
    });
    const maxCount = Math.max(...computed.map((c) => c.count), 1);
    return computed.map((c) => ({
      ...c,
      pct: Math.max(22, Math.round((c.count / maxCount) * 100)),
    }));
  }, [todayAppointments]);

  const selectedBlockData = useMemo(
    () => hourlyBars.find((b) => b.hour === selectedHour) ?? null,
    [hourlyBars, selectedHour],
  );

  const getPatientByFolio = (folio: string) => patients.find((p) => p.folio === folio);

  const shortDoctorName = useMemo(() => {
    const parts = session.name.split(' ');
    if (parts.length >= 3) return `${parts[0]} ${parts[2]}`;
    return session.name;
  }, [session.name]);

  const handleRefresh = () => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    window.setTimeout(() => {
      setIsRefreshing(false);
      showToast({
        variant: 'success',
        title: 'Jornada sincronizada',
        description: `${todayAppointments.length} citas de hoy y ${availableStudies.length} resultados por revisar.`,
      });
    }, 650);
  };

  const handleRowCheckIn = (apt: AppointmentSlot) => {
    setBusyRowId(apt.id);
    window.setTimeout(() => {
      onUpdateAppointmentStatus(apt.id, 'En espera');
      setBusyRowId(null);
    }, 360);
  };

  const handleStartRowConsult = (apt: AppointmentSlot) => {
    setBusyRowId(`consult-${apt.id}`);
    window.setTimeout(() => {
      onUpdateAppointmentStatus(apt.id, 'En consulta');
      setBusyRowId(null);
      onStartConsultation(apt.folio);
    }, 340);
  };

  const handleCreateQuickApt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickPatientName.trim() || savingApt) return;
    setSavingApt(true);
    window.setTimeout(() => {
      const hourRow: AppointmentSlot['hourRow'] = quickTime.startsWith('08')
        ? '08:00'
        : quickTime.startsWith('09')
          ? '09:00'
          : quickTime.startsWith('10')
            ? '10:00'
            : '11:00';
      onAddAppointment({
        day: 'VIE 20',
        hourRow,
        time: quickTime,
        folio: quickFolio.trim() || 'CF-1143',
        patientName: quickPatientName.trim(),
        shortLabel: `En espera · ${quickPatientName.trim().split(' ')[0]}`,
        service: 'Medicina Interna',
        physician: session.name,
        room: 'Consultorio 4',
        reason: quickReason.trim() || 'Valoración médica',
        status: 'En espera',
        checkedIn: true,
      });
      setSavingApt(false);
      setQuickPatientName('');
      setQuickFolio(`CF-${1143 + Math.floor(Math.random() * 45)}`);
      setShowQuickApt(false);
      setQueueFilter('pendientes');
    }, 450);
  };

  const handleReviewStudy = (study: StudyRecord) => {
    if (markingStudy) return;
    setMarkingStudy(true);
    window.setTimeout(() => {
      onUpdateStudyStatus(study.id, 'Revisado');
      setMarkingStudy(false);
      setActiveStudy(null);
    }, 420);
  };

  const badgeStyle = (status: AppointmentSlot['status']) => {
    switch (status) {
      case 'En espera':
        return 'bg-warning-container text-on-warning-container';
      case 'Confirmado':
        return 'bg-success-container text-on-success-container';
      case 'Seguimiento':
        return 'bg-info-container text-on-info-container';
      case 'En consulta':
        return 'bg-light-secondary-container text-light-primary';
      case 'Cerrada':
        return 'bg-success-container text-on-success-container';
      default:
        return 'bg-light-surface-container text-light-on-surface-variant';
    }
  };

  return (
    <>
      {/* Título de jornada */}
      <SectionReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-headline text-[28px] leading-[36px] font-bold text-light-on-surface tracking-[-0.4px]">
            Buen día, {shortDoctorName}
          </h1>
          <p className="font-body text-[14px] text-light-on-surface-variant">
            Viernes 20 de noviembre de 2026 · Consultorio 4 · {session.service} · Turno matutino (08:00–15:00)
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <motion.button
            type="button"
            disabled={isRefreshing}
            whileTap={{ scale: 0.98 }}
            onClick={handleRefresh}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low font-label text-[12px] font-semibold text-light-on-surface transition-colors whitespace-nowrap disabled:opacity-65"
          >
            {isRefreshing ? (
              <ClinicalSpinner size="sm" className="w-3.5 h-3.5 text-light-primary" />
            ) : (
              <span className="material-symbols-outlined text-[16px] text-light-primary">sync</span>
            )}
            <span>{isRefreshing ? 'Sincronizando…' : 'Sincronizar'}</span>
          </motion.button>
          <button
            type="button"
            onClick={() => onNavigate('agenda-clinica')}
            className="font-label text-[13px] font-semibold text-light-primary hover:underline flex items-center gap-1 whitespace-nowrap px-2 py-1"
          >
            <span>Ver agenda semanal completa</span>
            <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
          </button>
        </div>
      </SectionReveal>

      {/* KPIs interactivos del día */}
      <StaggerContainer
        as="section"
        delay={0.05}
        className="metric-grid grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 items-stretch"
      >
        <motion.button
          type="button"
          variants={staggerItemVariants}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.99 }}
          transition={{ duration: 0.16, ease: CLINICAL_EASE }}
          onClick={() => {
            setQueueFilter('todas');
            setSelectedHour(null);
            showToast({
              variant: 'info',
              title: 'Mostrando todas las citas de hoy',
              description: `${todayAppointments.length} citas programadas en tu consultorio.`,
            });
          }}
          className={`text-left bg-light-surface-container-lowest border rounded-[12px] p-6 flex flex-col gap-2 transition-colors ${
            queueFilter === 'todas'
              ? 'border-light-primary ring-1 ring-light-primary'
              : 'border-light-outline-variant hover:border-light-primary/60'
          }`}
        >
          <header className="w-full flex items-center justify-between">
            <span className="font-label text-[12px] font-semibold text-light-on-surface-variant">
              Citas de hoy
            </span>
            <span className="material-symbols-outlined text-[20px] text-light-primary">
              calendar_today
            </span>
          </header>
          <div className="w-full flex items-baseline justify-between gap-2">
            <p className="font-display text-[36px] leading-[44px] font-bold text-light-on-surface tabular-nums">
              {todayAppointments.length}
            </p>
            <span className="font-body text-[12px] text-light-on-surface-variant">
              {confirmedCount} activas
            </span>
          </div>
        </motion.button>

        <motion.button
          type="button"
          variants={staggerItemVariants}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.99 }}
          transition={{ duration: 0.16, ease: CLINICAL_EASE }}
          onClick={() => {
            const next: QueueFilter = queueFilter === 'espera' ? 'pendientes' : 'espera';
            setQueueFilter(next);
            setSelectedHour(null);
          }}
          className={`text-left bg-light-surface-container-lowest border rounded-[12px] p-6 flex flex-col gap-2 transition-colors ${
            queueFilter === 'espera'
              ? 'border-warning ring-1 ring-warning'
              : 'border-light-outline-variant hover:border-warning/60'
          }`}
        >
          <header className="w-full flex items-center justify-between">
            <span className="font-label text-[12px] font-semibold text-light-on-surface-variant">
              En sala de espera
            </span>
            <span className="material-symbols-outlined text-[20px] text-warning">schedule</span>
          </header>
          <div className="w-full flex items-baseline justify-between gap-2">
            <p className="font-display text-[36px] leading-[44px] font-bold text-light-on-surface tabular-nums">
              {waitingCount}
            </p>
            <span className="px-2 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-[11px] font-semibold whitespace-nowrap">
              Signos listos
            </span>
          </div>
        </motion.button>

        <motion.button
          type="button"
          variants={staggerItemVariants}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.99 }}
          transition={{ duration: 0.16, ease: CLINICAL_EASE }}
          onClick={() => {
            const next: QueueFilter = queueFilter === 'cerradas' ? 'pendientes' : 'cerradas';
            setQueueFilter(next);
            setSelectedHour(null);
          }}
          className={`text-left bg-light-surface-container-lowest border rounded-[12px] p-6 flex flex-col gap-2 transition-colors ${
            queueFilter === 'cerradas'
              ? 'border-success ring-1 ring-success'
              : 'border-light-outline-variant hover:border-success/60'
          }`}
        >
          <header className="w-full flex items-center justify-between">
            <span className="font-label text-[12px] font-semibold text-light-on-surface-variant">
              Consultas cerradas
            </span>
            <span className="material-symbols-outlined text-[20px] text-success">task_alt</span>
          </header>
          <div className="w-full flex items-baseline justify-between gap-2">
            <p className="font-display text-[36px] leading-[44px] font-bold text-light-on-surface tabular-nums">
              {closedCount}
            </p>
            <span className="font-body text-[12px] text-light-on-surface-variant">
              22 min promedio
            </span>
          </div>
        </motion.button>

        <motion.button
          type="button"
          variants={staggerItemVariants}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.99 }}
          transition={{ duration: 0.16, ease: CLINICAL_EASE }}
          onClick={() => {
            resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            if (availableStudies.length > 0) {
              setActiveStudy(availableStudies[0]);
            } else {
              showToast({
                variant: 'success',
                title: 'Todos los resultados revisados',
                description: 'No tienes estudios pendientes de validación hoy.',
              });
            }
          }}
          className="text-left bg-light-surface-container-lowest border border-light-outline-variant hover:border-info/60 rounded-[12px] p-6 flex flex-col gap-2 transition-colors"
        >
          <header className="w-full flex items-center justify-between">
            <span className="font-label text-[12px] font-semibold text-light-on-surface-variant">
              Resultados nuevos
            </span>
            <span className="material-symbols-outlined text-[20px] text-info">lab_profile</span>
          </header>
          <div className="w-full flex items-baseline justify-between gap-2">
            <p className="font-display text-[36px] leading-[44px] font-bold text-light-on-surface tabular-nums">
              {availableStudies.length}
            </p>
            <span className="px-2 py-0.5 rounded-full bg-info-container text-on-info-container font-label text-[11px] font-semibold whitespace-nowrap">
              {availableStudies.length > 0 ? 'Por revisar' : 'Al día'}
            </span>
          </div>
        </motion.button>
      </StaggerContainer>

      {/* Grilla principal: Próximos pacientes + Actividad por hora y Resultados */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Cola de pacientes */}
        <SectionReveal
          delay={0.14}
          className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-[12px] overflow-hidden"
        >
          <header className="px-6 py-4 border-b border-light-outline-variant flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-headline text-[18px] font-semibold text-light-on-surface">
                  Próximos pacientes
                </h2>
                <p className="font-body text-[12px] text-light-on-surface-variant">
                  Gestiona llegadas, consulta expedientes o inicia atención directa.
                </p>
              </div>
              <motion.button
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setShowQuickApt(true)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-[8px] border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low font-label text-[12px] font-semibold text-light-primary whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[16px]">add</span>
                <span>Cita rápida hoy</span>
              </motion.button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1 p-1 bg-light-surface-container-low rounded-[8px]">
                {(
                  [
                    { id: 'pendientes', label: 'Pendientes' },
                    { id: 'espera', label: 'En espera' },
                    { id: 'cerradas', label: 'Cerradas' },
                    { id: 'todas', label: 'Todas' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setQueueFilter(tab.id)}
                    className={`px-2.5 py-1 rounded-[6px] font-label text-[11px] font-semibold transition-colors whitespace-nowrap ${
                      queueFilter === tab.id
                        ? 'bg-light-surface-container-lowest text-light-primary shadow-xs'
                        : 'text-light-on-surface-variant hover:text-light-on-surface'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {selectedHour && (
                <button
                  type="button"
                  onClick={() => setSelectedHour(null)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-light-secondary-container text-light-primary font-mono text-[11px] font-semibold"
                >
                  <span>Bloque {selectedHour}</span>
                  <span className="material-symbols-outlined text-[14px]">close</span>
                </button>
              )}
            </div>
          </header>

          {isRefreshing ? (
            <ClinicalSkeletonList rows={3} />
          ) : (
            <StaggerContainer delay={0.06} className="divide-y divide-light-outline-variant">
              {queueAppointments.length === 0 ? (
                <div className="p-8 text-center flex flex-col items-center gap-2">
                  <span className="material-symbols-outlined text-[28px] text-light-outline">
                    event_available
                  </span>
                  <p className="font-body text-[14px] text-light-on-surface-variant">
                    No hay pacientes en esta vista con los filtros actuales.
                  </p>
                  {(queueFilter !== 'pendientes' || selectedHour) && (
                    <button
                      type="button"
                      onClick={() => {
                        setQueueFilter('pendientes');
                        setSelectedHour(null);
                      }}
                      className="font-label text-[12px] font-semibold text-light-primary hover:underline mt-1"
                    >
                      Restablecer filtros de cola
                    </button>
                  )}
                </div>
              ) : (
                queueAppointments.map((apt) => {
                  const patient = getPatientByFolio(apt.folio);
                  const isBusyCheckIn = busyRowId === apt.id;
                  const isBusyConsult = busyRowId === `consult-${apt.id}`;
                  return (
                    <motion.div
                      key={apt.id}
                      layout
                      variants={rowItemVariants}
                      className="p-4 hover:bg-light-surface-container-low transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        {patient?.avatarUrl ? (
                          <SmartImage
                            src={patient.avatarUrl}
                            fallbackSrc={patient.fallbackAvatarUrl}
                            alt={apt.patientName}
                            initials={patient.initials}
                            className="w-11 h-11 rounded-full object-cover border border-light-outline-variant shrink-0"
                          />
                        ) : (
                          <span className="w-11 h-11 rounded-full bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center font-label text-[14px] font-semibold shrink-0">
                            {patient?.initials ?? apt.patientName.slice(0, 2).toUpperCase()}
                          </span>
                        )}
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-[13px] font-medium text-light-primary tabular-nums">
                              {apt.time}
                            </span>
                            <p className="font-title text-[15px] font-semibold text-light-on-surface truncate">
                              {apt.patientName}
                            </p>
                            <span
                              className={`px-2 py-0.5 rounded-full font-label text-[11px] font-semibold whitespace-nowrap ${badgeStyle(
                                apt.status,
                              )}`}
                            >
                              {apt.status}
                            </span>
                          </div>
                          <p className="font-body text-[12px] text-light-on-surface-variant sm:truncate">
                            Folio <span className="font-mono">{apt.folio}</span> · {apt.reason}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 flex-wrap">
                        {(apt.status === 'Confirmado' || apt.status === 'Seguimiento') && (
                          <motion.button
                            type="button"
                            disabled={isBusyCheckIn}
                            whileTap={{ scale: 0.97 }}
                            onClick={() => handleRowCheckIn(apt)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[8px] bg-warning-container text-on-warning-container font-label text-[12px] font-semibold hover:opacity-90 transition-opacity whitespace-nowrap disabled:opacity-60"
                          >
                            {isBusyCheckIn && <ClinicalSpinner size="sm" className="w-3 h-3" />}
                            <span>A sala</span>
                          </motion.button>
                        )}
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.97 }}
                          onClick={() => onOpenPatient(apt.folio)}
                          className="px-3 py-1.5 rounded-[8px] bg-light-surface-container-lowest border border-light-outline-variant font-label text-[12px] font-semibold text-light-on-surface hover:bg-light-surface-container transition-colors whitespace-nowrap"
                        >
                          Expediente
                        </motion.button>
                        {apt.status !== 'Cerrada' && (
                          <motion.button
                            type="button"
                            disabled={isBusyConsult}
                            whileHover={{ y: -1 }}
                            whileTap={{ scale: 0.97 }}
                            onClick={() => handleStartRowConsult(apt)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] bg-light-primary text-light-on-primary font-label text-[12px] font-semibold hover:bg-light-primary-container transition-colors whitespace-nowrap disabled:opacity-75"
                          >
                            {isBusyConsult && <ClinicalSpinner size="sm" className="w-3 h-3" />}
                            <span>{isBusyConsult ? 'Abriendo…' : 'Atender'}</span>
                          </motion.button>
                        )}
                      </div>
                    </motion.div>
                  );
                })
              )}
            </StaggerContainer>
          )}
        </SectionReveal>

        {/* Columna derecha: Actividad por hora + Resultados disponibles */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <SectionReveal
            delay={0.18}
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded-[12px] p-6 flex flex-col gap-4"
          >
            <header className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-headline text-[18px] font-semibold text-light-on-surface">
                  Actividad por hora
                </h2>
                <p className="font-body text-[12px] text-light-on-surface-variant">
                  Haz clic en una barra para filtrar la cola por horario.
                </p>
              </div>
              <span className="font-mono text-[11px] text-light-on-surface-variant whitespace-nowrap">
                Hoy · {todayAppointments.length + 7} slots
              </span>
            </header>

            <div className="grid grid-cols-5 gap-2.5 items-end h-36 pt-4">
              {hourlyBars.map((slot, idx) => {
                const isSelected = selectedHour === slot.hour;
                return (
                  <button
                    key={slot.hour}
                    type="button"
                    onClick={() => setSelectedHour(isSelected ? null : slot.hour)}
                    className="flex flex-col items-center gap-1.5 h-full justify-end group focus:outline-none"
                    title={`${slot.label}: ${slot.count} citas`}
                  >
                    <span
                      className={`font-mono text-[10px] tabular-nums transition-opacity ${
                        isSelected
                          ? 'text-light-primary font-semibold opacity-100'
                          : 'text-light-on-surface-variant opacity-60 group-hover:opacity-100'
                      }`}
                    >
                      {slot.count}
                    </span>
                    <motion.div
                      initial={{ scaleY: 0, opacity: 0.4 }}
                      animate={{ scaleY: 1, opacity: 1 }}
                      transition={{
                        duration: 0.42,
                        delay: 0.22 + idx * 0.06,
                        ease: CLINICAL_EASE,
                      }}
                      style={{ height: `${slot.pct}%`, transformOrigin: 'bottom' }}
                      className={`w-full rounded-t-[6px] transition-colors ${
                        isSelected
                          ? 'bg-light-primary ring-2 ring-light-primary/30'
                          : slot.matched.length > 0
                            ? 'bg-light-primary/80 group-hover:bg-light-primary'
                            : 'bg-light-secondary-container group-hover:bg-light-primary/60'
                      }`}
                    />
                    <span
                      className={`font-mono text-[11px] tabular-nums ${
                        isSelected
                          ? 'text-light-primary font-semibold'
                          : 'text-light-on-surface-variant'
                      }`}
                    >
                      {slot.hour}
                    </span>
                  </button>
                );
              })}
            </div>

            <AnimatePresence>
              {selectedBlockData && (
                <motion.div
                  key={selectedBlockData.hour}
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.18, ease: CLINICAL_EASE }}
                  className="p-3 rounded-[8px] bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between gap-2"
                >
                  <div>
                    <p className="font-label text-[12px] font-semibold text-light-on-surface">
                      Franja {selectedBlockData.label}
                    </p>
                    <p className="font-body text-[11px] text-light-on-surface-variant">
                      {selectedBlockData.matched.length > 0
                        ? `${selectedBlockData.matched.length} cita(s) activas en tu cola · ${selectedBlockData.count} totales en turno`
                        : `${selectedBlockData.count} cita(s) programadas en historial del turno`}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedHour(null)}
                    className="font-label text-[11px] font-semibold text-light-primary hover:underline whitespace-nowrap"
                  >
                    Ver todas
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </SectionReveal>

          <div ref={resultsRef}>
            <SectionReveal
              delay={0.22}
              className="bg-light-surface-container-lowest border border-light-outline-variant rounded-[12px] p-6 flex flex-col gap-4"
            >
              <header className="flex items-center justify-between gap-2">
                <h2 className="font-headline text-[18px] font-semibold text-light-on-surface">
                  Resultados disponibles
                </h2>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-full bg-info-container text-on-info-container font-label text-[11px] font-semibold">
                    {availableStudies.length} nuevos
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowAllStudies((v) => !v)}
                    className="font-label text-[11px] font-semibold text-light-on-surface-variant hover:text-light-primary"
                  >
                    {showAllStudies ? 'Solo nuevos' : 'Ver todos'}
                  </button>
                </div>
              </header>

              {displayedStudies.length === 0 ? (
                <div className="p-4 rounded-[8px] bg-success-container/60 text-on-success-container flex items-center gap-2.5">
                  <span className="material-symbols-outlined text-[18px]">check_circle</span>
                  <p className="font-body text-[12px]">
                    Todos los resultados disponibles han sido revisados y validados.
                  </p>
                </div>
              ) : (
                <StaggerContainer delay={0.08} className="flex flex-col gap-2">
                  {displayedStudies.map((study) => (
                    <motion.button
                      key={study.id}
                      type="button"
                      layout
                      variants={rowItemVariants}
                      whileHover={{ x: 2 }}
                      whileTap={{ scale: 0.99 }}
                      onClick={() => setActiveStudy(study)}
                      className="w-full text-left p-3 rounded-[8px] border border-light-outline-variant hover:bg-light-surface-container-low transition-colors flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-label text-[13px] font-semibold text-light-on-surface truncate">
                            {study.name}
                          </p>
                          {study.status === 'Revisado' && (
                            <span className="px-1.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-[10px] font-semibold">
                              Revisado
                            </span>
                          )}
                        </div>
                        <p className="font-body text-[12px] text-light-on-surface-variant truncate">
                          {study.patientFolio} · {study.patientName}
                        </p>
                      </div>
                      <span className="material-symbols-outlined text-[18px] text-light-primary shrink-0">
                        visibility
                      </span>
                    </motion.button>
                  ))}
                </StaggerContainer>
              )}

              <button
                type="button"
                onClick={() => onNavigate('ordenes-prescripciones')}
                className="text-left font-label text-[12px] font-semibold text-light-primary hover:underline"
              >
                Ver todas las órdenes y recetas →
              </button>
            </SectionReveal>
          </div>
        </div>
      </section>

      {/* Modal: Cita rápida en el turno de hoy */}
      <AnimatedModal label="Cita rápida" open={showQuickApt} onClose={() => !savingApt && setShowQuickApt(false)}>
        <div className="w-full bg-light-surface-container-lowest border border-light-outline-variant rounded-[16px] p-6 flex flex-col gap-4 shadow-lg">
          <header className="flex items-center justify-between">
            <div>
              <h3 className="font-headline text-[18px] font-semibold text-light-on-surface">
                Agregar paciente a la cola de hoy
              </h3>
              <p className="font-mono text-[12px] text-light-primary">
                VIE 20 · Consultorio 4 · {session.name}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowQuickApt(false)}
              className="p-1 rounded hover:bg-light-surface-container-low text-light-on-surface-variant"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </header>

          <form onSubmit={handleCreateQuickApt} className="flex flex-col gap-3">
            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] font-semibold">Nombre del paciente</span>
              <input
                type="text"
                required
                value={quickPatientName}
                onChange={(e) => setQuickPatientName(e.target.value)}
                placeholder="Ej. Patricia Guzmán Flores"
                className="rounded-[8px] border border-light-outline-variant px-3 py-2 text-[14px]"
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-semibold">Folio clínico</span>
                <input
                  type="text"
                  value={quickFolio}
                  onChange={(e) => setQuickFolio(e.target.value)}
                  className="rounded-[8px] border border-light-outline-variant px-3 py-2 font-mono text-[13px]"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-semibold">Hora</span>
                <input
                  type="time"
                  value={quickTime}
                  onChange={(e) => setQuickTime(e.target.value)}
                  className="rounded-[8px] border border-light-outline-variant px-3 py-2 font-mono text-[13px]"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] font-semibold">Motivo de consulta</span>
              <input
                type="text"
                value={quickReason}
                onChange={(e) => setQuickReason(e.target.value)}
                className="rounded-[8px] border border-light-outline-variant px-3 py-2 text-[14px]"
              />
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={savingApt}
                onClick={() => setShowQuickApt(false)}
                className="px-4 py-2 rounded-[8px] border border-light-outline-variant font-label text-[13px] font-semibold"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={savingApt}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-[8px] bg-light-primary text-light-on-primary font-label text-[13px] font-semibold hover:bg-light-primary-container disabled:opacity-75"
              >
                {savingApt && <ClinicalSpinner size="sm" />}
                <span>{savingApt ? 'Agendando…' : 'Agregar a cola'}</span>
              </button>
            </div>
          </form>
        </div>
      </AnimatedModal>

      {/* Modal: Inspector rápido de resultado de laboratorio/estudio */}
      <AnimatedModal label="Resultado de estudio" open={Boolean(activeStudy)} onClose={() => !markingStudy && setActiveStudy(null)}>
        {activeStudy && (
          <div className="w-full bg-light-surface-container-lowest border border-light-outline-variant rounded-[16px] p-6 flex flex-col gap-4 shadow-lg">
            <header className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[12px] font-semibold text-light-primary">
                    {activeStudy.patientFolio}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-info-container text-on-info-container font-label text-[11px] font-semibold">
                    {activeStudy.category} · {activeStudy.status}
                  </span>
                </div>
                <h3 className="font-headline text-[19px] font-bold text-light-on-surface mt-1">
                  {activeStudy.name}
                </h3>
                <p className="font-body text-[13px] text-light-on-surface-variant">
                  Paciente: {activeStudy.patientName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveStudy(null)}
                className="p-1 rounded hover:bg-light-surface-container-low text-light-on-surface-variant"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </header>

            <div className="p-4 rounded-[10px] bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-1.5">
              <span className="font-label text-[11px] font-semibold text-light-on-surface-variant uppercase tracking-wider">
                Resumen de hallazgos clínicos
              </span>
              <p className="font-body text-[14px] leading-relaxed text-light-on-surface">
                {activeStudy.summary}
              </p>
              <p className="font-mono text-[11px] text-light-on-surface-variant pt-1">
                Emitido {activeStudy.date} · Solicitó {activeStudy.orderedBy} · Prioridad {activeStudy.priority}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  const folio = activeStudy.patientFolio;
                  setActiveStudy(null);
                  onOpenPatient(folio);
                }}
                className="px-3.5 py-2 rounded-[8px] border border-light-outline-variant font-label text-[13px] font-semibold text-light-on-surface hover:bg-light-surface-container-low"
              >
                Abrir expediente
              </button>
              {activeStudy.status === 'Disponible' && (
                <button
                  type="button"
                  disabled={markingStudy}
                  onClick={() => handleReviewStudy(activeStudy)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-[8px] bg-light-primary text-light-on-primary font-label text-[13px] font-semibold hover:bg-light-primary-container disabled:opacity-75"
                >
                  {markingStudy ? (
                    <ClinicalSpinner size="sm" />
                  ) : (
                    <span className="material-symbols-outlined text-[16px]">task_alt</span>
                  )}
                  <span>{markingStudy ? 'Validando…' : 'Marcar como revisado'}</span>
                </button>
              )}
            </div>
          </div>
        )}
      </AnimatedModal>
    </>
  );
};
