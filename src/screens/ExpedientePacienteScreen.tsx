import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  PatientRecord,
  PrescriptionRecord,
  ScreenId,
  StudyRecord,
} from '../types/clinical';
import { SmartImage } from '../components/SmartImage';
import {
  CLINICAL_EASE,
  SectionReveal,
  StaggerContainer,
  rowItemVariants,
  staggerItemVariants,
} from '../components/MotionPrimitives';

interface ExpedientePacienteProps {
  patients: PatientRecord[];
  selectedFolio: string;
  onSelectFolio: (folio: string) => void;
  studies: StudyRecord[];
  prescriptions: PrescriptionRecord[];
  onStartConsultation: (folio: string) => void;
  onNavigate: (screen: ScreenId) => void;
}

export const ExpedientePacienteScreen: React.FC<ExpedientePacienteProps> = ({
  patients,
  selectedFolio,
  onSelectFolio,
  studies,
  prescriptions,
  onStartConsultation,
  onNavigate,
}) => {
  const [activeTab, setActiveTab] = useState<'resumen' | 'consultas' | 'estudios' | 'recetas'>('resumen');

  const patient = patients.find((p) => p.folio === selectedFolio) ?? patients[0];
  const patientStudies = studies.filter((s) => s.patientFolio === patient.folio);
  const patientRx = prescriptions.filter((r) => r.patientFolio === patient.folio);

  return (
    <>
      {/* Selector rápido de expedientes */}
      <SectionReveal className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="font-label text-[12px] font-semibold text-light-on-surface-variant mr-1">
            Expediente activo:
          </span>
          {patients.map((p) => {
            const active = p.folio === patient.folio;
            return (
              <motion.button
                key={p.folio}
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onSelectFolio(p.folio)}
                className={`px-3 py-1 rounded-[8px] font-label text-[12px] font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                <span className="font-mono mr-1">{p.folio}</span> · {p.shortName.split(' ')[0]}
              </motion.button>
            );
          })}
        </div>
      </SectionReveal>

      {/* Ficha de cabecera del paciente */}
      <motion.section
        key={patient.folio}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.26, ease: CLINICAL_EASE }}
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-[12px] p-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div className="flex items-center gap-4 min-w-0">
          {patient.avatarUrl ? (
            <SmartImage
              src={patient.avatarUrl}
              fallbackSrc={patient.fallbackAvatarUrl}
              alt={patient.fullName}
              initials={patient.initials}
              className="w-16 h-16 rounded-full object-cover border border-light-outline-variant shrink-0"
            />
          ) : (
            <span className="w-16 h-16 rounded-full bg-light-secondary-container text-light-primary flex items-center justify-center font-headline text-[20px] font-bold shrink-0">
              {patient.initials}
            </span>
          )}
          <div className="flex flex-col gap-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-headline text-[22px] leading-[28px] font-bold text-light-on-surface tracking-[-0.3px]">
                {patient.fullName}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-primary font-mono text-[11px] font-semibold">
                {patient.folio}
              </span>
              {patient.allergy && (
                <span className="px-2.5 py-0.5 rounded-full bg-light-error-container text-light-on-error-container font-label text-[11px] font-semibold flex items-center gap-1 whitespace-nowrap">
                  <span className="material-symbols-outlined text-[14px]">warning</span>
                  Alergia: {patient.allergy}
                </span>
              )}
            </div>
            <p className="font-body text-[14px] text-light-on-surface-variant">
              {patient.age} años · {patient.sex} · CURP{' '}
              <span className="font-mono text-[12px]">{patient.curp}</span> · Grupo sanguíneo{' '}
              <span className="font-mono text-[12px]">{patient.bloodType}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('ordenes-prescripciones')}
            className="px-3.5 py-2 rounded-[8px] border border-light-outline-variant bg-light-surface-container-lowest font-label text-[13px] font-semibold text-light-on-surface hover:bg-light-surface-container-low whitespace-nowrap"
          >
            Órdenes y recetas
          </button>
          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onStartConsultation(patient.folio)}
            className="px-4 py-2 rounded-[8px] bg-light-primary text-light-on-primary font-label text-[13px] font-semibold hover:bg-light-primary-container transition-colors whitespace-nowrap"
          >
            Abrir consulta
          </motion.button>
        </div>
      </motion.section>

      {/* Pestañas del expediente con indicador animado */}
      <div className="border-b border-light-outline-variant flex items-center gap-6 overflow-x-auto" role="tablist">
        {(
          [
            { id: 'resumen', label: 'Resumen clínico' },
            { id: 'consultas', label: `Consultas previas (${patient.consultations.length})` },
            { id: 'estudios', label: `Estudios y resultados (${patientStudies.length})` },
            { id: 'recetas', label: `Recetas (${patientRx.length})` },
          ] as const
        ).map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`relative pb-2.5 font-label text-[14px] font-semibold transition-colors whitespace-nowrap ${
                active
                  ? 'text-light-primary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              {tab.label}
              {active && (
                <motion.span
                  layoutId="expediente-tab-underline"
                  transition={{ duration: 0.22, ease: CLINICAL_EASE }}
                  className="absolute left-0 right-0 bottom-0 h-0.5 bg-light-primary"
                />
              )}
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        {/* Panel Resumen */}
        {activeTab === 'resumen' && (
          <motion.section
            key={`resumen-${patient.folio}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: CLINICAL_EASE }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
          >
            <div className="lg:col-span-5 flex flex-col gap-4">
              <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-[12px] p-6 flex flex-col gap-4">
                <h2 className="font-headline text-[18px] font-semibold text-light-on-surface">
                  Alertas y antecedentes
                </h2>

                {patient.allergy ? (
                  <div className="p-3 rounded-[8px] bg-light-error-container text-light-on-error-container flex items-start gap-2.5">
                    <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5">
                      medication_liquid
                    </span>
                    <div>
                      <p className="font-label text-[13px] font-semibold">
                        Alergia medicamentosa registrada
                      </p>
                      <p className="font-body text-[12px] leading-[18px]">{patient.allergyDetail}</p>
                    </div>
                  </div>
                ) : (
                  <div className="p-3 rounded-[8px] bg-success-container text-on-success-container flex items-center gap-2">
                    <span className="material-symbols-outlined text-[18px] shrink-0">check_circle</span>
                    <p className="font-label text-[12px] font-semibold">
                      Sin alergias medicamentosas registradas
                    </p>
                  </div>
                )}

                <div className="flex flex-col gap-4">
                  <div>
                    <p className="font-label text-[11px] font-semibold text-light-on-surface-variant uppercase tracking-wider">
                      Antecedentes personales
                    </p>
                    <p className="font-body text-[14px] leading-[20px] text-light-on-surface mt-1">
                      {patient.personalHistory}
                    </p>
                  </div>

                  <div>
                    <p className="font-label text-[11px] font-semibold text-light-on-surface-variant uppercase tracking-wider">
                      Últimos signos vitales ({patient.lastVitalsTime})
                    </p>
                    <StaggerContainer delay={0.08} className="grid grid-cols-3 gap-2 pt-2">
                      {[
                        { label: 'T/A', val: patient.bp },
                        { label: 'FC', val: patient.hr },
                        { label: 'Temp.', val: patient.temp },
                      ].map((v) => (
                        <motion.div
                          key={v.label}
                          variants={staggerItemVariants}
                          className="p-3 rounded-[8px] bg-light-surface-container-low"
                        >
                          <p className="font-label text-[11px] font-semibold text-light-on-surface-variant">
                            {v.label}
                          </p>
                          <p className="font-mono text-[13px] font-semibold text-light-on-surface tabular-nums mt-0.5">
                            {v.val}
                          </p>
                        </motion.div>
                      ))}
                    </StaggerContainer>
                  </div>
                </div>
              </article>
            </div>

            <div className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-[12px] p-6 flex flex-col gap-4">
              <header className="flex items-center justify-between">
                <h2 className="font-headline text-[18px] font-semibold text-light-on-surface">
                  Actividad clínica reciente
                </h2>
                <span className="font-mono text-[11px] text-light-on-surface-variant">
                  Últimos 30 días
                </span>
              </header>

              <StaggerContainer delay={0.06} className="divide-y divide-light-outline-variant">
                {patient.activities.map((act) => (
                  <motion.div
                    key={act.id}
                    variants={rowItemVariants}
                    className="py-3.5 first:pt-0 last:pb-0 flex items-start justify-between gap-4"
                  >
                    <div>
                      <p className="font-title text-[15px] font-semibold text-light-on-surface">
                        {act.title}
                      </p>
                      <p className="font-body text-[13px] text-light-on-surface-variant mt-0.5">
                        {act.description}
                      </p>
                    </div>
                    <span className="font-mono text-[11px] text-light-on-surface-variant shrink-0 tabular-nums">
                      {act.timestamp}
                    </span>
                  </motion.div>
                ))}
              </StaggerContainer>
            </div>
          </motion.section>
        )}

        {/* Panel Consultas previas */}
        {activeTab === 'consultas' && (
          <motion.section
            key={`consultas-${patient.folio}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: CLINICAL_EASE }}
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded-[12px] p-6 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-[18px] font-semibold text-light-on-surface">
                Historial de consultas
              </h2>
              <button
                type="button"
                onClick={() => onStartConsultation(patient.folio)}
                className="font-label text-[12px] font-semibold text-light-primary hover:underline"
              >
                + Nueva consulta
              </button>
            </div>

            {patient.consultations.length === 0 ? (
              <p className="font-body text-[14px] text-light-on-surface-variant">
                Aún no hay consultas cerradas para este paciente.
              </p>
            ) : (
              <StaggerContainer delay={0.04} className="divide-y divide-light-outline-variant">
                {patient.consultations.map((c) => (
                  <motion.article
                    key={c.id}
                    variants={rowItemVariants}
                    className="py-4 first:pt-0 last:pb-0 flex flex-col gap-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[12px] font-semibold text-light-primary">
                          {c.date} · {c.time}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-[11px] font-semibold">
                          {c.status}
                        </span>
                      </div>
                      <span className="font-body text-[12px] text-light-on-surface-variant">
                        {c.physician} · {c.specialty}
                      </span>
                    </div>
                    <p className="font-title text-[15px] font-semibold text-light-on-surface">
                      {c.cie10}
                    </p>
                    <p className="font-body text-[13px] text-light-on-surface-variant">{c.note}</p>
                    <p className="font-mono text-[11px] text-light-on-surface-variant tabular-nums">
                      T/A {c.bp} mmHg · FC {c.hr} lpm · Temp {c.temp}
                    </p>
                  </motion.article>
                ))}
              </StaggerContainer>
            )}
          </motion.section>
        )}

        {/* Panel Estudios */}
        {activeTab === 'estudios' && (
          <motion.section
            key={`estudios-${patient.folio}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: CLINICAL_EASE }}
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded-[12px] p-6 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-[18px] font-semibold text-light-on-surface">
                Estudios y resultados vinculados
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('ordenes-prescripciones')}
                className="font-label text-[12px] font-semibold text-light-primary hover:underline"
              >
                + Solicitar estudio
              </button>
            </div>

            {patientStudies.length === 0 ? (
              <p className="font-body text-[14px] text-light-on-surface-variant">
                No hay estudios vinculados a este folio.
              </p>
            ) : (
              <StaggerContainer delay={0.04} className="divide-y divide-light-outline-variant">
                {patientStudies.map((s) => (
                  <motion.div
                    key={s.id}
                    variants={rowItemVariants}
                    className="py-3.5 first:pt-0 last:pb-0 flex flex-col gap-1"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-title text-[15px] font-semibold text-light-on-surface">
                        {s.name}
                      </p>
                      <span className="px-2.5 py-0.5 rounded-full bg-info-container text-on-info-container font-label text-[11px] font-semibold">
                        {s.status}
                      </span>
                    </div>
                    <p className="font-body text-[13px] text-light-on-surface-variant">{s.summary}</p>
                    <p className="font-mono text-[11px] text-light-on-surface-variant">
                      {s.category} · {s.date} · Solicitó {s.orderedBy}
                    </p>
                  </motion.div>
                ))}
              </StaggerContainer>
            )}
          </motion.section>
        )}

        {/* Panel Recetas */}
        {activeTab === 'recetas' && (
          <motion.section
            key={`recetas-${patient.folio}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: CLINICAL_EASE }}
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded-[12px] p-6 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-[18px] font-semibold text-light-on-surface">
                Recetas electrónicas emitidas
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('ordenes-prescripciones')}
                className="font-label text-[12px] font-semibold text-light-primary hover:underline"
              >
                + Emitir nueva receta
              </button>
            </div>
            {patientRx.length === 0 ? (
              <p className="font-body text-[14px] text-light-on-surface-variant">
                No hay prescripciones activas para este paciente.
              </p>
            ) : (
              <StaggerContainer delay={0.04} className="divide-y divide-light-outline-variant">
                {patientRx.map((rx) => (
                  <motion.div
                    key={rx.id}
                    variants={rowItemVariants}
                    className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                  >
                    <div>
                      <p className="font-title text-[15px] font-semibold text-light-on-surface">
                        {rx.medication}
                      </p>
                      <p className="font-body text-[13px] text-light-on-surface-variant">
                        {rx.dosage} · {rx.schedule} · {rx.route} · Por {rx.duration}
                      </p>
                      <p className="font-mono text-[11px] text-light-on-surface-variant mt-0.5">
                        {rx.date} · {rx.prescribedBy}
                      </p>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-[11px] font-semibold shrink-0">
                      {rx.status}
                    </span>
                  </motion.div>
                ))}
              </StaggerContainer>
            )}
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
};
