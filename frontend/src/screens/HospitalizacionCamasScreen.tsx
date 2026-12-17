import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { BedStatus, HospitalBed } from '../types/clinical';
import {
  CLINICAL_EASE,
  SectionReveal,
  StaggerContainer,
  staggerItemVariants,
} from '../components/MotionPrimitives';
import { ClinicalSpinner } from '../components/FeedbackSystem';

interface HospitalizacionCamasProps {
  beds: HospitalBed[];
  searchQuery: string;
  onUpdateBed: (bedId: string, patch: Partial<HospitalBed>) => void;
  onOpenPatient: (folio: string) => void;
}

export const HospitalizacionCamasScreen: React.FC<HospitalizacionCamasProps> = ({
  beds,
  searchQuery,
  onUpdateBed,
  onOpenPatient,
}) => {
  const [floorFilter, setFloorFilter] = useState<'Todos' | HospitalBed['floor']>('Todos');
  const [statusFilter, setStatusFilter] = useState<'Todos' | BedStatus>('Todos');
  const [selectedBedId, setSelectedBedId] = useState<string>(beds[3]?.id ?? beds[0].id);
  const [busyAction, setBusyAction] = useState(false);

  const [admitName, setAdmitName] = useState('');
  const [admitFolio, setAdmitFolio] = useState('CF-1064');
  const [admitDiag, setAdmitDiag] = useState('');
  const [admitPhysician, setAdmitPhysician] = useState('Dr. Alejandro Morales');

  const q = searchQuery.trim().toLowerCase();

  const filteredBeds = beds.filter((b) => {
    const matchFloor = floorFilter === 'Todos' || b.floor === floorFilter;
    const matchStatus = statusFilter === 'Todos' || b.status === statusFilter;
    const matchQ =
      !q ||
      b.code.toLowerCase().includes(q) ||
      (b.patientName?.toLowerCase().includes(q) ?? false) ||
      (b.folio?.toLowerCase().includes(q) ?? false);
    return matchFloor && matchStatus && matchQ;
  });

  const selectedBed = beds.find((b) => b.id === selectedBedId) ?? beds[0];

  const counts = {
    ocupadas: beds.filter((b) => b.status === 'Ocupada').length,
    disponibles: beds.filter((b) => b.status === 'Disponible').length,
    limpieza: beds.filter((b) => b.status === 'Limpieza').length,
    reservadas: beds.filter((b) => b.status === 'Reservada').length,
  };

  const occupancyPct = Math.round((counts.ocupadas / beds.length) * 100);

  const statusBadge = (status: BedStatus) => {
    switch (status) {
      case 'Ocupada':
        return 'bg-light-secondary-container text-light-primary';
      case 'Disponible':
        return 'bg-success-container text-on-success-container';
      case 'Limpieza':
        return 'bg-warning-container text-on-warning-container';
      case 'Reservada':
        return 'bg-info-container text-on-info-container';
    }
  };

  const runBedAction = (fn: () => void) => {
    if (busyAction) return;
    setBusyAction(true);
    window.setTimeout(() => {
      fn();
      setBusyAction(false);
    }, 420);
  };

  const handleAdmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!admitName.trim() || busyAction) return;
    runBedAction(() => {
      onUpdateBed(selectedBed.id, {
        status: 'Ocupada',
        patientName: admitName.trim(),
        folio: admitFolio.trim() || 'CF-1135',
        diagnosis: admitDiag.trim() || 'Ingreso hospitalario en observación',
        physician: admitPhysician,
        admissionTime: '20 nov · 09:45',
        observation: 'Paciente ingresado a cama asignada. Signos vitales estables.',
      });
      setAdmitName('');
      setAdmitDiag('');
    });
  };

  return (
    <>
      <SectionReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-headline text-[28px] leading-[36px] font-bold text-light-on-surface tracking-[-0.4px]">
            Hospitalización y censo de camas
          </h1>
          <p className="font-body text-[14px] text-light-on-surface-variant">
            Hospital General San Ángel · Ocupación actual {occupancyPct}% ({counts.ocupadas} de{' '}
            {beds.length} camas)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-light-surface-container-low border border-light-outline-variant rounded-[8px]">
          {(
            [
              'Todos',
              'Piso 1 · Medicina Interna',
              'Piso 2 · Cirugía General',
              'UCI · Terapia Intensiva',
            ] as const
          ).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFloorFilter(f)}
              className={`px-3 py-1 rounded-[6px] font-label text-[12px] font-semibold transition-colors whitespace-nowrap ${
                floorFilter === f
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              {f === 'Todos' ? 'Todos' : f.split(' · ')[0]}
            </button>
          ))}
        </div>
      </SectionReveal>

      {/* KPIs Censo (filtran por estado de cama) */}
      <StaggerContainer
        as="section"
        delay={0.05}
        className="grid grid-cols-2 lg:grid-cols-4 gap-4"
      >
        {(
          [
            { label: 'Camas ocupadas', status: 'Ocupada' as BedStatus, value: counts.ocupadas, color: 'text-light-primary' },
            { label: 'Disponibles', status: 'Disponible' as BedStatus, value: counts.disponibles, color: 'text-success' },
            { label: 'En limpieza', status: 'Limpieza' as BedStatus, value: counts.limpieza, color: 'text-warning' },
            { label: 'Reservadas', status: 'Reservada' as BedStatus, value: counts.reservadas, color: 'text-info' },
          ] as const
        ).map((kpi) => {
          const active = statusFilter === kpi.status;
          return (
            <motion.button
              key={kpi.label}
              type="button"
              variants={staggerItemVariants}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.99 }}
              transition={{ duration: 0.16, ease: CLINICAL_EASE }}
              onClick={() => setStatusFilter(active ? 'Todos' : kpi.status)}
              className={`text-left bg-light-surface-container-lowest border rounded-[12px] p-4 flex flex-col gap-1 transition-colors ${
                active
                  ? 'border-light-primary ring-1 ring-light-primary'
                  : 'border-light-outline-variant hover:border-light-primary/60'
              }`}
            >
              <span className="font-label text-[12px] font-semibold text-light-on-surface-variant">
                {kpi.label}
              </span>
              <p className={`font-display text-[28px] font-bold tabular-nums ${kpi.color}`}>
                {kpi.value}
              </p>
            </motion.button>
          );
        })}
      </StaggerContainer>

      {/* Grilla de camas + Panel lateral de gestión */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <StaggerContainer
          delay={0.1}
          className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5"
        >
          {filteredBeds.map((bed) => {
            const selected = bed.id === selectedBed.id;
            return (
              <motion.button
                key={bed.id}
                type="button"
                layout
                variants={staggerItemVariants}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.985 }}
                transition={{ duration: 0.18, ease: CLINICAL_EASE }}
                onClick={() => setSelectedBedId(bed.id)}
                className={`text-left bg-light-surface-container-lowest rounded-[12px] p-4 flex flex-col justify-between gap-3 border transition-colors ${
                  selected
                    ? 'border-light-primary ring-1 ring-light-primary'
                    : 'border-light-outline-variant hover:border-light-primary/60'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[13px] font-semibold text-light-on-surface">
                    {bed.code}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full font-label text-[11px] font-semibold whitespace-nowrap ${statusBadge(
                      bed.status,
                    )}`}
                  >
                    {bed.status}
                  </span>
                </div>

                <div className="min-h-[44px]">
                  {bed.patientName ? (
                    <>
                      <p className="font-title text-[14px] font-semibold text-light-on-surface truncate">
                        {bed.patientName}
                      </p>
                      <p className="font-body text-[12px] text-light-on-surface-variant truncate">
                        <span className="font-mono">{bed.folio}</span> · {bed.diagnosis}
                      </p>
                    </>
                  ) : (
                    <p className="font-body text-[12px] text-light-on-surface-variant">
                      {bed.observation ?? 'Lista para ingreso inmediato'}
                    </p>
                  )}
                </div>

                <p className="font-label text-[11px] text-light-on-surface-variant border-t border-light-outline-variant pt-2 truncate">
                  {bed.floor}
                </p>
              </motion.button>
            );
          })}
        </StaggerContainer>

        {/* Inspector animado de cama seleccionada */}
        <aside className="lg:col-span-4 sticky top-20">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${selectedBed.id}-${selectedBed.status}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: CLINICAL_EASE }}
              className="bg-light-surface-container-lowest border border-light-outline-variant rounded-[12px] p-6 flex flex-col gap-4"
            >
              <header className="flex items-center justify-between gap-2">
                <div>
                  <p className="font-mono text-[12px] font-semibold text-light-primary">
                    {selectedBed.code}
                  </p>
                  <h2 className="font-headline text-[18px] font-semibold text-light-on-surface">
                    {selectedBed.floor}
                  </h2>
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full font-label text-[11px] font-semibold ${statusBadge(
                    selectedBed.status,
                  )}`}
                >
                  {selectedBed.status}
                </span>
              </header>

              {selectedBed.status === 'Ocupada' && (
                <div className="flex flex-col gap-3">
                  <div className="p-3.5 rounded-[8px] bg-light-surface-container-low flex flex-col gap-1">
                    <p className="font-title text-[15px] font-semibold text-light-on-surface">
                      {selectedBed.patientName}
                    </p>
                    <p className="font-mono text-[12px] text-light-primary">
                      {selectedBed.folio} · Ingreso {selectedBed.admissionTime}
                    </p>
                    <p className="font-body text-[13px] text-light-on-surface-variant mt-1">
                      {selectedBed.diagnosis}
                    </p>
                  </div>

                  <div>
                    <p className="font-label text-[11px] font-semibold text-light-on-surface-variant uppercase">
                      Médico tratante
                    </p>
                    <p className="font-body text-[14px] text-light-on-surface">
                      {selectedBed.physician}
                    </p>
                  </div>

                  <div>
                    <p className="font-label text-[11px] font-semibold text-light-on-surface-variant uppercase">
                      Nota de evolución de enfermería
                    </p>
                    <p className="font-body text-[13px] text-light-on-surface-variant mt-0.5">
                      {selectedBed.observation}
                    </p>
                  </div>

                  <div className="flex flex-col gap-2 pt-2 border-t border-light-outline-variant">
                    {selectedBed.folio && (
                      <button
                        type="button"
                        onClick={() => onOpenPatient(selectedBed.folio!)}
                        className="w-full px-4 py-2 rounded-[8px] border border-light-outline-variant font-label text-[13px] font-semibold text-light-on-surface hover:bg-light-surface-container-low"
                      >
                        Ver expediente del paciente
                      </button>
                    )}
                    <motion.button
                      type="button"
                      disabled={busyAction}
                      whileTap={{ scale: 0.98 }}
                      onClick={() =>
                        runBedAction(() =>
                          onUpdateBed(selectedBed.id, {
                            status: 'Limpieza',
                            patientName: undefined,
                            folio: undefined,
                            diagnosis: undefined,
                            physician: undefined,
                            admissionTime: undefined,
                            observation: 'Alta médica registrada. Desinfección solicitada.',
                          }),
                        )
                      }
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-[8px] bg-light-primary text-light-on-primary font-label text-[13px] font-semibold hover:bg-light-primary-container disabled:opacity-75"
                    >
                      {busyAction && <ClinicalSpinner size="sm" />}
                      <span>{busyAction ? 'Procesando alta…' : 'Registrar alta y pasar a limpieza'}</span>
                    </motion.button>
                  </div>
                </div>
              )}

              {selectedBed.status === 'Limpieza' && (
                <div className="flex flex-col gap-3">
                  <p className="font-body text-[13px] text-light-on-surface-variant">
                    {selectedBed.observation ?? 'Desinfección terminal en curso por intendencia.'}
                  </p>
                  <motion.button
                    type="button"
                    disabled={busyAction}
                    whileTap={{ scale: 0.98 }}
                    onClick={() =>
                      runBedAction(() =>
                        onUpdateBed(selectedBed.id, {
                          status: 'Disponible',
                          observation: undefined,
                        }),
                      )
                    }
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-[8px] bg-success text-on-success font-label text-[13px] font-semibold disabled:opacity-75"
                  >
                    {busyAction && <ClinicalSpinner size="sm" />}
                    <span>
                      {busyAction ? 'Actualizando cama…' : 'Confirmar cama sanitizada (Disponible)'}
                    </span>
                  </motion.button>
                </div>
              )}

              {(selectedBed.status === 'Disponible' || selectedBed.status === 'Reservada') && (
                <form onSubmit={handleAdmit} className="flex flex-col gap-3">
                  {selectedBed.observation && (
                    <p className="p-3 rounded-[8px] bg-info-container text-on-info-container font-body text-[12px]">
                      {selectedBed.observation}
                    </p>
                  )}
                  <p className="font-label text-[12px] font-semibold text-light-on-surface">
                    Asignar ingreso a {selectedBed.code}
                  </p>
                  <input
                    type="text"
                    required
                    value={admitName}
                    onChange={(e) => setAdmitName(e.target.value)}
                    placeholder="Nombre del paciente"
                    className="rounded-[8px] border border-light-outline-variant px-3 py-2 text-[13px]"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={admitFolio}
                      onChange={(e) => setAdmitFolio(e.target.value)}
                      placeholder="Folio CF-"
                      className="rounded-[8px] border border-light-outline-variant px-3 py-2 font-mono text-[12px]"
                    />
                    <input
                      type="text"
                      value={admitPhysician}
                      onChange={(e) => setAdmitPhysician(e.target.value)}
                      placeholder="Médico"
                      className="rounded-[8px] border border-light-outline-variant px-3 py-2 text-[12px]"
                    />
                  </div>
                  <input
                    type="text"
                    value={admitDiag}
                    onChange={(e) => setAdmitDiag(e.target.value)}
                    placeholder="Diagnóstico de ingreso"
                    className="rounded-[8px] border border-light-outline-variant px-3 py-2 text-[13px]"
                  />
                  <motion.button
                    type="submit"
                    disabled={busyAction}
                    whileHover={busyAction ? undefined : { y: -1 }}
                    whileTap={busyAction ? undefined : { scale: 0.98 }}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-[8px] bg-light-primary text-light-on-primary font-label text-[13px] font-semibold hover:bg-light-primary-container disabled:opacity-75"
                  >
                    {busyAction && <ClinicalSpinner size="sm" />}
                    <span>{busyAction ? 'Asignando cama…' : 'Confirmar asignación de cama'}</span>
                  </motion.button>
                </form>
              )}
            </motion.div>
          </AnimatePresence>
        </aside>
      </section>
    </>
  );
};
